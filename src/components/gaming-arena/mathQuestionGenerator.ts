/**
 * PROCEDURAL DYNAMIC MATH QUESTION GENERATOR
 * Generates unlimited, non-repeating curriculum-aligned questions on the fly
 * Adapted for Grades 5 to 10 and teacher-customized topics.
 */

export interface DynamicMathQuestion {
  id: string;
  question: string;
  answer: number;
  options: number[];
  topic: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generate 3 plausible distractors for a correct numeric answer
 */
function generateDistractors(answer: number): number[] {
  const distractors = new Set<number>();
  const absAns = Math.abs(answer);

  // Common plausible offset strategies
  const offsets = [
    1, -1, 2, -2,
    10, -10, 5, -5,
    answer < 0 ? -answer : -answer, // sign error
    20, -20,
  ];

  // Try offsets first
  for (const off of shuffle(offsets)) {
    const candidate = answer + off;
    if (candidate !== answer) {
      distractors.add(candidate);
    }
    if (distractors.size >= 3) break;
  }

  // Fallback random generation if needed
  let attempts = 0;
  while (distractors.size < 3 && attempts < 20) {
    attempts++;
    const span = Math.max(5, Math.floor(absAns * 0.3));
    const randomOff = randInt(-span, span);
    const candidate = answer + (randomOff === 0 ? 3 : randomOff);
    if (candidate !== answer) {
      distractors.add(candidate);
    }
  }

  // Guarantee exactly 3 distractors
  while (distractors.size < 3) {
    distractors.add(answer + distractors.size + 1);
  }

  return Array.from(distractors).slice(0, 3);
}

/**
 * Parse grade string into numeric 5..10
 */
export function getGradeNumber(gradeStr?: string | null): number {
  if (!gradeStr) return 5;
  const match = gradeStr.match(/(\d+)/);
  if (!match) return 5;
  const n = parseInt(match[1], 10);
  return Math.min(10, Math.max(5, n));
}

/**
 * Main procedural generator
 */
export function generateProceduralMathQuestion(
  gradeInput?: string | null,
  topicInput?: string | null
): DynamicMathQuestion {
  const grade = getGradeNumber(gradeInput);
  const topicLower = (topicInput || '').toLowerCase().trim();

  let question = '';
  let answer = 0;
  let category = 'Arithmetic';

  // 1. TOPIC-SPECIFIC GENERATORS
  if (topicLower.includes('algebra') || topicLower.includes('equation') || topicLower.includes('linear')) {
    category = 'Algebra';
    const x = randInt(2, 12);
    const a = randInt(2, 8);
    const b = randInt(1, 25);
    const op = pickRandom(['+', '-']);

    if (op === '+') {
      const c = a * x + b;
      question = `Solve for x: ${a}x + ${b} = ${c}`;
      answer = x;
    } else {
      const c = a * x - b;
      question = `Solve for x: ${a}x - ${b} = ${c}`;
      answer = x;
    }
  } else if (topicLower.includes('fraction') || topicLower.includes('decimal') || topicLower.includes('percent')) {
    category = 'Fractions & Percentages';
    const mode = pickRandom(['PERCENT', 'FRACTION_OF', 'DECIMAL_ADD']);

    if (mode === 'PERCENT') {
      const pct = pickRandom([10, 15, 20, 25, 30, 40, 50, 75]);
      const base = randInt(2, 10) * (pct % 25 === 0 ? 20 : 50);
      answer = Math.round((pct / 100) * base);
      question = `What is ${pct}% of ${base}?`;
    } else if (mode === 'FRACTION_OF') {
      const denominator = pickRandom([2, 3, 4, 5, 6, 8, 10]);
      const numerator = randInt(1, denominator - 1);
      const multiple = randInt(2, 15);
      const whole = denominator * multiple;
      answer = numerator * multiple;
      question = `What is ${numerator}/${denominator} of ${whole}?`;
    } else {
      const a = randInt(10, 80);
      const b = randInt(5, 50);
      question = `${a * 5} ÷ 5 + ${b} = ?`;
      answer = a + b;
    }
  } else if (topicLower.includes('geometry') || topicLower.includes('angle') || topicLower.includes('coordinate') || topicLower.includes('mensuration')) {
    category = 'Geometry';
    const mode = pickRandom(['TRIANGLE_ANGLE', 'RECT_PERIMETER', 'SQUARE_AREA', 'PYTHAGORAS']);

    if (mode === 'TRIANGLE_ANGLE') {
      const a1 = randInt(30, 75);
      const a2 = randInt(35, 75);
      answer = 180 - a1 - a2;
      question = `Angles in a triangle are ${a1}° and ${a2}°. What is the third angle?`;
    } else if (mode === 'RECT_PERIMETER') {
      const l = randInt(6, 18);
      const w = randInt(3, 12);
      answer = 2 * (l + w);
      question = `Perimeter of a rectangle with length ${l}m and width ${w}m = ?`;
    } else if (mode === 'SQUARE_AREA') {
      const s = randInt(5, 16);
      answer = s * s;
      question = `Area of a square with side ${s} cm = ?`;
    } else {
      // Common right triangle triples
      const triples = [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [8, 15, 17],
        [9, 12, 15],
      ];
      const t = pickRandom(triples);
      question = `Right triangle with legs ${t[0]} and ${t[1]}. Hypotenuse = ?`;
      answer = t[2];
    }
  } else {
    // 2. GRADE-SCALED MENTAL ARITHMETIC / BODMAS (Grades 5 to 10)
    if (grade === 5) {
      // Grade 5: Speed multiplication tables (up to 15), fast division, 3-term BODMAS
      const type = pickRandom(['MULT', 'DIV', 'BODMAS', 'ADD_SUB']);
      if (type === 'MULT') {
        const a = randInt(6, 15);
        const b = randInt(4, 12);
        question = `${a} × ${b} = ?`;
        answer = a * b;
      } else if (type === 'DIV') {
        const b = randInt(3, 12);
        const a = randInt(4, 15);
        const total = a * b;
        question = `${total} ÷ ${b} = ?`;
        answer = a;
      } else if (type === 'BODMAS') {
        const a = randInt(4, 10);
        const b = randInt(3, 8);
        const c = randInt(5, 25);
        question = `${a} × ${b} + ${c} = ?`;
        answer = a * b + c;
      } else {
        const a = randInt(125, 450);
        const b = randInt(45, 180);
        question = `${a} + ${b} = ?`;
        answer = a + b;
      }
    } else if (grade === 6 || grade === 7) {
      // Grades 6-7: Integers, powers, multi-step BODMAS, equations
      const type = pickRandom(['INTEGER', 'BODMAS', 'SQUARE_ROOT', 'ONE_STEP_EQ', 'MULT_SPRINT']);
      if (type === 'INTEGER') {
        const a = randInt(-25, -2);
        const b = randInt(10, 45);
        question = `Evaluate: (${a}) + ${b} = ?`;
        answer = a + b;
      } else if (type === 'BODMAS') {
        const a = randInt(20, 60);
        const b = randInt(3, 8);
        const c = randInt(4, 9);
        question = `${a} - (${b} × ${c}) = ?`;
        answer = a - b * c;
      } else if (type === 'SQUARE_ROOT') {
        const root = randInt(6, 15);
        question = `Square root of ${root * root} = ?`;
        answer = root;
      } else if (type === 'ONE_STEP_EQ') {
        const x = randInt(4, 18);
        const a = randInt(3, 9);
        question = `Solve for x: ${a}x = ${a * x}`;
        answer = x;
      } else {
        const a = randInt(12, 19);
        const b = randInt(6, 14);
        question = `${a} × ${b} = ?`;
        answer = a * b;
      }
    } else {
      // Grades 8 to 10: Multi-step equations, exponents, ratios, squares & roots
      const type = pickRandom(['TWO_STEP_EQ', 'EXPONENT', 'RATIO', 'ROOT_SUM', 'FACTOR']);
      if (type === 'TWO_STEP_EQ') {
        const x = randInt(3, 15);
        const a = randInt(2, 7);
        const b = randInt(5, 30);
        question = `Solve for x: ${a}x + ${b} = ${a * x + b}`;
        answer = x;
      } else if (type === 'EXPONENT') {
        const base = pickRandom([2, 3, 5]);
        const exp = base === 2 ? randInt(4, 7) : base === 3 ? randInt(3, 4) : 3;
        question = `${base}^${exp} = ?`;
        answer = Math.pow(base, exp);
      } else if (type === 'RATIO') {
        const mult = randInt(3, 9);
        const r1 = randInt(2, 5);
        const r2 = randInt(3, 7);
        const val1 = r1 * mult;
        question = `If ${r1} : ${r2} = ${val1} : x, what is x?`;
        answer = r2 * mult;
      } else if (type === 'ROOT_SUM') {
        const r1 = randInt(4, 12);
        const r2 = randInt(4, 12);
        question = `√${r1 * r1} + √${r2 * r2} = ?`;
        answer = r1 + r2;
      } else {
        const x = randInt(3, 14);
        const a = randInt(3, 8);
        const b = randInt(10, 40);
        question = `Solve for x: ${a}x - ${b} = ${a * x - b}`;
        answer = x;
      }
    }
  }

  // Generate 3 unique distractors and shuffle
  const distractors = generateDistractors(answer);
  const options = shuffle([answer, ...distractors]);

  return {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    question,
    answer,
    options,
    topic: category,
    difficulty: grade >= 8 ? 'HARD' : grade >= 6 ? 'MEDIUM' : 'EASY',
  };
}
