const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {server,io} = require('./server');
const generator = require('./generator');
const game = require('./games/a-link-between-worlds.json');
// Exercise the same Socket.IO client bundle served to browsers using Node's WebSocket.
const connect = require(path.join(path.dirname(require.resolve('socket.io/package.json')), 'client-dist/socket.io.js'));
const clients = new Set();
let a,b;

function next(socket,event='state',matches=()=>true){
    return new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>{socket.off(event,receive);reject(Error('Timed out waiting for '+event));},3000);
        function receive(data){
            if(!matches(data)) return;
            clearTimeout(timeout);
            socket.off(event,receive);
            resolve(data);
        }
        socket.on(event,receive);
    });
}
async function join(token){
    const socket=connect('http://127.0.0.1:'+server.address().port,{
        transports:['websocket'],forceNew:true,reconnection:false
    });
    clients.add(socket);
    socket.on('gameList',games=>socket.games=games);
    socket.on('connect',()=>socket.emit('join',token));
    socket.on('identity',id=>socket.player=id);
    socket.on('state',s=>socket.board=s);
    await next(socket);
    return socket;
}
before(async()=>{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    a=await join();
    b=await join();
});
after(async()=>{
    for(const socket of clients) socket.disconnect();
    await new Promise(resolve=>io.close(resolve));
});
function request(overrides={}){
    return {revision:a.board.revision,gameId:game.id,confirmed:true,...overrides};
}
async function generate(boardSize,difficulty,mode,gameId=game.id){
    const data=request({boardSize,difficulty,mode,gameId});
    const both=[a,b].map(c=>next(c,'state',s=>s.revision===data.revision+1));
    a.emit('generateBoard',data);
    const [s,other]=await Promise.all(both);
    assert.deepEqual(s,other);
    assert.equal(s.gameId,gameId);
    assert.equal(s.result,null);
    assert.equal(s.claims.length,s.boardSize**2);
    assert.ok(s.claims.every(cell=>!cell.length));
    return s;
}
async function toggle(socket,index){
    const {revision,boardSize}=socket.board;
    const both=[a,b].map(c=>next(c));
    socket.emit('toggleSquare',{index,revision,boardSize});
    const [s,other]=await Promise.all(both);
    assert.deepEqual(s,other);
    return s;
}

test('OoT versions are distinct and switching games synchronizes both clients',async()=>{
    assert.deepEqual(a.games,b.games);
    const n64=require('./games/oot-n64.json');
    const hd=require('./games/oot-hd.json');
    assert.deepEqual(a.games.find(g=>g.id==='oot-n64'),
        {id:'oot-n64',name:'Ocarina of Time',platform:'Nintendo 64'});
    assert.equal(a.games.find(g=>g.id==='oot-hd').name,'Ocarina of Time HD');
    assert.equal(new Set(n64.goals.map(g=>g.name)).size,359);
    for(const pool of [hd,n64,hd]){
        const board=await generate(5,'medium','standard',pool.id);
        assert.ok(board.goals.every(name=>pool.goals.some(g=>g.name===name)));
        await toggle(b,0);
    }
});

for(const selected of [game,require('./games/oot-n64.json')]){
test(selected.id+' defaults and all sizes, profiles and modes sync across transitions',async()=>{
    const initial=await generate(undefined,undefined,undefined,selected.id);
    assert.equal(initial.boardSize,5);
    assert.equal(initial.difficulty,'medium');
    const pool=new Map(selected.goals.map(g=>[g.name,g.difficulty]));
    for(const size of [3,6,4,5]) for(const [profile,min,max] of [['easy',1,15],['medium',1,25],['hard',11,25]]){
        for(const mode of ['standard','lockout']){
            const s=await generate(size,profile,mode,selected.id);
            assert.deepEqual([s.boardSize,s.difficulty,s.mode],[size,profile,mode]);
            assert.equal(s.goals.length,size*size);
            assert.equal(new Set(s.goals).size,size*size);
            assert.ok(s.goals.every(name=>pool.get(name)>=min && pool.get(name)<=max));
            const last=size*size-1;
            await toggle(a,last);
            if(mode==='standard'){
                assert.equal((await toggle(b,last)).claims[last].length,2);
            } else {
                b.emit('toggleSquare',{index:last,revision:s.revision});
                const state=await toggle(b,0);
                assert.deepEqual(state.claims[last],[a.player.id]);
                assert.deepEqual(state.claims[0],[b.player.id]);
            }
        }
    }
});

}

