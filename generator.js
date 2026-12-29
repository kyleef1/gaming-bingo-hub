function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function generateDifficultyLayout() {
    const high = shuffle([0, 1, 2, 3, 4]);
    const low = shuffle([0, 1, 2, 3, 4]);

    const layout = [];

    for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
            const difficulty =
                5 * high[(x + 3 * y) % 5] +
                low[(3 * x + y) % 5] + 1;

            layout.push(difficulty);
        }
    }

    return layout;
}

function sharesLine(a, b, size) {
    const rowA = Math.floor(a / size);
    const colA = a % size;

    const rowB = Math.floor(b / size);
    const colB = b % size;

    return (
        rowA === rowB ||
        colA === colB ||
        (rowA === colA && rowB === colB) ||
        (rowA + colA === size - 1 && rowB + colB === size - 1)
    );
}

function calculateSynergy(goal, index, board, size) {
    let score = 0;

    const typesA = goal.types || [];

    for (let i = 0; i < board.length; i++) {
        if (!sharesLine(index, i, size)) {
            continue;
        }

        const typesB = board[i].types || [];

        typesA.forEach((typeA, a) => {
            typesB.forEach((typeB, b) => {
                if (typeA === typeB) {
                    score++;

                    if (a === 0) score++;
                    if (b === 0) score++;
                }
            });
        });
    }

    return score;
}

// Normal magic squares chosen for line balance after rounding to 25 tiers.
const squares = {
    3: [
        8, 1, 6,
        3, 5, 7,
        4, 9, 2
    ],
    4: [
         1,  2, 15, 16,
        12, 14,  3,  5,
        13,  7, 10,  4,
         8, 11,  6,  9
    ],
    6: [
        19,  8, 28, 26,  6, 24,
        23, 30,  5, 21,  7, 25,
        10, 35,  1, 17, 33, 15,
        14,  3, 32, 12, 34, 16,
        18,  4, 36, 13, 29, 11,
        27, 31,  9, 22,  2, 20
    ]
};

// Offsets from the profile minimum. Choose floor or ceil of 14*(rank-1)/(n²-1)
// together, so opposite ranks sum to 14 and every line sums to 7*n.
// For size 5 each rank is 5*high+low+1. Both digits occur once per line,
// so 3*high + [0,1,1,1,2][low] stays balanced for every shuffle.
const narrowOffsets = {
    3: [0,2,4,5,7,9,10,12,14],
    4: [0,1,2,3,4,4,5,7,7,9,10,10,11,12,13,14],
    5: Array.from({length:25}, (_,i)=>3*Math.floor(i/5)+[0,1,1,1,2][i%5]),
    6: [0,0,1,1,2,2,3,3,3,3,4,5,5,5,6,6,6,7,
        7,8,8,8,9,9,9,10,11,11,11,11,12,12,13,13,14,14]
};

function magicLayout(size) {
    // Apply the same permutation to both axes, keeping opposite indices paired.
    // This preserves both diagonals as well as all row and column sums.
    const half = Math.floor(size / 2);
    const order = Array.from({length:size}, (_,i)=>i);
    shuffle(order.slice(0,half)).forEach((index,i)=>{
        const x = Math.random()<0.5 ? index : size-1-index;
        order[i] = x;
        order[size-1-i] = size-1-x;
    });
    const transpose = Math.random()<0.5;
    const reflect = Math.random()<0.5;
    const complement = Math.random()<0.5;
    return squares[size].map((_,i)=>{
        const y = order[Math.floor(i/size)];
        const x = order[reflect ? size-1-i%size : i%size];
        const rank = squares[size][transpose ? x*size+y : y*size+x];
        return complement ? size*size+1-rank : rank;
    });
}

