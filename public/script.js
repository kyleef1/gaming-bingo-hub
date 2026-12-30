const socket=io({autoConnect:false});
const $=id=>document.getElementById(id);
const tokenKey='bingo-player-token';
let token;
function getToken(){
    try {
        let saved=localStorage.getItem(tokenKey);
        if(!saved || !/^[0-9a-f-]{36}$/i.test(saved)){
            const bytes=crypto.getRandomValues(new Uint8Array(16));
            bytes[6]=(bytes[6]&15)|64; bytes[8]=(bytes[8]&63)|128;
            const hex=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
            saved=`${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
            localStorage.setItem(tokenKey,saved);
        }
        return saved;
    } catch { return null; }
}
let myId=null, colors={}, state=null;
let timerTimeout;
function syncTimer({boardCreatedAt, serverNow}){
    clearTimeout(timerTimeout);
    if(boardCreatedAt == null){
        $('timer').textContent='00:00:00';
        return;
    }
    // Anchor server elapsed time to the local monotonic clock.
    const start=performance.now() - (serverNow - boardCreatedAt);
    function tick(){
        const elapsed=Math.max(0, performance.now() - start);
        const seconds=Math.floor(elapsed / 1000);
        $('timer').textContent=[Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
            .map(value=>String(value).padStart(2,'0')).join(':');
        timerTimeout=setTimeout(tick, 1000 - elapsed % 1000);
    }
    tick();
}
let gameNames = {};
const highlightKey='bingo-highlights';
let highlightBoard=null, highlights=new Set();

function loadHighlights(){
    // Player UUIDs are renewed on server restart, when revisions start over.
    const board=myId+':'+state.revision;
    if(board===highlightBoard)return;
    cancelLongPress();
    highlightBoard=board;
    highlights.clear();
    try {
        const saved=JSON.parse(localStorage.getItem(highlightKey));
        if(saved?.board===board && Array.isArray(saved.indices)){
            highlights=new Set(saved.indices.filter(i=>Number.isInteger(i) && i>=0 && i<squares.length));
        } else {
            localStorage.removeItem(highlightKey);
        }
    } catch {} // Keep highlighting usable when storage is unavailable.
}

function saveHighlights(){
    try {
        localStorage.setItem(highlightKey,JSON.stringify({board:highlightBoard,indices:[...highlights]}));
    } catch {}
}

function toggleHighlight(index){
    const b=squares[index];
    if(b.disabled || state.claims[index].includes(myId))return;
    if(highlights.has(index)) highlights.delete(index);
    else highlights.add(index);
    b.classList.toggle('highlighted',highlights.has(index));
    saveHighlights();
}

let press=null;
function cancelLongPress(){
    if(!press)return;
    clearTimeout(press.timer);
    press=null;
}
window.addEventListener('scroll',cancelLongPress,true);
document.addEventListener('pointerdown',cancelLongPress,true);

function createSquare(_,index){
    const b=document.createElement('button'); b.className='square'; b.disabled=true;
    b.append(document.createElement('span'));
    const {revision, boardSize}=state;
    const current=()=>squares[index]===b && !b.disabled;
    let touch=false, pointerStarted=false;
    b.onselectstart=e=>e.preventDefault();
    b.onpointerdown=e=>{
        if(!current())return;
        touch=e.pointerType==='touch';
        pointerStarted=true;
        if(!touch || !e.isPrimary)return;
        // Suppress compatibility mouse events. touch-action still allows native scrolling.
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        const timer=setTimeout(()=>{
            if(!current() || press?.timer!==timer)return;
            press=null;
            pointerStarted=false;
            toggleHighlight(index);
        },500);
        press={timer,id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    b.onpointermove=e=>{
        if(current() && press?.id===e.pointerId && Math.hypot(e.clientX-press.x,e.clientY-press.y)>10){
            cancelLongPress();
        }
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
        if(current() && press?.id===e.pointerId)cancelLongPress();
    };
    b.oncontextmenu=e=>{
        e.preventDefault();
        // Touch browsers can also fire contextmenu during a long-press.
        if(current() && !touch && e.pointerType!=='touch')toggleHighlight(index);
    };
    b.onclick=e=>{
        if(!current())return;
        // Touch releases may be retargeted to a replacement board. Keyboard clicks
        // have no preceding pointerdown and must still work.
        if((e.detail!==0 || e.pointerType==='touch') && !pointerStarted)return;
        pointerStarted=false;
        const owners=state?.claims[index];
        if(state?.mode==='lockout' && owners.length && !owners.includes(myId))return;
        socket.emit('toggleSquare',{index,revision,boardSize});
    };
    return b;
}
let squares=[];
function rebuildBoard(){
    cancelLongPress();
    squares=Array.from({length:state.boardSize ** 2},createSquare);
    $('board').replaceChildren(...squares);
    $('board').style.setProperty('--columns',state.boardSize);
    $('board-viewport').scrollLeft=0;
}
// Measure wrapped labels independently so one long goal cannot resize the grid.
function fitBoard(){
    if(!squares.length)return;
    const board=$('board');
    board.style.minWidth='';
    for(const b of squares)b.style.fontSize='';
    const style=getComputedStyle(squares[0]);
    const padding=2*parseFloat(style.paddingTop);
    const oversized=b=>b.firstChild.offsetHeight>b.clientHeight-padding ||
        b.firstChild.scrollWidth>b.clientWidth-padding;
    let pending=squares.filter(oversized);
    // On narrow phones preserve horizontal panning at a readable type size.
    if(pending.length && matchMedia('(max-width: 760px)').matches){
        const width=board.clientWidth;
        for(let extra=4;pending.length && extra<=64;extra+=4){
            board.style.minWidth=(width+extra*state.boardSize)+'px';
            pending=pending.filter(oversized);
        }
    }
    let size=parseFloat(style.fontSize);
    while(pending.length && size>8){
        size=Math.max(8,size-0.5);
        for(const b of pending)b.style.fontSize=size+'px';
        pending=pending.filter(oversized);
    }
}
window.addEventListener('resize',fitBoard);
new ResizeObserver(fitBoard).observe($('board-viewport'));
function render(){
    if(!state)return;
    const mode=state.mode==='lockout'?'Lockout':'Standard';
    const difficulty={easy:'Easy',medium:'Medium',hard:'Hard'}[state.difficulty];
    $('active-mode').textContent=state.gameId ?
        `Active: ${mode} · ${state.boardSize}×${state.boardSize} · ${difficulty}` : '';
    $('board-title').textContent=gameNames[state.gameId] || 'Select a Game';
    const me=state.players.find(p=>p.id===myId), ready=!!me && socket.connected;
    if(me){
        loadHighlights();
        // Only discard highlights after the server confirms our claim.
        let changed=false;
        for(const i of highlights){
            if(state.claims[i].includes(myId)){
                highlights.delete(i);
                changed=true;
            }
        }
        if(changed)saveHighlights();
        $('board').style.setProperty('--highlight-color',colors[me.color]);
    }
    if(!ready)cancelLongPress();
    const byId=new Map(state.players.map(p=>[p.id,p]));
    state.claims.forEach((claims,i)=>{
        const cs=claims.filter(id=>byId.has(id));
        const b=squares[i]; b.firstChild.textContent=state.goals[i] ?? ''; b.disabled=!ready || !state.gameId;
        b.classList.toggle('highlighted',!!me && highlights.has(i));
        const shades=cs.map(id=>colors[byId.get(id).color] || '#555');
        b.style.background=shades.length===0?'':shades.length===1?shades[0]:`linear-gradient(135deg, ${shades.map((c,j)=>`${c} ${j*100/shades.length}% ${(j+1)*100/shades.length}%`).join(', ')})`;
        b.setAttribute('aria-pressed',String(cs.includes(myId))); b.title=cs.map(id=>byId.get(id).name).join(', ');
    });
    $('progress').textContent=`${me?.score||0} / ${squares.length} completed`;
    const winner=byId.get(state.result?.winnerId);
    const message=winner ? `${winner.name} wins!` : state.result?.draw ? 'Draw!' : '';
    if($('result').textContent!==message) $('result').textContent=message;
    $('scores').replaceChildren();
    [...state.players].sort((a,b)=>b.score-a.score).forEach(p=>{
        const row=document.createElement('div'); row.className='score-row'+(p.online?'':' score-offline');
        const dot=document.createElement('span'); dot.className='score-dot'; dot.style.background=colors[p.color];
        const name=document.createElement('span'); name.className='score-name'; name.textContent=p.name+(p.id===myId?' (you)':'')+(p.online?'':' · offline');
        if(p===winner) name.append(' 🏆');
        const score=document.createElement('strong'); score.textContent=p.score; row.append(dot,name,score); $('scores').append(row);
    });
    if(me && document.activeElement!==$('player-name')) $('player-name').value=me.name;
    $('palette').replaceChildren();
    Object.entries(colors).forEach(([color,hex])=>{
        const b=document.createElement('button'); b.type='button'; b.className='swatch'; b.style.background=hex; b.title=color; b.setAttribute('aria-label',color); b.setAttribute('aria-pressed',String(me?.color===color));
        b.textContent=me?.color===color?'✓':''; b.disabled=!ready||state.players.some(p=>p.id!==myId&&p.color===color); b.onclick=()=>socket.emit('color',color); $('palette').append(b);
    });
    $('generate-board').disabled=!ready; $('player-name').disabled=!ready; $('name-form').querySelector('button').disabled=!ready;
}
socket.on('connect',()=>{ $('connection').textContent='● Connected'; $('connection').classList.add('online'); token=getToken() || token; socket.emit('join',token); });
socket.on('disconnect',()=>{ $('connection').textContent='● Disconnected'; $('connection').classList.remove('online'); render(); });
socket.on('identity',data=>{myId=data.id; token=data.token; try{localStorage.setItem('bingo-player-token',token);}catch{} render();});
socket.on('palette',data=>{colors=data;render();});

socket.on('gameList', games => {
    const selected=$('game-select').value;
    gameNames = Object.fromEntries(
        games.map(g => [g.id, g.name])
    );

    $('game-select').replaceChildren();

    games.forEach(g => {
        const o = document.createElement('option');
        o.value = g.id;
        o.textContent = `${g.name} (${g.platform})`;
        $('game-select').append(o);
    });
    if(gameNames[selected]) $('game-select').value=selected;

    render();
});

socket.on('notice',message=>{ $('notice').textContent=message; });
socket.on('state',data=>{
    $('notice').textContent='';
    // A new revision replaces even same-size buttons so a release can't claim the next board.
    const changed=data.revision!==state?.revision || data.boardSize!==state?.boardSize ||
        data.boardCreatedAt!==state?.boardCreatedAt;
    state=data;
    if(changed){
        rebuildBoard();
        if(data.gameId) {
            $('game-select').value=data.gameId;
            $('game-mode').value=data.mode;
            $('board-size').value=data.boardSize;
            $('difficulty').value=data.difficulty;
        }
    }
    syncTimer(data);
    render();
    if(changed)fitBoard();
});
$('name-form').onsubmit=e=>{e.preventDefault();socket.emit('rename',$('player-name').value);$('player-name').blur();};
$('generate-board').onclick=()=>{
    if(!state)return;
    const confirmed=state.claims.some(c=>c.length);
    if(confirmed&&!confirm('Generate a new board and reset everyone’s progress?'))return;
    socket.emit('generateBoard',{
        gameId:$('game-select').value, mode:$('game-mode').value,
        boardSize:Number($('board-size').value), difficulty:$('difficulty').value,
        revision:state.revision, confirmed
    });
};

// Serialize first-time identity creation across tabs where Web Locks is available.
async function startConnection(){
    if(navigator.locks){
        try { await navigator.locks.request(tokenKey,()=>{token=getToken();}); } catch {token=getToken();}
    } else {token=getToken();}
    socket.connect();
}
startConnection();
