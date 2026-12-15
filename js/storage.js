(function () {
  window.MathWorld = window.MathWorld || {};
  const STORAGE_KEY = 'mathworld_armenian_v1';

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createProfile(name, ageGroup, avatarId) {
    const id = 'child_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    return {
      id,
      name: name || 'Արամ',
      ageGroup: ageGroup === '8-10' ? '8-10' : '6-7',
      avatarId: avatarId || 'star',
      unlockedCharacters: ['star', 'fox', 'owl'],
      unlockedLevel: 1,
      selectedLevel: 1,
      levelMastery: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      stats: {
        points: 0,
        stars: 0,
        totalSolved: 0,
        totalCorrect: 0,
        totalWrong: 0,
        dailyTrainingsCompleted: 0,
        streakDays: 1,
        lastActiveDate: todayStr(),
        bestDailyScore: 0,
        weeklyChallengeDone: false
      },
      personalBests: {},
      skills: {},
      dailyLog: {},
      medals: [],
      customTasks: [],
      preferredDifficulty: 'adaptive'
    };
  }

  function defaultState() {
    const starter = createProfile('Հյուր (Փոքրիկ հանճար)', '6-7', 'star');
    return {
      version: 1,
      soundEnabled: true,
      parentPin: '1234',
      activeProfileId: starter.id,
      profiles: [starter]
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const def = defaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
        return def;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
        const def = defaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
        return def;
      }
      return parsed;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors gracefully
    }
  }

  function getState() {
    return state;
  }

  function getActiveProfile() {
    let p = state.profiles.find((x) => x.id === state.activeProfileId);
    if (!p) {
      p = state.profiles[0];
      state.activeProfileId = p.id;
      saveState();
    }
    ensureDailyStreak(p);
    return p;
  }

  function ensureDailyStreak(p) {
    const today = todayStr();
    if (!p.stats.lastActiveDate) {
      p.stats.lastActiveDate = today;
      p.stats.streakDays = 1;
      saveState();
      return;
    }
    if (p.stats.lastActiveDate !== today) {
      const prev = new Date(p.stats.lastActiveDate + 'T00:00:00');
      const curr = new Date(today + 'T00:00:00');
      const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        p.stats.streakDays = (p.stats.streakDays || 1) + 1;
      } else if (diffDays > 1) {
        p.stats.streakDays = 1;
      }
      p.stats.lastActiveDate = today;
      saveState();
    }
  }

  function setActiveProfile(id) {
    if (state.profiles.some((p) => p.id === id)) {
      state.activeProfileId = id;
      saveState();
      return true;
    }
    return false;
  }

  function addProfile(name, ageGroup, avatarId) {
    const p = createProfile(name, ageGroup, avatarId);
    state.profiles.push(p);
    state.activeProfileId = p.id;
    saveState();
    return p;
  }

  function updateProfile(id, patch) {
    const p = state.profiles.find((x) => x.id === id);
    if (!p) return null;
    Object.assign(p, patch);
    saveState();
    return p;
  }

  function deleteProfile(id) {
    if (state.profiles.length <= 1) return false;
    state.profiles = state.profiles.filter((x) => x.id !== id);
    if (state.activeProfileId === id) {
      state.activeProfileId = state.profiles[0].id;
    }
    saveState();
    return true;
  }

  function recordAnswer(skill, isCorrect, pointsEarned) {
    const p = getActiveProfile();
    const today = todayStr();

    p.stats.totalSolved += 1;
    if (isCorrect) {
      p.stats.totalCorrect += 1;
      p.stats.points += pointsEarned || 10;
    } else {
      p.stats.totalWrong += 1;
    }

    if (!p.skills[skill]) {
      p.skills[skill] = { attempts: 0, correct: 0 };
    }
    p.skills[skill].attempts += 1;
    if (isCorrect) {
      p.skills[skill].correct += 1;
    }

    if (!p.dailyLog[today]) {
      p.dailyLog[today] = { solved: 0, correct: 0, points: 0, sessions: 0 };
    }
    p.dailyLog[today].solved += 1;
    if (isCorrect) {
      p.dailyLog[today].correct += 1;
      p.dailyLog[today].points += pointsEarned || 10;
    }
    if (p.dailyLog[today].points > (p.stats.bestDailyScore || 0)) {
      p.stats.bestDailyScore = p.dailyLog[today].points;
    }

    checkMedals(p);
    saveState();
  }

  function completeSession(gameId, correctCount, totalCount, levelUsed, extraStars) {
    const p = getActiveProfile();
    const today = todayStr();
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    let earnedStars = extraStars || 0;
    if (accuracy >= 90) earnedStars += 3;
    else if (accuracy >= 70) earnedStars += 2;
    else if (accuracy >= 40) earnedStars += 1;

    p.stats.stars += earnedStars;
    p.stats.points += earnedStars * 15;

    if (!p.dailyLog[today]) {
      p.dailyLog[today] = { solved: 0, correct: 0, points: 0, sessions: 0 };
    }
    p.dailyLog[today].sessions += 1;
    p.dailyLog[today].points += earnedStars * 15;

    // Personal best for "Beat Yourself"
    const prevBest = p.personalBests[gameId] || { bestScore: 0, bestAccuracy: 0 };
    const isNewBest = accuracy > prevBest.bestAccuracy || (accuracy === prevBest.bestAccuracy && correctCount > prevBest.bestScore);
    if (isNewBest) {
      p.personalBests[gameId] = {
        bestScore: Math.max(prevBest.bestScore, correctCount),
        bestAccuracy: Math.max(prevBest.bestAccuracy, accuracy)
      };
    }

    // Level mastery progression: child must master (>=70% accuracy) to unlock next level!
    let unlockedNewLevel = null;
    if (levelUsed && levelUsed >= 1 && levelUsed <= 5) {
      const oldM = p.levelMastery[levelUsed] || 0;
      p.levelMastery[levelUsed] = Math.max(oldM, accuracy);
      if (accuracy >= 70 && levelUsed === p.unlockedLevel && p.unlockedLevel < 5) {
        p.unlockedLevel += 1;
        p.selectedLevel = p.unlockedLevel;
        unlockedNewLevel = p.unlockedLevel;
      }
    }

    const newMedals = checkMedals(p);
    saveState();

    return {
      earnedStars,
      accuracy,
      isNewBest,
      unlockedNewLevel,
      newMedals
    };
  }

  function markDailyTrainingDone() {
    const p = getActiveProfile();
    const today = todayStr();
    p.stats.dailyTrainingsCompleted += 1;
    p.stats.stars += 5;
    p.stats.points += 100;
    p.stats.weeklyChallengeDone = true;
    if (!p.dailyLog[today]) {
      p.dailyLog[today] = { solved: 0, correct: 0, points: 0, sessions: 0 };
    }
    p.dailyLog[today].dailyTrainingDone = true;
    const newMedals = checkMedals(p);
    saveState();
    return newMedals;
  }

  function checkMedals(p) {
    const { MEDALS } = window.MathWorld.Data;
    const newlyEarned = [];
    MEDALS.forEach((m) => {
      if (!p.medals.includes(m.id) && m.check(p)) {
        p.medals.push(m.id);
        newlyEarned.push(m);
      }
    });
    return newlyEarned;
  }

  function unlockCharacter(charId) {
    const p = getActiveProfile();
    const char = window.MathWorld.Data.CHARACTERS.find((c) => c.id === charId);
    if (!char) return { ok: false, msg: 'Հերոսը չգտնվեց' };
    if (p.unlockedCharacters.includes(charId)) {
      p.avatarId = charId;
      saveState();
      return { ok: true, msg: 'Հերոսը ընտրվեց։' };
    }
    if (p.stats.stars < char.cost) {
      return { ok: false, msg: `Անհրաժեշտ է ${char.cost} աստղ (${char.cost - p.stats.stars} աստղ էլ հավաքիր)։` };
    }
    p.stats.stars -= char.cost;
    p.unlockedCharacters.push(charId);
    p.avatarId = charId;
    saveState();
    return { ok: true, msg: `Շնորհավորում ենք։ Բացեցիր «${char.name}» հերոսին։` };
  }

  function addCustomTask(childId, taskObj) {
    const p = state.profiles.find((x) => x.id === childId);
    if (!p) return false;
    p.customTasks = p.customTasks || [];
    p.customTasks.unshift({
      id: 'ct_' + Date.now(),
      createdAt: todayStr(),
      ...taskObj
    });
    saveState();
    return true;
  }

  function removeCustomTask(childId, taskId) {
    const p = state.profiles.find((x) => x.id === childId);
    if (!p || !p.customTasks) return;
    p.customTasks = p.customTasks.filter((t) => t.id !== taskId);
    saveState();
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    return state.soundEnabled;
  }

  function setParentPin(newPin) {
    if (/^\d{4,8}$/.test(newPin)) {
      state.parentPin = newPin;
      saveState();
      return true;
    }
    return false;
  }

  function getLastNDaysStats(p, n) {
    const res = [];
    const now = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${day}`;
      const log = p.dailyLog[key] || { solved: 0, correct: 0, points: 0, sessions: 0 };
      res.push({
        date: key,
        label: `${day}.${m}`,
        ...log
      });
    }
    return res;
  }

  window.MathWorld.Storage = {
    todayStr,
    getState,
    saveState,
    getActiveProfile,
    setActiveProfile,
    addProfile,
    updateProfile,
    deleteProfile,
    recordAnswer,
    completeSession,
    markDailyTrainingDone,
    unlockCharacter,
    addCustomTask,
    removeCustomTask,
    toggleSound,
    setParentPin,
    getLastNDaysStats
  };
})();
