const fs = require('node:fs');
const path = require('node:path');
// node generator-benchmark.js
// node generator-benchmark.js --baseline path/to/original-generator.js
// node generator-benchmark.js --compare path/to/stage-two-generator.js
const compare = process.argv.indexOf('--compare');
const previous = compare<0 ? null : require(path.resolve(process.argv[compare+1]));
const profiles = {easy:[1,15],medium:[1,25],hard:[11,25]};
const baseline = process.argv.includes('--baseline');
const { generateBoard } = baseline
    ? require(path.resolve(process.argv[process.argv.indexOf('--baseline')+1]))
    : require('./generator');
const runs = 1000;
const directory = path.join(__dirname, 'games');

// Independent line and pair scoring so a generator bug cannot hide in its own metrics.
function linesFor(n) {
    const indices = Array.from({length:n}, (_,i)=>i);
    return [
        indices.map(y=>indices.map(x=>y*n+x)),
        indices.map(x=>indices.map(y=>y*n+x)),
        [indices.map(i=>i*n+i), indices.map(i=>i*n+n-1-i)]
    ];
}

function benchmark(game,n,difficulty) {
    const [min,max]=profiles[difficulty];
    const target=(min+max)/2;
    let seed=12345+n;
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
    let reference;
    if(previous && difficulty==='medium'){
        reference=Array.from({length:runs},()=>JSON.stringify(previous.generateBoard(game,n)));
        seed=12345+n;
    }
    const goals = new Map(game.goals.map(g=>[g.name,g]));
    const lines = linesFor(n);
    const deviations = lines.map(()=>({sum:0,max:0}));
    const objectives = new Set();
    const orders = new Set(), sets = new Set(), layouts = new Set();
    const errors = {length:0, duplicates:0, invalid:0, failures:0};
    let total=0, synergy=0, maxSynergy=0, ms=0, valid=0;
    let lowest=Infinity, highest=-Infinity, substitutions=0, changed=0;
    for(let run=0;run<runs;run++) {
        let names;
        const stats={};
        const start = performance.now();
        try {
            names = baseline ? generateBoard(game) : generateBoard(game,n,difficulty,stats);
        } catch(error) {
            if(!errors.failures++) console.error(error.message);
            continue;
        } finally {
            ms += performance.now()-start;
        }
        if(reference && reference[run]!==JSON.stringify(names)) changed++;
        substitutions+=stats.substitutions || 0;
        if(!Array.isArray(names) || names.length!==n*n){errors.length++;continue;}
        if(new Set(names).size!==names.length){errors.duplicates++;continue;}
        const board = Array.from(names,name=>goals.get(name));
        if(board.some(g=>!Number.isInteger(g?.difficulty)||g.difficulty<min||g.difficulty>max)){
            errors.invalid++;continue;
        }
        valid++;
        for(const name of names) objectives.add(name);
        orders.add(JSON.stringify(names));
        sets.add(JSON.stringify([...names].sort()));
        const tiers=board.map(g=>g.difficulty);
        lowest=Math.min(lowest,...tiers);
        highest=Math.max(highest,...tiers);
        layouts.add(tiers.join(','));
        total+=tiers.reduce((s,x)=>s+x,0);
        let score=0;
        lines.forEach((group,k)=>{
            for(const line of group){
                const delta=Math.abs(line.reduce((s,i)=>s+tiers[i],0)-target*n);
                deviations[k].sum+=delta;
                deviations[k].max=Math.max(deviations[k].max,delta);
                for(let i=0;i<n;i++) for(let j=0;j<i;j++){
                    const a=board[line[i]].types || [], b=board[line[j]].types || [];
                    a.forEach((x,p)=>b.forEach((y,q)=>{
                        if(x===y) score+=1+Number(p===0)+Number(q===0);
                    }));
                }
            }
        });
        synergy+=score;
        maxSynergy=Math.max(maxSynergy,score);
    }
    const fixed=x=>Number(x.toFixed(4));
    const stats=deviations.map((d,k)=>fixed(d.sum/(valid*lines[k].length))+'/'+d.max);
    const pairs=(2*n+2)*n*(n-1)/2;
    const limit=difficulty==='medium' && n===4 ? 1 : 0;
    if(valid!==runs || changed || total!==target*n*n*valid || deviations.some(d=>d.max>limit)) process.exitCode=1;
    return {game:game.id,n,difficulty,valid,...errors,lowest,highest,mean:fixed(total/(valid*n*n)),
        rows:stats[0],cols:stats[1],diags:stats[2],synergy:fixed(synergy/valid)+'/'+maxSynergy,
        perPair:Number((synergy/(valid*pairs)).toFixed(7)),substitutions,changed:reference?changed:null,
        objectives:objectives.size,eligible:game.goals.filter(g=>g.difficulty>=min && g.difficulty<=max).length,
        ms:fixed(ms),orders:orders.size,sets:sets.size,layouts:layouts.size};
}

const results=[];
const {log,table}=console;
const random=Math.random;
try {
    console.log=console.table=()=>{};
    for(const file of fs.readdirSync(directory).filter(f=>f.endsWith('.json')).sort()){
        const game=require(path.join(directory,file));
        for(const n of baseline?[5]:[3,4,5,6]){
            for(const profile of baseline?['medium']:Object.keys(profiles)){
                results.push(benchmark(game,n,profile));
            }
        }
    }
} finally {
    Math.random=random;
    console.log=log;
    console.table=table;
}
if(process.argv.includes('--json')) console.log(JSON.stringify(results));
else console.table(results);
