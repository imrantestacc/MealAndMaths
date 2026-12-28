// =========================================================
// CURRICULUM FLASH CARD GENERATORS (PRE-K / K TO GRADE 5)
// =========================================================

const GRADE_INFO = {
    prek: { label: "Pre-K & K", short: "Pre-K" },
    g1: { label: "Grade 1", short: "G1" },
    g2: { label: "Grade 2", short: "G2" },
    g3: { label: "Grade 3", short: "G3" },
    g4: { label: "Grade 4", short: "G4" },
    g5: { label: "Grade 5", short: "G5" }
};

function qRand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function qPick(list) {
    return list[qRand(0, list.length - 1)];
}

function qShuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function qNumChoices(correct, count = 4, allowNegative = false) {
    const set = new Set([String(correct)]);
    const spread = Math.max(3, Math.min(12, Math.ceil(Math.abs(correct) * 0.35) + 2));
    let guard = 0;

    while (set.size < count && guard < 80) {
        guard++;
        const delta = qRand(-spread, spread);
        if (delta === 0) continue;
        const next = correct + delta;
        if (!allowNegative && next < 0) continue;
        set.add(String(next));
    }

    let extra = 1;
    while (set.size < count) {
        set.add(String(correct + extra));
        extra++;
    }

    return qShuffle(Array.from(set));
}

function qTextChoices(correct, distractors) {
    const unique = [String(correct)];
    for (const d of qShuffle(distractors)) {
        const s = String(d);
        if (!unique.includes(s)) unique.push(s);
        if (unique.length === 4) break;
    }
    return qShuffle(unique);
}

function makeCard(gradeKey, topic, question, answer, choices, solutionText, visual = "") {
    const info = GRADE_INFO[gradeKey] || GRADE_INFO.prek;
    return {
        levelName: info.label,
        topic,
        question,
        visual,
        answer: String(answer),
        choices: choices.map(String),
        solutionText: solutionText || `${question.replace("?", answer)}`
    };
}

