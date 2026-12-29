const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');
const generator = require('./generator');
const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = 3000;
const os = require('os');
app.use(express.static(path.join(__dirname, 'public')));
const gamesDirectory = path.join(__dirname, 'games');
const games = fs.readdirSync(gamesDirectory).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(gamesDirectory,f),'utf8')));
const colors = {blue:'#3478c7',red:'#c74444',green:'#32935c',yellow:'#a48024',purple:'#8054bd',pink:'#b64c83',orange:'#b96928',cyan:'#23858e',white:'#777d87',grey:'#4c5361'};
const players = new Map();
const DEFAULT_BOARD_SIZE = 5;
const supportedSizes = new Set([3,4,5,6]);
const difficultyRanges = new Map([['easy',[1,15]],['medium',[1,25]],['hard',[11,25]]]);
function emptyClaims(size) {
    return Array.from({length:size ** 2},()=>[]);
}
let board = {
    boardSize:DEFAULT_BOARD_SIZE, claims:emptyClaims(DEFAULT_BOARD_SIZE),
    goals:Array(DEFAULT_BOARD_SIZE ** 2).fill(null), gameId:null,
    mode:'standard', difficulty:'medium', revision:0, boardCreatedAt:null
};
function lockoutResult(roster, remaining) {
    if(roster.length < 2) return null;
    const [leader, runnerUp] = [...roster].sort((a,b)=>b.score-a.score);
    // The closest opponent could still claim every remaining objective.
    if(leader.score > runnerUp.score + remaining) return {winnerId:leader.id};
    return remaining === 0 ? {draw:true} : null;
}
function publish() {
    // Keep offline players in contention until the next board.
    const scores = new Map([...players.keys()].map(id=>[id,0]));
    let remaining = 0;
    for(const claims of board.claims) {
        if(!claims.length) remaining++;
        for(const id of claims) scores.set(id, scores.get(id)+1);
    }
    const roster = [...players.values()].map(({token,...p})=>({...p, score:scores.get(p.id)}));
    io.emit('state', {
        ...board, players:roster, serverNow:Date.now(),
        result:board.mode==='lockout' ? lockoutResult(roster, remaining) : null
    });
}
function active(id) { return [...io.sockets.sockets.values()].some(s=>s.data.playerId===id); }
io.on('connection', socket => {
    socket.emit('gameList',games.map(({id,name,platform})=>({id,name,platform})));
    socket.emit('palette',colors);
    socket.on('join', token => {
        if(socket.data.playerId) return;
        const validToken=typeof token==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token);
        let p = validToken && [...players.values()].find(p=>p.token===token);
        if(!p) {
            const color=Object.keys(colors).find(c=>![...players.values()].some(p=>p.color===c));
            if(!color) { socket.emit('notice','All ten player slots are occupied.'); return; }
            const id=randomUUID();
            p={id,token:validToken?token:randomUUID(),name:`Player ${players.size+1}`,color,online:true};
            players.set(id,p);
        }
        socket.data.playerId=p.id; p.online=true;
        socket.emit('identity',{id:p.id,token:p.token}); publish();
    });
    socket.on('rename', name=>{
        const p=players.get(socket.data.playerId);
        if(!p || typeof name!=='string' || !name.trim()) return;
        p.name=name.trim().slice(0,24); publish();
    });
    socket.on('color', color=>{
        const p=players.get(socket.data.playerId);
        if(!p || typeof color!=='string' || !Object.hasOwn(colors,color)) return;
        if([...players.values()].some(other=>other.id!==p.id && other.color===color)) {socket.emit('notice','That colour is already taken.'); return;}
        p.color=color; publish();
    });
    socket.on('toggleSquare', data=>{
        const id=socket.data.playerId;
        if(!players.has(id) || !board.gameId || data?.revision!==board.revision) return;
        const {index, boardSize=board.boardSize}=data;
        if(boardSize!==board.boardSize || !Number.isInteger(index) || index<0 || index>=board.claims.length) return;
        const claims=board.claims[index];
        if(board.mode==='lockout' && claims.length && claims[0]!==id) return;
        board.claims[index]=claims.includes(id)?claims.filter(x=>x!==id):[...claims,id];
        publish();
    });
    socket.on('generateBoard', data=>{
        if(!players.has(socket.data.playerId) || data?.revision!==board.revision) return;
        const game=games.find(g=>g.id===data.gameId); if(!game)return;
        const {mode='standard', boardSize=DEFAULT_BOARD_SIZE, difficulty='medium'}=data;
        if(!supportedSizes.has(boardSize) || !difficultyRanges.has(difficulty) ||
            (mode!=='standard' && mode!=='lockout')) return;
        if(board.claims.some(c=>c.length) && data.confirmed!==true) {socket.emit('notice','Confirm the reset before generating.');return;}
        let goals;
        try {
            goals=generator.generateBoard(game, boardSize, difficulty);
        } catch(error) {
            console.error('Board generation failed:',error.message);
            socket.emit('notice','Could not generate a complete board from this game.');
            return;
        }
        const [min,max]=difficultyRanges.get(difficulty);
        const pool=new Set(game.goals.filter(g=>Number.isInteger(g.difficulty) &&
            g.difficulty>=min && g.difficulty<=max).map(g=>g.name));
        if(!Array.isArray(goals) || goals.length!==boardSize ** 2 ||
            new Set(goals).size!==goals.length ||
            ![...goals].every(name=>typeof name==='string' && name.trim() && pool.has(name))) {
            socket.emit('notice','Could not generate a complete board from this game.');
            return;
        }
        board={
            boardSize, difficulty, goals, claims:emptyClaims(boardSize), gameId:game.id, mode,
            revision:board.revision+1, boardCreatedAt:Date.now()
        };
        for(const [id,p] of players) if(!p.online) players.delete(id);
        publish();
    });
    socket.on('disconnect',()=>{
        const p=players.get(socket.data.playerId);
        if(p) {p.online=active(p.id); publish();}
    });
});
module.exports = {server, io};
if(require.main===module) server.listen(PORT, '0.0.0.0', () => {
    console.log('\n========================================');
    console.log('         GAMING BINGO HUB');
    console.log('========================================');

    console.log(`\nHost: http://localhost:${PORT}`);
    console.log('\nMultiplayer join links:');

    for (const [name, addresses] of Object.entries(os.networkInterfaces())) {
        for (const address of addresses) {
            if (address.family === 'IPv4' && !address.internal) {
                console.log(`  ${name}: http://${address.address}:${PORT}`);
            }
        }
    }

    console.log('\nPlayers must be on the same network.');
    console.log('========================================\n');
});
