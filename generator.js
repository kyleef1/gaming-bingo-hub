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
        const tier = 1 + Math.round(24*(rank-1)/(size*size-1));
        return complement ? 26-tier : tier;
    });
}

// Reserve exact matches first. For each shortage, choose the closest available
// tier, breaking distance ties by the change in squared line and board errors.
function fillShortages(layout, tiers, size) {
    const available = tiers.map(tier=>tier.length);
    const missing = [];
    layout.forEach((tier,i)=>{
        if(available[tier]>0) available[tier]--;
        else missing.push(i);
    });
    if(!missing.length) return;
    const errors = Array(2*size+2).fill(-13*size);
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
}

function generateBoard(game, size = 5) {
    if(![3,4,5,6].includes(size)) throw new RangeError('Unsupported board size');
    const tiers = Array.from({length:26},()=>[]);
    const names = new Set();
    for(const goal of game.goals) {
        if(!Number.isInteger(goal?.difficulty) || goal.difficulty<1 || goal.difficulty>25 ||
            typeof goal.name!=='string' || !goal.name.trim() || names.has(goal.name)) continue;
        names.add(goal.name);
        tiers[goal.difficulty].push(goal);
    }
    if(names.size<size*size) throw new Error('Insufficient unique objectives for board size '+size);

    const layout = size===5 ? generateDifficultyLayout() : magicLayout(size);
    fillShortages(layout, tiers, size);
    const board = [];
    for(const difficulty of layout) {
        const tier = tiers[difficulty];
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
    }
    return board.map(goal=>goal.name);
}

module.exports = { generateBoard };