// ---------------------------------------------------------
// PRE-K & KINDERGARTEN
// ---------------------------------------------------------
function genPreK() {
    const type = qRand(0, 7);

    if (type === 0) {
        // Counting objects (1-12 for crisp display)
        const emoji = qPick(["🍎", "⭐", "🐶", "🍪", "🌸", "🎈"]);
        const count = qRand(2, 12);
        return makeCard(
            "prek", "Number Sense",
            "How many are there?",
            count, qNumChoices(count),
            `There are ${count} ${emoji}`,
            emoji.repeat(count)
        );
    }

    if (type === 1) {
        // Single-digit addition within 10
        const a = qRand(1, 5);
        const b = qRand(1, 5);
        const ans = a + b;
        return makeCard("prek", "Number Sense", `${a} + ${b} = ?`, ans, qNumChoices(ans), `${a} + ${b} = ${ans}`, `${"🟢".repeat(a)} + ${"🟡".repeat(b)}`);
    }

    if (type === 2) {
        // Single-digit subtraction within 10
        const a = qRand(3, 10);
        const b = qRand(1, a - 1);
        const ans = a - b;
        return makeCard("prek", "Number Sense", `${a} − ${b} = ?`, ans, qNumChoices(ans), `${a} − ${b} = ${ans}`);
    }

    if (type === 3) {
        // Number bonds (making 5 or 10)
        const target = qPick([5, 10]);
        const a = qRand(1, target - 1);
        const ans = target - a;
        return makeCard("prek", "Number Bonds", `${a} + ? = ${target}`, ans, qNumChoices(ans), `${a} + ${ans} = ${target}`);
    }

    if (type === 4) {
        // Comparing quantities
        const a = qRand(1, 8);
        const b = qRand(1, 8);
        const ans = a > b ? "More" : a < b ? "Fewer" : "Equal";
        return makeCard(
            "prek", "Comparing",
            `${a} apples vs ${b} apples: The first group has...`,
            ans, qTextChoices(ans, ["More", "Fewer", "Equal", "Zero"]),
            `${a} is ${ans.toLowerCase()} than ${b}`
        );
    }

    if (type === 5) {
        // 2D & 3D shapes
        const item = qPick([
            { name: "Circle", clue: "Round with 0 corners", icon: "⭕" },
            { name: "Square", clue: "4 equal sides & 4 corners", icon: "🟦" },
            { name: "Triangle", clue: "3 sides & 3 corners", icon: "🔺" },
            { name: "Cube", clue: "3D shape like a dice", icon: "🎲" },
            { name: "Sphere", clue: "3D shape like a ball", icon: "⚽" }
        ]);
        return makeCard(
            "prek", "Geometry",
            `Which shape? ${item.clue}`,
            item.name, qTextChoices(item.name, ["Circle", "Square", "Triangle", "Cube", "Sphere", "Cone"]),
            `That's a ${item.name}!`,
            item.icon
        );
    }

    if (type === 6) {
        // Repeating patterns (AB, AAB, ABC)
        const pat = qPick([
            { seq: "🔴 🔵 🔴 🔵 ?", ans: "🔴", pool: ["🔴", "🔵", "🟢", "🟡"], label: "AB pattern" },
            { seq: "⭐ ⭐ 🌙 ⭐ ⭐ ?", ans: "🌙", pool: ["⭐", "🌙", "☀️", "❤️"], label: "AAB pattern" },
            { seq: "🍎 🍌 🍇 🍎 🍌 ?", ans: "🍇", pool: ["🍎", "🍌", "🍇", "🍊"], label: "ABC pattern" }
        ]);
        return makeCard("prek", "Patterns", "What comes next?", pat.ans, qTextChoices(pat.ans, pat.pool), `Next is ${pat.ans} (${pat.label})`, pat.seq);
    }

    // Simple picture word problem
    const a = qRand(2, 5);
    const b = qRand(1, 4);
    const ans = a + b;
    return makeCard(
        "prek", "Word Problem",
        `Mia has ${a} 🐱 and gets ${b} more. How many now?`,
        ans, qNumChoices(ans),
        `${a} + ${b} = ${ans}`
    );
}

