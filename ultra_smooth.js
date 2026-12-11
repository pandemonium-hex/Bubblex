(() => {
  // 1. Плавное сглаживание ручек микса Sparkle (Fizz) и Lo-Fi без ступенек
  const origSync = window.syncParams;
  window.syncParams = function() {
    if (typeof origSync === "function") origSync();
    if (typeof ctx === "undefined" || !ctx) return;
    const now = ctx.currentTime;
    if (typeof spkGain !== "undefined" && spkGain) {
      const target = spkGain.gain.value;
      spkGain.gain.setTargetAtTime(target, now, 0.015);
    }
  };

  // 2. Мягкий анти-клик при нажатии Play / Stop (плавный фейд мастера за 25 мс)
  const playBtn = document.getElementById("btnPlay");
  if (playBtn) {
    playBtn.addEventListener("click", () => {
      if (typeof ctx !== "undefined" && ctx && typeof master !== "undefined" && master) {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(playing ? 0.001 : master.gain.value, now);
        master.gain.setTargetAtTime(playing ? 0.85 : 0.0001, now, 0.025);
      }
    }, true);
  }
})();
