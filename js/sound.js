(function () {
  window.MathWorld = window.MathWorld || {};
  let audioCtx = null;

  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function isEnabled() {
    return window.MathWorld.Storage.getState().soundEnabled !== false;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
    if (!isEnabled()) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playCorrect() {
    playTone(523.25, 0.12, 'triangle', 0.16, 0);
    playTone(659.25, 0.12, 'triangle', 0.16, 0.09);
    playTone(783.99, 0.22, 'triangle', 0.18, 0.18);
  }

  function playGentleHint() {
    playTone(392.0, 0.14, 'sine', 0.1, 0);
    playTone(349.23, 0.18, 'sine', 0.09, 0.12);
  }

  function playClick() {
    playTone(600, 0.05, 'sine', 0.08, 0);
  }

  function playBead() {
    playTone(280, 0.06, 'triangle', 0.15, 0);
    playTone(420, 0.04, 'sine', 0.08, 0.015);
  }

  function playTick() {
    playTone(880, 0.04, 'sine', 0.07, 0);
  }

  function playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(n, 0.22, 'triangle', 0.17, idx * 0.11);
    });
    playTone(1046.5, 0.45, 'sine', 0.15, 0.48);
  }

  function speakArmenian(text) {
    if (!isEnabled() || !('speechSynthesis' in window) || !text) return;
    try {
      const voices = window.speechSynthesis.getVoices();
      const hyVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('hy'));
      if (!hyVoice) return; // Avoid reading Armenian in an incompatible English/Russian phonetic voice
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.voice = hyVoice;
      utter.lang = hyVoice.lang;
      utter.rate = 0.96;
      utter.pitch = 1.08;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      // Ignore speech synthesis errors
    }
  }

  window.MathWorld.Sound = {
    playCorrect,
    playGentleHint,
    playClick,
    playBead,
    playTick,
    playFanfare,
    speakArmenian
  };
})();