// ---------------------------------------------------------
// GRADE 1
// ---------------------------------------------------------
function genGrade1() {
    const type = qRand(0, 7);

    if (type === 0) {
        // Skip counting (2s, 5s, 10s)
        const step = qPick([2, 5, 10]);
        const start = step * qRand(1, 5);
        const seq = [start, start + step, start + step * 2];
        const ans = start + step * 3;
        return makeCard("g1", "Skip Counting", `${seq.join(", ")}, ?`, ans, qNumChoices(ans), `Skip counting by ${step}s: ${ans}`);
    }

    if (type === 1) {
        // Place value (tens & ones)
        const tens = qRand(1, 9);
        const ones = qRand(0, 9);
        const val = tens * 10 + ones;
        return makeCard("g1", "Place Value", `${tens} tens and ${ones} ones = ?`, val, qNumChoices(val), `${tens}0 + ${ones} = ${val}`);
    }

    if (type === 2) {
        // Comparing 2-digit numbers (<, >, =)
        const a = qRand(11, 99);
        const b = Math.random() < 0.2 ? a : qRand(11, 99);
        const ans = a < b ? "<" : a > b ? ">" : "=";
        return makeCard("g1", "Comparing", `${a}  ?  ${b}`, ans, qTextChoices(ans, ["<", ">", "=", "+"]), `${a} ${ans} ${b}`);
    }

    if (type === 3) {
        // Missing addend
        const a = qRand(3, 12);
        const ans = qRand(2, 9);
        const total = a + ans;
        return makeCard("g1", "Algebra", `${a} + ? = ${total}`, ans, qNumChoices(ans), `${a} + ${ans} = ${total}`);
    }

    if (type === 4) {
        // 2-digit + 1-digit addition
        const a = qRand(12, 48);
        const b = qRand(2, 9);
        const ans = a + b;
        return makeCard("g1", "Number Sense", `${a} + ${b} = ?`, ans, qNumChoices(ans), `${a} + ${b} = ${ans}`);
    }

    if (type === 5) {
        // Halves & fourths
        const item = qPick([
            { q: "A pizza cut into 2 equal slices. Each slice is...", a: "One half", d: ["One third", "One fourth", "One whole"] },
            { q: "A pie cut into 4 equal slices. Each slice is...", a: "One fourth", d: ["One half", "One third", "Two halves"] }
        ]);
        return makeCard("g1", "Fractions", item.q, item.a, qTextChoices(item.a, item.d), `Each equal part is ${item.a}`);
    }

    if (type === 6) {
        // Telling time (hour & half-hour)
        const hr = qRand(1, 12);
        const half = Math.random() < 0.5;
        const ans = half ? `${hr}:30` : `${hr}:00`;
        const clue = half ? `half past ${hr}` : `${hr} o'clock`;
        const wrong = [`${hr}:15`, `${hr === 12 ? 1 : hr + 1}:00`, `${hr === 12 ? 1 : hr + 1}:30`, `${hr}:45`];
        return makeCard("g1", "Time", `What time is ${clue}?`, ans, qTextChoices(ans, wrong), `${clue} is ${ans}`, "🕐");
    }

    // True/False balanced equation
    const a = qRand(2, 8);
    const b = qRand(2, 8);
    const c = qRand(1, a + b - 1);
    const isTrue = Math.random() < 0.5;
    const d = isTrue ? a + b - c : a + b - c + qPick([-1, 1, 2]);
    const ans = isTrue ? "True" : "False";
    return makeCard(
        "g1", "Equations",
        `Is this true or false?\n${a} + ${b} = ${c} + ${d}`,
        ans, qTextChoices(ans, ["True", "False", "Maybe", "Equal"]),
        `${a + b} ${isTrue ? "=" : "≠"} ${c + d} (${ans})`
    );
}