// Reserve exact matches first. For each shortage, choose the closest available
// tier, breaking distance ties by the change in squared line and board errors.
function fillShortages(layout, tiers, size, target) {
    const available = tiers.map(tier=>tier.length);
    const missing = [];
    layout.forEach((tier,i)=>{
        if(available[tier]>0) available[tier]--;
        else missing.push(i);
    });
    if(!missing.length) return 0;
    const errors = Array(2*size+2).fill(-target*size);
    const linesByCell = layout.map((tier,i)=>{
        const row = Math.floor(i/size), col = i%size;
        const lines = [row,size+col];
        if(row===col) lines.push(2*size);
        if(row+col===size-1) lines.push(2*size+1);
        for(const line of lines) errors[line] += tier;
        return lines;
    });
    let total = 0;
    for(const i of missing) {
        const lines = linesByCell[i];
        let best, cost = Infinity;
        for(let tier=1;tier<available.length;tier++) {
            if(!available[tier]) continue;
            const delta = tier-layout[i];
            const penalty = (total+delta)**2 + lines.reduce((s,l)=>s+(errors[l]+delta)**2,0);
            if(best===undefined || Math.abs(delta)<Math.abs(best-layout[i]) ||
                (Math.abs(delta)===Math.abs(best-layout[i]) && penalty<cost)) {
                best = tier;
                cost = penalty;
            }
        }
        const delta = best-layout[i];
        total += delta;
        for(const l of lines) errors[l] += delta;
        available[best]--;
        layout[i] = best;
    }
    return missing.length;
}

const profiles = {easy:[1,15], medium:[1,25], hard:[11,25]};

function generateBoard(game, size = 5, difficulty = 'medium', stats) {
    if(![3,4,5,6].includes(size)) throw new RangeError('Unsupported board size');
    if(typeof difficulty!=='string' || !Object.hasOwn(profiles,difficulty)) {
        throw new RangeError('Unsupported difficulty. Use easy, medium or hard.');
    }
    const [min,max] = profiles[difficulty];
    const tiers = Array.from({length:26},()=>[]);
    const names = new Set();
    for(const goal of game.goals) {
        if(!Number.isInteger(goal?.difficulty) || goal.difficulty<min || goal.difficulty>max ||
            typeof goal.name!=='string' || !goal.name.trim() || names.has(goal.name)) continue;
        names.add(goal.name);
        tiers[goal.difficulty].push(goal);
    }
    if(names.size<size*size) {
        throw new Error(`Insufficient unique objectives for ${difficulty} (tiers ${min}-${max}): need ${size*size}, found ${names.size}`);
    }

    const ranks = size===5 ? generateDifficultyLayout() : magicLayout(size);
    const layout = ranks.map(rank=>difficulty==='medium'
        ? 1 + Math.round(24*(rank-1)/(size*size-1))
        : min + narrowOffsets[size][rank-1]);
    const substitutions = fillShortages(layout, tiers, size, (min+max)/2);
    if(stats) stats.substitutions = substitutions;
    // Preserve Medium's single pass. Tight pools can benefit from another
    // candidate order without moving any tier or relaxing the profile.
    const attempts = difficulty==='medium' ? 1 : 6;
    let best;
    for(let i=0;i<attempts;i++) {
        const result = selectObjectives(layout, tiers, size);
        if(!best || result.score<best.score) best=result;
        if(best.score===0) break;
    }
    return best.board.map(goal=>goal.name);
}

function selectObjectives(layout, tiers, size) {
    const board = [];
    const remaining = tiers.map(tier=>tier.slice());
    let total = 0;
    for(const difficulty of layout) {
        const tier = remaining[difficulty];
        let bestGoal, bestScore = Infinity;
        for(const candidate of shuffle(tier)) {
            const score = calculateSynergy(candidate, board.length, board, size);
            if(score<bestScore) {
                bestGoal = candidate;
                bestScore = score;
            }
            if(score===0) break;
        }
        board.push(bestGoal);
        tier.splice(tier.indexOf(bestGoal),1);
        total+=bestScore;
    }
    return {board,score:total};
}

module.exports = { generateBoard };
