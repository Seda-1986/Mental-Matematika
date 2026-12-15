(function () {
  window.MathWorld = window.MathWorld || {};

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildOptions(answer, count = 4, minVal = 0, spread = 8) {
    const set = new Set([answer]);
    let tries = 0;
    while (set.size < count && tries < 100) {
      tries++;
      const delta = randInt(1, Math.max(2, spread)) * (Math.random() < 0.5 ? 1 : -1);
      const cand = answer + delta;
      if (cand >= minVal && cand !== answer) {
        set.add(cand);
      }
    }
    let fallback = minVal;
    while (set.size < count) {
      if (!set.has(fallback)) set.add(fallback);
      fallback++;
    }
    return shuffle(Array.from(set));
  }

  function resolveEffectiveDifficulty(profile, requestedDifficulty, skillKey) {
    if (requestedDifficulty && requestedDifficulty !== 'adaptive') {
      return requestedDifficulty;
    }
    const sk = profile?.skills?.[skillKey];
    if (!sk || sk.attempts < 5) return 'medium';
    const acc = sk.correct / sk.attempts;
    if (acc >= 0.85) return 'hard';
    if (acc < 0.55) return 'easy';
    return 'medium';
  }

  // ==================== 1. FAST CALCULATION ====================
  function genFastCalc(opts) {
    const { ageGroup, level = 1, difficulty = 'medium' } = opts;
    const diffMult = difficulty === 'easy' ? 0.75 : difficulty === 'hard' ? 1.35 : 1;
    let text = '', answer = 0, hint = '', explanation = '';

    if (ageGroup === '6-7') {
      const maxSum = level <= 2 ? Math.round(10 * diffMult) : Math.round(20 * diffMult);
      const cappedMax = Math.max(8, Math.min(30, maxSum));

      if (level === 1 && Math.random() < 0.35) {
        // Comparison or even/odd visual question for beginners
        if (Math.random() < 0.5) {
          const a = randInt(1, 10);
          let b = randInt(1, 10);
          if (a === b) b = a === 10 ? 9 : a + 1;
          const big = Math.max(a, b);
          return {
            type: 'choice',
            prompt: `Ո՞ր թիվն է ավելի մեծ՝ ${a} թե՞ ${b}`,
            display: `${a}  ❓  ${b}`,
            answer: big,
            options: [a, b],
            hint: 'Հիշիր թվերի շարքը՝ 1, 2, 3, ..., 10։ Աջ կողմում գտնվող թիվն ավելի մեծ է։',
            explanation: `${big} թիվն ավելի մեծ է, քան ${Math.min(a, b)}-ը։`
          };
        }
      }

      const isAdd = Math.random() < 0.55;
      if (isAdd) {
        const a = randInt(1, cappedMax - 1);
        const b = randInt(1, cappedMax - a);
        answer = a + b;
        text = `${a} + ${b} = ?`;
        hint = `Սկսիր ${a}-ից և ավելացրու ${b} քայլ առաջ։`;
        explanation = `${a} + ${b} = ${answer}։`;
      } else {
        const a = randInt(3, cappedMax);
        const b = randInt(1, a - 1);
        answer = a - b;
        text = `${a} - ${b} = ?`;
        hint = `Պատկերացրու՝ ունես ${a} խնձոր և նվիրում ես ${b}-ը։ Քանի՞սը մնաց։`;
        explanation = `${a} - ${b} = ${answer}։`;
      }

      return {
        type: 'fast-calc',
        display: text,
        answer,
        options: buildOptions(answer, 4, 0, 5),
        hint,
        explanation
      };
    }

    // Group B: 8-10 years old
    const modes = [];
    if (level === 1) modes.push('add2', 'sub2');
    else if (level === 2) modes.push('add2', 'sub2', 'mul', 'div');
    else if (level === 3) modes.push('add2', 'sub2', 'mul', 'div');
    else if (level === 4) modes.push('add3', 'sub3', 'mul', 'div');
    else modes.push('add3', 'sub3', 'mul', 'div', 'mixed');

    const mode = pick(modes);

    if (mode === 'add2') {
      const cap = difficulty === 'easy' ? 49 : difficulty === 'hard' ? 99 : 79;
      const a = randInt(12, cap);
      const b = randInt(11, cap);
      answer = a + b;
      text = `${a} + ${b} = ?`;
      hint = `Նախ գումարիր տասնավորները (${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}), հետո՝ միավորները (${a % 10} + ${b % 10})։`;
      explanation = `${a} + ${b} = ${answer}։`;
    } else if (mode === 'sub2') {
      const cap = difficulty === 'easy' ? 55 : difficulty === 'hard' ? 99 : 85;
      const a = randInt(25, cap);
      const b = randInt(11, a - 5);
      answer = a - b;
      text = `${a} - ${b} = ?`;
      hint = `Նախ հանիր ${Math.floor(b / 10) * 10}-ը, ապա՝ ${b % 10}-ը։`;
      explanation = `${a} - ${b} = ${answer}։`;
    } else if (mode === 'add3') {
      const maxN = difficulty === 'easy' ? 250 : difficulty === 'hard' ? 650 : 450;
      const a = randInt(105, maxN);
      const b = randInt(102, maxN);
      answer = a + b;
      text = `${a} + ${b} = ?`;
      hint = 'Գումարիր հարյուրավորները, հետո տասնավորները և վերջում՝ միավորները։';
      explanation = `${a} + ${b} = ${answer}։`;
    } else if (mode === 'sub3') {
      const a = randInt(250, difficulty === 'hard' ? 950 : 650);
      const b = randInt(105, a - 30);
      answer = a - b;
      text = `${a} - ${b} = ?`;
      hint = 'Հանիր մասերով՝ հարյուրավորներ, տասնավորներ, միավորներ։';
      explanation = `${a} - ${b} = ${answer}։`;
    } else if (mode === 'mul') {
      const maxF = difficulty === 'easy' ? 6 : difficulty === 'hard' ? 12 : 9;
      const a = randInt(2, maxF);
      const b = randInt(2, 9);
      answer = a * b;
      text = `${a} × ${b} = ?`;
      hint = `${a}-ը վերցրու ${b} անգամ (կամ ${b}-ը՝ ${a} անգամ)։`;
      explanation = `${a} × ${b} = ${answer}։`;
    } else if (mode === 'div') {
      const maxF = difficulty === 'easy' ? 6 : difficulty === 'hard' ? 12 : 9;
      const b = randInt(2, maxF);
      const q = randInt(2, 9);
      const a = b * q;
      answer = q;
      text = `${a} ÷ ${b} = ?`;
      hint = `Մտածիր՝ ${b}-ը քանի անգամ է տեղավորվում ${a}-ի մեջ։`;
      explanation = `Քանի որ ${b} × ${q} = ${a}, ապա ${a} ÷ ${b} = ${q}։`;
    } else {
      // mixed
      const a = randInt(2, 9);
      const b = randInt(2, 9);
      const c = randInt(3, 25);
      const plus = Math.random() < 0.6;
      if (plus) {
        answer = a * b + c;
        text = `${a} × ${b} + ${c} = ?`;
        hint = `Հիշիր գործողությունների կարգը՝ նախ բազմապատկում (${a} × ${b} = ${a * b}), հետո գումարում։`;
        explanation = `${a} × ${b} = ${a * b}, և ${a * b} + ${c} = ${answer}։`;
      } else {
        const prod = a * b;
        const sub = randInt(1, Math.max(1, prod - 1));
        answer = prod - sub;
        text = `${a} × ${b} - ${sub} = ?`;
        hint = `Նախ հաշվիր ${a} × ${b}-ը, հետո հանիր ${sub}-ը։`;
        explanation = `${a} × ${b} = ${prod}, և ${prod} - ${sub} = ${answer}։`;
      }
    }

    return {
      type: 'fast-calc',
      display: text,
      answer,
      options: buildOptions(answer, 4, 0, Math.max(6, Math.round(answer * 0.25))),
      hint,
      explanation
    };
  }

  // ==================== 2. FLASH ANZAN ====================
  function genFlashAnzan(config) {
    const count = config.count || 4;
    const digits = config.digits || 1;
    const allowSub = config.op === 'mixed';
    const minVal = digits === 1 ? 1 : digits === 2 ? 10 : 100;
    const maxVal = digits === 1 ? 9 : digits === 2 ? 49 : 250;

    const steps = [];
    let running = 0;

    for (let i = 0; i < count; i++) {
      if (i === 0 || !allowSub || running <= minVal + 2) {
        const val = randInt(minVal, maxVal);
        running += val;
        steps.push({ op: '+', val });
      } else {
        const maxSub = Math.min(maxVal, running - 1);
        if (maxSub >= minVal && Math.random() < 0.42) {
          const val = randInt(minVal, maxSub);
          running -= val;
          steps.push({ op: '-', val });
        } else {
          const val = randInt(minVal, maxVal);
          running += val;
          steps.push({ op: '+', val });
        }
      }
    }

    const expr = steps.map((s, idx) => (idx === 0 ? `${s.val}` : `${s.op} ${s.val}`)).join(' ');
    return {
      steps,
      answer: running,
      explanation: `Հաշվարկի շարքը՝ ${expr} = ${running}։`
    };
  }

  // ==================== 3. NUMBER CHAIN ====================
  function genNumberChain(opts) {
    const { ageGroup, level = 1 } = opts;
    const stepCount = ageGroup === '6-7' ? (level <= 2 ? 3 : 4) : (level <= 2 ? 4 : 5);
    const maxStep = ageGroup === '6-7' ? (level <= 2 ? 5 : 8) : (level <= 2 ? 15 : 30);

    let current = ageGroup === '6-7' ? randInt(3, 10) : randInt(12, 45);
    const start = current;
    const nodes = [];

    for (let i = 0; i < stepCount; i++) {
      const canSub = current > 4;
      const canMul = ageGroup === '8-10' && level >= 3 && i === 0 && current <= 12;
      let op = '+';
      let val = randInt(1, maxStep);

      if (canMul && Math.random() < 0.25) {
        op = '×';
        val = randInt(2, 4);
        current = current * val;
      } else if (canSub && Math.random() < 0.45) {
        op = '-';
        val = randInt(1, Math.min(maxStep, current - 1));
        current -= val;
      } else {
        op = '+';
        current += val;
      }
      nodes.push({ op, val, resultAfter: current });
    }

    const explainSteps = nodes.map((n, idx) => {
      const prev = idx === 0 ? start : nodes[idx - 1].resultAfter;
      return `${prev} ${n.op} ${n.val} = ${n.resultAfter}`;
    }).join(', ');

    return {
      start,
      nodes,
      answer: current,
      options: buildOptions(current, 4, 0, 10),
      hint: `Առաջին քայլով հաշվիր՝ ${start} ${nodes[0].op} ${nodes[0].val} = ${nodes[0].resultAfter}, և շարունակիր հերթով։`,
      explanation: `Քայլ առ քայլ՝ ${explainSteps}։`
    };
  }

  // ==================== 4. SOROBAN DRILL ====================
  function genSorobanTask(opts) {
    const { ageGroup, level = 1, mode = 'make' } = opts;
    const maxNum = ageGroup === '6-7' ? (level <= 2 ? 15 : 49) : (level <= 2 ? 99 : 499);

    if (mode === 'comp5') {
      // 5-complement practice: e.g. start with 3, add 4 => +5 -1
      const pairs = [
        { start: 4, add: 1, rule: '+1 = +5 - 4' },
        { start: 3, add: 2, rule: '+2 = +5 - 3' },
        { start: 4, add: 2, rule: '+2 = +5 - 3' },
        { start: 2, add: 3, rule: '+3 = +5 - 2' },
        { start: 3, add: 3, rule: '+3 = +5 - 2' },
        { start: 1, add: 4, rule: '+4 = +5 - 1' },
        { start: 2, add: 4, rule: '+4 = +5 - 1' }
      ];
      const p = pick(pairs);
      return {
        mode: 'comp5',
        initialValue: p.start,
        target: p.start + p.add,
        prompt: `Սորոբանի վրա ունես ${p.start}։ Ավելացրու ${p.add}՝ օգտագործելով 5-ի ընկերոջ կանոնը (${p.rule})։`,
        hint: `Կանոն՝ ${p.rule}։ Իջեցրու վերևի 5 ուլունքը և իջեցրու ներքևի համապատասխան ուլունքները։`,
        explanation: `${p.start} + ${p.add} = ${p.start + p.add} (${p.rule})։`
      };
    }

    if (mode === 'comp10') {
      const pairs = [
        { start: 9, add: 1, rule: '+1 = +10 - 9' },
        { start: 8, add: 3, rule: '+3 = +10 - 7' },
        { start: 7, add: 4, rule: '+4 = +10 - 6' },
        { start: 6, add: 5, rule: '+5 = +10 - 5' },
        { start: 8, add: 6, rule: '+6 = +10 - 4' },
        { start: 5, add: 7, rule: '+7 = +10 - 3' },
        { start: 4, add: 8, rule: '+8 = +10 - 2' },
        { start: 3, add: 9, rule: '+9 = +10 - 1' }
      ];
      const p = pick(pairs);
      return {
        mode: 'comp10',
        initialValue: p.start,
        target: p.start + p.add,
        prompt: `Սորոբանի վրա ունես ${p.start}։ Ավելացրու ${p.add}՝ 10-ի լրացումով (${p.rule})։`,
        hint: `Բարձրացրու տասնավորի 1 ուլունքը (+10) և հանիր ընկերոջը միավորից։`,
        explanation: `${p.start} + ${p.add} = ${p.start + p.add} (${p.rule})։`
      };
    }

    if (mode === 'calc') {
      const a = randInt(2, Math.min(45, maxNum - 5));
      const b = randInt(2, Math.min(35, maxNum - a));
      const isAdd = Math.random() < 0.65 || a < 10;
      const target = isAdd ? a + b : a - Math.min(b, a - 1);
      const usedB = isAdd ? b : Math.min(b, a - 1);
      return {
        mode: 'calc',
        initialValue: a,
        target,
        prompt: `Սորոբանի վրա կազմված է ${a}։ Կատարիր գործողությունը՝ ${isAdd ? '+' : '-'} ${usedB}`,
        hint: `Թիվը պետք է դառնա ${isAdd ? 'մեծ' : 'փոքր'}։ Աշխատիր տասնավորներով և միավորներով։`,
        explanation: `${a} ${isAdd ? '+' : '-'} ${usedB} = ${target}։`
      };
    }

    const target = randInt(1, maxNum);
    return {
      mode,
      initialValue: 0,
      target,
      prompt: `Կազմիր ${target} թիվը Սորոբանի ուլունքների օգնությամբ։`,
      hint: 'Վերևի կարմիր ուլունքը հավասար է 5-ի, իսկ ներքևի յուրաքանչյուր դեղին ուլունքը՝ 1-ի։',
      explanation: `${target} թիվը Սորոբանի վրա կազմվում է համապատասխան կարգերի ուլունքներով։`
    };
  }

  // ==================== 5. MEMORY & ATTENTION ====================
  function genMemorySequence(opts) {
    const { ageGroup, level = 1 } = opts;
    const len = ageGroup === '6-7' ? Math.min(5, 2 + level) : Math.min(7, 3 + level);
    const maxNum = ageGroup === '6-7' ? 15 : 50;
    const seq = [];
    for (let i = 0; i < len; i++) {
      seq.push(randInt(1, maxNum));
    }
    return {
      seq,
      showMs: ageGroup === '6-7' ? 3200 : 2600
    };
  }

  function genMemoryPairs(opts) {
    const { ageGroup } = opts;
    const items67 = [
      { left: '🍎🍎', right: '2', key: 'p1' },
      { left: '⭐⭐⭐', right: '3', key: 'p2' },
      { left: '2 + 2', right: '4', key: 'p3' },
      { left: '5 - 1', right: '4 ', key: 'p4_fix' }, // keep unique right values!
    ];
    // Generate guaranteed unique values for 6 pairs
    const usedVals = new Set();
    const pairs = [];
    const emojis = ['🍎', '⭐', '🌸', '🎈', '🐥', '🍓'];
    let tries = 0;
    while (pairs.length < 6 && tries < 80) {
      tries++;
      const a = randInt(1, ageGroup === '6-7' ? 8 : 15);
      const b = randInt(1, ageGroup === '6-7' ? 7 : 12);
      const val = a + b;
      if (usedVals.has(val)) continue;
      usedVals.add(val);
      const key = 'pair_' + pairs.length;
      if (ageGroup === '6-7' && val <= 6 && Math.random() < 0.4) {
        const em = emojis[pairs.length % emojis.length];
        pairs.push({ id: key + 'a', pairKey: key, label: em.repeat(val) });
      } else {
        pairs.push({ id: key + 'a', pairKey: key, label: `${a} + ${b}` });
      }
      pairs.push({ id: key + 'b', pairKey: key, label: `${val}` });
    }
    return shuffle(pairs);
  }

  function genAttentionGrid(opts) {
    const { ageGroup } = opts;
    const ruleType = pick(['even', 'greater', 'multiple']);
    let title = '';
    let testFn = null;
    if (ruleType === 'even') {
      title = 'Գտիր և սեղմիր միայն ԶՈՒՅԳ թվերը։';
      testFn = (n) => n % 2 === 0;
    } else if (ruleType === 'greater') {
      const thresh = ageGroup === '6-7' ? 10 : 30;
      title = `Գտիր և սեղմիր ${thresh}-ից ՄԵԾ բոլոր թվերը։`;
      testFn = (n) => n > thresh;
    } else {
      const m = ageGroup === '6-7' ? 5 : pick([3, 5]);
      title = `Գտիր և սեղմիր ${m}-ի բաժանվող թվերը։`;
      testFn = (n) => n % m === 0;
    }

    const numbers = [];
    const maxN = ageGroup === '6-7' ? 20 : 60;
    let targetCount = 0;
    for (let i = 0; i < 12; i++) {
      let n = randInt(1, maxN);
      if (i < 4 && !testFn(n)) {
        // guarantee at least 4 targets
        while (!testFn(n)) n = randInt(1, maxN);
      }
      const isTarget = testFn(n);
      if (isTarget) targetCount++;
      numbers.push({ id: i, val: n, isTarget, found: false });
    }
    return { title, numbers: shuffle(numbers), targetCount };
  }

  // ==================== 6. MISSING NUMBER ====================
  function genMissingNumber(opts) {
    const { ageGroup, level = 1 } = opts;
    const useSequence = Math.random() < 0.6;

    if (useSequence) {
      const len = 5;
      const missingIdx = randInt(1, len - 2);
      let step = ageGroup === '6-7' ? pick([1, 2, 5]) : pick([2, 3, 4, 5, 6, 10]);
      if (level >= 3 && ageGroup === '8-10' && Math.random() < 0.35) {
        step = -pick([2, 3, 5, 10]);
      }
      const start = step > 0
        ? randInt(1, ageGroup === '6-7' ? 8 : 25)
        : randInt(30, 80);

      const seq = [];
      for (let i = 0; i < len; i++) {
        seq.push(start + i * step);
      }
      const answer = seq[missingIdx];
      const displaySeq = seq.map((v, idx) => (idx === missingIdx ? '?' : v)).join(', ');
      const dirText = step > 0 ? `ավելանում է ${step}-ով` : `նվազում է ${Math.abs(step)}-ով`;

      return {
        display: displaySeq,
        answer,
        options: buildOptions(answer, 4, 0, Math.max(4, Math.abs(step) * 2)),
        hint: `Ուշադիր նայիր հարևան թվերին՝ յուրաքանչյուր հաջորդ թիվը ${dirText}։`,
        explanation: `Օրինաչափությունը ${step > 0 ? '+' + step : step} է, ուստի բաց թողնված թիվը ${answer} է։`
      };
    }

    // Missing operand equation
    if (ageGroup === '6-7') {
      const a = randInt(2, level <= 2 ? 7 : 12);
      const b = randInt(2, level <= 2 ? 5 : 10);
      const sum = a + b;
      const hideFirst = Math.random() < 0.5;
      const answer = hideFirst ? a : b;
      const display = hideFirst ? `? + ${b} = ${sum}` : `${a} + ? = ${sum}`;
      return {
        display,
        answer,
        options: buildOptions(answer, 4, 1, 5),
        hint: `Մտածիր՝ ի՞նչ թիվ պետք է ավելացնել, որ ստացվի ${sum} (${sum} - ${hideFirst ? b : a})։`,
        explanation: `${sum} - ${hideFirst ? b : a} = ${answer}։`
      };
    }

    const isMul = level >= 2 && Math.random() < 0.45;
    if (isMul) {
      const a = randInt(2, 9);
      const b = randInt(2, 9);
      const prod = a * b;
      return {
        display: `${a} × ? = ${prod}`,
        answer: b,
        options: buildOptions(b, 4, 1, 5),
        hint: `${prod}-ը բաժանիր ${a}-ի։`,
        explanation: `${a} × ${b} = ${prod}, ուստի պատասխանը ${b} է։`
      };
    }

    const a = randInt(12, 45);
    const b = randInt(10, 40);
    const sum = a + b;
    return {
      display: `? + ${b} = ${sum}`,
      answer: a,
      options: buildOptions(a, 4, 1, 10),
      hint: `Ընդհանուր գումարից (${sum}) հանիր ${b}-ը։`,
      explanation: `${sum} - ${b} = ${a}։`
    };
  }

  // ==================== 7. MATH MAZE ====================
  function genMathMaze(opts) {
    const size = 4;
    // Generate monotonic guaranteed path from (0,0) to (3,3)
    const path = [{ r: 0, c: 0 }];
    let r = 0, c = 0;
    while (r < size - 1 || c < size - 1) {
      if (r === size - 1) c++;
      else if (c === size - 1) r++;
      else if (Math.random() < 0.5) r++;
      else c++;
      path.push({ r, c });
    }

    const grid = Array.from({ length: size }, (_, rr) =>
      Array.from({ length: size }, (_, cc) => ({
        r: rr,
        c: cc,
        isWall: Math.random() < 0.32,
        isPath: false
      }))
    );

    path.forEach((p) => {
      grid[p.r][p.c].isWall = false;
      grid[p.r][p.c].isPath = true;
    });

    // For each step on path (from index 0 to path.length - 2), generate a math gate question
    const gates = [];
    for (let i = 0; i < path.length - 1; i++) {
      const q = genFastCalc({ ...opts, difficulty: 'medium' });
      gates.push({
        nextCell: path[i + 1],
        question: q.display,
        answer: q.answer,
        hint: q.hint
      });
    }

    return { size, grid, path, gates };
  }

  // ==================== 8. TRAIN WAGONS ====================
  function genTrainWagons(opts) {
    const { ageGroup, level = 1 } = opts;
    const count = ageGroup === '6-7' ? 4 : level >= 3 ? 5 : 4;
    const ascending = Math.random() < 0.7;
    const usedVals = new Set();
    const wagons = [];

    let tries = 0;
    while (wagons.length < count && tries < 100) {
      tries++;
      let label = '';
      let val = 0;
      if (ageGroup === '6-7') {
        if (level === 1) {
          val = randInt(1, 18);
          label = String(val);
        } else {
          const a = randInt(1, 10);
          const b = randInt(1, 9);
          val = a + b;
          label = `${a} + ${b}`;
        }
      } else {
        if (Math.random() < 0.5) {
          const a = randInt(8, 35);
          const b = randInt(4, 25);
          val = a + b;
          label = `${a} + ${b}`;
        } else {
          const a = randInt(2, 9);
          const b = randInt(2, 9);
          val = a * b;
          label = `${a} × ${b}`;
        }
      }
      if (!usedVals.has(val)) {
        usedVals.add(val);
        wagons.push({ id: 'w_' + wagons.length, label, val });
      }
    }

    const sortedVals = wagons.map((w) => w.val).sort((a, b) => (ascending ? a - b : b - a));
    let shuffled = shuffle(wagons);
    // Avoid starting already sorted
    if (shuffled.every((w, idx) => w.val === sortedVals[idx])) {
      shuffled = [shuffled[1], shuffled[0], ...shuffled.slice(2)];
    }

    return {
      ascending,
      instruction: ascending
        ? 'Դասավորիր վագոնները ԱՃՄԱՆ կարգով (ամենափոքրից դեպի ամենամեծը)։'
        : 'Դասավորիր վագոնները ՆՎԱԶՄԱՆ կարգով (ամենամեծից դեպի ամենափոքրը)։',
      wagons: shuffled,
      sortedVals
    };
  }

  // ==================== 9. MATH SHOP ====================
  function genMathShop(opts) {
    const { ageGroup } = opts;
    const catalog = [
      { name: 'Խնձոր', icon: '🍎' },
      { name: 'Բանան', icon: '🍌' },
      { name: 'Կեքս', icon: '🧁' },
      { name: 'Գիրք', icon: '📚' },
      { name: 'Արջուկ', icon: '🧸' },
      { name: 'Գնդակ', icon: '⚽' },
      { name: 'Մատիտ', icon: '✏️' },
      { name: 'Պաղպաղակ', icon: '🍦' }
    ];

    const coins = ageGroup === '6-7' ? [1, 2, 5, 10] : [10, 20, 50, 100, 200];
    const items = shuffle(catalog).slice(0, 2).map((item) => {
      const price = ageGroup === '6-7'
        ? randInt(2, 9)
        : pick([20, 30, 40, 50, 60, 70, 80, 100, 120, 150, 200]);
      return { ...item, price };
    });

    const total = items[0].price + items[1].price;
    const isChangeMode = Math.random() < 0.45;

    if (isChangeMode) {
      const paid = ageGroup === '6-7'
        ? (total <= 10 ? 10 : 20)
        : (total <= 200 ? 200 : 500);
      const change = paid - total;
      return {
        mode: 'change',
        items,
        total,
        paid,
        answer: change,
        coins,
        options: buildOptions(change, 4, 0, ageGroup === '6-7' ? 4 : 40),
        prompt: `Գնեցիր ${items[0].name} (${items[0].price}) և ${items[1].name} (${items[1].price})։ Վճարեցիր ${paid} դրամ։ Որքա՞ն մնացորդ պետք է ստանաս։`,
        hint: `Նախ գումարիր երկու ապրանքի գինը (${items[0].price} + ${items[1].price} = ${total}), հետո հանիր ${paid}-ից։`,
        explanation: `Ընդհանուր արժեքը ${total} է, ուստի մնացորդը ${paid} - ${total} = ${change} դրամ է։`
      };
    }

    return {
      mode: 'pay',
      items,
      total,
      answer: total,
      coins,
      prompt: `Հավաքիր ճիշտ գումարը մետաղադրամներով՝ ${items[0].name} (${items[0].price}) և ${items[1].name} (${items[1].price}) գնելու համար։`,
      hint: `Գումարիր ${items[0].price} + ${items[1].price} և սեղմիր մետաղադրամների վրա, մինչև հավաքվի ${total}։`,
      explanation: `${items[0].price} + ${items[1].price} = ${total} դրամ։`
    };
  }

  // ==================== 10. FIND MISTAKE ====================
  function genFindMistake(opts) {
    const cards = [];
    const mistakeIdx = randInt(0, 2);

    for (let i = 0; i < 3; i++) {
      const q = genFastCalc({ ...opts, difficulty: 'medium' });
      const exprBase = q.display.replace(' = ?', '');
      if (i === mistakeIdx) {
        const offset = pick([-2, -1, 1, 2, 3]);
        const wrongVal = Math.max(0, q.answer + offset === q.answer ? q.answer + 1 : q.answer + offset);
        cards.push({
          id: i,
          text: `${exprBase} = ${wrongVal}`,
          isWrong: true,
          correctAnswer: q.answer,
          exprBase,
          explanation: `${exprBase} = ${q.answer}, ոչ թե ${wrongVal}։`
        });
      } else {
        cards.push({
          id: i,
          text: `${exprBase} = ${q.answer}`,
          isWrong: false,
          correctAnswer: q.answer
        });
      }
    }

    return {
      cards,
      wrongCard: cards[mistakeIdx]
    };
  }

  // ==================== 11. MATH REACTION ====================
  function genMathReaction(opts) {
    const q = genFastCalc({ ...opts, difficulty: 'medium' });
    const exprBase = q.display.replace(' = ?', '');
    const isTrue = Math.random() < 0.52;
    let shown = q.answer;
    if (!isTrue) {
      const delta = pick([-3, -2, -1, 1, 2, 3]);
      shown = Math.max(0, q.answer + delta);
      if (shown === q.answer) shown = q.answer + 1;
    }
    return {
      statement: `${exprBase} = ${shown}`,
      isTrue,
      realAnswer: q.answer,
      explanation: `${exprBase} = ${q.answer}։`
    };
  }

  // ==================== 12. MATH RIDDLES ====================
  function genRiddle(opts) {
    const { ageGroup } = opts;
    const type = pick(['picture_eq', 'shapes', 'animals', 'word']);

    if (type === 'picture_eq') {
      const fruits = shuffle(['🍎', '🍌', '🍓', '🍊', '🍇', '🍉']);
      const f1 = fruits[0], f2 = fruits[1];
      const v1 = randInt(2, ageGroup === '6-7' ? 7 : 15);
      const v2 = randInt(2, ageGroup === '6-7' ? 8 : 18);
      const sum1 = v1 + v1;
      const sum2 = v1 + v2;

      return {
        visualLines: [
          `${f1} + ${f1} = ${sum1}`,
          `${f1} + ${f2} = ${sum2}`,
          `${f2} = ?`
        ],
        prompt: `Գտիր ${f2}-ի արժեքը։`,
        answer: v2,
        options: buildOptions(v2, 4, 1, 5),
        hint: `Առաջին տողից գտիր ${f1}-ը (${sum1}-ի կեսը ${v1} է), հետո հաշվիր ${f2}-ը։`,
        explanation: `${f1} = ${v1}, ուրեմն ${v1} + ${f2} = ${sum2}, այսինքն ${f2} = ${v2}։`
      };
    }

    if (type === 'shapes') {
      if (ageGroup === '6-7') {
        const shapes = [
          { icon: '🔺', name: 'եռանկյուն', sides: 3 },
          { icon: '🟦', name: 'քառակուսի', sides: 4 },
          { icon: '⬟', name: 'հնգանկյուն', sides: 5 }
        ];
        const s = pick(shapes);
        const count = randInt(2, 4);
        const total = s.sides * count;
        return {
          visualLines: [s.icon.repeat(count)],
          prompt: `Մեկ ${s.name}ն ունի ${s.sides} կողմ։ Ընդամենը քանի՞ կողմ ունեն նկարի ${count} պատկերները միասին։`,
          answer: total,
          options: buildOptions(total, 4, 2, 5),
          hint: `${s.sides}-ը գումարիր ինքն իրեն ${count} անգամ։`,
          explanation: `${count} × ${s.sides} = ${total} կողմ։`
        };
      } else {
        const side = randInt(3, 12);
        const isTriangle = Math.random() < 0.5;
        const sides = isTriangle ? 3 : 4;
        const perim = side * sides;
        return {
          visualLines: [isTriangle ? `🔺 Կողմը = ${side} սմ` : `🟦 Կողմը = ${side} սմ`],
          prompt: `${isTriangle ? 'Հավասարակողմ եռանկյան' : 'Քառակուսու'} յուրաքանչյուր կողմը ${side} սմ է։ Որքա՞ն է նրա պարագիծը։`,
          answer: perim,
          options: buildOptions(perim, 4, 4, 8),
          hint: `Պարագիծը բոլոր ${sides} կողմերի գումարն է։`,
          explanation: `${sides} × ${side} = ${perim} սմ։`
        };
      }
    }

    if (type === 'animals') {
      const animals = [
        { icon: '🐥', name: 'ճուտիկ', legs: 2 },
        { icon: '🐱', name: 'կատու', legs: 4 },
        { icon: '🐞', name: 'զատիկ', legs: 6 }
      ];
      const a = ageGroup === '6-7' ? pick(animals.slice(0, 2)) : pick(animals);
      const count = randInt(2, ageGroup === '6-7' ? 4 : 6);
      const extra = ageGroup === '8-10' ? randInt(1, 3) : 0;
      const b = animals[0]; // chicks (2 legs)
      const totalLegs = a.legs * count + (extra > 0 ? b.legs * extra : 0);
      const prompt = extra > 0
        ? `Բակում կան ${count} ${a.name} (${a.legs} ոտք) և ${extra} ${b.name} (${b.legs} ոտք)։ Ընդամենը քանի՞ ոտք կա բակում։`
        : `Բակում զբոսնում են ${count} ${a.name}։ Քանի՞ ոտք ունեն նրանք միասին (յուրաքանչյուրը՝ ${a.legs} ոտք)։`;

      return {
        visualLines: [a.icon.repeat(count) + (extra > 0 ? '  ' + b.icon.repeat(extra) : '')],
        prompt,
        answer: totalLegs,
        options: buildOptions(totalLegs, 4, 2, 6),
        hint: `Հաշվիր յուրաքանչյուր կենդանու ոտքերը և գումարիր։`,
        explanation: extra > 0
          ? `${count}×${a.legs} + ${extra}×${b.legs} = ${totalLegs} ոտք։`
          : `${count} × ${a.legs} = ${totalLegs} ոտք։`
      };
    }

    // Dynamic word riddle
    if (ageGroup === '6-7') {
      const a = randInt(3, 9);
      const more = randInt(2, 6);
      const total = a + (a + more);
      return {
        visualLines: ['🍓 ' + '❓'],
        prompt: `Անին ունի ${a} ելակ, իսկ Հայկը՝ ${more}-ով ավելի։ Քանի՞ ելակ ունեն երեխաները միասին։`,
        answer: total,
        options: buildOptions(total, 4, 4, 6),
        hint: `Նախ գտիր՝ քանի ելակ ունի Հայկը (${a} + ${more}), ապա գումարիր Անիի ելակներին։`,
        explanation: `Հայկը ունի ${a + more} ելակ, միասին՝ ${a} + ${a + more} = ${total}։`
      };
    } else {
      const buses = randInt(3, 6);
      const seats = randInt(4, 9);
      const left = randInt(2, 5);
      const ans = buses * seats - left;
      return {
        visualLines: ['🚌 '.repeat(buses)],
        prompt: `${buses} ավտոբուսներից յուրաքանչյուրում կար ${seats} ուղևոր։ Կանգառում իջավ ${left} ուղևոր։ Քանի՞ ուղևոր մնաց։`,
        answer: ans,
        options: buildOptions(ans, 4, 2, 8),
        hint: `Նախ բազմապատկիր ${buses} × ${seats}, հետո հանիր ${left}։`,
        explanation: `${buses} × ${seats} = ${buses * seats}, և ${buses * seats} - ${left} = ${ans} ուղևոր։`
      };
    }
  }

  // ==================== SESSION BUILDER (10-20 unique tasks) ====================
  function buildSession(gameId, count = 10, extraOpts = {}) {
    const profile = window.MathWorld.Storage.getActiveProfile();
    const gameMeta = window.MathWorld.Data.GAMES.find((g) => g.id === gameId);
    const skillKey = gameMeta ? gameMeta.skill : 'calculation';
    const effDiff = resolveEffectiveDifficulty(profile, extraOpts.difficulty || profile.preferredDifficulty, skillKey);

    const opts = {
      ageGroup: extraOpts.ageGroup || profile.ageGroup,
      level: extraOpts.level || profile.selectedLevel || 1,
      difficulty: effDiff
    };

    const usedKeys = new Set();
    const tasks = [];
    let safety = 0;

    while (tasks.length < count && safety < count * 12) {
      safety++;
      let task = null;
      if (gameId === 'fast-calc') task = genFastCalc(opts);
      else if (gameId === 'number-chain') task = genNumberChain(opts);
      else if (gameId === 'missing-number') task = genMissingNumber(opts);
      else if (gameId === 'train-wagons') task = genTrainWagons(opts);
      else if (gameId === 'math-shop') task = genMathShop(opts);
      else if (gameId === 'find-mistake') task = genFindMistake(opts);
      else if (gameId === 'math-reaction') task = genMathReaction(opts);
      else if (gameId === 'riddles') task = genRiddle(opts);

      if (!task) break;
      const key = JSON.stringify(task.display || task.statement || task.prompt || task.instruction || tasks.length);
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        tasks.push(task);
      }
    }

    return { tasks, opts, skillKey };
  }

  window.MathWorld.Generator = {
    genFastCalc,
    genFlashAnzan,
    genNumberChain,
    genSorobanTask,
    genMemorySequence,
    genMemoryPairs,
    genAttentionGrid,
    genMissingNumber,
    genMathMaze,
    genTrainWagons,
    genMathShop,
    genFindMistake,
    genMathReaction,
    genRiddle,
    buildSession
  };
})();