// ---------------------------------------------------------
// GRADE 2
// ---------------------------------------------------------
function genGrade2() {
    const type = qRand(0, 7);

    if (type === 0) {
        // Odd or even
        const n = qRand(10, 99);
        const ans = n % 2 === 0 ? "Even" : "Odd";
        return makeCard("g2", "Number Sense", `Is ${n} even or odd?`, ans, qTextChoices(ans, ["Even", "Odd", "Both", "Neither"]), `${n} is ${ans}`);
    }

    if (type === 1) {
        // Place value up to 1,000
        const h = qRand(1, 9);
        const t = qRand(0, 9);
        const o = qRand(0, 9);
        const num = h * 100 + t * 10 + o;
        return makeCard("g2", "Place Value", `${h} hundreds, ${t} tens, ${o} ones = ?`, num, qNumChoices(num), `${h}00 + ${t}0 + ${o} = ${num}`);
    }

    if (type === 2) {
        // 2-digit addition with regrouping
        const a = qRand(18, 69);
        const b = qRand(15, 29);
        const ans = a + b;
        return makeCard("g2", "Number Sense", `${a} + ${b} = ?`, ans, qNumChoices(ans), `${a} + ${b} = ${ans}`);
    }

    if (type === 3) {
        // Intro to arrays (repeated addition)
        const rows = qRand(2, 5);
        const cols = qRand(2, 5);
        const ans = rows * cols;
        const visual = Array.from({ length: rows }, () => "🟦".repeat(cols)).join("\n");
        return makeCard("g2", "Arrays", `${rows} rows of ${cols} = ?`, ans, qNumChoices(ans), `${rows} × ${cols} = ${ans}`, visual);
    }

    if (type === 4) {
        // Counting money (coins)
        const q = qRand(0, 3);
        const d = qRand(0, 4);
        const n = qRand(0, 3);
        const p = qRand(1, 4);
        const total = q * 25 + d * 10 + n * 5 + p;
        return makeCard(
            "g2", "Money",
            `${q}Q + ${d}D + ${n}N + ${p}P = ?¢`,
            `${total}¢`, qNumChoices(total).map((v) => `${v}¢`),
            `Total = ${total}¢`, "🪙"
        );
    }

    if (type === 5) {
        // Polygons (pentagons, hexagons)
        const item = qPick([
            { name: "Pentagon", sides: 5 },
            { name: "Hexagon", sides: 6 },
            { name: "Triangle", sides: 3 },
            { name: "Quadrilateral", sides: 4 }
        ]);
        return makeCard(
            "g2", "Geometry",
            `Which polygon has ${item.sides} sides?`,
            item.name, qTextChoices(item.name, ["Triangle", "Quadrilateral", "Pentagon", "Hexagon", "Octagon"]),
            `A ${item.name} has ${item.sides} sides!`
        );
    }

    if (type === 6) {
        // Skip counting by 5s, 10s, or 100s
        const step = qPick([5, 10, 100]);
        const start = step === 100 ? qRand(1, 6) * 100 : qRand(2, 10) * step;
        const seq = [start, start + step, start + step * 2];
        const ans = start + step * 3;
        return makeCard("g2", "Sequences", `${seq.join(", ")}, ?`, ans, qNumChoices(ans), `Pattern +${step}: ${ans}`);
    }

    // 2-step word problem within 100
    const start = qRand(25, 50);
    const add = qRand(10, 25);
    const sub = qRand(5, 18);
    const ans = start + add - sub;
    return makeCard(
        "g2", "Word Problem",
        `Sam had ${start} cards, got ${add} more, then gave away ${sub}. How many left?`,
        ans, qNumChoices(ans),
        `${start} + ${add} − ${sub} = ${ans}`
    );
}

