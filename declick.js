(() => {
  // 1. Увеличиваем системный аудио-буфер для Android/Quest 3 (убирает щелчки от недогрузки буфера)
  const OrigAC = window.AudioContext || window.webkitAudioContext;
  if (OrigAC) {
    const PatchedAC = function(opts) {
      return new OrigAC(Object.assign({ latencyHint: "playback" }, opts || {}));
    };
    PatchedAC.prototype = OrigAC.prototype;
    window.AudioContext = window.webkitAudioContext = PatchedAC;
  }

  // 2. Сглаживаем огибающую каждого пузырька (убираем клик фазы меандра на атаке 1ms и резкий стоп)
  const origCreateGain = AudioContext.prototype.createGain;
  AudioContext.prototype.createGain = function() {
    const g = origCreateGain.apply(this, arguments);
    const origLin = g.gain.linearRampToValueAtTime.bind(g.gain);
    const origExp = g.gain.exponentialRampToValueAtTime.bind(g.gain);
    g.gain.linearRampToValueAtTime = function(val, endTime) {
      const now = g.context.currentTime;
      const safeEnd = Math.max(endTime, now + 0.0045);
      return origLin(val, safeEnd);
    };
    g.gain.exponentialRampToValueAtTime = function(val, endTime) {
      const now = g.context.currentTime;
      const res = origExp(Math.max(0.00005, val), endTime);
      g.gain.setTargetAtTime(0, endTime, 0.004);
      return res;
    };
    return g;
  };
})();
