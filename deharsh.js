(() => {
  const pane3 = document.getElementById("p3");
  if (pane3) {
    const card = document.createElement("div");
    card.className = "card";
    card.id = "cardDeHarsh";
    card.innerHTML = `
      <div class="lbl"><h4>DYNAMIC DE-HARSH (ANTI-PIERCE)</h4><button type="button" id="btnDeHarsh" style="padding:4px 10px;font-size:11px">OFF</button></div>
      <div class="sub-desc">Fast transient taming at 3.2 kHz, 4.2 kHz & 6.8 kHz without dulling air</div>
      <div class="row"><div class="lbl"><span>Max Harsh Cut</span><b id="vHarshD">-7.5 dB</b></div><input type="range" id="harshDepth" min="0" max="24" step="0.5" value="7.5"></div>
    `;
    pane3.appendChild(card);

    setTimeout(() => {
      const compCard = document.getElementById("btnComp")?.closest(".card");
      if (compCard) pane3.appendChild(compCard);
    }, 80);
  }

  let deHarshOn = false, wired = false, hfNodes = [];
  const origSync = window.syncParams;

  window.syncParams = function() {
    if (typeof origSync === "function") origSync();
    if (typeof ctx === "undefined" || !ctx || typeof comp === "undefined" || !comp || !window._deMudOut) return;

    if (!wired) {
      wired = true;
      try { window._deMudOut.disconnect(comp); } catch (e) {}
      const outSum = ctx.createGain();
      const dry = ctx.createGain();
      window._deMudOut.connect(dry);
      dry.connect(outSum);

      [3200, 4200, 6800].forEach(freq => {
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = 3.8;
        const dyn = ctx.createDynamicsCompressor();
        dyn.threshold.value = -26; dyn.knee.value = 10; dyn.ratio.value = 10;
        dyn.attack.value = 0.002; dyn.release.value = 0.075;
        const cancelGain = ctx.createGain();
        cancelGain.gain.value = 0;

        window._deMudOut.connect(bp); bp.connect(dyn); dyn.connect(cancelGain); cancelGain.connect(outSum);
        hfNodes.push({ dyn, cancelGain });
      });

      outSum.connect(comp);
    }

    const depth = +(document.getElementById("harshDepth")?.value || 7.5);
    const lbl = document.getElementById("vHarshD");
    if (lbl) lbl.textContent = "-" + depth.toFixed(1) + " dB";

    const norm = deHarshOn ? (depth / 24) : 0;
    hfNodes.forEach(n => {
      n.dyn.threshold.value = -14 - norm * 24;
      n.cancelGain.gain.setTargetAtTime(-0.85 * norm, ctx.currentTime, 0.015);
    });
  };

  const btn = document.getElementById("btnDeHarsh");
  if (btn) {
    btn.onclick = () => {
      deHarshOn = !deHarshOn;
      btn.textContent = deHarshOn ? "ON" : "OFF";
      btn.classList.toggle("on", deHarshOn);
      window.syncParams();
    };
  }
  const sl = document.getElementById("harshDepth");
  if (sl) sl.addEventListener("input", () => window.syncParams());
})();