// ---------------------------------------------------------
// GRADE 3
// ---------------------------------------------------------
function genGrade3() {
    const type = qRand(0, 7);

    if (type === 0) {
        // Rounding to nearest 10 or 100
        const toHundred = Math.random() < 0.5;
        const n = toHundred ? qRand(112, 889) : qRand(21, 98);
        const ans = toHundred ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10;
        return makeCard("g3", "Rounding", `Round ${n} to nearest ${toHundred ? 100 : 10}`, ans, qNumChoices(ans), `${n} rounds to ${ans}`);
    }

    if (type === 1) {
        // Multiplication facts up to 10 × 10
        const a = qRand(2, 10);
        const b = qRand(2, 10);
        const ans = a * b;
        return makeCard("g3", "Multiplication", `${a} × ${b} = ?`, ans, qNumChoices(ans), `${a} × ${b} = ${ans}`);
    }

    if (type === 2) {
        // Unknown factor equation
        const a = qRand(2, 9);
        const ans = qRand(2, 10);
        const prod = a * ans;
        return makeCard("g3", "Algebra", `${a} × ? = ${prod}`, ans, qNumChoices(ans), `${a} × ${ans} = ${prod}`);
    }

    if (type === 3) {
        // Multiplying 1-digit by multiples of 10
        const a = qRand(2, 9);
        const m = qRand(2, 9) * 10;
        const ans = a * m;
        return makeCard("g3", "Number Sense", `${a} × ${m} = ?`, ans, qNumChoices(ans), `${a} × ${m} = ${ans}`);
    }

    if (type === 4) {
        // Fractions (comparing same denominator or whole as fraction)
        if (Math.random() < 0.4) {
            const d = qPick([3, 4, 5, 6, 8]);
            return makeCard("g3", "Fractions", `Which fraction equals 1 whole?`, `${d}/${d}`, qTextChoices(`${d}/${d}`, [`1/${d}`, `${d - 1}/${d}`, `2/${d}`, `1/2`]), `${d}/${d} = 1 whole`);
        }
        const d = qPick([4, 6, 8]);
        const n1 = qRand(1, d - 1);
        let n2 = qRand(1, d - 1);
        if (n1 === n2) n2 = n1 === 1 ? 2 : n1 - 1;
        const ans = n1 > n2 ? `${n1}/${d}` : `${n2}/${d}`;
        return makeCard(
            "g3", "Fractions",
            `Which is larger: ${n1}/${d} or ${n2}/${d}?`,
            ans, qTextChoices(ans, [`${n1}/${d}`, `${n2}/${d}`, "Equal", `0/${d}`, `${d}/${d}`]),
            `${ans} is larger`
        );
    }

    if (type === 5) {
        // Area & Perimeter
        const l = qRand(3, 10);
        const w = qRand(2, 8);
        const isArea = Math.random() < 0.5;
        const ans = isArea ? l * w : 2 * (l + w);
        return makeCard(
            "g3", isArea ? "Area" : "Perimeter",
            `${isArea ? "Area" : "Perimeter"} of a ${l} × ${w} rectangle?`,
            ans, qNumChoices(ans),
            isArea ? `${l} × ${w} = ${ans}` : `2 × (${l} + ${w}) = ${ans}`
        );
    }

    if (type === 6) {
        // Basic Roman numerals
        const item = qPick([
            { r: "IV", v: 4 }, { r: "IX", v: 9 }, { r: "XII", v: 12 },
            { r: "XV", v: 15 }, { r: "XX", v: 20 }, { r: "VII", v: 7 }
        ]);
        return makeCard("g3", "Roman Numerals", `What number is ${item.r}?`, item.v, qNumChoices(item.v), `${item.r} = ${item.v}`);
    }

    // 2-step word problem
    const packs = qRand(3, 6);
    const per = qRand(4, 8);
    const used = qRand(3, 9);
    const ans = packs * per - used;
    return makeCard("g3", "Word Problem", `${packs} packs of ${per} stickers. Used ${used}. How many left?`, ans, qNumChoices(ans), `${packs} × ${per} − ${used} = ${ans}`);
}

