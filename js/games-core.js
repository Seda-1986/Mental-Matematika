(function () {
  window.MathWorld = window.MathWorld || {};

  function showSessionSummary(container, opts) {
    const { gameId, gameTitle, correct, total, level, onReplay, onDailyNext } = opts;
    const { Storage, Sound, Mascot } = window.MathWorld;
    const res = Storage.completeSession(gameId, correct, total, level);
    const p = Storage.getActiveProfile();

    Sound.playFanfare();
    if (res.accuracy >= 70) Mascot.burstConfetti(42);
    if (window.MathWorld.App && window.MathWorld.App.refreshHeader) {
      window.MathWorld.App.refreshHeader();
    }

    const msg = res.accuracy >= 90
      ? 'Փայլուն արդյունք։ Դու անհավանական ես։'
      : res.accuracy >= 70
      ? 'Հրաշալի է։ Մակարդակի հմտությունները հաջողությամբ յուրացված են։'
      : 'Լավ փորձ էր։ Կրկնիր ևս մեկ անգամ՝ ավելի շատ աստղ հավաքելու համար։';

    const levelBanner = res.unlockedNewLevel
      ? `<div class="feedback-banner feedback-ok" style="margin-bottom:14px;">🎉 Շնորհավորում ենք։ Բացվեց նոր <strong>Մակարդակ ${res.unlockedNewLevel}</strong>-ը։</div>`
      : '';

    const bestBanner = res.isNewBest
      ? `<div class="feedback-banner" style="background:#EDE9FE;border:2px solid #8B5CF6;color:#4C1D95;margin-bottom:14px;">🏆 Նոր անձնական ռեկորդ («Մրցիր ինքդ քեզ հետ»)։</div>`
      : '';

    const medalsHtml = res.newMedals.length > 0
      ? `<div class="feedback-banner" style="background:#FEF3C7;border:2px solid #F59E0B;color:#78350F;margin-bottom:14px;">
          🎖️ Նոր մեդալ(ներ)՝ ${res.newMedals.map((m) => `${m.icon} ${m.title}`).join(', ')}
         </div>`
      : '';

    container.innerHTML = `
      <div class="game-arena page-enter" style="text-align:center;max-width:680px;margin:0 auto;">
        <div style="margin:6px auto 10px;">${Mascot.renderMascotSVG(p.avatarId, 120, 'cheering')}</div>
        <h2 style="font-size:1.75rem;font-weight:900;margin-bottom:6px;">${gameTitle} — Ամփոփում</h2>
        <p style="color:var(--text-muted);font-weight:700;margin-bottom:18px;">${msg}</p>
        ${levelBanner}
        ${bestBanner}
        ${medalsHtml}
        <div class="grid-3" style="margin-bottom:22px;">
          <div class="stat-card" style="justify-content:center;flex-direction:column;">
            <div class="stat-val" style="color:var(--green);">${correct} / ${total}</div>
            <div class="stat-lbl">Ճիշտ պատասխան</div>
          </div>
          <div class="stat-card" style="justify-content:center;flex-direction:column;">
            <div class="stat-val" style="color:var(--blue);">${res.accuracy}%</div>
            <div class="stat-lbl">Ճշգրտություն</div>
          </div>
          <div class="stat-card" style="justify-content:center;flex-direction:column;">
            <div class="stat-val" style="color:var(--yellow-dark);">+${res.earnedStars} ⭐</div>
            <div class="stat-lbl">Ստացած աստղեր</div>
          </div>
        </div>
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          ${onDailyNext ? `<button class="btn btn-hero" id="summary-daily-next">Անցնել մարզման հաջորդ փուլին ➡️</button>` : ''}
          <button class="btn btn-primary" id="summary-replay">🔄 Խաղալ նոր առաջադրանքներ</button>
          <button class="btn btn-soft" data-nav="logic-hub">🎮 Բոլոր խաղերը</button>
          <button class="btn btn-soft" data-nav="home">🏠 Գլխավոր</button>
        </div>
      </div>
    `;

    if (onDailyNext) {
      document.getElementById('summary-daily-next').onclick = onDailyNext;
    }
    document.getElementById('summary-replay').onclick = onReplay;
  }

  // ==================== STANDARD QUESTION RUNNER (Fast Calc, Chain, Missing Number) ====================
  function mountStandardGame(container, gameId, config = {}) {
    const { Generator, Storage, Sound, Mascot, Data } = window.MathWorld;
    const gameMeta = Data.GAMES.find((g) => g.id === gameId);
    const p = Storage.getActiveProfile();

    let difficulty = config.difficulty || 'medium';
    let totalCount = config.count || 10;
    let inputMode = config.inputMode || 'choice'; // 'choice' | 'type'
    let beatMode = !!config.beatMode;

    function startSession() {
      const session = Generator.buildSession(gameId, totalCount, {
        difficulty,
        level: config.level || p.selectedLevel
      });
      let idx = 0;
      let correctCount = 0;
      let firstTryCorrect = true;

      function renderTask() {
        if (idx >= session.tasks.length) {
          showSessionSummary(container, {
            gameId,
            gameTitle: gameMeta.title,
            correct: correctCount,
            total: session.tasks.length,
            level: session.opts.level,
            onReplay: startSession,
            onDailyNext: config.onDailyNext
          });
          return;
        }

        firstTryCorrect = true;
        const task = session.tasks[idx];
        const pct = Math.round((idx / session.tasks.length) * 100);
        const personalBest = p.personalBests[gameId];

        let stageVisual = '';
        if (gameId === 'number-chain') {
          stageVisual = `
            <div class="chain-row">
              <span class="chain-node start">${task.start}</span>
              ${task.nodes.map((n) => `<span class="chain-arrow">→</span><span class="chain-node">${n.op}${n.val}</span>`).join('')}
              <span class="chain-arrow">=</span>
              <span class="chain-node target">?</span>
            </div>
          `;
        } else {
          stageVisual = `<div class="math-expression-big">${task.display}</div>`;
          if (task.prompt) {
            stageVisual = `<p style="font-size:1.15rem;font-weight:800;margin-bottom:8px;">${task.prompt}</p>` + stageVisual;
          }
        }

        const answerUI = inputMode === 'type' && task.type !== 'choice'
          ? `
            <form id="type-ans-form" class="answer-input-row">
              <input type="number" id="type-ans-input" class="math-input" placeholder="?" autocomplete="off" required />
              <button type="submit" class="btn btn-primary">Ստուգել ✓</button>
            </form>
          `
          : `
            <div class="options-grid">
              ${task.options.map((opt) => `<button class="option-btn" data-val="${opt}">${opt}</button>`).join('')}
            </div>
          `;

        container.innerHTML = `
          <div class="game-arena page-enter">
            <div class="arena-topbar">
              <div>
                <h2 style="font-size:1.3rem;font-weight:900;">${gameMeta.icon} ${gameMeta.title}</h2>
                <small style="color:var(--text-muted);font-weight:700;">
                  Խումբ ${p.ageGroup} • Մակարդակ ${session.opts.level}
                  ${beatMode && personalBest ? ` • 🏆 Ռեկորդ՝ ${personalBest.bestAccuracy}%` : ''}
                </small>
              </div>
              <div class="arena-progress-wrap">
                <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:800;margin-bottom:4px;">
                  <span>Առաջադրանք ${idx + 1} / ${session.tasks.length}</span>
                  <span>Ճիշտ՝ ${correctCount}</span>
                </div>
                <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${gameId === 'fast-calc' ? `
                  <select id="fc-diff-sel" class="input-control" style="padding:6px 10px;font-size:0.85rem;">
                    <option value="easy" ${difficulty === 'easy' ? 'selected' : ''}>Հեշտ</option>
                    <option value="medium" ${difficulty === 'medium' ? 'selected' : ''}>Միջին</option>
                    <option value="hard" ${difficulty === 'hard' ? 'selected' : ''}>Բարդ</option>
                  </select>
                  <button class="btn btn-soft btn-sm" id="toggle-input-mode">${inputMode === 'choice' ? '⌨️ Մուտքագրում' : '🔘 Ընտրություն'}</button>
                ` : ''}
                <button class="btn btn-soft btn-sm" id="hint-btn">💡 Հուշում</button>
              </div>
            </div>

            <div class="arena-instruction">
              <span>${Mascot.renderMascotSVG(p.avatarId, 44, 'happy')}</span>
              <span>${gameId === 'missing-number' ? 'Գտիր բաց թողնված թիվը և լրացրու օրինաչափությունը։' : gameId === 'number-chain' ? 'Հետևիր գործողությունների շղթային ձախից աջ և գտիր արդյունքը։' : 'Հաշվիր մտքում և ընտրիր կամ գրիր ճիշտ պատասխանը։'}</span>
            </div>

            <div class="question-stage">
              ${stageVisual}
              ${answerUI}
              <div id="feedback-area"></div>
            </div>
          </div>
        `;

        if (gameId === 'fast-calc') {
          document.getElementById('fc-diff-sel').onchange = (e) => {
            difficulty = e.target.value;
            startSession();
          };
          document.getElementById('toggle-input-mode').onclick = () => {
            inputMode = inputMode === 'choice' ? 'type' : 'choice';
            renderTask();
          };
        }

        document.getElementById('hint-btn').onclick = () => {
          Sound.playClick();
          document.getElementById('feedback-area').innerHTML = `
            <div class="feedback-banner feedback-hint">💡 Հուշում․ ${task.hint}</div>
          `;
        };

        function handleAnswer(val, btnEl) {
          const isOk = Number(val) === Number(task.answer);
          const fb = document.getElementById('feedback-area');
          if (isOk) {
            Sound.playCorrect();
            if (btnEl) btnEl.classList.add('correct');
            if (firstTryCorrect) correctCount++;
            Storage.recordAnswer(session.skillKey, firstTryCorrect, firstTryCorrect ? 15 : 5);
            if (window.MathWorld.App) window.MathWorld.App.refreshHeader();
            Mascot.burstConfetti(14);
            const praise = Data.PRAISE_MESSAGES[Math.floor(Math.random() * Data.PRAISE_MESSAGES.length)];
            fb.innerHTML = `
              <div class="feedback-banner feedback-ok">
                ⭐ ${praise} (${task.explanation})
                <button class="btn btn-green btn-sm" id="next-q-btn">Հաջորդը ➡️</button>
              </div>
            `;
            container.querySelectorAll('.option-btn').forEach((b) => (b.disabled = true));
            document.getElementById('next-q-btn').onclick = () => {
              idx++;
              renderTask();
            };
          } else {
            firstTryCorrect = false;
            Sound.playGentleHint();
            if (btnEl) {
              btnEl.classList.add('gentle-wrong');
              btnEl.disabled = true;
            }
            const gentle = Data.GENTLE_HINTS[Math.floor(Math.random() * Data.GENTLE_HINTS.length)];
            fb.innerHTML = `
              <div class="feedback-banner feedback-hint">
                💛 ${gentle} <br/>💡 <strong>Հուշում․</strong> ${task.hint}
              </div>
            `;
          }
        }

        if (inputMode === 'type' && task.type !== 'choice') {
          const inp = document.getElementById('type-ans-input');
          inp.focus();
          document.getElementById('type-ans-form').onsubmit = (e) => {
            e.preventDefault();
            handleAnswer(inp.value);
          };
        } else {
          container.querySelectorAll('.option-btn').forEach((btn) => {
            btn.onclick = () => handleAnswer(btn.dataset.val, btn);
          });
        }
      }

      renderTask();
    }

    startSession();
  }

  // ==================== 2. FLASH ANZAN ====================
  function mountFlashAnzan(container, config = {}) {
    const { Generator, Storage, Sound, Mascot, Data } = window.MathWorld;
    const p = Storage.getActiveProfile();

    let settings = {
      speedMs: p.ageGroup === '6-7' ? 1100 : 800,
      count: p.ageGroup === '6-7' ? 4 : 5,
      op: 'add', // 'add' | 'mixed'
      digits: 1,
      rounds: 10
    };

    let round = 0;
    let correct = 0;
    let activeTimers = [];

    function clearTimers() {
      activeTimers.forEach((t) => clearTimeout(t));
      activeTimers = [];
    }
    if (window.MathWorld.App && window.MathWorld.App.registerCleanup) {
      window.MathWorld.App.registerCleanup(clearTimers);
    }

    function renderSetup() {
      clearTimers();
      container.innerHTML = `
        <div class="game-arena page-enter">
          <div class="arena-topbar">
            <div>
              <h2 style="font-size:1.4rem;font-weight:900;">✨ Flash Anzan – Թվերի փայլատակում</h2>
              <small style="color:var(--text-muted);font-weight:700;">Մտապահիր էկրանին հայտնվող թվերը և հաշվիր մտքում</small>
            </div>
            <button class="btn btn-soft btn-sm" data-nav="logic-hub">← Վերադառնալ</button>
          </div>

          <div class="grid-2" style="margin-bottom:20px;">
            <div class="card" style="background:#F8FAFC;">
              <h3 style="margin-bottom:12px;">⚙️ Կարգավորումներ</h3>
              <div class="form-group">
                <label>Ցուցադրման արագություն</label>
                <select id="fa-speed" class="input-control">
                  <option value="1400" ${settings.speedMs === 1400 ? 'selected' : ''}>🐢 Դանդաղ (1.4 վրկ)</option>
                  <option value="1100" ${settings.speedMs === 1100 ? 'selected' : ''}>🚶 Հարմար (1.1 վրկ)</option>
                  <option value="800" ${settings.speedMs === 800 ? 'selected' : ''}>🏃 Արագ (0.8 վրկ)</option>
                  <option value="500" ${settings.speedMs === 500 ? 'selected' : ''}>⚡ Սուպեր արագ (0.5 վրկ)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Թվերի քանակը մեկ փուլում</label>
                <select id="fa-count" class="input-control">
                  <option value="3" ${settings.count === 3 ? 'selected' : ''}>3 թիվ</option>
                  <option value="4" ${settings.count === 4 ? 'selected' : ''}>4 թիվ</option>
                  <option value="5" ${settings.count === 5 ? 'selected' : ''}>5 թիվ</option>
                  <option value="7" ${settings.count === 7 ? 'selected' : ''}>7 թիվ</option>
                  <option value="10" ${settings.count === 10 ? 'selected' : ''}>10 թիվ</option>
                </select>
              </div>
            </div>
            <div class="card" style="background:#F8FAFC;">
              <h3 style="margin-bottom:12px;">🔢 Թվերի տեսակը</h3>
              <div class="form-group">
                <label>Գործողություններ</label>
                <select id="fa-op" class="input-control">
                  <option value="add" ${settings.op === 'add' ? 'selected' : ''}>➕ Միայն գումարում</option>
                  <option value="mixed" ${settings.op === 'mixed' ? 'selected' : ''}>➕➖ Գումարում և հանում</option>
                </select>
              </div>
              <div class="form-group">
                <label>Թվերի կարգը</label>
                <select id="fa-digits" class="input-control">
                  <option value="1" ${settings.digits === 1 ? 'selected' : ''}>Մեկանիշ (1–9)</option>
                  <option value="2" ${settings.digits === 2 ? 'selected' : ''}>Երկնիշ (10–49)</option>
                  <option value="3" ${settings.digits === 3 ? 'selected' : ''}>Եռանիշ (100–250)</option>
                </select>
              </div>
            </div>
          </div>

          <div style="text-align:center;">
            <button class="btn btn-hero" id="fa-start-btn">🚀 Սկսել փայլատակումը (10 փուլ)</button>
          </div>
        </div>
      `;

      document.getElementById('fa-start-btn').onclick = () => {
        settings.speedMs = Number(document.getElementById('fa-speed').value);
        settings.count = Number(document.getElementById('fa-count').value);
        settings.op = document.getElementById('fa-op').value;
        settings.digits = Number(document.getElementById('fa-digits').value);
        round = 0;
        correct = 0;
        runRound();
      };
    }

    function runRound() {
      clearTimers();
      if (round >= settings.rounds) {
        showSessionSummary(container, {
          gameId: 'flash-anzan',
          gameTitle: 'Flash Anzan – Թվերի փայլատակում',
          correct,
          total: settings.rounds,
          level: p.selectedLevel,
          onReplay: renderSetup,
          onDailyNext: config.onDailyNext
        });
        return;
      }

      // Gradually increase speed slightly on high rounds if child is doing well
      const roundData = Generator.genFlashAnzan(settings);
      let stepIdx = -1;

      container.innerHTML = `
        <div class="game-arena page-enter">
          <div class="arena-topbar">
            <h2 style="font-size:1.3rem;font-weight:900;">✨ Flash Anzan • Փուլ ${round + 1} / ${settings.rounds}</h2>
            <span class="chip chip-star">Ճիշտ՝ ${correct}</span>
          </div>
          <div class="flash-stage" id="fa-stage">
            <div style="font-size:1.6rem;font-weight:800;color:#93C5FD;">Ուշադիր պատրաստվիր... 3, 2, 1</div>
          </div>
          <div id="fa-answer-area" style="text-align:center;"></div>
        </div>
      `;

      const stage = document.getElementById('fa-stage');
      const ansArea = document.getElementById('fa-answer-area');

      function nextStep() {
        stepIdx++;
        if (stepIdx < roundData.steps.length) {
          const item = roundData.steps[stepIdx];
          Sound.playTick();
          const opDisplay = stepIdx === 0 ? '' : `<span class="flash-op-sign">${item.op}</span>`;
          stage.innerHTML = `<div class="flash-number">${opDisplay}${item.val}</div>`;
          // Brief blank gap between identical numbers so child notices every flash
          const gapTimer = setTimeout(() => {
            if (stage) stage.innerHTML = `<div style="color:#475569;font-size:2rem;">•</div>`;
          }, Math.max(200, settings.speedMs - 140));
          activeTimers.push(gapTimer);

          const t = setTimeout(nextStep, settings.speedMs);
          activeTimers.push(t);
        } else {
          stage.innerHTML = `<div style="font-size:2rem;font-weight:900;color:#34D399;">Որքա՞ն ստացվեց 🤔</div>`;
          ansArea.innerHTML = `
            <form id="fa-ans-form" class="answer-input-row">
              <input type="number" id="fa-ans-input" class="math-input" placeholder="?" required />
              <button type="submit" class="btn btn-primary">Ստուգել ✓</button>
              <button type="button" class="btn btn-soft" id="fa-replay-flash">🔁 Նորից տեսնել</button>
            </form>
            <div id="fa-fb"></div>
          `;
          const inp = document.getElementById('fa-ans-input');
          inp.focus();

          document.getElementById('fa-replay-flash').onclick = () => {
            stepIdx = -1;
            ansArea.innerHTML = '';
            stage.innerHTML = `<div style="font-size:1.4rem;color:#93C5FD;">Նորից ուշադիր...</div>`;
            activeTimers.push(setTimeout(nextStep, 600));
          };

          let triedWrong = false;
          document.getElementById('fa-ans-form').onsubmit = (e) => {
            e.preventDefault();
            const val = Number(inp.value);
            const fb = document.getElementById('fa-fb');
            if (val === roundData.answer) {
              Sound.playCorrect();
              if (!triedWrong) correct++;
              Storage.recordAnswer('mental_speed', !triedWrong, 20);
              if (window.MathWorld.App) window.MathWorld.App.refreshHeader();
              Mascot.burstConfetti(16);
              fb.innerHTML = `
                <div class="feedback-banner feedback-ok">
                  🌟 Հիանալի է։ ${roundData.explanation}
                  <button type="button" class="btn btn-green btn-sm" id="fa-next">Հաջորդ փուլը ➡️</button>
                </div>
              `;
              document.getElementById('fa-next').onclick = () => {
                round++;
                runRound();
              };
            } else {
              triedWrong = true;
              Sound.playGentleHint();
              fb.innerHTML = `
                <div class="feedback-banner feedback-hint">
                  💛 Շատ մոտ էիր։ Կարող ես սեղմել «Նորից տեսնել» կամ փորձել ևս մեկ անգամ։
                </div>
              `;
            }
          };
        }
      }

      activeTimers.push(setTimeout(nextStep, 800));
    }

    if (config.autoStart) {
      runRound();
    } else {
      renderSetup();
    }
  }

  // ==================== 4. SOROBAN WORLD (Real-time Interactive Abacus) ====================
  function mountSoroban(container, config = {}) {
    const { Generator, Storage, Sound, Mascot } = window.MathWorld;
    const p = Storage.getActiveProfile();
    const rodLabels = ['Հազ․', 'Հար․', 'Տասն․', 'Միավ․'];
    const rodMultipliers = [1000, 100, 10, 1];

    let mode = 'explore'; // 'explore' | 'make' | 'comp5' | 'comp10' | 'calc' | 'mental'
    let rods = [
      { heaven: false, earth: 0 },
      { heaven: false, earth: 0 },
      { heaven: false, earth: 0 },
      { heaven: false, earth: 0 }
    ];
    let currentTask = null;
    let taskIdx = 0;
    let correctCount = 0;
    const totalTasks = 10;

    function getValue() {
      return rods.reduce((acc, r, i) => acc + ((r.heaven ? 5 : 0) + r.earth) * rodMultipliers[i], 0);
    }

    function setValue(num) {
      const clamped = Math.max(0, Math.min(9999, Math.floor(num)));
      const digits = String(clamped).padStart(4, '0').split('').map(Number);
      rods = digits.map((d) => ({
        heaven: d >= 5,
        earth: d % 5
      }));
    }

    function loadNextTask() {
      if (mode === 'explore') {
        currentTask = null;
        setValue(0);
        render();
        return;
      }
      if (taskIdx >= totalTasks) {
        showSessionSummary(container, {
          gameId: 'soroban',
          gameTitle: 'Սորոբանի աշխարհ',
          correct: correctCount,
          total: totalTasks,
          level: p.selectedLevel,
          onReplay: () => {
            taskIdx = 0;
            correctCount = 0;
            loadNextTask();
          },
          onDailyNext: config.onDailyNext
        });
        return;
      }
      currentTask = Generator.genSorobanTask({ ageGroup: p.ageGroup, level: p.selectedLevel, mode });
      setValue(currentTask.initialValue || 0);
      render();
    }

    function render() {
      const val = getValue();
      const isMental = mode === 'mental';

      container.innerHTML = `
        <div class="game-arena page-enter">
          <div class="arena-topbar">
            <div>
              <h2 style="font-size:1.35rem;font-weight:900;">🧮 Սորոբանի աշխարհ</h2>
              <small style="color:var(--text-muted);font-weight:700;">Շարժիր ուլունքները և տես թիվը իրական ժամանակում</small>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-sm ${mode === 'explore' ? 'btn-primary' : 'btn-soft'}" data-smode="explore">🔍 Ազատ</button>
              <button class="btn btn-sm ${mode === 'make' ? 'btn-primary' : 'btn-soft'}" data-smode="make">🎯 Կազմիր թիվ</button>
              <button class="btn btn-sm ${mode === 'comp5' ? 'btn-primary' : 'btn-soft'}" data-smode="comp5">🖐️ 5-ի լրացում</button>
              <button class="btn btn-sm ${mode === 'comp10' ? 'btn-primary' : 'btn-soft'}" data-smode="comp10">🔟 10-ի լրացում</button>
              <button class="btn btn-sm ${mode === 'calc' ? 'btn-primary' : 'btn-soft'}" data-smode="calc">➕➖ Գործողություն</button>
              <button class="btn btn-sm ${mode === 'mental' ? 'btn-purple' : 'btn-soft'}" data-smode="mental">🧠 Մտապատկերային</button>
            </div>
          </div>

          <div class="arena-instruction">
            <span>${Mascot.renderMascotSVG(p.avatarId, 44, 'happy')}</span>
            <span>
              ${currentTask
                ? `<strong>Առաջադրանք ${taskIdx + 1}/${totalTasks}․</strong> ${currentTask.prompt}`
                : 'Կարմիր վերևի ուլունքը արժե <strong>5</strong>, իսկ դեղին ներքևի յուրաքանչյուր ուլունքը՝ <strong>1</strong>։ Սեղմիր ուլունքների վրա։'}
            </span>
          </div>

          <div class="soroban-wrapper">
            <div class="soroban-digit-readout">
              <span>Սորոբանի արժեքը՝</span>
              <strong style="font-size:2rem;color:var(--purple);" id="soroban-total-val">${isMental ? '👁️ Պատկերացրու' : val}</strong>
            </div>

            <div class="soroban-frame ${isMental ? 'mental-ghost' : ''}" id="soroban-frame">
              ${rods.map((rod, rIdx) => `
                <div class="soroban-rod">
                  <div class="soroban-rod-stick"></div>
                  <div class="soroban-heaven">
                    <div class="soroban-bead heaven-bead ${rod.heaven ? 'active' : ''}" data-rod="${rIdx}" data-type="heaven" title="Արժեք՝ 5 × ${rodMultipliers[rIdx]}"></div>
                  </div>
                  <div class="soroban-bar"><div class="soroban-bar-dot"></div></div>
                  <div class="soroban-earth">
                    ${[1, 2, 3, 4].map((bNum) => `
                      <div class="soroban-bead earth-bead ${rod.earth >= bNum ? 'active' : ''}" data-rod="${rIdx}" data-type="earth" data-num="${bNum}" title="Արժեք՝ 1 × ${rodMultipliers[rIdx]}"></div>
                    `).join('')}
                  </div>
                  <div class="soroban-rod-label">${rodLabels[rIdx]} (${(rod.heaven ? 5 : 0) + rod.earth})</div>
                </div>
              `).join('')}
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
              <button class="btn btn-soft btn-sm" id="soroban-reset-btn">🔄 Զրոյացնել (0)</button>
              ${currentTask ? `<button class="btn btn-yellow btn-sm" id="soroban-hint-btn">💡 Հուշում</button>` : ''}
              ${currentTask ? `<button class="btn btn-green" id="soroban-check-btn">Ստուգել պատասխանը ✓</button>` : ''}
            </div>
            <div id="soroban-fb" style="width:100%;max-width:620px;"></div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-smode]').forEach((btn) => {
        btn.onclick = () => {
          Sound.playClick();
          mode = btn.dataset.smode;
          taskIdx = 0;
          correctCount = 0;
          loadNextTask();
        };
      });

      container.querySelectorAll('.soroban-bead').forEach((bead) => {
        bead.onclick = () => {
          Sound.playBead();
          const rIdx = Number(bead.dataset.rod);
          if (bead.dataset.type === 'heaven') {
            rods[rIdx].heaven = !rods[rIdx].heaven;
          } else {
            const num = Number(bead.dataset.num);
            if (rods[rIdx].earth >= num) {
              rods[rIdx].earth = num - 1;
            } else {
              rods[rIdx].earth = num;
            }
          }
          render();
        };
      });

      document.getElementById('soroban-reset-btn').onclick = () => {
        Sound.playClick();
        setValue(0);
        render();
      };

      if (currentTask) {
        document.getElementById('soroban-hint-btn').onclick = () => {
          document.getElementById('soroban-fb').innerHTML = `<div class="feedback-banner feedback-hint">💡 ${currentTask.hint}</div>`;
        };
        document.getElementById('soroban-check-btn').onclick = () => {
          const cur = getValue();
          const fb = document.getElementById('soroban-fb');
          if (cur === currentTask.target) {
            Sound.playCorrect();
            correctCount++;
            Storage.recordAnswer('soroban', true, 20);
            if (window.MathWorld.App) window.MathWorld.App.refreshHeader();
            Mascot.burstConfetti(16);
            fb.innerHTML = `
              <div class="feedback-banner feedback-ok">
                🎉 Հրաշալի է։ ${currentTask.explanation}
                <button class="btn btn-green btn-sm" id="soroban-next-btn">Հաջորդը ➡️</button>
              </div>
            `;
            document.getElementById('soroban-next-btn').onclick = () => {
              taskIdx++;
              loadNextTask();
            };
          } else {
            Sound.playGentleHint();
            Storage.recordAnswer('soroban', false, 0);
            fb.innerHTML = `
              <div class="feedback-banner feedback-hint">
                💛 Այժմ Սորոբանի վրա ${cur} է, իսկ մեզ պետք է ${currentTask.target}։ Փորձիր ևս մեկ անգամ։
              </div>
            `;
          }
        };
      }
    }

    render();
  }

  // ==================== 5. MEMORY & ATTENTION ====================
  function mountMemoryGame(container, config = {}) {
    const { Generator, Storage, Sound, Mascot } = window.MathWorld;
    const p = Storage.getActiveProfile();
    let subMode = config.initialSubMode || 'sequence'; // 'sequence' | 'pairs' | 'attention'
    let round = 0;
    let correct = 0;
    const totalRounds = 6;
    let timerId = null;

    function clearTimer() {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    }
    if (window.MathWorld.App && window.MathWorld.App.registerCleanup) {
      window.MathWorld.App.registerCleanup(clearTimer);
    }

    function renderModeTabs() {
      return `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm ${subMode === 'sequence' ? 'btn-primary' : 'btn-soft'}" data-mmode="sequence">🔢 Թվերի շարք</button>
          <button class="btn btn-sm ${subMode === 'pairs' ? 'btn-primary' : 'btn-soft'}" data-mmode="pairs">🃏 Նկար և թիվ</button>
          <button class="btn btn-sm ${subMode === 'attention' ? 'btn-primary' : 'btn-soft'}" data-mmode="attention">👀 Ուշադրություն</button>
        </div>
      `;
    }

    function bindTabs() {
      container.querySelectorAll('[data-mmode]').forEach((b) => {
        b.onclick = () => {
          clearTimer();
          Sound.playClick();
          subMode = b.dataset.mmode;
          round = 0;
          correct = 0;
          startMode();
        };
      });
    }

    function runSequenceMode() {
      clearTimer();
      if (round >= totalRounds) {
        showSessionSummary(container, {
          gameId: 'memory',
          gameTitle: 'Հիշողության մարզում',
          correct,
          total: totalRounds,
          level: p.selectedLevel,
          onReplay: () => { round = 0; correct = 0; runSequenceMode(); },
          onDailyNext: config.onDailyNext
        });
        return;
      }
      const data = Generator.genMemorySequence({ ageGroup: p.ageGroup, level: p.selectedLevel });
      let hidden = false;
      let userSeq = [];

      function draw() {
        container.innerHTML = `
          <div class="game-arena page-enter">
            <div class="arena-topbar">
              <div>
                <h2 style="font-size:1.3rem;font-weight:900;">🧠 Հիշողության և ուշադրության մարզում</h2>
                <small style="color:var(--text-muted);font-weight:700;">Փուլ ${round + 1} / ${totalRounds} • Ճիշտ՝ ${correct}</small>
              </div>
              ${renderModeTabs()}
            </div>

            <div class="arena-instruction">
              <span>${Mascot.renderMascotSVG(p.avatarId, 44, 'happy')}</span>
              <span>${hidden ? 'Այժմ վերականգնիր թվերի ճիշտ հերթականությունը։' : 'Ուշադիր նայիր և մտապահիր թվերի հաջորդականությունը...'}</span>
            </div>

            <div class="question-stage">
              <div class="seq-slots">
                ${data.seq.map((num, idx) =>
                  hidden
                    ? `<div class="seq-box ${userSeq[idx] !== undefined ? '' : 'blank'}">${userSeq[idx] !== undefined ? userSeq[idx] : '?'}</div>`
                    : `<div class="seq-box">${num}</div>`
                ).join('')}
              </div>

              ${hidden ? `
                <p style="font-weight:800;margin:12px 0 8px;">Ընտրիր թվերը ճիշտ հերթականությամբ՝</p>
                <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
                  ${[...data.seq].sort((a, b) => a - b).map((n) => `
                    <button class="option-btn mem-pick-btn" style="padding:12px 22px;" data-val="${n}">${n}</button>
                  `).join('')}
                </div>
                <div style="display:flex;justify-content:center;gap:10px;">
                  <button class="btn btn-soft btn-sm" id="mem-clear">↩️ Մաքրել</button>
                  <button class="btn btn-soft btn-sm" id="mem-peek">👁️ Կրկին տեսնել</button>
                </div>
              ` : '<p style="font-weight:800;color:var(--purple);">⏳ Մտապահիր...</p>'}
              <div id="mem-fb"></div>
            </div>
          </div>
        `;
        bindTabs();

        if (hidden) {
          document.getElementById('mem-clear').onclick = () => {
            userSeq = [];
            draw();
          };
          document.getElementById('mem-peek').onclick = () => {
            hidden = false;
            userSeq = [];
            draw();
            timerId = setTimeout(() => { hidden = true; draw(); }, 1800);
          };
          container.querySelectorAll('.mem-pick-btn').forEach((btn) => {
            btn.onclick = () => {
              Sound.playClick();
              if (userSeq.length < data.seq.length) {
                userSeq.push(Number(btn.dataset.val));
                draw();
                if (userSeq.length === data.seq.length) {
                  const ok = userSeq.every((v, i) => v === data.seq[i]);
                  const fb = document.getElementById('mem-fb');
                  if (ok) {
                    Sound.playCorrect();
                    correct++;
                    Storage.recordAnswer('memory', true, 20);
                    Mascot.burstConfetti(14);
                    fb.innerHTML = `<div class="feedback-banner feedback-ok">🌟 Բրավո։ Հիշեցիր բոլոր թվերը ճիշտ հերթականությամբ։ <button class="btn btn-green btn-sm" id="mem-next">Հաջորդը ➡️</button></div>`;
                    document.getElementById('mem-next').onclick = () => { round++; runSequenceMode(); };
                  } else {
                    Sound.playGentleHint();
                    Storage.recordAnswer('memory', false, 0);
                    fb.innerHTML = `<div class="feedback-banner feedback-hint">💛 Համարյա ստացվեց։ Ճիշտ շարքը՝ ${data.seq.join(', ')}։ <button class="btn btn-yellow btn-sm" id="mem-retry">Փորձել հաջորդը ➡️</button></div>`;
                    document.getElementById('mem-retry').onclick = () => { round++; runSequenceMode(); };
                  }
                }
              }
            };
          });
        }
      }

      draw();
      timerId = setTimeout(() => {
        hidden = true;
        draw();
      }, data.showMs);
    }

    function runPairsMode() {
      const cards = Generator.genMemoryPairs({ ageGroup: p.ageGroup });
      let flipped = [];
      let matchedKeys = new Set();
      let lock = false;

      function draw() {
        container.innerHTML = `
          <div class="game-arena page-enter">
            <div class="arena-topbar">
              <div>
                <h2 style="font-size:1.3rem;font-weight:900;">🃏 Նկարների և թվերի համադրում</h2>
                <small style="color:var(--text-muted);font-weight:700;">Գտիր համապատասխան զույգերը (${matchedKeys.size} / 6)</small>
              </div>
              ${renderModeTabs()}
            </div>
            <div class="memory-grid">
              ${cards.map((c, idx) => {
                const isOpen = flipped.includes(idx) || matchedKeys.has(c.pairKey);
                const isMatched = matchedKeys.has(c.pairKey);
                return `<button class="memory-card ${isOpen ? 'flipped' : ''} ${isMatched ? 'matched' : ''}" data-cidx="${idx}">
                  ${isOpen ? c.label : '❓'}
                </button>`;
              }).join('')}
            </div>
            <div id="pairs-fb" style="text-align:center;"></div>
          </div>
        `;
        bindTabs();

        container.querySelectorAll('.memory-card').forEach((btn) => {
          btn.onclick = () => {
            if (lock) return;
            const idx = Number(btn.dataset.cidx);
            if (flipped.includes(idx) || matchedKeys.has(cards[idx].pairKey)) return;
            Sound.playClick();
            flipped.push(idx);
            draw();
            if (flipped.length === 2) {
              lock = true;
              const [a, b] = flipped;
              if (cards[a].pairKey === cards[b].pairKey) {
                Sound.playCorrect();
                matchedKeys.add(cards[a].pairKey);
                Storage.recordAnswer('memory', true, 15);
                flipped = [];
                lock = false;
                draw();
                if (matchedKeys.size === 6) {
                  Mascot.burstConfetti(30);
                  document.getElementById('pairs-fb').innerHTML = `
                    <div class="feedback-banner feedback-ok">🎉 Հրաշալի է։ Բոլոր զույգերը գտնվեցին։
                      <button class="btn btn-green btn-sm" id="pairs-again">🔄 Նոր քարտեր</button>
                    </div>`;
                  document.getElementById('pairs-again').onclick = runPairsMode;
                }
              } else {
                setTimeout(() => {
                  flipped = [];
                  lock = false;
                  draw();
                }, 700);
              }
            }
          };
        });
      }

      draw();
    }

    function runAttentionMode() {
      const grid = Generator.genAttentionGrid({ ageGroup: p.ageGroup });
      let foundCount = 0;

      function draw() {
        container.innerHTML = `
          <div class="game-arena page-enter">
            <div class="arena-topbar">
              <div>
                <h2 style="font-size:1.3rem;font-weight:900;">👀 Ուշադրության մարզում</h2>
                <small style="color:var(--text-muted);font-weight:700;">Գտնված՝ ${foundCount} / ${grid.targetCount}</small>
              </div>
              ${renderModeTabs()}
            </div>
            <div class="arena-instruction">
              <span>🎯</span>
              <span><strong>Առաջադրանք․</strong> ${grid.title}</span>
            </div>
            <div class="memory-grid">
              ${grid.numbers.map((item, idx) => `
                <button class="option-btn att-btn ${item.found ? 'correct' : ''}" data-aidx="${idx}" ${item.found ? 'disabled' : ''}>
                  ${item.val}
                </button>
              `).join('')}
            </div>
            <div id="att-fb"></div>
          </div>
        `;
        bindTabs();

        container.querySelectorAll('.att-btn').forEach((btn) => {
          btn.onclick = () => {
            const item = grid.numbers[Number(btn.dataset.aidx)];
            if (item.isTarget) {
              Sound.playCorrect();
              item.found = true;
              foundCount++;
              Storage.recordAnswer('attention', true, 10);
              draw();
              if (foundCount === grid.targetCount) {
                Mascot.burstConfetti(25);
                document.getElementById('att-fb').innerHTML = `
                  <div class="feedback-banner feedback-ok">🌟 Գերազանց ուշադրություն։ Գտար բոլոր ${grid.targetCount} թվերը։
                    <button class="btn btn-green btn-sm" id="att-next">Նոր վարժություն ➡️</button>
                  </div>
                `;
                document.getElementById('att-next').onclick = runAttentionMode;
              }
            } else {
              Sound.playGentleHint();
              btn.classList.add('gentle-wrong');
              document.getElementById('att-fb').innerHTML = `<div class="feedback-banner feedback-hint">💛 Սա չի համապատասխանում պայմանին, շարունակիր փնտրել։</div>`;
            }
          };
        });
      }

      draw();
    }

    function startMode() {
      if (subMode === 'sequence') runSequenceMode();
      else if (subMode === 'pairs') runPairsMode();
      else runAttentionMode();
    }

    startMode();
  }

  window.MathWorld.GamesCore = {
    showSessionSummary,
    mountStandardGame,
    mountFlashAnzan,
    mountSoroban,
    mountMemoryGame
  };
})();
