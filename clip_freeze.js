(() => {
  const spaceCard = document.querySelector("#p2 .card");
  if (spaceCard) {
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `<div class="lbl"><span>Freeze Feedback</span><b id="vFrzFb">99.2%</b></div><input type="range" id="frzFb" min="88" max="100" step="0.2" value="99.2">`;
    spaceCard.appendChild(row);
    document.getElementById("frzFb").oninput = e => {
      document.getElementById("vFrzFb").textContent = (+e.target.value).toFixed(1) + "%";
      if (typeof syncParams === "function") syncParams();
    };
  }

  let clipperInstalled = false;
  const origSync = window.syncParams;
  window.syncParams = function() {
    if (typeof origSync === "function") origSync();
    if (typeof ctx !== "undefined" && ctx && typeof master !== "undefined" && master && !clipperInstalled) {
      clipperInstalled = true;
      const shaper = ctx.createWaveShaper();
      const n = 44100, curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh(x * 1.35) / Math.tanh(1.35);
      }
      shaper.curve = curve;
      shaper.oversample = "2x";
      master.disconnect();
      master.connect(shaper);
      shaper.connect(ctx.destination);
      if (typeof recDest !== "undefined" && recDest) shaper.connect(recDest);
      if (typeof recNode !== "undefined" && recNode) shaper.connect(recNode);
    }
    if (typeof frozen !== "undefined" && frozen && typeof dlyFbL !== "undefined" && dlyFbL) {
      const fEl = document.getElementById("frzFb");
      const val = fEl ? (+fEl.value / 100) : 0.992;
      dlyFbL.gain.value = val;
      dlyFbR.gain.value = val;
    }
  };
})();