// ---------------------------------------------------------
// GRADE 4
// ---------------------------------------------------------
function genGrade4() {
    const type = qRand(0, 7);

    if (type === 0) {
        // Multi-digit multiplication (2-digit × 1-digit or 2-digit × 2-digit)
        const a = qRand(12, 35);
        const b = qRand(4, 15);
        const ans = a * b;
        return makeCard("g4", "Multiplication", `${a} × ${b} = ?`, ans, qNumChoices(ans), `${a} × ${b} = ${ans}`);
    }

    if (type === 1) {
        // Prime vs Composite
        const n = qPick([7, 11, 13, 17, 19, 23, 9, 12, 15, 18, 21, 24, 25]);
        const isPrime = [7, 11, 13, 17, 19, 23].includes(n);
        const ans = isPrime ? "Prime" : "Composite";
        return makeCard("g4", "Number Theory", `Is ${n} prime or composite?`, ans, qTextChoices(ans, ["Prime", "Composite", "Neither", "Multiple of 10"]), `${n} is ${ans}`);
    }

    if (type === 2) {
        // Division with remainder
        const b = qRand(3, 9);
        const q = qRand(4, 12);
        const r = qRand(1, b - 1);
        const a = b * q + r;
        const ans = `${q} R${r}`;
        const wrongs = [`${q} R${(r % (b - 1)) + 1}`, `${q + 1} R${r}`, `${q} R0`, `${Math.max(1, q - 1)} R${r}`];
        return makeCard("g4", "Division", `${a} ÷ ${b} = ?`, ans, qTextChoices(ans, wrongs), `${a} ÷ ${b} = ${ans}`);
    }

    if (type === 3) {
        // Adding fractions with like denominators
        const d = qPick([5, 6, 8, 10, 12]);
        const n1 = qRand(1, Math.floor(d / 2));
        const n2 = qRand(1, d - n1 - 1);
        const ans = `${n1 + n2}/${d}`;
        return makeCard("g4", "Fractions", `${n1}/${d} + ${n2}/${d} = ?`, ans, qTextChoices(ans, [`${n1 + n2 + 1}/${d}`, `${n1 + n2}/${d * 2}`, `${Math.max(1, n1 + n2 - 1)}/${d}`, `${n1}/${d}`]), `${n1}/${d} + ${n2}/${d} = ${ans}`);
    }

    if (type === 4) {
        // Fraction to decimal (tenths / hundredths)
        const isHundred = Math.random() < 0.5;
        const num = isHundred ? qRand(11, 89) : qRand(1, 9);
        const ans = isHundred ? `0.${num}` : `0.${num}`;
        const denom = isHundred ? 100 : 10;
        const wrongs = isHundred ? [`${num}.0`, `0.0${num}`, `0.${Math.max(10, num - 10)}`] : [`0.0${num}`, `${num}.0`, `0.${num === 9 ? 8 : num + 1}`];
        return makeCard("g4", "Decimals", `Write ${num}/${denom} as a decimal`, ans, qTextChoices(ans, wrongs), `${num}/${denom} = ${ans}`);
    }

    if (type === 5) {
        // Unit conversion (km/m, kg/g, hr/min)
        const item = qPick([
            { q: `${qRand(2, 6)} km = ? m`, a: 0, mult: 1000, unit: "m" },
            { q: `${qRand(2, 5)} kg = ? g`, a: 0, mult: 1000, unit: "g" },
            { q: `${qRand(2, 5)} hr = ? min`, a: 0, mult: 60, unit: "min" }
        ]);
        const val = parseInt(item.q, 10) * item.mult;
        return makeCard("g4", "Measurement", item.q, `${val} ${item.unit}`, qNumChoices(val).map((v) => `${v} ${item.unit}`), item.q.replace("?", val));
    }

    if (type === 6) {
        // Angles (acute, right, obtuse)
        const deg = qPick([35, 60, 75, 90, 110, 135, 160]);
        const ans = deg < 90 ? "Acute" : deg === 90 ? "Right" : "Obtuse";
        return makeCard("g4", "Angles", `A ${deg}° angle is...`, ans, qTextChoices(ans, ["Acute", "Right", "Obtuse", "Straight"]), `${deg}° is an ${ans} angle`);
    }

    // Multiplicative comparison word problem
    const base = qRand(5, 15);
    const mult = qRand(3, 6);
    const ans = base * mult;
    return makeCard("g4", "Word Problem", `Leo has ${base} books. Maya has ${mult} times as many. How many does Maya have?`, ans, qNumChoices(ans), `${base} × ${mult} = ${ans}`);
}

