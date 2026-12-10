(() => {
  const pane3 = document.getElementById("p3");
  if (pane3) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="lbl"><h4>DYNAMIC DE-HARSH (ANTI-PIERCE)</h4><button type="button" id="btnDeHarsh" class="on" style="padding:4px 10px;font-size:11px">ON</button></div>
      <div class="sub-desc">Fast transient taming at 3.2 kHz, 4.2 kHz & 6.8 kHz without dulling air</div>
      <div class="row"><div class="lbl"><span>Max Harsh Cut</span><b id="vHarshD">-10.0 dB</b></div><input type="range" id="harshDepth" min="0" max="24" step="0.5" value="10"></div>
    `;
    const compCard = document.getElementById("btnComp")?.closest(".card");
    if (compCard) pane3.insertBefore(card, compCard);
    else pane3.appendChild(card);
  }

  let deHarshOn = true, wired = false, hfNodes = [];
  const origSync = window.syncParams;

  window.syncParams = function() {
    if (typeof origSync === "function") origSync();
    if (typeof ctx === "undefined" || !ctx || typeof comp === "undefined" || !comp) return;

    if (!wired) {
      wired = true;
      // Перехватываем сигнал на входе в comp (после De-Mud)
      const inTap = ctx.createGain();
      const outSum = ctx.createGain();
      const dry = ctx.createGain();

      // Перенаправляем всё, что шло в comp, в inTap
      if (typeof sumOut !== "undefined" && sumOut) {
        try { sumOut.disconnect(comp); } catch (e) {}
        sumOut.connect(inTap);
      } else {
        [dlyWet, shmWet, revWet].forEach(n => {
          if (n) { try { n.disconnect(comp); } catch (e) {} n.connect(inTap); }
        });
      }

      inTap.connect(dry);
      dry.connect(outSum);

      // 3 узких высокочастотных полосы с быстрой атакой (2 мс) и коротким релизом (75 мс)
      [3200, 4200, 6800].forEach(freq => {
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = freq;
        bp.Q.value = 3.8;

        const dyn = ctx.createDynamicsCompressor();
        dyn.threshold.value = -26;
        dyn.knee.value = 10;
        dyn.ratio.value = 10;
        dyn.attack.value = 0.002;
        dyn.release.value = 0.075;

        const cancelGain = ctx.createGain();
        cancelGain.gain.value = -0.4;

        inTap.connect(bp);
        bp.connect(dyn);
        dyn.connect(cancelGain);
        cancelGain.connect(outSum);
        hfNodes.push({ dyn, cancelGain });
      });

      outSum.connect(comp);
    }

    const depth = +(document.getElementById("harshDepth")?.value || 10);
    const lbl = document.getElementById("vHarshD");
    if (lbl) lbl.textContent = "-" + depth.toFixed(1) + " dB";

    const norm = deHarshOn ? (depth / 24) : 0;
    hfNodes.forEach(n => {
      n.dyn.threshold.value = -14 - norm * 24;
      n.cancelGain.gain.value = -0.85 * norm;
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
