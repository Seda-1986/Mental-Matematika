(function () {
  window.MathWorld = window.MathWorld || {};

  // ==================== 7. MATH MAZE ====================
  function mountMathMaze(container, config = {}) {
    const { Generator, Storage, Sound, Mascot, GamesCore } = window.MathWorld;
    const p = Storage.getActiveProfile();
    let mazeIdx = 0;
    const totalMazes = 3;
    let totalGatesSolved = 0;
    let totalStepsTaken = 0;

    function loadMaze() {
      if (mazeIdx >= totalMazes) {
        GamesCore.showSessionSummary(container, {
          gameId: 'math-maze',
          gameTitle: 'Մաթեմատիկական լաբիրինթոս',
          correct: totalGatesSolved,
          total: Math.max(totalGatesSolved, totalStepsTaken),
          level: p.selectedLevel,
          onReplay: () => {
            mazeIdx = 0;
            totalGatesSolved = 0;
            totalStepsTaken = 0;
            loadMaze();
          },
          onDailyNext: config.onDailyNext
        });
        return;
      }

      const maze = Generator.genMathMaze({ ageGroup: p.ageGroup, level: p.selectedLevel });
      let stepIdx = 0;
      const visited = new Set(['0,0']);

      function draw() {
        const curPos = maze.path[stepIdx];
        const gate = maze.gates[stepIdx];
        const reachedGoal = stepIdx >= maze.path.length - 1;

        const choices = gate
          ? (() => {
              const s = new Set([gate.answer]);
              while (s.size < 4) {
                const d = Math.floor(Math.random() * 9) - 4;
                const cand = Math.max(0, gate.answer + d);
                s.add(cand);
              }
              return Array.from(s).sort((a, b) => a - b);
            })()
          : [];

        container.innerHTML = `
          <div class="game-arena page-enter">
            <div class="arena-topbar">
              <div>
                <h2 style="font-size:1.35rem;font-weight:900;">🌀 Մաթեմատիկական լաբիրինթոս</h2>
                <small style="color:var(--text-muted);font-weight:700;">Լաբիրինթոս ${mazeIdx + 1} / ${totalMazes} • Քայլ ${stepIdx + 1} / ${maze.path.length}</small>
              </div>
              <button class="btn btn-soft btn-sm" data-nav="logic-hub">← Խաղեր</button>
            </div>

            <div class="arena-instruction">
              <span>${Mascot.renderMascotSVG(p.avatarId, 44, 'happy')}</span>
              <span>Ճիշտ լուծիր դարպասի օրինակը, որպեսզի հերոսը անցնի հաջորդ վանդակ և հասնի 🏆 գանձին։</span>
            </div>

            <div class="maze-grid" style="grid-template-columns:repeat(${maze.size}, auto);">
              ${maze.grid.map((row, r) => row.map((cell, c) => {
                const key = `${r},${c}`;
                const isPlayer = curPos.r === r && curPos.c === c;
                const isGoal = r === maze.size - 1 && c === maze.size - 1;
                const isNext = gate && gate.nextCell.r === r && gate.nextCell.c === c;
                const isVis = visited.has(key);

                let cls = 'maze-cell ';
                let content = '';
                if (isPlayer) {
                  cls += 'maze-player';
                  content = '🦸';
                } else if (isGoal) {
                  cls += 'maze-goal';
                  content = '🏆';
                } else if (cell.isWall) {
                  cls += 'maze-wall';
                  content = '🧱';
                } else if (isNext) {
                  cls += 'maze-choice';
                  content = '🚪';
                } else if (isVis) {
                  cls += 'maze-visited';
                  content = '⭐';
                } else {
                  cls += 'maze-path';
                  content = '·';
                }
                return `<div class="${cls}">${content}</div>`;
              }).join('')).join('')}
            </div>

            ${!reachedGoal ? `
              <div style="text-align:center;margin-top:16px;">
                <div style="font-size:1.8rem;font-weight:900;color:var(--purple);margin-bottom:10px;">
                  🚪 Դարպաս․ ${gate.question}
                </div>
                <div class="options-grid">
                  ${choices.map((ch) => `<button class="option-btn maze-ans-btn" data-val="${ch}">${ch}</button>`).join('')}
                </div>
                <div id="maze-fb"></div>
              </div>
            ` : `
              <div style="text-align:center;margin-top:16px;">
                <div class="feedback-banner feedback-ok">
                  🎉 Գանձը գտնված է։
                  <button class="btn btn-green btn-sm" id="maze-next-btn">${mazeIdx + 1 < totalMazes ? 'Հաջորդ լաբիրինթոսը ➡️' : 'Ամփոփել արդյունքը 🏆'}</button>
                </div>
              </div>
            `}
          </div>
        `;

        if (reachedGoal) {
          Mascot.burstConfetti(26);
          Sound.playFanfare();
          document.getElementById('maze-next-btn').onclick = () => {
            mazeIdx++;
            loadMaze();
          };
        } else {
          let wrongUsed = false;
          container.querySelectorAll('.maze-ans-btn').forEach((btn) => {
            btn.onclick = () => {
              const val = Number(btn.dataset.val);
              if (val === gate.answer) {
                Sound.playCorrect();
                totalStepsTaken++;
                if (!wrongUsed) totalGatesSolved++;
                Storage.recordAnswer('logic', !wrongUsed, 15);
                stepIdx++;
                const np = maze.path[stepIdx];
                visited.add(`${np.r},${np.c}`);
                draw();
              } else {
                wrongUsed = true;
                totalStepsTaken++;
                Sound.playGentleHint();
                btn.classList.add('gentle-wrong');
                btn.disabled = true;
                document.getElementById('maze-fb').innerHTML = `
                  <div class="feedback-banner feedback-hint">💛 Դուռը փակ մնաց։ Հուշում․ ${gate.hint}</div>
                `;
              }
            };
          });
        }
      }

      draw();
    }

    loadMaze();
  }

  // ==================== 8. TRAIN WAGONS ====================
  function mountTrainWagons(container, config = {}) {
    const { Generator, Storage, Sound, Mascot, GamesCore } = window.MathWorld;
    const p = Storage.getActiveProfile();
    let round = 0;
    const totalRounds = 8;
    let correctCount = 0;

    function runRound() {
      if (round >= totalRounds) {
        GamesCore.showSessionSummary(container, {
          gameId: 'train-wagons',
          gameTitle: 'Գնացքի վագոններ',
          correct: correctCount,
          total: totalRounds,
          level: p.selectedLevel,
          onReplay: () => { round = 0; correctCount = 0; runRound(); },
          onDailyNext: config.onDailyNext
        });
        return;
      }

      const task = Generator.genTrainWagons({ ageGroup: p.ageGroup, level: p.selectedLevel });
      let currentWagons = task.wagons.slice();
      let selectedIdx = null;
      let triedWrong = false;

      function draw() {
        container.innerHTML = `
          <div class="game-arena page-enter">
            <div class="arena-topbar">
              <div>
                <h2 style="font-size:1.35rem;font-weight:900;">🚂 Գնացքի վագոններ</h2>
                <small style="color:var(--text-muted);font-weight:700;">Առաջադրանք ${round + 1} / ${totalRounds} • Ճիշտ՝ ${correctCount}</small>
              </div>
              <button class="btn btn-soft btn-sm" data-nav="logic-hub">← Խաղեր</button>
            </div>

            <div class="arena-instruction">
              <span>${Mascot.renderMascotSVG(p.avatarId, 44, 'happy')}</span>
              <span><strong>${task.instruction}</strong> Սեղմիր երկու վագոնի վրա՝ դրանց տեղերը փոխելու համար։</span>
            </div>

            <div class="train-track">
              <div class="train-locomotive" title="Լոկոմոտիվ">🚂</div>
              ${currentWagons.map((w, idx) => `
                <button class="train-wagon ${selectedIdx === idx ? 'selected-wagon' : ''}" data-widx="${idx}">
                  ${w.label}
                </button>
              `).join('')}
            </div>

            <div style="text-align:center;margin-top:16px;">
              <button class="btn btn-primary" id="train-check-btn">Ստուգել գնացքը ✓</button>
            </div>
            <div id="train-fb"></div>
          </div>
        `;

        container.querySelectorAll('.train-wagon').forEach((btn) => {
          btn.onclick = () => {
            Sound.playClick();
            const idx = Number(btn.dataset.widx);
            if (selectedIdx === null) {
              selectedIdx = idx;
              draw();
            } else if (selectedIdx === idx) {
              selectedIdx = null;
              draw();
            } else {
              const tmp = currentWagons[selectedIdx];
              currentWagons[selectedIdx] = currentWagons[idx];
              currentWagons[idx] = tmp;
              selectedIdx = null;
              draw();
            }
          };
        });

        document.getElementById('train-check-btn').onclick = () => {
          const isOk = currentWagons.every((w, i) => w.val === task.sortedVals[i]);
          const fb = document.getElementById('train-fb');
          if (isOk) {
            Sound.playCorrect();
            if (!triedWrong) correctCount++;
            Storage.recordAnswer('comparison', !triedWrong, 20);
            Mascot.burstConfetti(18);
            fb.innerHTML = `
              <div class="feedback-banner feedback-ok">
                🚂 Չուխ-չուխ։ Գնացքը ճիշտ դասավորված է (${task.sortedVals.join(' → ')})։
                <button class="btn btn-green btn-sm" id="train-next">Հաջորդ գնացքը ➡️</button>
              </div>
            `;
            document.getElementById('train-next').onclick = () => {
              round++;
              runRound();
            };
          } else {
            triedWrong = true;
            Sound.playGentleHint();
            fb.innerHTML = `
              <div class="feedback-banner feedback-hint">
                💛 Մի փոքր էլ ստուգիր վագոնների արժեքները։ Հիշիր՝ ${task.ascending ? 'ձախից աջ թվերը պետք է մեծանան' : 'ձախից աջ թվերը պետք է փոքրանան'}։
              </div>
            `;
          }
        };
      }

      draw();
    }

    runRound();
  }

  // ==================== 9. MATH SHOP ====================
  function mountMathShop(container, config = {}) {
    const { Generator, Storage, Sound, Mascot, GamesCore } = window.MathWorld;
    const p = Storage.getActiveProfile();
    let round = 0;
    const totalRounds = 10;
    let correctCount = 0;

    function runRound() {
      if (round >= totalRounds) {
        GamesCore.showSessionSummary(container, {
          gameId: 'math-shop',
          gameTitle: 'Մաթեմատիկական խանութ',
          correct: correctCount,
          total: totalRounds,
          level: p.selectedLevel,
          onReplay: () => { round = 0; correctCount = 0; runRound(); },
          onDailyNext: config.onDailyNext
        });
        return;
      }

      const task = Generator.genMathShop({ ageGroup: p.ageGroup });
      let coinSum = 0;
      let triedWrong = false;

      function draw() {
        container.innerHTML = `
          <div class="game-arena page-enter">
            <div class="arena-topbar">
              <div>
                <h2 style="font-size:1.35rem;font-weight:900;">🛒 Մաթեմատիկական խանութ</h2>
                <small style="color:var(--text-muted);font-weight:700;">Գնում ${round + 1} / ${totalRounds} • Ճիշտ՝ ${correctCount}</small>
              </div>
              <button class="btn btn-soft btn-sm" data-nav="logic-hub">← Խաղեր</button>
            </div>

            <div class="arena-instruction">
              <span>${Mascot.renderMascotSVG(p.avatarId, 44, 'happy')}</span>
              <span>${task.prompt}</span>
            </div>

            <div class="shop-shelf">
              ${task.items.map((item) => `
                <div class="shop-item">
                  <span class="shop-item-icon">${item.icon}</span>
                  <strong>${item.name}</strong>
                  <div><span class="shop-price-tag">${item.price} դրամ</span></div>
                </div>
              `).join('')}
              ${task.mode === 'change' ? `
                <div class="shop-item" style="background:#EFF6FF;border-color:#93C5FD;">
                  <span class="shop-item-icon">💵</span>
                  <strong>Վճարեցիր</strong>
                  <div><span class="shop-price-tag" style="background:#DBEAFE;border-color:#3B82F6;color:#1E3A8A;">${task.paid} դրամ</span></div>
                </div>
              ` : ''}
            </div>

            ${task.mode === 'pay' ? `
              <div style="text-align:center;margin-top:12px;">
                <div class="soroban-digit-readout" style="margin-bottom:12px;">
                  <span>Քո դրամարկղում՝</span>
                  <strong style="color:var(--green);">${coinSum} դրամ</strong>
                </div>
                <div class="coin-tray">
                  ${task.coins.map((c) => `<button class="coin-btn" data-coin="${c}">+${c}</button>`).join('')}
                </div>
                <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:10px;">
                  <button class="btn btn-soft btn-sm" id="shop-clear">🔄 Մաքրել դրամները</button>
                  <button class="btn btn-green" id="shop-pay-btn">Վճարել ✓</button>
                </div>
              </div>
            ` : `
              <div class="options-grid">
                ${task.options.map((opt) => `<button class="option-btn shop-opt-btn" data-val="${opt}">${opt} դրամ</button>`).join('')}
              </div>
            `}
            <div id="shop-fb" style="text-align:center;"></div>
          </div>
        `;

        if (task.mode === 'pay') {
          container.querySelectorAll('.coin-btn').forEach((btn) => {
            btn.onclick = () => {
              Sound.playBead();
              coinSum += Number(btn.dataset.coin);
              draw();
            };
          });
          document.getElementById('shop-clear').onclick = () => {
            Sound.playClick();
            coinSum = 0;
            draw();
          };
          document.getElementById('shop-pay-btn').onclick = () => {
            const fb = document.getElementById('shop-fb');
            if (coinSum === task.answer) {
              Sound.playCorrect();
              if (!triedWrong) correctCount++;
              Storage.recordAnswer('money_math', !triedWrong, 20);
              Mascot.burstConfetti(16);
              fb.innerHTML = `<div class="feedback-banner feedback-ok">🛍️ Հրաշալի գնում։ ${task.explanation} <button class="btn btn-green btn-sm" id="shop-next">Հաջորդը ➡️</button></div>`;
              document.getElementById('shop-next').onclick = () => { round++; runRound(); };
            } else {
              triedWrong = true;
              Sound.playGentleHint();
              fb.innerHTML = `<div class="feedback-banner feedback-hint">💛 Հավաքել ես ${coinSum} դրամ, իսկ անհրաժեշտ է ${task.items[0].price} + ${task.items[1].price}։ Փորձիր նորից։</div>`;
            }
          };
        } else {
          container.querySelectorAll('.shop-opt-btn').forEach((btn) => {
            btn.onclick = () => {
              const val = Number(btn.dataset.val);
              const fb = document.getElementById('shop-fb');
              if (val === task.answer) {
                Sound.playCorrect();
                btn.classList.add('correct');
                if (!triedWrong) correctCount++;
                Storage.recordAnswer('money_math', !triedWrong, 20);
                Mascot.burstConfetti(16);
                fb.innerHTML = `<div class="feedback-banner feedback-ok">🎉 Ճիշտ է։ ${task.explanation} <button class="btn btn-green btn-sm" id="shop-next">Հաջորդը ➡️</button></div>`;
                container.querySelectorAll('.shop-opt-btn').forEach((b) => (b.disabled = true));
                document.getElementById('shop-next').onclick = () => { round++; runRound(); };
              } else {
                triedWrong = true;
                Sound.playGentleHint();
                btn.classList.add('gentle-wrong');
                btn.disabled = true;
                fb.innerHTML = `<div class="feedback-banner feedback-hint">💛 ${task.hint}</div>`;
              }
            };
          });
        }
      }

      draw();
    }

    runRound();
  }

  // ==================== 10. FIND THE MISTAKE ====================
  function mountFindMistake(container, config = {}) {
    const { Generator, Storage, Sound, Mascot, GamesCore } = window.MathWorld;
    const p = Storage.getActiveProfile();
    let round = 0;
    const totalRounds = 10;
    let correctCount = 0;

    function runRound() {
      if (round >= totalRounds) {
        GamesCore.showSessionSummary(container, {
          gameId: 'find-mistake',
          gameTitle: 'Գտիր սխալը',
          correct: correctCount,
          total: totalRounds,
          level: p.selectedLevel,
          onReplay: () => { round = 0; correctCount = 0; runRound(); },
          onDailyNext: config.onDailyNext
        });
        return;
      }

      const task = Generator.genFindMistake({ ageGroup: p.ageGroup, level: p.selectedLevel });
      let foundWrongCard = false;
      let triedWrong = false;

      function draw() {
        container.innerHTML = `
          <div class="game-arena page-enter">
            <div class="arena-topbar">
              <div>
                <h2 style="font-size:1.35rem;font-weight:900;">🕵️ Գտիր սխալը</h2>
                <small style="color:var(--text-muted);font-weight:700;">Գործ ${round + 1} / ${totalRounds} • Ճիշտ՝ ${correctCount}</small>
              </div>
              <button class="btn btn-soft btn-sm" data-nav="logic-hub">← Խաղեր</button>
            </div>

            <div class="arena-instruction">
              <span>${Mascot.renderMascotSVG(p.avatarId, 44, 'thinking')}</span>
              <span>${foundWrongCard ? `Ապրես, գտար սխալ օրինակը։ Այժմ ուղղիր՝ որքա՞ն է ${task.wrongCard.exprBase}` : 'Երեք օրինակներից մեկում թաքնված է սխալ։ Սեղմիր սխալ օրինակի վրա։'}</span>
            </div>

            <div class="grid-3" style="margin:20px 0;">
              ${task.cards.map((c) => `
                <button class="option-btn fm-card" data-cid="${c.id}" style="padding:26px 14px;" ${foundWrongCard ? 'disabled' : ''}>
                  ${c.text}
                </button>
              `).join('')}
            </div>

            ${foundWrongCard ? `
              <form id="fm-fix-form" class="answer-input-row">
                <span style="font-size:1.5rem;font-weight:900;">${task.wrongCard.exprBase} =</span>
                <input type="number" id="fm-fix-input" class="math-input" placeholder="?" required />
                <button type="submit" class="btn btn-green">Ուղղել ✓</button>
              </form>
            ` : ''}

            <div id="fm-fb" style="text-align:center;"></div>
          </div>
        `;

        if (!foundWrongCard) {
          container.querySelectorAll('.fm-card').forEach((btn) => {
            btn.onclick = () => {
              const card = task.cards[Number(btn.dataset.cid)];
              if (card.isWrong) {
                Sound.playCorrect();
                foundWrongCard = true;
                draw();
              } else {
                triedWrong = true;
                Sound.playGentleHint();
                btn.classList.add('gentle-wrong');
                document.getElementById('fm-fb').innerHTML = `<div class="feedback-banner feedback-hint">💛 Սա ճիշտ է լուծված։ Ստուգիր մյուս երկուսը։</div>`;
              }
            };
          });
        } else {
          const inp = document.getElementById('fm-fix-input');
          inp.focus();
          document.getElementById('fm-fix-form').onsubmit = (e) => {
            e.preventDefault();
            const val = Number(inp.value);
            const fb = document.getElementById('fm-fb');
            if (val === task.wrongCard.correctAnswer) {
              Sound.playCorrect();
              if (!triedWrong) correctCount++;
              Storage.recordAnswer('attention', !triedWrong, 20);
              Mascot.burstConfetti(16);
              fb.innerHTML = `<div class="feedback-banner feedback-ok">🕵️ Գերազանց խուզարկու։ ${task.wrongCard.explanation} <button type="button" class="btn btn-green btn-sm" id="fm-next">Հաջորդը ➡️</button></div>`;
              document.getElementById('fm-next').onclick = () => { round++; runRound(); };
            } else {
              triedWrong = true;
              Sound.playGentleHint();
              fb.innerHTML = `<div class="feedback-banner feedback-hint">💛 Ուշադիր հաշվիր ${task.wrongCard.exprBase}-ը և կրկին գրիր։</div>`;
            }
          };
        }
      }

      draw();
    }

    runRound();
  }

  // ==================== 11. MATH REACTION ====================
  function mountMathReaction(container, config = {}) {
    const { Generator, Storage, Sound, Mascot, GamesCore } = window.MathWorld;
    const p = Storage.getActiveProfile();
    let timedMode = false;
    let timeLeft = 60;
    let intervalId = null;
    let round = 0;
    const totalRounds = 12;
    let correctCount = 0;

    function stopTimer() {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }
    if (window.MathWorld.App && window.MathWorld.App.registerCleanup) {
      window.MathWorld.App.registerCleanup(stopTimer);
    }

    function renderStart() {
      stopTimer();
      container.innerHTML = `
        <div class="game-arena page-enter" style="text-align:center;">
          <h2 style="font-size:1.5rem;font-weight:900;margin-bottom:8px;">🎯 Մաթեմատիկական ռեակցիա</h2>
          <p style="color:var(--text-muted);font-weight:700;margin-bottom:22px;">Ընտրիր՝ ցանկանու՞մ ես խաղալ ժամանակաչափով, թե առանց շտապելու։</p>
          <div class="grid-2" style="max-width:640px;margin:0 auto 20px;">
            <button class="card" id="react-untimed" style="cursor:pointer;border-color:var(--green);">
              <div style="font-size:2.4rem;">🌿</div>
              <h3>Առանց ժամանակաչափի</h3>
              <p style="color:var(--text-muted);font-size:0.9rem;">Խաղա հանգիստ, առանց շտապելու (12 առաջադրանք)</p>
            </button>
            <button class="card" id="react-timed" style="cursor:pointer;border-color:var(--orange);">
              <div style="font-size:2.4rem;">⏱️</div>
              <h3>60 վայրկյան մրցավազք</h3>
              <p style="color:var(--text-muted);font-size:0.9rem;">Ստուգիր արագ արձագանքդ 60 վայրկյանում</p>
            </button>
          </div>
        </div>
      `;

      document.getElementById('react-untimed').onclick = () => {
        timedMode = false;
        startPlay();
      };
      document.getElementById('react-timed').onclick = () => {
        timedMode = true;
        timeLeft = 60;
        startPlay();
      };
    }

    function startPlay() {
      round = 0;
      correctCount = 0;
      if (timedMode) {
        intervalId = setInterval(() => {
          timeLeft--;
          const el = document.getElementById('react-timer');
          if (el) el.textContent = `${timeLeft} վրկ`;
          if (timeLeft <= 0) {
            stopTimer();
            GamesCore.showSessionSummary(container, {
              gameId: 'math-reaction',
              gameTitle: 'Մաթեմատիկական ռեակցիա',
              correct: correctCount,
              total: Math.max(1, round),
              level: p.selectedLevel,
              onReplay: renderStart,
              onDailyNext: config.onDailyNext
            });
          }
        }, 1000);
      }
      drawCard();
    }

    function drawCard() {
      if (!timedMode && round >= totalRounds) {
        stopTimer();
        GamesCore.showSessionSummary(container, {
          gameId: 'math-reaction',
          gameTitle: 'Մաթեմատիկական ռեակցիա',
          correct: correctCount,
          total: totalRounds,
          level: p.selectedLevel,
          onReplay: renderStart,
          onDailyNext: config.onDailyNext
        });
        return;
      }

      const task = Generator.genMathReaction({ ageGroup: p.ageGroup, level: p.selectedLevel });

      container.innerHTML = `
        <div class="game-arena page-enter" style="text-align:center;">
          <div class="arena-topbar">
            <h2 style="font-size:1.3rem;font-weight:900;">🎯 Մաթեմատիկական ռեակցիա</h2>
            <div style="display:flex;gap:8px;align-items:center;">
              ${timedMode ? `<span class="chip chip-star">⏱️ <strong id="react-timer">${timeLeft} վրկ</strong></span>` : `<span class="chip chip-pts">${round + 1} / ${totalRounds}</span>`}
              <span class="chip chip-star">Ճիշտ՝ ${correctCount}</span>
            </div>
          </div>

          <p style="font-weight:800;color:var(--text-muted);margin-bottom:10px;">Այս հավասարումը ճի՞շտ է, թե՞ սխալ։</p>
          <div class="math-expression-big">${task.statement}</div>

          <div style="display:flex;justify-content:center;gap:16px;flex-wrap:wrap;margin:20px 0;">
            <button class="btn btn-green" id="react-true" style="padding:18px 34px;font-size:1.25rem;">✅ Ճիշտ է</button>
            <button class="btn btn-yellow" id="react-false" style="padding:18px 34px;font-size:1.25rem;">❌ Սխալ է</button>
          </div>
          <div id="react-fb"></div>
        </div>
      `;

      function answer(choice) {
        const ok = choice === task.isTrue;
        round++;
        Storage.recordAnswer('attention', ok, ok ? 12 : 0);
        if (ok) {
          Sound.playCorrect();
          correctCount++;
          if (timedMode) {
            drawCard();
          } else {
            document.getElementById('react-fb').innerHTML = `<div class="feedback-banner feedback-ok">⭐ Ճիշտ է (${task.explanation}) <button class="btn btn-green btn-sm" id="react-next">Հաջորդը ➡️</button></div>`;
            document.getElementById('react-true').disabled = true;
            document.getElementById('react-false').disabled = true;
            document.getElementById('react-next').onclick = drawCard;
          }
        } else {
          Sound.playGentleHint();
          if (timedMode) {
            drawCard();
          } else {
            document.getElementById('react-fb').innerHTML = `<div class="feedback-banner feedback-hint">💛 Ուշադիր նայիր՝ ${task.explanation} <button class="btn btn-yellow btn-sm" id="react-next">Հաջորդը ➡️</button></div>`;
            document.getElementById('react-true').disabled = true;
            document.getElementById('react-false').disabled = true;
            document.getElementById('react-next').onclick = drawCard;
          }
        }
      }

      document.getElementById('react-true').onclick = () => answer(true);
      document.getElementById('react-false').onclick = () => answer(false);
    }

    renderStart();
  }

  // ==================== 12. MATH RIDDLES ====================
  function mountRiddles(container, config = {}) {
    const { Generator, Storage, Sound, Mascot, GamesCore } = window.MathWorld;
    const p = Storage.getActiveProfile();
    const session = Generator.buildSession('riddles', 10);
    let idx = 0;
    let correctCount = 0;

    function draw() {
      if (idx >= session.tasks.length) {
        GamesCore.showSessionSummary(container, {
          gameId: 'riddles',
          gameTitle: 'Մաթեմատիկական հանելուկներ',
          correct: correctCount,
          total: session.tasks.length,
          level: p.selectedLevel,
          onReplay: () => mountRiddles(container, config),
          onDailyNext: config.onDailyNext
        });
        return;
      }

      const task = session.tasks[idx];
      let triedWrong = false;

      container.innerHTML = `
        <div class="game-arena page-enter">
          <div class="arena-topbar">
            <div>
              <h2 style="font-size:1.35rem;font-weight:900;">🧩 Մաթեմատիկական հանելուկներ</h2>
              <small style="color:var(--text-muted);font-weight:700;">Հանելուկ ${idx + 1} / ${session.tasks.length} • Ճիշտ՝ ${correctCount}</small>
            </div>
            <button class="btn btn-soft btn-sm" id="rid-hint-btn">💡 Հուշում</button>
          </div>

          <div class="card" style="background:linear-gradient(135deg,#FFFBEB,#FCE7F3);border-color:#FDE68A;text-align:center;margin-bottom:18px;">
            <div style="font-size:2rem;font-weight:900;line-height:1.5;margin-bottom:10px;">
              ${task.visualLines.map((l) => `<div>${l}</div>`).join('')}
            </div>
            <p style="font-size:1.15rem;font-weight:800;color:var(--text-main);">${task.prompt}</p>
          </div>

          <div class="options-grid">
            ${task.options.map((opt) => `<button class="option-btn rid-opt" data-val="${opt}">${opt}</button>`).join('')}
          </div>
          <div id="rid-fb" style="text-align:center;"></div>
        </div>
      `;

      document.getElementById('rid-hint-btn').onclick = () => {
        document.getElementById('rid-fb').innerHTML = `<div class="feedback-banner feedback-hint">💡 ${task.hint}</div>`;
      };

      container.querySelectorAll('.rid-opt').forEach((btn) => {
        btn.onclick = () => {
          const val = Number(btn.dataset.val);
          const fb = document.getElementById('rid-fb');
          if (val === task.answer) {
            Sound.playCorrect();
            btn.classList.add('correct');
            if (!triedWrong) correctCount++;
            Storage.recordAnswer('logic', !triedWrong, 20);
            Mascot.burstConfetti(16);
            fb.innerHTML = `<div class="feedback-banner feedback-ok">🧩 Հանելուկը լուծված է։ ${task.explanation} <button class="btn btn-green btn-sm" id="rid-next">Հաջորդը ➡️</button></div>`;
            container.querySelectorAll('.rid-opt').forEach((b) => (b.disabled = true));
            document.getElementById('rid-next').onclick = () => { idx++; draw(); };
          } else {
            triedWrong = true;
            Sound.playGentleHint();
            btn.classList.add('gentle-wrong');
            btn.disabled = true;
            fb.innerHTML = `<div class="feedback-banner feedback-hint">💛 Հուշում․ ${task.hint}</div>`;
          }
        };
      });
    }

    draw();
  }

  window.MathWorld.GamesExtra = {
    mountMathMaze,
    mountTrainWagons,
    mountMathShop,
    mountFindMistake,
    mountMathReaction,
    mountRiddles
  };
})();
