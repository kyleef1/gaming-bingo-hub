const test = require('node:test');
const assert = require('node:assert/strict');
const {generateBoard} = require('./generator');

const pool = Array.from({length:25}, (_,i)=>({name:String(i+1), difficulty:i+1}));

test('default layout uses each tier exactly once', ()=>{
    assert.deepEqual(generateBoard({goals:pool}).map(Number).sort((a,b)=>a-b), pool.map(g=>g.difficulty));
});

test('reserve exact matches before replacing a missing tier with its nearest neighbor', ()=>{
    const goals = pool.filter(g=>g.difficulty!==13);
    goals.push({name:'near',difficulty:12},{name:'far',difficulty:25});
    const board = generateBoard({goals},5);
    assert.ok(board.includes('near'));
    // Either tier-25 name can fill its regular slot. The extra slot must go to tier 12.
    assert.ok(board.includes('12'));
    assert.equal(board.filter(name=>name==='25'||name==='far').length,1);
    assert.equal(new Set(board).size,25);
});

test('a single populated tier can supply a full board without reusing names', ()=>{
    const goals = Array.from({length:36},(_,i)=>({name:String(i),difficulty:13}));
    assert.equal(new Set(generateBoard({goals:[...goals,...goals]},6)).size,36);
});

test('invalid tiers and duplicate names cannot inflate capacity', ()=>{
    const goals = [...pool.slice(0,8),pool[0],{name:'invalid',difficulty:26}];
    assert.throws(()=>generateBoard({goals},3), /Insufficient/);
    for(const size of [2,3.5,7,'5',null]) assert.throws(()=>generateBoard({goals},size),RangeError);
});

test('invalid difficulty values are rejected', ()=>{
    for(const value of [null, false, 0, '', 'expert', 'constructor', ['easy'], {}]) {
        assert.throws(()=>generateBoard({goals:pool},3,value), RangeError);
    }
});

test('omitting size or difficulty preserves the same Medium board for a fixed stream', t=>{
    t.mock.method(Math,'random',()=>0.375);
    const game = require('./games/majoras-mask.json');
    assert.deepEqual(generateBoard(game),generateBoard(game,5,'medium'));
    assert.deepEqual(generateBoard(game,6),generateBoard(game,6,'medium'));
});

test('out-of-range goals cannot fill a depleted profile', ()=>{
    for(const profile of ['easy','hard']) {
        assert.throws(()=>generateBoard({goals:pool},4,profile), /need 16, found 15/);
    }
});

test('sparse profiles substitute only from the selected range', ()=>{
    for(const [profile,tier] of [['easy',15],['hard',11]]) {
        const goals=Array.from({length:9},(_,i)=>({name:'allowed'+i,difficulty:tier}));
        const stats={};
        const outside=pool.filter(g=>profile==='easy'?g.difficulty>15:g.difficulty<11);
        const board=generateBoard({goals:[...goals,...outside]},3,profile,stats);
        assert.equal(stats.substitutions,8);
        assert.equal(new Set(board).size,9);
        assert.ok(board.every(name=>name.startsWith('allowed')));
    }
});

test('repeated tiers use distinct objectives and preserve exact narrow-profile line sums', ()=>{
    const game=require('./games/a-link-between-worlds.json');
    const tiers=new Map(game.goals.map(g=>[g.name,g.difficulty]));
    for(const [profile,target] of [['easy',8],['hard',18]]) {
        for(const n of [3,4,5,6]) {
            const stats={};
            const board=generateBoard(game,n,profile,stats);
            assert.equal(board.length,n*n);
            assert.equal(new Set(board).size,n*n);
            assert.equal(stats.substitutions,0);
            const values=board.map(name=>tiers.get(name));
            if(n===6) assert.ok(new Set(values).size<values.length);
            const sums=Array(2*n+2).fill(0);
            values.forEach((tier,i)=>{
                const x=i%n,y=Math.floor(i/n);
                sums[x]+=tier;
                sums[n+y]+=tier;
                if(x===y) sums[2*n]+=tier;
                if(x+y===n-1) sums[2*n+1]+=tier;
            });
            assert.ok(sums.every(sum=>sum===target*n));
        }
    }
});
