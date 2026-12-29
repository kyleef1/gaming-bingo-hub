const fs = require('node:fs');
const path = require('node:path');
// node generator-benchmark.js
// node generator-benchmark.js --baseline path/to/original-generator.js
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

function benchmark(game,n) {
    const goals = new Map(game.goals.map(g=>[g.name,g]));
    const lines = linesFor(n);
    const deviations = lines.map(()=>({sum:0,max:0}));
    const orders = new Set(), sets = new Set(), layouts = new Set();
    const errors = {length:0, duplicates:0, invalid:0, failures:0};
    let total=0, synergy=0, maxSynergy=0, ms=0, valid=0;
    for(let run=0;run<runs;run++) {
        let names;
        const start = performance.now();
        try {
            names = baseline ? generateBoard(game) : generateBoard(game,n);
        } catch(error) {
            if(!errors.failures++) console.error(error.message);
            continue;
        } finally {
            ms += performance.now()-start;
        }
        if(!Array.isArray(names) || names.length!==n*n){errors.length++;continue;}
        if(new Set(names).size!==names.length){errors.duplicates++;continue;}
        const board = Array.from(names,name=>goals.get(name));
        if(board.some(g=>!Number.isInteger(g?.difficulty)||g.difficulty<1||g.difficulty>25)){
            errors.invalid++;continue;
        }
        valid++;
        orders.add(JSON.stringify(names));
        sets.add(JSON.stringify([...names].sort()));
        const tiers=board.map(g=>g.difficulty);
        layouts.add(tiers.join(','));
        total+=tiers.reduce((s,x)=>s+x,0);
        let score=0;
        lines.forEach((group,k)=>{
            for(const line of group){
                const delta=Math.abs(line.reduce((s,i)=>s+tiers[i],0)-13*n);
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
    if(valid!==runs || total!==13*n*n*valid || deviations.some(d=>d.max>(n===4?1:0))) process.exitCode=1;
    return {game:game.id,n,valid,...errors,mean:fixed(total/(valid*n*n)),
        rows:stats[0],cols:stats[1],diags:stats[2],synergy:fixed(synergy/valid)+'/'+maxSynergy,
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
            // Repeatable streams for comparing the same pool and size across versions.
            let seed=12345+n;
            Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
            results.push(benchmark(game,n));
        }
    }
} finally {
    Math.random=random;
    console.log=log;
    console.table=table;
}
console.table(results);
