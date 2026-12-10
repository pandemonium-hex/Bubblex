(() => {
  // 1. Гарантируем, что любой вызов input/change на странице прогоняет полную цепочку window.syncParams
  document.querySelectorAll("input, select").forEach(el => {
    el.addEventListener("input", () => { if (typeof window.syncParams === "function") window.syncParams(); });
    el.addEventListener("change", () => { if (typeof window.syncParams === "function") window.syncParams(); });
  });

  // 2. Плавное сглаживание фидбека при нажатии Freeze и экономия CPU при Reverb Mix = 0
  let revSend = null;
  const origSync = window.syncParams;
  window.syncParams = function() {
    if (typeof origSync === "function") origSync();
    if (typeof ctx === "undefined" || !ctx) return;

    if (!revSend && typeof revPre !== "undefined" && revPre && typeof revNode !== "undefined" && revNode) {
      revSend = ctx.createGain();
      try { revPre.disconnect(revNode); } catch (e) {}
      revPre.connect(revSend);
      revSend.connect(revNode);
    }

    const rm = +(document.getElementById("revM")?.value || 0);
    if (revSend) revSend.gain.value = rm === 0 ? 0 : 1;

    if (typeof dlyFbL !== "undefined" && dlyFbL && typeof dlyFbR !== "undefined" && dlyFbR) {
      const targetFb = dlyFbL.gain.value;
      dlyFbL.gain.setTargetAtTime(targetFb, ctx.currentTime, 0.018);
      dlyFbR.gain.setTargetAtTime(targetFb, ctx.currentTime, 0.018);
    }
  };
})();
