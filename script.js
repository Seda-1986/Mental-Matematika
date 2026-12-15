(function () {
  window.MathWorld = window.MathWorld || {};

  let currentRoute = 'home';
  let activeCleanups = [];

  function registerCleanup(fn) {
    if (typeof fn === 'function') activeCleanups.push(fn);
  }

  function runCleanups() {
    while (activeCleanups.length > 0) {
      const fn = activeCleanups.pop();
      try { fn(); } catch (e) {}
    }
  }

  function refreshHeader() {
    const { Storage, Data } = window.MathWorld;
    const state = Storage.getState();
    const p = Storage.getActiveProfile();
    const charMeta = Data.CHARACTERS.find((c) => c.id === p.avatarId) || Data.CHARACTERS[0];

    const starsEl = document.getElementById('hdr-stars');
    const ptsEl = document.getElementById('hdr-points');
    const avEl = document.getElementById('hdr-avatar');
    const nameEl = document.getElementById('hdr-name');
    const sndBtn = document.getElementById('sound-toggle-btn');

    if (starsEl) starsEl.textContent = p.stats.stars;
    if (ptsEl) ptsEl.textContent = p.stats.points;
    if (avEl) avEl.textContent = charMeta.emoji;
    if (nameEl) nameEl.textContent = p.name;
    if (sndBtn) sndBtn.textContent = state.soundEnabled ? '🔊' : '🔇';
  }

  function updateActiveNav(route) {
    const base = route.startsWith('game:')
      ? (route === 'game:fast-calc' || route === 'game:flash-anzan' || route === 'game:soroban' || route === 'game:memory' || route === 'game:riddles' ? 'logic-hub' : 'logic-hub')
      : route;

    document.querySelectorAll('.nav-pill, .mob-nav-btn').forEach((btn) => {
      const target = btn.dataset.nav;
      btn.classList.toggle('active', target === route || target === base);
    });
  }

  function mountGameInto(container, gameId, config = {}) {
    const { GamesCore, GamesExtra } = window.MathWorld;
    if (gameId === 'fast-calc' || gameId === 'number-chain' || gameId === 'missing-number') {
      GamesCore.mountStandardGame(container, gameId, config);
    } else if (gameId === 'flash-anzan') {
      GamesCore.mountFlashAnzan(container, config);
    } else if (gameId === 'soroban') {
      GamesCore.mountSoroban(container, config);
    } else if (gameId === 'memory') {
      GamesCore.mountMemoryGame(container, config);
    } else if (gameId === 'memory-attention') {
      GamesCore.mountMemoryGame(container, { ...config, initialSubMode: 'attention' });
    } else if (gameId === 'math-maze') {
      GamesExtra.mountMathMaze(container, config);
    } else if (gameId === 'train-wagons') {
      GamesExtra.mountTrainWagons(container, config);
    } else if (gameId === 'math-shop') {
      GamesExtra.mountMathShop(container, config);
    } else if (gameId === 'find-mistake') {
      GamesExtra.mountFindMistake(container, config);
    } else if (gameId === 'math-reaction') {
      GamesExtra.mountMathReaction(container, config);
    } else if (gameId === 'riddles') {
      GamesExtra.mountRiddles(container, config);
    }
  }

  function navigate(route) {
    const main = document.getElementById('app-main');
    if (!main) return;
    runCleanups();
    currentRoute = route;
    if (window.location.hash !== '#' + route) {
      try {
        history.replaceState(null, '', '#' + route);
      } catch (e) {}
    }
    updateActiveNav(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const { Pages } = window.MathWorld;
    if (route === 'home') Pages.renderHome(main);
    else if (route === 'profile') Pages.renderProfile(main);
    else if (route === 'ages') Pages.renderAges(main);
    else if (route === 'levels') Pages.renderLevels(main);
    else if (route === 'logic-hub') Pages.renderLogicHub(main);
    else if (route === 'daily-training') Pages.renderDailyTraining(main);
    else if (route === 'progress') Pages.renderProgress(main);
    else if (route === 'parent') Pages.renderParent(main);
    else if (route === 'rewards') Pages.renderRewards(main);
    else if (route.startsWith('game:')) {
      const gameId = route.slice(5);
      mountGameInto(main, gameId, {});
    } else {
      Pages.renderHome(main);
    }
  }

  function launchBeatYourself() {
    const main = document.getElementById('app-main');
    currentRoute = 'game:fast-calc';
    updateActiveNav('logic-hub');
    mountGameInto(main, 'fast-calc', { beatMode: true, count: 12 });
  }

  function launchDailyChallenge() {
    const main = document.getElementById('app-main');
    const { Generator, Storage, Sound, Mascot, GamesCore } = window.MathWorld;
    const p = Storage.getActiveProfile();
    const calc = Generator.buildSession('fast-calc', 2, { difficulty: 'medium' }).tasks;
    const chain = Generator.buildSession('number-chain', 1).tasks;
    const miss = Generator.buildSession('missing-number', 1).tasks;
    const rid = Generator.buildSession('riddles', 1).tasks;
    const tasks = [...calc, ...chain, ...miss, ...rid];

    let idx = 0;
    let correct = 0;

    function draw() {
      if (idx >= tasks.length) {
        GamesCore.showSessionSummary(main, {
          gameId: 'daily-challenge',
          gameTitle: '🔥 Օրվա մարտահրավեր',
          correct,
          total: tasks.length,
          level: p.selectedLevel,
          extraStars: 3,
          onReplay: launchDailyChallenge
        });
        return;
      }

      const t = tasks[idx];
      let triedWrong = false;
      const bodyHtml = t.nodes
        ? `<div class="chain-row"><span class="chain-node start">${t.start}</span>${t.nodes.map((n) => `<span class="chain-arrow">→</span><span class="chain-node">${n.op}${n.val}</span>`).join('')}<span class="chain-arrow">=</span><span class="chain-node target">?</span></div>`
        : t.visualLines
        ? `<div style="font-size:1.7rem;font-weight:900;margin-bottom:8px;">${t.visualLines.join('<br/>')}</div><p style="font-weight:800;">${t.prompt}</p>`
        : `<div class="math-expression-big">${t.display}</div>`;

      main.innerHTML = `
        <div class="game-arena page-enter">
          <div class="arena-topbar">
            <div>
              <h2 style="font-size:1.35rem;font-weight:900;">🔥 Օրվա մարտահրավեր</h2>
              <small style="color:var(--text-muted);font-weight:700;">Հարց ${idx + 1} / ${tasks.length} • Ավարտին՝ +3 բոնուս ⭐</small>
            </div>
            <button class="btn btn-soft btn-sm" data-nav="home">🏠 Գլխավոր</button>
          </div>
          <div class="question-stage">
            ${bodyHtml}
            <div class="options-grid">
              ${t.options.map((opt) => `<button class="option-btn dc-opt" data-val="${opt}">${opt}</button>`).join('')}
            </div>
            <div id="dc-fb"></div>
          </div>
        </div>
      `;

      main.querySelectorAll('.dc-opt').forEach((btn) => {
        btn.onclick = () => {
          if (Number(btn.dataset.val) === Number(t.answer)) {
            Sound.playCorrect();
            btn.classList.add('correct');
            if (!triedWrong) correct++;
            Storage.recordAnswer('logic', !triedWrong, 20);
            refreshHeader();
            Mascot.burstConfetti(14);
            document.getElementById('dc-fb').innerHTML = `<div class="feedback-banner feedback-ok">⭐ Հրաշալի է։ (${t.explanation}) <button class="btn btn-green btn-sm" id="dc-next">Հաջորդը ➡️</button></div>`;
            main.querySelectorAll('.dc-opt').forEach((b) => (b.disabled = true));
            document.getElementById('dc-next').onclick = () => { idx++; draw(); };
          } else {
            triedWrong = true;
            Sound.playGentleHint();
            btn.classList.add('gentle-wrong');
            btn.disabled = true;
            document.getElementById('dc-fb').innerHTML = `<div class="feedback-banner feedback-hint">💛 Հուշում․ ${t.hint}</div>`;
          }
        };
      });
    }

    draw();
  }

  function launchCustomTasks() {
    const main = document.getElementById('app-main');
    const { Storage, Sound, Mascot, GamesCore } = window.MathWorld;
    const p = Storage.getActiveProfile();
    const list = p.customTasks || [];
    if (list.length === 0) {
      navigate('home');
      return;
    }

    let idx = 0;
    let correct = 0;

    function draw() {
      if (idx >= list.length) {
        GamesCore.showSessionSummary(main, {
          gameId: 'custom-tasks',
          gameTitle: '📝 Անհատական առաջադրանքներ',
          correct,
          total: list.length,
          level: p.selectedLevel,
          onReplay: launchCustomTasks
        });
        return;
      }

      const task = list[idx];
      let triedWrong = false;
      main.innerHTML = `
        <div class="game-arena page-enter" style="text-align:center;">
          <div class="arena-topbar">
            <h2 style="font-size:1.35rem;font-weight:900;">📝 Անհատական առաջադրանք ${idx + 1} / ${list.length}</h2>
            <button class="btn btn-soft btn-sm" data-nav="home">🏠 Գլխավոր</button>
          </div>
          <div class="math-expression-big">${task.question}</div>
          <form id="ct-run-form" class="answer-input-row">
            <input type="number" id="ct-run-inp" class="math-input" placeholder="?" required />
            <button type="submit" class="btn btn-primary">Ստուգել ✓</button>
          </form>
          <div id="ct-fb"></div>
        </div>
      `;

      const inp = document.getElementById('ct-run-inp');
      inp.focus();
      document.getElementById('ct-run-form').onsubmit = (e) => {
        e.preventDefault();
        const fb = document.getElementById('ct-fb');
        if (Number(inp.value) === Number(task.answer)) {
          Sound.playCorrect();
          if (!triedWrong) correct++;
          Storage.recordAnswer('calculation', !triedWrong, 20);
          refreshHeader();
          Mascot.burstConfetti(16);
          fb.innerHTML = `<div class="feedback-banner feedback-ok">⭐ Ճիշտ է։ <button type="button" class="btn btn-green btn-sm" id="ct-next">Հաջորդը ➡️</button></div>`;
          document.getElementById('ct-next').onclick = () => { idx++; draw(); };
        } else {
          triedWrong = true;
          Sound.playGentleHint();
          fb.innerHTML = `<div class="feedback-banner feedback-hint">💛 Հուշում․ ${task.hint}</div>`;
        }
      };
    }

    draw();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const { Storage, Sound } = window.MathWorld;

    // Global event delegation for [data-nav]
    document.body.addEventListener('click', (e) => {
      const navTarget = e.target.closest('[data-nav]');
      if (navTarget) {
        Sound.playClick();
        navigate(navTarget.dataset.nav);
      }
    });

    const sndBtn = document.getElementById('sound-toggle-btn');
    if (sndBtn) {
      sndBtn.onclick = () => {
        const on = Storage.toggleSound();
        refreshHeader();
        if (on) Sound.playClick();
      };
    }

    refreshHeader();
    const initialRoute = window.location.hash ? window.location.hash.slice(1) : 'home';
    navigate(initialRoute || 'home');
  });

  window.MathWorld.App = {
    refreshHeader,
    navigate,
    registerCleanup,
    runCleanups,
    mountGameInto,
    launchBeatYourself,
    launchDailyChallenge,
    launchCustomTasks
  };
})();
