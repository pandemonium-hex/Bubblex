(() => {
  let activeVoices = 0;
  const MAX_VOICES = 28;
  const origTrigger = window.triggerBubble;
  if (typeof origTrigger === "function") {
    window.triggerBubble = function() {
      if (document.hidden || activeVoices >= MAX_VOICES) return;
      activeVoices++;
      setTimeout(() => { activeVoices = Math.max(0, activeVoices - 1); }, 650);
      origTrigger();
    };
  }

  // Авто-защита буфера записи (макс 15 мин непрерывного WAV)
  setInterval(() => {
    if (window._recOn && window._recL && window._recL.length > 9600) {
      const btn = document.getElementById("btnRec");
      if (btn) btn.click();
    }
  }, 5000);

  // Предотвращение пачки нот после снятия/надевания шлема
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && typeof playing !== "undefined" && playing) {
      if (typeof timer !== "undefined") clearTimeout(timer);
      if (typeof scheduleNext === "function") scheduleNext();
    }
  });
})();