for(const [size,threshold] of [[3,5],[4,9],[5,13],[6,19]]){
    test(size+'x'+size+' Lockout threshold, post-win play and reversal',async()=>{
        const start=await generate(size,'hard','lockout');
        for(let i=0;i<threshold-1;i++) assert.equal((await toggle(a,i)).result,null);
        assert.equal((await toggle(a,threshold-1)).result.winnerId,a.player.id);
        assert.equal((await toggle(b,threshold)).result.winnerId,a.player.id);
        const s=await toggle(a,0);
        assert.equal(s.result,null);
        assert.equal(s.boardCreatedAt,start.boardCreatedAt);
    });
}
for(const half of [8,18]){
    test(half+'-'+half+' draw and reversal',async()=>{
        await generate(Math.sqrt(half*2),'easy','lockout');
        for(let i=0;i<half*2;i++) await toggle(i%2?b:a,i);
        assert.deepEqual(a.board.result,{draw:true});
        assert.equal((await toggle(b,1)).result,null);
        assert.equal((await toggle(a,1)).result.winnerId,a.player.id);
    });
}

test('stale requests, invalid input and failed generation preserve the winning board',async t=>{
    const old=await generate(6,'easy','standard');
    const start=await generate(3,'hard','lockout');
    for(let i=0;i<5;i++) await toggle(a,i);
    const snapshot=a.board;
    assert.equal(snapshot.result.winnerId,a.player.id);
    for(const boardSize of [2,7,4.5,'5',null]) a.emit('generateBoard',request({boardSize}));
    for(const difficulty of [null,'','expert',{},['easy']]) a.emit('generateBoard',request({difficulty}));
    for(const data of [{revision:old.revision},{mode:'unknown'},{gameId:'missing'}])
        a.emit('generateBoard',request(data));
    for(const index of [-1,9,35,0.5,'2']) a.emit('toggleSquare',{revision:start.revision,index});
    a.emit('toggleSquare',{revision:old.revision,index:0});
    a.emit('toggleSquare',{revision:start.revision,index:0,boardSize:6});
    const confirmation=next(a,'notice');
    a.emit('generateBoard',request({confirmed:false}));
    assert.match(await confirmation,/Confirm/);
    const invalid=[...start.goals];
    invalid[0]=game.goals.find(g=>g.difficulty<11).name;
    const mock=t.mock.method(generator,'generateBoard');
    for(const output of [null,[],Array(9).fill(start.goals[0]),['unknown',...start.goals.slice(1)],invalid]){
        mock.mock.mockImplementation(()=>output);
        const notice=next(a,'notice');
        a.emit('generateBoard',request({boardSize:3,difficulty:'hard'}));
        assert.match(await notice,/Could not/);
    }
    mock.mock.mockImplementation(()=>{throw Error('forced failure');});
    const notice=next(a,'notice');
    a.emit('generateBoard',request());
    await notice;
    // Force a fresh broadcast after all rejected packets.
    const fresh=next(a);
    a.emit('rename',snapshot.players.find(p=>p.id===a.player.id).name);
    assert.deepEqual({...await fresh,serverNow:snapshot.serverNow},snapshot);
});

test('refresh, reconnect and mid-game join retain board, clock, identity and colour',async()=>{
    await generate(6,'hard','lockout');
    await toggle(a,35);
    const update=next(a);
    a.emit('color','purple');
    const original=await update;
    const {id,token}=a.player;
    for(const refresh of [true,false]){
        const offline=next(b,'state',s=>s.players.some(p=>p.id===id&&!p.online));
        a.disconnect();
        await offline;
        if(refresh) a=await join(token);
        else {
            const state=next(a);
            a.connect();
            await state;
        }
        assert.equal(a.player.id,id);
        assert.deepEqual({...a.board,serverNow:original.serverNow},original);
    }
    const late=await join();
    for(const key of ['goals','claims','mode','difficulty','boardSize','revision','boardCreatedAt','result'])
        assert.deepEqual(late.board[key],original[key]);
});
