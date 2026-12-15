(function () {
  window.MathWorld = window.MathWorld || {};

  function renderMascotSVG(avatarId = 'star', size = 140, mood = 'happy') {
    const eyeExpr =
      mood === 'cheering'
        ? '<path d="M40 50 Q44 44 48 50" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/><path d="M62 50 Q66 44 70 50" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>'
        : '<circle cx="44" cy="49" r="4.2" fill="#1E293B"/><circle cx="66" cy="49" r="4.2" fill="#1E293B"/><circle cx="45.5" cy="47.5" r="1.4" fill="#FFF"/><circle cx="67.5" cy="47.5" r="1.4" fill="#FFF"/>';

    const mouthExpr =
      mood === 'thinking'
        ? '<circle cx="55" cy="63" r="3.5" fill="#1E293B"/>'
        : '<path d="M46 60 Q55 70 64 60" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>';

    const cheeks = '<circle cx="36" cy="57" r="4.5" fill="#FDA4AF" opacity="0.7"/><circle cx="74" cy="57" r="4.5" fill="#FDA4AF" opacity="0.7"/>';

    if (avatarId === 'robot') {
      return `
      <svg width="${size}" height="${size}" viewBox="0 0 110 110" aria-hidden="true">
        <line x1="55" y1="8" x2="55" y2="22" stroke="#FBBF24" stroke-width="4" stroke-linecap="round"/>
        <circle cx="55" cy="8" r="5" fill="#EC4899"/>
        <rect x="23" y="22" width="64" height="58" rx="18" fill="#60A5FA" stroke="#FFF" stroke-width="4"/>
        <rect x="31" y="33" width="48" height="36" rx="12" fill="#EFF6FF"/>
        ${eyeExpr}
        ${cheeks}
        ${mouthExpr}
        <rect x="36" y="83" width="38" height="18" rx="9" fill="#3B82F6" stroke="#FFF" stroke-width="3"/>
        <circle cx="55" cy="92" r="4" fill="#FDE047"/>
      </svg>`;
    }

    if (avatarId === 'fox') {
      return `
      <svg width="${size}" height="${size}" viewBox="0 0 110 110" aria-hidden="true">
        <polygon points="22,42 30,14 48,34" fill="#F97316" stroke="#FFF" stroke-width="3"/>
        <polygon points="88,42 80,14 62,34" fill="#F97316" stroke="#FFF" stroke-width="3"/>
        <circle cx="55" cy="57" r="34" fill="#FB923C" stroke="#FFF" stroke-width="4"/>
        <path d="M25 60 Q55 92 85 60 Q72 86 55 88 Q38 86 25 60Z" fill="#FFF7ED"/>
        ${eyeExpr}
        ${cheeks}
        <polygon points="51,57 59,57 55,62" fill="#1E293B"/>
        ${mouthExpr}
      </svg>`;
    }

    if (avatarId === 'owl') {
      return `
      <svg width="${size}" height="${size}" viewBox="0 0 110 110" aria-hidden="true">
        <ellipse cx="55" cy="58" rx="35" ry="37" fill="#8B5CF6" stroke="#FFF" stroke-width="4"/>
        <circle cx="43" cy="48" r="13" fill="#FFF"/>
        <circle cx="67" cy="48" r="13" fill="#FFF"/>
        ${eyeExpr}
        <polygon points="50,56 60,56 55,65" fill="#FBBF24"/>
        <ellipse cx="55" cy="79" rx="18" ry="12" fill="#EDE9FE"/>
      </svg>`;
    }

    // Default: Wise Star (Աստղիկ Գիտունիկ) or other playful emblem
    const charEmoji = (window.MathWorld.Data.CHARACTERS.find((c) => c.id === avatarId) || {}).emoji;
    if (avatarId !== 'star' && charEmoji) {
      return `
      <svg width="${size}" height="${size}" viewBox="0 0 110 110" aria-hidden="true">
        <defs>
          <linearGradient id="badgeG_${avatarId}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDE047"/>
            <stop offset="100%" stop-color="#F97316"/>
          </linearGradient>
        </defs>
        <circle cx="55" cy="55" r="46" fill="url(#badgeG_${avatarId})" stroke="#FFF" stroke-width="5"/>
        <text x="55" y="72" text-anchor="middle" font-size="52">${charEmoji}</text>
      </svg>`;
    }

    return `
      <svg width="${size}" height="${size}" viewBox="0 0 110 110" aria-hidden="true">
        <defs>
          <linearGradient id="starMascotGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDE047"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <path d="M55 8 L68 35 L98 39 L76 60 L82 90 L55 75 L28 90 L34 60 L12 39 L42 35 Z"
          fill="url(#starMascotGrad)" stroke="#FFF" stroke-width="4" stroke-linejoin="round"/>
        ${eyeExpr}
        ${cheeks}
        ${mouthExpr}
      </svg>`;
  }

  function burstConfetti(count = 30) {
    const layer = document.getElementById('confetti-layer');
    if (!layer) return;
    const colors = ['#3B82F6', '#7C3AED', '#FBBF24', '#10B981', '#F97316', '#EC4899'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.top = '-15px';
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.width = (8 + Math.random() * 8) + 'px';
      piece.style.height = (8 + Math.random() * 8) + 'px';
      piece.style.animationDelay = (Math.random() * 0.35) + 's';
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 2100);
    }
  }

  function showToast(msg) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  window.MathWorld.Mascot = {
    renderMascotSVG,
    burstConfetti,
    showToast
  };
})();
