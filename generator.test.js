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
    assert.ok(!board.includes('far'));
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