// ---------------------------------------------------------
// GRADE 5
// ---------------------------------------------------------
function genGrade5() {
    const type = qRand(0, 7);

    if (type === 0) {
        // Powers of 10
        const exp = qRand(2, 5);
        const ans = Math.pow(10, exp);
        return makeCard("g5", "Exponents", `10^${exp} = ?`, ans, qTextChoices(ans, [Math.pow(10, exp - 1), Math.pow(10, exp + 1), exp * 10, exp * 100]), `10^${exp} = ${ans}`);
    }

    if (type === 1) {
        // Order of operations (PEMDAS)
        const a = qRand(2, 8);
        const b = qRand(2, 6);
        const c = qRand(1, 5);
        const ans = (a + b) * c;
        return makeCard("g5", "PEMDAS", `(${a} + ${b}) × ${c} = ?`, ans, qNumChoices(ans), `(${a} + ${b}) × ${c} = ${a + b} × ${c} = ${ans}`);
    }

    if (type === 2) {
        // Multiplying fractions
        const a = qRand(1, 3);
        const b = qRand(2, 5);
        const c = qRand(1, 3);
        const d = qRand(2, 5);
        const num = a * c;
        const den = b * d;
        const ans = `${num}/${den}`;
        return makeCard(
            "g5", "Fractions",
            `${a}/${b} × ${c}/${d} = ?`,
            ans, qTextChoices(ans, [`${a + c}/${b + d}`, `${num + 1}/${den}`, `${num}/${b + d}`, `${a * d}/${b * c}`, `${num + 2}/${den}`, `${num}/${den + 1}`]),
            `${a}/${b} × ${c}/${d} = ${ans}`
        );
    }

    if (type === 3) {
        // Adding fractions with unlike denominators (simple clean pairs)
        const pair = qPick([
            { q: "1/2 + 1/4", ans: "3/4", w: ["2/6", "2/4", "1/8"] },
            { q: "1/3 + 1/6", ans: "1/2", w: ["2/9", "1/6", "2/3"] },
            { q: "2/3 + 1/6", ans: "5/6", w: ["3/9", "3/6", "4/6"] },
            { q: "3/4 − 1/2", ans: "1/4", w: ["2/2", "1/2", "2/4"] },
            { q: "5/6 − 1/3", ans: "1/2", w: ["4/3", "1/3", "2/6"] }
        ]);
        return makeCard("g5", "Fractions", `${pair.q} = ?`, pair.ans, qTextChoices(pair.ans, pair.w), `${pair.q} = ${pair.ans}`);
    }

    if (type === 4) {
        // Decimal rounding / operations
        const a = (qRand(12, 48) / 10).toFixed(1);
        const b = (qRand(11, 35) / 10).toFixed(1);
        const ans = (Number(a) + Number(b)).toFixed(1);
        const wrongs = [
            (Number(a) + Number(b) + 0.1).toFixed(1),
            (Number(a) + Number(b) + 1.0).toFixed(1),
            (Math.max(0.1, Number(a) + Number(b) - 0.2)).toFixed(1)
        ];
        return makeCard("g5", "Decimals", `${a} + ${b} = ?`, ans, qTextChoices(ans, wrongs), `${a} + ${b} = ${ans}`);
    }

    if (type === 5) {
        // Volume of rectangular prism (L × W × H)
        const l = qRand(2, 6);
        const w = qRand(2, 5);
        const h = qRand(2, 5);
        const ans = l * w * h;
        return makeCard("g5", "Volume", `Box volume: ${l} × ${w} × ${h} = ?`, ans, qNumChoices(ans), `V = ${l} × ${w} × ${h} = ${ans}`);
    }

    if (type === 6) {
        // Dividing unit fraction by whole number
        const d = qPick([2, 3, 4, 5]);
        const n = qPick([2, 3, 4]);
        const ans = `1/${d * n}`;
        return makeCard(
            "g5", "Fractions",
            `(1/${d}) ÷ ${n} = ?`,
            ans, qTextChoices(ans, [`${n}/${d}`, `1/${d + n}`, `1/${d * n + 1}`, `1/${d * n + 2}`, `${d}/${n}`]),
            `(1/${d}) ÷ ${n} = 1/${d * n}`
        );
    }

    // Coordinate plane ordered pair
    const x = qRand(1, 9);
    const y = qRand(1, 9);
    return makeCard(
        "g5", "Coordinates",
        `Start at (0,0). Go right ${x} and up ${y}. Ordered pair?`,
        `(${x}, ${y})`, qTextChoices(`(${x}, ${y})`, [`(${y}, ${x})`, `(${x + 1}, ${y})`, `(${x}, ${y + 1})`, `(${x + y}, 0)`]),
        `Right ${x}, up ${y} is (${x}, ${y})`
    );
}

function generateGradeFlashCard(gradeKey) {
    switch (gradeKey) {
        case "g1": return genGrade1();
        case "g2": return genGrade2();
        case "g3": return genGrade3();
        case "g4": return genGrade4();
        case "g5": return genGrade5();
        case "prek":
        default:
            return genPreK();
    }
}
