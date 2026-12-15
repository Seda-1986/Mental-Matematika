(function () {
  window.MathWorld = window.MathWorld || {};

  // ==================== 1. HOME PAGE ====================
  function renderHome(container) {
    const { Storage, Data, Mascot } = window.MathWorld;
    const p = Storage.getActiveProfile();
    const ageData = Data.AGE_GROUPS[p.ageGroup];
    const acc = p.stats.totalSolved > 0 ? Math.round((p.stats.totalCorrect / p.stats.totalSolved) * 100) : 100;
    const charMeta = Data.CHARACTERS.find((c) => c.id === p.avatarId) || Data.CHARACTERS[0];
    const customTasks = p.customTasks || [];

    container.innerHTML = `
      <div class="page-enter">
        <!-- Hero Section -->
        <section class="hero-banner">
          <div>
            <div class="hero-badge">✨ 6–10 տարեկան երեխաների մենթալ մաթեմատիկայի հարթակ</div>
            <h1 class="hero-title">Բարի գալուստ մաթեմատիկայի կախարդական աշխարհ</h1>
            <p class="hero-desc">
              Ողջույն, <strong>${p.name}</strong>։ Այստեղ թվերը կենդանանում են։
              Զարգացրու արագ մտավոր հաշվարկը, հիշողությունը, ուշադրությունն ու տրամաբանությունը՝
              խաղալով 12 հետաքրքիր խաղերում (${ageData.title} • Մակարդակ ${p.selectedLevel})։
            </p>
            <div class="hero-cta-row">
              <button class="btn btn-hero" data-nav="levels">🚀 Սկսել խաղը</button>
              <button class="btn btn-yellow" data-nav="daily-training">⚡ Օրվա մարզում</button>
              <button class="btn btn-soft" data-nav="ages">👶 Տարիքային խումբ (${p.ageGroup})</button>
            </div>
          </div>

          <div class="hero-mascot-box">
            <div class="speech-bubble">
              «Բարև, ${p.name}։ Ես <strong>${charMeta.name}</strong>-ն եմ։ Պատրա՞ստ ես այսօր հավաքել նոր աստղեր։»
            </div>
            <div class="mascot-svg-wrap">
              ${Mascot.renderMascotSVG(p.avatarId, 148, 'cheering')}
            </div>
          </div>
        </section>

        ${customTasks.length > 0 ? `
          <section class="card" style="margin-bottom:22px;background:linear-gradient(135deg,#ECFDF5,#EFF6FF);border-color:#6EE7B7;">
            <div class="section-header" style="margin-bottom:8px;">
              <div>
                <h2 class="section-title" style="font-size:1.25rem;">📝 Ծնողի կամ ուսուցչի առաջադրանքներ (${customTasks.length})</h2>
                <p class="section-sub">Քեզ սպասում են հատուկ պատրաստված առաջադրանքներ։</p>
              </div>
              <button class="btn btn-green btn-sm" id="play-custom-tasks-btn">Լուծել հիմա 🎯</button>
            </div>
          </section>
        ` : ''}

        <!-- Required Section 2 Quick Tiles -->
        <section style="margin-bottom:28px;">
          <div class="section-header">
            <h2 class="section-title">🌈 Արագ մուտք բաժիններ</h2>
            <span class="section-sub">Ընտրիր քո սիրելի ուղղությունը</span>
          </div>
          <div class="grid-4">
            <button class="quick-tile tile-blue" data-nav="game:fast-calc">
              <span class="tile-icon">⚡</span>
              <div>
                <h3>Արագ հաշվարկ</h3>
                <p>Հեշտ, միջին և բարդ մտավոր վարժություններ</p>
              </div>
            </button>
            <button class="quick-tile tile-pink" data-nav="game:memory">
              <span class="tile-icon">🧠</span>
              <div>
                <h3>Հիշողության խաղեր</h3>
                <p>Թվերի շարքեր և նկարների համադրում</p>
              </div>
            </button>
            <button class="quick-tile tile-cyan" data-nav="game:memory-attention">
              <span class="tile-icon">👀</span>
              <div>
                <h3>Ուշադրության մարզում</h3>
                <p>Գտիր ճիշտ թվերը և ուշադիր ստուգիր</p>
              </div>
            </button>
            <button class="quick-tile tile-orange" id="daily-challenge-btn">
              <span class="tile-icon">🔥</span>
              <div>
                <h3>Օրվա մարտահրավեր</h3>
                <p>Այսօրվա հատուկ 5 խնդիր՝ +3 ⭐ պարգևով</p>
              </div>
            </button>
            <button class="quick-tile tile-purple" data-nav="levels">
              <span class="tile-icon">🗺️</span>
              <div>
                <h3>Ընտրիր քո մակարդակը</h3>
                <p>Այժմ բաց է ${p.unlockedLevel} / 5 մակարդակ</p>
              </div>
            </button>
            <button class="quick-tile tile-green" data-nav="progress">
              <span class="tile-icon">📊</span>
              <div>
                <h3>Իմ առաջընթացը</h3>
                <p>Լուծված՝ ${p.stats.totalSolved} • Ճշգրտություն՝ ${acc}%</p>
              </div>
            </button>
            <button class="quick-tile tile-yellow" id="beat-yourself-btn">
              <span class="tile-icon">🏆</span>
              <div>
                <h3>Մրցիր ինքդ քեզ հետ</h3>
                <p>Գերազանցիր քո նախորդ լավագույն արդյունքը</p>
              </div>
            </button>
            <button class="quick-tile tile-purple" data-nav="game:soroban">
              <span class="tile-icon">🧮</span>
              <div>
                <h3>Սորոբանի աշխարհ</h3>
                <p>Ինտերակտիվ ճապոնական աբակուս</p>
              </div>
            </button>
          </div>
        </section>

        <!-- Featured 12 Games Preview -->
        <section>
          <div class="section-header">
            <div>
              <h2 class="section-title">🎮 12 ինտերակտիվ խաղեր</h2>
              <p class="section-sub">Բոլոր խաղերն անընդհատ ստեղծում են նոր առաջադրանքներ</p>
            </div>
            <button class="btn btn-primary btn-sm" data-nav="logic-hub">Տեսնել բոլոր 12 խաղերը →</button>
          </div>
          <div class="grid-3">
            ${Data.GAMES.slice(0, 6).map((g) => `
              <div class="game-card">
                <div class="game-card-top">
                  <div class="game-icon-box" style="background:${g.bg};">${g.icon}</div>
                  <div>
                    <span class="game-tag">${g.tag}</span>
                    <h3>${g.title}</h3>
                    <p>${g.desc}</p>
                  </div>
                </div>
                <button class="btn btn-primary btn-sm" data-nav="game:${g.id}">Խաղալ հիմա ▶</button>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    const beatBtn = document.getElementById('beat-yourself-btn');
    if (beatBtn) {
      beatBtn.onclick = () => window.MathWorld.App.launchBeatYourself();
    }
    const dcBtn = document.getElementById('daily-challenge-btn');
    if (dcBtn) {
      dcBtn.onclick = () => window.MathWorld.App.launchDailyChallenge();
    }
    const customBtn = document.getElementById('play-custom-tasks-btn');
    if (customBtn) {
      customBtn.onclick = () => window.MathWorld.App.launchCustomTasks();
    }
  }

  // ==================== 2. PROFILE / VIRTUAL PASSPORT ====================
  function renderProfile(container) {
    const { Storage, Data, Mascot, Sound } = window.MathWorld;
    const state = Storage.getState();
    const p = Storage.getActiveProfile();
    const charMeta = Data.CHARACTERS.find((c) => c.id === p.avatarId) || Data.CHARACTERS[0];
    const acc = p.stats.totalSolved > 0 ? Math.round((p.stats.totalCorrect / p.stats.totalSolved) * 100) : 0;

    const rank = p.stats.stars >= 40 ? '👑 Մեծ Հանճար' : p.stats.stars >= 20 ? '🚀 Մաթեմատիկայի Իշխան' : p.stats.stars >= 8 ? '🌟 Աստղային Հետազոտող' : '🌱 Երիտասարդ Հաշվիչ';

    container.innerHTML = `
      <div class="page-enter">
        <div class="section-header">
          <div>
            <h1 class="section-title">🪪 Երեխայի վիրտուալ անձնագիրը</h1>
            <p class="section-sub">Քո անձնական քարտը, կերպարը և անձնական ռեկորդները</p>
          </div>
          <button class="btn btn-primary btn-sm" id="add-child-modal-btn">➕ Նոր երեխայի պրոֆիլ</button>
        </div>

        <div class="grid-2" style="margin-bottom:22px;">
          <div class="card" style="background:linear-gradient(135deg,#EFF6FF,#FCE7F3);border-color:#93C5FD;">
            <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
              <div>${Mascot.renderMascotSVG(p.avatarId, 115, 'cheering')}</div>
              <div style="flex:1;">
                <span class="game-tag" style="background:#FEF3C7;color:#92400E;margin-bottom:6px;">${rank}</span>
                <h2 style="font-size:1.6rem;font-weight:900;">${p.name}</h2>
                <p style="font-weight:700;color:var(--text-muted);margin-bottom:10px;">
                  ${Data.AGE_GROUPS[p.ageGroup].title} • Մակարդակ ${p.selectedLevel}
                </p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <span class="chip chip-star">⭐ ${p.stats.stars} աստղ</span>
                  <span class="chip chip-pts">💎 ${p.stats.points} միավոր</span>
                  <span class="chip" style="background:#DCFCE7;color:#166534;">🔥 ${p.stats.streakDays} օր</span>
                </div>
              </div>
            </div>
            <hr style="border:none;border-top:2px dashed #CBD5E1;margin:16px 0;" />
            <form id="edit-profile-form" style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;">
              <div class="form-group" style="margin-bottom:0;flex:1;min-width:160px;">
                <label>Անուն</label>
                <input type="text" id="prof-name-inp" class="input-control" value="${p.name}" required />
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label>Տարիքային խումբ</label>
                <select id="prof-age-sel" class="input-control">
                  <option value="6-7" ${p.ageGroup === '6-7' ? 'selected' : ''}>6–7 տարեկան</option>
                  <option value="8-10" ${p.ageGroup === '8-10' ? 'selected' : ''}>8–10 տարեկան</option>
                </select>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">Պահպանել ✓</button>
            </form>
          </div>

          <div class="card">
            <h3 style="margin-bottom:12px;">🔄 Փոխել պրոֆիլը (${state.profiles.length})</h3>
            <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;">
              ${state.profiles.map((prof) => {
                const av = Data.CHARACTERS.find((c) => c.id === prof.avatarId) || Data.CHARACTERS[0];
                const isAct = prof.id === p.id;
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:16px;border:2px solid ${isAct ? 'var(--blue)' : 'var(--border-soft)'};background:${isAct ? '#EFF6FF' : '#F8FAFC'};">
                    <div style="display:flex;align-items:center;gap:10px;">
                      <span style="font-size:1.5rem;">${av.emoji}</span>
                      <div>
                        <strong>${prof.name}</strong>
                        <div style="font-size:0.78rem;color:var(--text-muted);font-weight:700;">${prof.ageGroup} տարեկան • ⭐ ${prof.stats.stars}</div>
                      </div>
                    </div>
                    ${isAct ? '<span class="game-tag">Ակտիվ</span>' : `<button class="btn btn-soft btn-sm switch-prof-btn" data-pid="${prof.id}">Ընտրել</button>`}
                  </div>
                `;
              }).join('')}
            </div>

            <h3 style="margin-bottom:8px;">🏆 Անձնական վիճակագրություն</h3>
            <p style="font-weight:700;color:var(--text-muted);font-size:0.92rem;">
              Լուծված խնդիրներ՝ <strong>${p.stats.totalSolved}</strong> • Ճշգրտություն՝ <strong>${acc}%</strong> • Մեդալներ՝ <strong>${p.medals.length}/${Data.MEDALS.length}</strong>
            </p>
          </div>
        </div>

        <div class="card">
          <div class="section-header" style="margin-bottom:12px;">
            <h3>🦊 Ընտրիր քո հերոսին</h3>
            <button class="btn btn-yellow btn-sm" data-nav="rewards">Բացել նոր հերոսներ ⭐</button>
          </div>
          <div class="grid-4">
            ${Data.CHARACTERS.map((ch) => {
              const unlocked = p.unlockedCharacters.includes(ch.id);
              const selected = p.avatarId === ch.id;
              return `
                <div class="card" style="padding:14px;text-align:center;border-color:${selected ? 'var(--purple)' : 'var(--border-soft)'};background:${selected ? '#F5F3FF' : '#fff'};">
                  <div style="font-size:2.4rem;">${ch.emoji}</div>
                  <strong style="display:block;margin:6px 0 4px;">${ch.name}</strong>
                  <small style="color:var(--text-muted);display:block;margin-bottom:10px;">${ch.desc}</small>
                  ${unlocked
                    ? `<button class="btn btn-sm ${selected ? 'btn-purple' : 'btn-soft'} pick-avatar-btn" data-cid="${ch.id}">${selected ? 'Ընտրված ✓' : 'Ընտրել'}</button>`
                    : `<button class="btn btn-sm btn-yellow unlock-avatar-btn" data-cid="${ch.id}">Բացել (${ch.cost} ⭐)</button>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('edit-profile-form').onsubmit = (e) => {
      e.preventDefault();
      Storage.updateProfile(p.id, {
        name: document.getElementById('prof-name-inp').value.trim() || p.name,
        ageGroup: document.getElementById('prof-age-sel').value
      });
      Sound.playCorrect();
      Mascot.showToast('Անձնագիրը թարմացվեց ✓');
      window.MathWorld.App.refreshHeader();
      renderProfile(container);
    };

    container.querySelectorAll('.switch-prof-btn').forEach((btn) => {
      btn.onclick = () => {
        Storage.setActiveProfile(btn.dataset.pid);
        Sound.playClick();
        window.MathWorld.App.refreshHeader();
        renderProfile(container);
      };
    });

    container.querySelectorAll('.pick-avatar-btn, .unlock-avatar-btn').forEach((btn) => {
      btn.onclick = () => {
        const res = Storage.unlockCharacter(btn.dataset.cid);
        if (res.ok) {
          Sound.playCorrect();
          Mascot.showToast(res.msg);
          window.MathWorld.App.refreshHeader();
          renderProfile(container);
        } else {
          Sound.playGentleHint();
          Mascot.showToast(res.msg);
        }
      };
    });

    document.getElementById('add-child-modal-btn').onclick = () => openNewChildModal(() => {
      window.MathWorld.App.refreshHeader();
      renderProfile(container);
    });
  }

  function openNewChildModal(onCreated) {
    const { Storage, Sound, Mascot } = window.MathWorld;
    const modal = document.getElementById('modal-root');
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="modal-card">
        <h2 style="margin-bottom:12px;">👶 Ավելացնել երեխայի պրոֆիլ</h2>
        <form id="new-child-form">
          <div class="form-group">
            <label>Երեխայի անունը</label>
            <input type="text" id="nc-name" class="input-control" placeholder="Օրինակ՝ Նարե" required />
          </div>
          <div class="form-group">
            <label>Տարիքային խումբ</label>
            <select id="nc-age" class="input-control">
              <option value="6-7">Խումբ A․ 6–7 տարեկան (Սկսնակ)</option>
              <option value="8-10">Խումբ B․ 8–10 տարեկան (Միջին և առաջադեմ)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Ավատար</label>
            <select id="nc-avatar" class="input-control">
              <option value="star">🌟 Աստղիկ Գիտունիկ</option>
              <option value="fox">🦊 Խելացի Աղվեսիկ</option>
              <option value="owl">🦉 Իմաստուն Բվիկ</option>
            </select>
          </div>
          <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;">
            <button type="button" class="btn btn-soft" id="nc-cancel">Փակել</button>
            <button type="submit" class="btn btn-primary">Ստեղծել ✓</button>
          </div>
        </form>
      </div>
    `;
    document.getElementById('nc-cancel').onclick = () => modal.classList.add('hidden');
    document.getElementById('new-child-form').onsubmit = (e) => {
      e.preventDefault();
      Storage.addProfile(
        document.getElementById('nc-name').value.trim(),
        document.getElementById('nc-age').value,
        document.getElementById('nc-avatar').value
      );
      Sound.playCorrect();
      Mascot.showToast('Նոր պրոֆիլը ստեղծվեց 🎉');
      modal.classList.add('hidden');
      if (onCreated) onCreated();
    };
  }

  // ==================== 3. AGE GROUPS ====================
  function renderAges(container) {
    const { Storage, Data, Sound, Mascot } = window.MathWorld;
    const p = Storage.getActiveProfile();

    container.innerHTML = `
      <div class="page-enter">
        <div class="section-header">
          <div>
            <h1 class="section-title">👶 Տարիքային խմբերի ընտրություն</h1>
            <p class="section-sub">Առաջադրանքները և խաղերը հարմարեցվում են ըստ տարիքային խմբի</p>
          </div>
          <button class="btn btn-primary btn-sm" data-nav="levels">Դեպի մակարդակներ 🗺️</button>
        </div>

        <div class="grid-2">
          ${Object.values(Data.AGE_GROUPS).map((g) => {
            const isSel = p.ageGroup === g.id;
            return `
              <div class="age-card ${isSel ? 'selected' : ''}">
                <span class="game-tag" style="background:${g.color}22;color:${g.color};margin-bottom:10px;">${g.badge}</span>
                <h2 style="font-size:1.45rem;font-weight:900;margin-bottom:4px;">${g.title}</h2>
                <p style="color:var(--text-muted);font-weight:700;margin-bottom:10px;">${g.subtitle}</p>
                <p style="font-size:0.95rem;line-height:1.5;">${g.description}</p>
                <div class="topic-pills">
                  ${g.topics.map((t) => `<span class="topic-pill">✓ ${t}</span>`).join('')}
                </div>
                <button class="btn ${isSel ? 'btn-purple' : 'btn-primary'} pick-age-btn" data-age="${g.id}">
                  ${isSel ? 'Ընտրված է ✓' : 'Ընտրել այս խումբը'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('.pick-age-btn').forEach((btn) => {
      btn.onclick = () => {
        Storage.updateProfile(p.id, { ageGroup: btn.dataset.age });
        Sound.playCorrect();
        Mascot.showToast(`Ընտրվեց ${Data.AGE_GROUPS[btn.dataset.age].title}`);
        window.MathWorld.App.refreshHeader();
        renderAges(container);
      };
    });
  }

  // ==================== 4. LEVELS SELECTION ====================
  function renderLevels(container) {
    const { Storage, Data, Sound } = window.MathWorld;
    const p = Storage.getActiveProfile();
    const group = Data.AGE_GROUPS[p.ageGroup];

    container.innerHTML = `
      <div class="page-enter">
        <div class="section-header">
          <div>
            <h1 class="section-title">🗺️ Մակարդակների ընտրություն</h1>
            <p class="section-sub">${group.title} • Հաջորդ մակարդակը բացվում է նախորդում 70%+ արդյունք գրանցելուց հետո</p>
          </div>
          <button class="btn btn-soft btn-sm" data-nav="ages">Փոխել տարիքը (${p.ageGroup})</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          ${group.levels.map((lvl) => {
            const isUnlocked = lvl.level <= p.unlockedLevel;
            const mastery = p.levelMastery[lvl.level] || 0;
            const isSelected = p.selectedLevel === lvl.level;

            return `
              <div class="level-card ${isUnlocked ? 'unlocked' : 'locked'}" style="border-color:${isSelected ? lvl.color : ''};">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">
                  <div style="display:flex;align-items:center;gap:14px;">
                    <div class="level-badge" style="background:${isUnlocked ? lvl.color : '#94A3B8'};">
                      ${isUnlocked ? lvl.level : '🔒'}
                    </div>
                    <div>
                      <h3 style="font-size:1.2rem;font-weight:900;">${lvl.title}</h3>
                      <p style="color:var(--text-muted);font-size:0.92rem;font-weight:600;">${lvl.desc}</p>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:10px;">
                    ${isUnlocked
                      ? `<button class="btn btn-primary btn-sm play-lvl-btn" data-lvl="${lvl.level}" data-game="${lvl.recommendedGame}">Խաղալ մակարդակ ${lvl.level} ▶</button>`
                      : `<span class="game-tag" style="background:#F1F5F9;color:#64748B;">🔒 Ավարտիր Մակարդակ ${lvl.level - 1}-ը (70%+)</span>`}
                  </div>
                </div>

                <div class="topic-pills" style="margin:4px 0;">
                  ${lvl.topics.map((t) => `<span class="topic-pill">${t}</span>`).join('')}
                </div>

                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:800;margin-bottom:4px;">
                    <span>Հմտությունների յուրացում</span>
                    <span>${mastery}%</span>
                  </div>
                  <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${mastery}%;background:${lvl.color};"></div></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('.play-lvl-btn').forEach((btn) => {
      btn.onclick = () => {
        Sound.playClick();
        const lvl = Number(btn.dataset.lvl);
        Storage.updateProfile(p.id, { selectedLevel: lvl });
        window.MathWorld.App.navigate('game:' + btn.dataset.game);
      };
    });
  }

  // ==================== 5. ALL 12 GAMES / LOGIC HUB ====================
  function renderLogicHub(container) {
    const { Data, Storage } = window.MathWorld;
    const p = Storage.getActiveProfile();
    let filter = 'all';

    function draw() {
      const filtered = filter === 'all' ? Data.GAMES : Data.GAMES.filter((g) => g.category === filter);
      container.innerHTML = `
        <div class="page-enter">
          <div class="section-header">
            <div>
              <h1 class="section-title">🎮 Խաղերի աշխարհ (12 ինտերակտիվ խաղ)</h1>
              <p class="section-sub">Հարմարեցված է <strong>${Data.AGE_GROUPS[p.ageGroup].title}</strong> • Մակարդակ ${p.selectedLevel}</p>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-soft'}" data-cat="all">Բոլորը (12)</button>
              <button class="btn btn-sm ${filter === 'calculation' ? 'btn-primary' : 'btn-soft'}" data-cat="calculation">⚡ Հաշվարկ</button>
              <button class="btn btn-sm ${filter === 'memory' ? 'btn-primary' : 'btn-soft'}" data-cat="memory">🧠 Հիշողություն</button>
              <button class="btn btn-sm ${filter === 'soroban' ? 'btn-primary' : 'btn-soft'}" data-cat="soroban">🧮 Սորոբան</button>
              <button class="btn btn-sm ${filter === 'logic' ? 'btn-primary' : 'btn-soft'}" data-cat="logic">🌀 Տրամաբանություն</button>
              <button class="btn btn-sm ${filter === 'riddles' ? 'btn-primary' : 'btn-soft'}" data-cat="riddles">🧩 Հանելուկներ</button>
            </div>
          </div>

          <div class="grid-3">
            ${filtered.map((g, i) => `
              <div class="game-card">
                <div class="game-card-top">
                  <div class="game-icon-box" style="background:${g.bg};">${g.icon}</div>
                  <div>
                    <span class="game-tag">${g.tag}</span>
                    <h3>${g.title}</h3>
                    <p>${g.desc}</p>
                  </div>
                </div>
                <button class="btn btn-primary btn-sm" data-nav="game:${g.id}">Սկսել խաղը ▶</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      container.querySelectorAll('[data-cat]').forEach((b) => {
        b.onclick = () => {
          filter = b.dataset.cat;
          draw();
        };
      });
    }

    draw();
  }

  // ==================== 6. DAILY TRAINING ("Իմ այսօրվա մարզումը") ====================
  function renderDailyTraining(container) {
    const { Storage, Sound, Mascot, Data } = window.MathWorld;
    const p = Storage.getActiveProfile();
    let minutesPerStage = 3; // 3 min x 5 = 15 min, or 2 min x 5 = 10 min
    let freeChoiceGame = 'soroban';

    const stages = [
      { id: 'fast-calc', title: '1. Արագ հաշվարկ', icon: '⚡' },
      { id: 'memory', title: '2. Հիշողության վարժություններ', icon: '🧠' },
      { id: 'riddles', title: '3. Տրամաբանական խնդիրներ', icon: '🧩' },
      { id: 'flash-anzan', title: '4. Flash Anzan', icon: '✨' },
      { id: 'free', title: '5. Ազատ ընտրությամբ խաղ', icon: '🎮' }
    ];

    let activeStageIdx = -1;
    let stageTimerId = null;

    function stopStageTimer() {
      if (stageTimerId) {
        clearInterval(stageTimerId);
        stageTimerId = null;
      }
    }
    if (window.MathWorld.App && window.MathWorld.App.registerCleanup) {
      window.MathWorld.App.registerCleanup(stopStageTimer);
    }

    function renderIntro() {
      stopStageTimer();
      container.innerHTML = `
        <div class="page-enter">
          <div class="card" style="background:linear-gradient(135deg,#FEF3C7,#DBEAFE);border-color:#FCD34D;margin-bottom:22px;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
              <div>
                <h1 class="section-title">⚡ Իմ այսօրվա մարզումը</h1>
                <p class="section-sub">Ամբողջական 5-փուլանի մտավոր մարզում՝ ուղեղի բոլոր ունակությունները զարգացնելու համար։</p>
              </div>
              <div>${Mascot.renderMascotSVG(p.avatarId, 92, 'happy')}</div>
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:22px;">
            <div class="card">
              <h3 style="margin-bottom:12px;">📋 Մարզման 5 փուլերը</h3>
              <ol style="padding-left:20px;display:flex;flex-direction:column;gap:10px;font-weight:800;">
                ${stages.map((s) => `<li>${s.icon} ${s.title.replace(/^\d\.\s*/, '')} (${minutesPerStage} րոպե)</li>`).join('')}
              </ol>
            </div>
            <div class="card">
              <h3 style="margin-bottom:12px;">⏱️ Մարզման տևողությունը և 5-րդ խաղը</h3>
              <div class="form-group">
                <label>Ընտրիր ընդհանուր տևողությունը</label>
                <select id="dt-duration" class="input-control">
                  <option value="2" ${minutesPerStage === 2 ? 'selected' : ''}>10 րոպե (2 րոպե յուրաքանչյուր փուլում)</option>
                  <option value="3" ${minutesPerStage === 3 ? 'selected' : ''}>15 րոպե (3 րոպե յուրաքանչյուր փուլում)</option>
                </select>
              </div>
              <div class="form-group">
                <label>5-րդ փուլ՝ Ազատ ընտրությամբ խաղ</label>
                <select id="dt-free-game" class="input-control">
                  ${Data.GAMES.map((g) => `<option value="${g.id}" ${freeChoiceGame === g.id ? 'selected' : ''}>${g.icon} ${g.title}</option>`).join('')}
                </select>
              </div>
              <button class="btn btn-hero" id="dt-start-btn" style="width:100%;">🚀 Սկսել այսօրվա մարզումը</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById('dt-duration').onchange = (e) => {
        minutesPerStage = Number(e.target.value);
        renderIntro();
      };
      document.getElementById('dt-free-game').onchange = (e) => {
        freeChoiceGame = e.target.value;
      };
      document.getElementById('dt-start-btn').onclick = () => {
        Sound.playClick();
        activeStageIdx = 0;
        runStage();
      };
    }

    function runStage() {
      stopStageTimer();
      if (activeStageIdx >= stages.length) {
        const newMedals = Storage.markDailyTrainingDone();
        Sound.playFanfare();
        Mascot.burstConfetti(48);
        if (window.MathWorld.App) window.MathWorld.App.refreshHeader();

        container.innerHTML = `
          <div class="game-arena page-enter" style="text-align:center;max-width:680px;margin:0 auto;">
            ${Mascot.renderMascotSVG(p.avatarId, 130, 'cheering')}
            <h2 style="font-size:1.8rem;font-weight:900;margin:10px 0;">🎉 Այսօրվա մարզումն ավարտված է։</h2>
            <p style="font-size:1.05rem;font-weight:700;color:var(--text-muted);margin-bottom:18px;">
              Կեցցես, ${p.name}։ Դու հաղթահարեցիր բոլոր 5 փուլերը և ստացար բոնուս <strong>+5 ⭐ և +100 💎</strong>։
            </p>
            ${newMedals.length > 0 ? `<div class="feedback-banner feedback-ok">🎖️ Նոր մեդալ՝ ${newMedals.map((m) => m.icon + ' ' + m.title).join(', ')}</div>` : ''}
            <div style="display:flex;justify-content:center;gap:12px;margin-top:18px;flex-wrap:wrap;">
              <button class="btn btn-primary" data-nav="progress">📊 Տեսնել առաջընթացս</button>
              <button class="btn btn-soft" data-nav="home">🏠 Գլխավոր էջ</button>
            </div>
          </div>
        `;
        return;
      }

      const stage = stages[activeStageIdx];
      const gameId = stage.id === 'free' ? freeChoiceGame : stage.id;
      let secLeft = minutesPerStage * 60;

      container.innerHTML = `
        <div class="page-enter">
          <div class="card" style="margin-bottom:16px;padding:14px 20px;background:linear-gradient(135deg,#EDE9FE,#DBEAFE);">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <div>
                <strong>⚡ Օրվա մարզում • Փուլ ${activeStageIdx + 1} / 5․ ${stage.icon} ${stage.title}</strong>
              </div>
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="chip chip-star">⏱️ <strong id="dt-timer">${minutesPerStage}:00</strong></span>
                <button class="btn btn-green btn-sm" id="dt-skip-next">Հաջորդ փուլը ➡️</button>
              </div>
            </div>
          </div>
          <div id="dt-stage-host"></div>
        </div>
      `;

      const host = document.getElementById('dt-stage-host');
      const nextFn = () => {
        if (window.MathWorld.App && window.MathWorld.App.runCleanups) {
          window.MathWorld.App.runCleanups();
          window.MathWorld.App.registerCleanup(stopStageTimer);
        }
        activeStageIdx++;
        runStage();
      };

      document.getElementById('dt-skip-next').onclick = nextFn;

      stageTimerId = setInterval(() => {
        secLeft--;
        const el = document.getElementById('dt-timer');
        if (el) {
          const m = Math.floor(Math.max(0, secLeft) / 60);
          const s = String(Math.max(0, secLeft) % 60).padStart(2, '0');
          el.textContent = `${m}:${s}`;
        }
        if (secLeft <= 0) {
          stopStageTimer();
          Mascot.showToast('Այս փուլի ժամանակը լրացավ։ Անցնում ենք հաջորդին ➡️');
          nextFn();
        }
      }, 1000);

      window.MathWorld.App.mountGameInto(host, gameId, {
        autoStart: true,
        onDailyNext: nextFn
      });
    }

    renderIntro();
  }

  // ==================== 7. MY PROGRESS ("Իմ առաջընթացը") ====================
  function buildBarChartSVG(items, valueKey, color) {
    const w = 620;
    const h = 190;
    const padL = 32;
    const padB = 28;
    const chartH = h - padB - 16;
    const maxVal = Math.max(5, ...items.map((x) => x[valueKey] || 0));
    const barW = Math.max(12, Math.floor((w - padL - 20) / items.length) - 8);

    const bars = items.map((item, idx) => {
      const val = item[valueKey] || 0;
      const barH = Math.round((val / maxVal) * chartH);
      const x = padL + idx * (barW + 8);
      const y = h - padB - barH;
      return `
        <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(2, barH)}" rx="6" fill="${color}" opacity="0.88">
          <title>${item.label}: ${val}</title>
        </rect>
        <text x="${x + barW / 2}" y="${h - 8}" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B">${item.label}</text>
        ${val > 0 ? `<text x="${x + barW / 2}" y="${Math.max(12, y - 4)}" text-anchor="middle" font-size="10" font-weight="800" fill="#1E293B">${val}</text>` : ''}
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px;height:auto;">
        <line x1="${padL}" y1="${h - padB}" x2="${w - 10}" y2="${h - padB}" stroke="#CBD5E1" stroke-width="2"/>
        ${bars}
      </svg>
    `;
  }

  function renderProgress(container) {
    const { Storage, Data } = window.MathWorld;
    const p = Storage.getActiveProfile();
    const acc = p.stats.totalSolved > 0 ? Math.round((p.stats.totalCorrect / p.stats.totalSolved) * 100) : 0;

    const skillEntries = Object.entries(p.skills || {}).map(([key, val]) => ({
      key,
      label: Data.SKILL_LABELS[key] || key,
      attempts: val.attempts,
      correct: val.correct,
      acc: val.attempts > 0 ? Math.round((val.correct / val.attempts) * 100) : 0
    }));

    const strongest = skillEntries.filter((s) => s.attempts >= 2 && s.acc >= 75).sort((a, b) => b.acc - a.acc);
    const needsWork = skillEntries.filter((s) => s.attempts >= 2 && s.acc < 75).sort((a, b) => a.acc - b.acc);

    const last7 = Storage.getLastNDaysStats(p, 7);
    const last28 = Storage.getLastNDaysStats(p, 28);
    const weeklyAgg = [0, 1, 2, 3].map((wk) => {
      const slice = last28.slice(wk * 7, wk * 7 + 7);
      return {
        label: `Շաբաթ ${wk + 1}`,
        solved: slice.reduce((a, b) => a + b.solved, 0)
      };
    });

    container.innerHTML = `
      <div class="page-enter">
        <div class="section-header">
          <div>
            <h1 class="section-title">📊 Իմ առաջընթացը — ${p.name}</h1>
            <p class="section-sub">Քո բոլոր հաղթանակները, հմտությունները և գրաֆիկները պահպանվում են ավտոմատ</p>
          </div>
          <button class="btn btn-yellow btn-sm" data-nav="rewards">🏆 Իմ մեդալները</button>
        </div>

        <div class="grid-4" style="margin-bottom:22px;">
          <div class="stat-card">
            <div class="stat-icon" style="background:#EDE9FE;">💎</div>
            <div><div class="stat-val">${p.stats.points}</div><div class="stat-lbl">Ընդհանուր միավորներ</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background:#DBEAFE;">🗺️</div>
            <div><div class="stat-val">${p.unlockedLevel} / 5</div><div class="stat-lbl">Բացված մակարդակներ</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background:#D1FAE5;">✅</div>
            <div><div class="stat-val">${p.stats.totalSolved}</div><div class="stat-lbl">Լուծված առաջադրանքներ</div></div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background:#FEF3C7;">🎯</div>
            <div><div class="stat-val">${acc}%</div><div class="stat-lbl">Ճիշտ (${p.stats.totalCorrect}) / Սխալ (${p.stats.totalWrong})</div></div>
          </div>
        </div>

        <div class="grid-3" style="margin-bottom:22px;">
          <div class="card">
            <h3 style="margin-bottom:10px;">💪 Ամենաուժեղ հմտությունները</h3>
            ${strongest.length > 0
              ? strongest.map((s) => `<div style="margin-bottom:8px;font-weight:800;color:var(--green-dark);">✓ ${s.label} — ${s.acc}%</div>`).join('')
              : '<p style="color:var(--text-muted);font-weight:600;">Խաղա տարբեր խաղեր՝ քո ուժեղ կողմերը բացահայտելու համար։</p>'}
          </div>
          <div class="card">
            <h3 style="margin-bottom:10px;">🌱 Բարելավման կարիք ունեն</h3>
            ${needsWork.length > 0
              ? needsWork.map((s) => `<div style="margin-bottom:8px;font-weight:800;color:var(--orange);">• ${s.label} — ${s.acc}%</div>`).join('')
              : '<p style="color:var(--text-muted);font-weight:600;">Հիանալի է։ Այս պահին թույլ թեմաներ չկան։</p>'}
          </div>
          <div class="card">
            <h3 style="margin-bottom:10px;">⚡ Օրական մարզումներ</h3>
            <div style="font-size:2rem;font-weight:900;color:var(--purple);">${p.stats.dailyTrainingsCompleted}</div>
            <p style="color:var(--text-muted);font-weight:700;">ավարտված օրվա մարզում • 🔥 ${p.stats.streakDays} օր անընդմեջ</p>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom:22px;">
          <div class="card">
            <h3 style="margin-bottom:10px;">📅 Շաբաթական առաջընթաց (վերջին 7 օր)</h3>
            <div class="chart-box">${buildBarChartSVG(last7, 'solved', '#3B82F6')}</div>
          </div>
          <div class="card">
            <h3 style="margin-bottom:10px;">🗓️ Ամսական առաջընթաց (4 շաբաթ)</h3>
            <div class="chart-box">${buildBarChartSVG(weeklyAgg, 'solved', '#8B5CF6')}</div>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-bottom:12px;">🏅 Ստացած մեդալներ և պարգևներ</h3>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${Data.MEDALS.map((m) => {
              const earned = p.medals.includes(m.id);
              return `<span class="chip" style="padding:8px 14px;background:${earned ? '#FEF3C7' : '#F1F5F9'};color:${earned ? '#92400E' : '#94A3B8'};border:2px solid ${earned ? '#F59E0B' : '#E2E8F0'};">${m.icon} ${m.title}</span>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 8. PARENT / TEACHER DASHBOARD ====================
  let parentUnlocked = false;

  function renderParent(container) {
    const { Storage, Data, Sound, Mascot } = window.MathWorld;
    const state = Storage.getState();

    if (!parentUnlocked) {
      container.innerHTML = `
        <div class="game-arena page-enter" style="max-width:460px;margin:20px auto;text-align:center;">
          <div style="font-size:3rem;margin-bottom:8px;">🔐</div>
          <h1 style="font-size:1.5rem;font-weight:900;margin-bottom:6px;">Ծնողի և ուսուցչի վահանակ</h1>
          <p style="color:var(--text-muted);font-weight:700;margin-bottom:16px;">
            Մուտք գործելու համար գրիր PIN կոդը (նախնական կոդը՝ <strong>1234</strong>)։
          </p>
          <form id="pin-form">
            <input type="password" id="pin-inp" class="math-input" placeholder="••••" maxlength="8" required style="margin-bottom:14px;" />
            <div><button type="submit" class="btn btn-primary">Մուտք գործել 🔓</button></div>
          </form>
          <div id="pin-err" style="margin-top:12px;"></div>
        </div>
      `;
      document.getElementById('pin-form').onsubmit = (e) => {
        e.preventDefault();
        const val = document.getElementById('pin-inp').value.trim();
        if (val === state.parentPin) {
          Sound.playCorrect();
          parentUnlocked = true;
          renderParent(container);
        } else {
          Sound.playGentleHint();
          document.getElementById('pin-err').innerHTML = `<div class="feedback-banner feedback-hint">Սխալ PIN կոդ։ Ստուգիր կոդը (նախնականը՝ 1234)։</div>`;
        }
      };
      return;
    }

    let inspectId = state.activeProfileId;
    function drawDashboard() {
      const child = state.profiles.find((x) => x.id === inspectId) || state.profiles[0];
      const acc = child.stats.totalSolved > 0 ? Math.round((child.stats.totalCorrect / child.stats.totalSolved) * 100) : 0;
      const skillRows = Object.entries(child.skills || {}).map(([k, v]) => ({
        name: Data.SKILL_LABELS[k] || k,
        attempts: v.attempts,
        correct: v.correct,
        acc: v.attempts > 0 ? Math.round((v.correct / v.attempts) * 100) : 0
      }));
      const weakTopics = skillRows.filter((s) => s.acc < 75);
      const last7 = Storage.getLastNDaysStats(child, 7);
      const last30 = Storage.getLastNDaysStats(child, 30);
      const weekTotal = last7.reduce((a, b) => a + b.solved, 0);
      const monthTotal = last30.reduce((a, b) => a + b.solved, 0);

      container.innerHTML = `
        <div class="page-enter">
          <div class="section-header">
            <div>
              <h1 class="section-title">👨‍👩‍👧 Ծնողի և ուսուցչի կառավարման վահանակ</h1>
              <p class="section-sub">Հետևիր երեխաների առաջընթացին, սահմանիր բարդություն և ստեղծիր անհատական առաջադրանքներ</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" id="par-add-child">➕ Ավելացնել երեխա</button>
              <button class="btn btn-soft btn-sm" id="par-lock-btn">🔒 Կողպել վահանակը</button>
            </div>
          </div>

          <!-- Child Selector -->
          <div class="card" style="margin-bottom:20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <strong>Ընտրված երեխայի պրոֆիլը՝</strong>
                <select id="par-child-sel" class="input-control">
                  ${state.profiles.map((pr) => `<option value="${pr.id}" ${pr.id === child.id ? 'selected' : ''}>${pr.name} (${pr.ageGroup} տ․)</option>`).join('')}
                </select>
              </div>
              <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                <label style="font-weight:800;font-size:0.86rem;">Տարիք՝</label>
                <select id="par-age-sel" class="input-control" style="padding:7px 10px;">
                  <option value="6-7" ${child.ageGroup === '6-7' ? 'selected' : ''}>6–7 տարեկան</option>
                  <option value="8-10" ${child.ageGroup === '8-10' ? 'selected' : ''}>8–10 տարեկան</option>
                </select>
                <label style="font-weight:800;font-size:0.86rem;">Մարզման բարդություն՝</label>
                <select id="par-diff-sel" class="input-control" style="padding:7px 10px;">
                  <option value="adaptive" ${child.preferredDifficulty === 'adaptive' ? 'selected' : ''}>Ադապտիվ (ավտոմատ)</option>
                  <option value="easy" ${child.preferredDifficulty === 'easy' ? 'selected' : ''}>Հեշտ</option>
                  <option value="medium" ${child.preferredDifficulty === 'medium' ? 'selected' : ''}>Միջին</option>
                  <option value="hard" ${child.preferredDifficulty === 'hard' ? 'selected' : ''}>Բարդ</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Weekly / Monthly Summary -->
          <div class="grid-4" style="margin-bottom:20px;">
            <div class="stat-card"><div class="stat-icon" style="background:#DBEAFE;">✅</div><div><div class="stat-val">${child.stats.totalSolved}</div><div class="stat-lbl">Ընդհանուր խնդիրներ</div></div></div>
            <div class="stat-card"><div class="stat-icon" style="background:#D1FAE5;">🎯</div><div><div class="stat-val">${acc}%</div><div class="stat-lbl">Ճշգրտություն</div></div></div>
            <div class="stat-card"><div class="stat-icon" style="background:#FEF3C7;">📅</div><div><div class="stat-val">${weekTotal}</div><div class="stat-lbl">Շաբաթական լուծված</div></div></div>
            <div class="stat-card"><div class="stat-icon" style="background:#EDE9FE;">🗓️</div><div><div class="stat-val">${monthTotal}</div><div class="stat-lbl">Ամսական լուծված</div></div></div>
          </div>

          <div class="grid-2" style="margin-bottom:20px;">
            <!-- Strengths & Weaknesses -->
            <div class="card">
              <h3 style="margin-bottom:12px;">📈 Հմտությունների վերլուծություն</h3>
              ${skillRows.length === 0 ? '<p style="color:var(--text-muted);">Տվյալներ դեռ չկան։ Երեխան դեռ չի խաղացել։</p>' : skillRows.map((s) => `
                <div style="margin-bottom:10px;">
                  <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:800;margin-bottom:4px;">
                    <span>${s.name}</span>
                    <span>${s.correct}/${s.attempts} (${s.acc}%)</span>
                  </div>
                  <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${s.acc}%;background:${s.acc >= 75 ? 'var(--green)' : 'var(--orange)'};"></div></div>
                </div>
              `).join('')}

              <div style="margin-top:14px;padding:12px;border-radius:14px;background:#FFF7ED;">
                <strong>Թեմաներ, որտեղ երեխան դժվարանում է․</strong>
                <div style="margin-top:4px;font-size:0.9rem;">
                  ${weakTopics.length > 0 ? weakTopics.map((w) => `• ${w.name} (${w.acc}%)`).join('<br/>') : 'Այս պահին դժվարություններ չեն նկատվել։'}
                </div>
              </div>
            </div>

            <!-- Custom Task Builder -->
            <div class="card">
              <h3 style="margin-bottom:12px;">📝 Ստեղծել անհատական առաջադրանք</h3>
              <form id="par-custom-form">
                <div class="form-group">
                  <label>Հարց կամ արտահայտություն</label>
                  <input type="text" id="ct-q" class="input-control" placeholder="Օրինակ՝ 24 + 18 = ? կամ 6 × 7 = ?" required />
                </div>
                <div class="form-group">
                  <label>Ճիշտ պատասխան (թիվ)</label>
                  <input type="number" id="ct-a" class="input-control" placeholder="Օրինակ՝ 42" required />
                </div>
                <div class="form-group">
                  <label>Հուշում երեխայի համար</label>
                  <input type="text" id="ct-h" class="input-control" placeholder="Օրինակ՝ Նախ գումարիր տասնավորները" />
                </div>
                <button type="submit" class="btn btn-green btn-sm">Ավելացնել երեխայի համար ➕</button>
              </form>

              <div style="margin-top:16px;">
                <strong>Պահպանված անհատական առաջադրանքներ (${(child.customTasks || []).length})․</strong>
                <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
                  ${(child.customTasks || []).map((t) => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#F8FAFC;border-radius:12px;font-size:0.88rem;">
                      <span><strong>${t.question}</strong> → ${t.answer}</span>
                      <button class="btn btn-soft btn-sm del-ct-btn" data-ctid="${t.id}">🗑️</button>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- PIN Settings -->
          <div class="card">
            <h3 style="margin-bottom:10px;">⚙️ Անվտանգություն (PIN կոդի փոփոխում)</h3>
            <form id="par-pin-change" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
              <input type="text" id="new-pin-inp" class="input-control" placeholder="Նոր PIN (4–8 թվանշան)" pattern="\\d{4,8}" required />
              <button type="submit" class="btn btn-primary btn-sm">Թարմացնել PIN-ը</button>
            </form>
          </div>
        </div>
      `;

      document.getElementById('par-lock-btn').onclick = () => {
        parentUnlocked = false;
        renderParent(container);
      };
      document.getElementById('par-add-child').onclick = () => openNewChildModal(() => drawDashboard());
      document.getElementById('par-child-sel').onchange = (e) => {
        inspectId = e.target.value;
        Storage.setActiveProfile(inspectId);
        window.MathWorld.App.refreshHeader();
        drawDashboard();
      };
      document.getElementById('par-age-sel').onchange = (e) => {
        Storage.updateProfile(child.id, { ageGroup: e.target.value });
        Mascot.showToast('Տարիքային խումբը փոխվեց');
        window.MathWorld.App.refreshHeader();
      };
      document.getElementById('par-diff-sel').onchange = (e) => {
        Storage.updateProfile(child.id, { preferredDifficulty: e.target.value });
        Mascot.showToast('Բարդության ռեժիմը պահպանվեց');
      };
      document.getElementById('par-custom-form').onsubmit = (e) => {
        e.preventDefault();
        Storage.addCustomTask(child.id, {
          question: document.getElementById('ct-q').value.trim(),
          answer: Number(document.getElementById('ct-a').value),
          hint: document.getElementById('ct-h').value.trim() || 'Ուշադիր հաշվիր մտքում։'
        });
        Sound.playCorrect();
        Mascot.showToast('Առաջադրանքը ավելացվեց երեխայի էջում ✓');
        drawDashboard();
      };
      container.querySelectorAll('.del-ct-btn').forEach((btn) => {
        btn.onclick = () => {
          Storage.removeCustomTask(child.id, btn.dataset.ctid);
          drawDashboard();
        };
      });
      document.getElementById('par-pin-change').onsubmit = (e) => {
        e.preventDefault();
        const np = document.getElementById('new-pin-inp').value.trim();
        if (Storage.setParentPin(np)) {
          Sound.playCorrect();
          Mascot.showToast('Նոր PIN կոդը պահպանվեց ✓');
          document.getElementById('new-pin-inp').value = '';
        } else {
          Mascot.showToast('Մուտքագրիր 4-ից 8 թվանշան։');
        }
      };
    }

    drawDashboard();
  }

  // ==================== 9. REWARDS & MEDALS PAGE ====================
  function renderRewards(container) {
    const { Storage, Data, Sound, Mascot } = window.MathWorld;
    const p = Storage.getActiveProfile();

    container.innerHTML = `
      <div class="page-enter">
        <div class="section-header">
          <div>
            <h1 class="section-title">🏆 Պարգևների, մեդալների և հերոսների սրահ</h1>
            <p class="section-sub">Հավաքիր աստղեր ճշգրտության, աշխատասիրության և հետևողականության համար</p>
          </div>
          <div class="stat-chips">
            <span class="chip chip-star">⭐ ${p.stats.stars} աստղ</span>
            <span class="chip chip-pts">💎 ${p.stats.points} միավոր</span>
          </div>
        </div>

        <div class="grid-3" style="margin-bottom:24px;">
          <div class="card" style="background:linear-gradient(135deg,#FEF3C7,#FFEDD5);">
            <h3>🌟 Օրվա լավագույն արդյունք</h3>
            <div style="font-size:2rem;font-weight:900;color:#B45309;margin:8px 0;">${p.stats.bestDailyScore || 0} միավոր</div>
            <p style="font-size:0.88rem;color:#78350F;font-weight:700;">Մեկ օրում հավաքած քո ռեկորդային միավորները</p>
          </div>
          <div class="card" style="background:linear-gradient(135deg,#EDE9FE,#FCE7F3);">
            <h3>🗓️ Շաբաթվա մարտահրավեր</h3>
            <div style="font-size:1.45rem;font-weight:900;color:#6D28D9;margin:10px 0;">
              ${p.stats.weeklyChallengeDone ? '🏅 Մրցանակը ստացված է' : '⏳ Ավարտիր 1 Օրվա մարզում'}
            </div>
            <p style="font-size:0.88rem;color:#4C1D95;font-weight:700;">Հետևողական մարզումը բերում է գավաթներ</p>
          </div>
          <div class="card" style="background:linear-gradient(135deg,#D1FAE5,#DBEAFE);">
            <h3>🏆 Վիրտուալ գավաթներ</h3>
            <div style="font-size:2rem;font-weight:900;color:#047857;margin:8px 0;">${p.medals.length} / ${Data.MEDALS.length}</div>
            <p style="font-size:0.88rem;color:#065F46;font-weight:700;">Նվաճած մեդալներ և գավաթներ</p>
          </div>
        </div>

        <h2 class="section-title" style="margin-bottom:14px;">🎖️ Մեդալներ և նվաճումներ</h2>
        <div class="grid-4" style="margin-bottom:26px;">
          ${Data.MEDALS.map((m) => {
            const has = p.medals.includes(m.id);
            return `
              <div class="card" style="text-align:center;opacity:${has ? 1 : 0.65};background:${has ? '#FFFBEB' : '#F8FAFC'};border-color:${has ? '#FBBF24' : '#E2E8F0'};">
                <div style="font-size:2.5rem;margin-bottom:8px;">${has ? m.icon : '🔒'}</div>
                <strong style="display:block;margin-bottom:4px;">${m.title}</strong>
                <small style="color:var(--text-muted);font-weight:600;">${m.desc}</small>
              </div>
            `;
          }).join('')}
        </div>

        <h2 class="section-title" style="margin-bottom:14px;">🦄 Բացիր նոր հերոսներ աստղերով</h2>
        <div class="grid-4">
          ${Data.CHARACTERS.map((ch) => {
            const unlocked = p.unlockedCharacters.includes(ch.id);
            const active = p.avatarId === ch.id;
            return `
              <div class="card" style="text-align:center;border-color:${active ? 'var(--purple)' : 'var(--border-soft)'};">
                <div style="font-size:2.8rem;margin-bottom:6px;">${ch.emoji}</div>
                <strong>${ch.name}</strong>
                <p style="font-size:0.82rem;color:var(--text-muted);margin:6px 0 12px;">${ch.desc}</p>
                ${unlocked
                  ? `<button class="btn btn-sm ${active ? 'btn-purple' : 'btn-soft'} rew-char-btn" data-cid="${ch.id}">${active ? 'Ակտիվ է ✓' : 'Ընտրել'}</button>`
                  : `<button class="btn btn-sm btn-yellow rew-char-btn" data-cid="${ch.id}">Բացել ${ch.cost} ⭐</button>`}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('.rew-char-btn').forEach((btn) => {
      btn.onclick = () => {
        const res = Storage.unlockCharacter(btn.dataset.cid);
        if (res.ok) {
          Sound.playCorrect();
          Mascot.burstConfetti(20);
          Mascot.showToast(res.msg);
          window.MathWorld.App.refreshHeader();
          renderRewards(container);
        } else {
          Sound.playGentleHint();
          Mascot.showToast(res.msg);
        }
      };
    });
  }

  window.MathWorld.Pages = {
    renderHome,
    renderProfile,
    renderAges,
    renderLevels,
    renderLogicHub,
    renderDailyTraining,
    renderProgress,
    renderParent,
    renderRewards
  };
})();
