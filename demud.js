(() => {
  const pane3 = document.getElementById("p3");
  if (pane3) {
    const card = document.createElement("div");
    card.className = "card";
    card.id = "cardDeMud";
    card.innerHTML = `
      <div class="lbl"><h4>DYNAMIC DE-MUD & M/S CLEAN</h4><button type="button" id="btnDeMud" style="padding:4px 10px;font-size:11px">OFF</button></div>
      <div class="sub-desc">Auto-suppresses 130/240/380 Hz boxiness + cleans stereo Side mud below 330 Hz</div>
      <div class="row"><div class="lbl"><span>Max Resonance Cut</span><b id="vMudD">-6.5 dB</b></div><input type="range" id="mudDepth" min="0" max="24" step="0.5" value="6.5"></div>
      <div class="row"><div class="lbl"><span>Side Low-Cut (M/S)</span><b id="vMsCut">330 Hz</b></div><input type="range" id="msCut" min="60" max="650" step="10" value="330"></div>
    `;
    pane3.appendChild(card);
  }

  let deMudOn = false, wired = false, subNodes = [], sideHp1, sideHp2;
  const origSync = window.syncParams;

  window.syncParams = function() {
    if (typeof origSync === "function") origSync();
    if (typeof ctx === "undefined" || !ctx || typeof comp === "undefined" || !comp) return;

    if (!wired) {
      wired = true;
      const preBus = ctx.createGain();
      [dlyWet, shmWet, revWet].forEach(n => {
        if (n) { try { n.disconnect(comp); } catch (e) {} n.connect(preBus); }
      });
      if (window._phsOut) { try { window._phsOut.disconnect(comp); } catch (e) {} window._phsOut.connect(preBus); } else if (typeof tapeDly !== "undefined" && tapeDly) {
        try { tapeDly.disconnect(comp); } catch (e) {}
        tapeDly.connect(preBus);
      }

      const split = ctx.createChannelSplitter(2);
      const midSum = ctx.createGain(); midSum.gain.value = 0.5;
      const sideL = ctx.createGain(); sideL.gain.value = 0.5;
      const sideR = ctx.createGain(); sideR.gain.value = -0.5;
      const sideBus = ctx.createGain();

      sideHp1 = ctx.createBiquadFilter(); sideHp1.type = "highpass"; sideHp1.Q.value = 0.7;
      sideHp2 = ctx.createBiquadFilter(); sideHp2.type = "highpass"; sideHp2.Q.value = 0.7;

      preBus.connect(split);
      split.connect(midSum, 0); split.connect(midSum, 1);
      split.connect(sideL, 0); split.connect(sideR, 1);
      sideL.connect(sideBus); sideR.connect(sideBus);
      sideBus.connect(sideHp1); sideHp1.connect(sideHp2);

      const invSide = ctx.createGain(); invSide.gain.value = -1;
      sideHp2.connect(invSide);

      const msOut = ctx.createChannelMerger(2);
      midSum.connect(msOut, 0, 0); sideHp2.connect(msOut, 0, 0);
      midSum.connect(msOut, 0, 1); invSide.connect(msOut, 0, 1);

      const sumOut = ctx.createGain();
      const dryNode = ctx.createGain();
      msOut.connect(dryNode);
      dryNode.connect(sumOut);

      [130, 240, 380].forEach(freq => {
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = 2.4;
        const dyn = ctx.createDynamicsCompressor();
        dyn.threshold.value = -28; dyn.knee.value = 12; dyn.ratio.value = 8;
        dyn.attack.value = 0.008; dyn.release.value = 0.14;
        const cancelGain = ctx.createGain();
        cancelGain.gain.value = 0;

        msOut.connect(bp); bp.connect(dyn); dyn.connect(cancelGain); cancelGain.connect(sumOut);
        subNodes.push({ dyn, cancelGain });
      });

      window._deMudOut = sumOut;
      sumOut.connect(comp);
    }

    const depth = +(document.getElementById("mudDepth")?.value || 6.5);
    const msFreq = +(document.getElementById("msCut")?.value || 330);
    const setT = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
    setT("vMudD", "-" + depth.toFixed(1) + " dB");
    setT("vMsCut", msFreq + " Hz");

    if (sideHp1 && sideHp2) {
      const msActive = document.getElementById("btnMsOnly") ? (document.getElementById("btnMsOnly").textContent === "ON") : deMudOn; const f = msActive ? msFreq : 10;
      sideHp1.frequency.value = f;
      sideHp2.frequency.value = f;
    }
    const norm = deMudOn ? (depth / 24) : 0;
    subNodes.forEach(n => {
      n.dyn.threshold.value = -12 - norm * 26;
      n.cancelGain.gain.setTargetAtTime(-0.85 * norm, ctx.currentTime, 0.015);
    });
  };

  const btn = document.getElementById("btnDeMud");
  if (btn) {
    btn.onclick = () => {
      deMudOn = !deMudOn;
      btn.textContent = deMudOn ? "ON" : "OFF";
      btn.classList.toggle("on", deMudOn);
      window.syncParams();
    };
  }
  ["mudDepth", "msCut"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", () => window.syncParams());
  });
})();

(() => {
  const pane3 = document.getElementById("p3");
  const hpRow = document.getElementById("hp")?.closest(".row");
  const lpRow = document.getElementById("lp")?.closest(".row");
  const tapeCard = document.getElementById("tapeSel")?.closest(".card");
  if (pane3 && hpRow && lpRow && tapeCard) {
    const fCard = document.createElement("div");
    fCard.className = "card";
    fCard.innerHTML = "<h4>INPUT FILTERS (PRE-FX)</h4>";
    fCard.appendChild(hpRow);
    fCard.appendChild(lpRow);
    pane3.insertBefore(fCard, tapeCard);
  }
})();

(() => {
  ["lSub", "lMid", "lHi"].forEach((id, i) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.onclick = () => {
      if (typeof layerOn !== "undefined") {
        layerOn[i] = !layerOn[i];
        btn.classList.toggle("on", layerOn[i]);
      }
    };
  });
})();
