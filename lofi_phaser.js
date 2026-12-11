(() => {
  const pane3 = document.getElementById("p3");
  if (pane3) {
    const lofiCard = document.createElement("div");
    lofiCard.className = "card";
    lofiCard.innerHTML = `
      <div class="lbl"><h4>LO-FI CRUSHER (PRE-DELAY)</h4><span class="pill-tag" id="lofiSt">Bypassed (Off)</span></div>
      <div class="row"><div class="lbl"><span>Bit Depth</span><b id="vBits">12 bit</b></div><input type="range" id="lofiBits" min="3" max="16" step="1" value="12"></div>
      <div class="row"><div class="lbl"><span>Sample Reduction</span><b id="vRed">4x</b></div><input type="range" id="lofiRed" min="1" max="28" step="1" value="4"></div>
   <div class="row"><div class="lbl"><span>Lo-Fi High-Pass</span><b id="vLofiHp">60 Hz</b></div><input type="range" id="lofiHp" min="20" max="1500" step="10" value="60"></div>
   <div class="row"><div class="lbl"><span>Lo-Fi Low-Pass</span><b id="vLofiLp">12000 Hz</b></div><input type="range" id="lofiLp" min="600" max="16000" step="100" value="12000"></div>
      <div class="row"><div class="lbl"><span>Lo-Fi Mix (0% = Off)</span><b id="vLofiM">Off (0%)</b></div><input type="range" id="lofiM" min="0" max="100" value="0"></div>
    `;
    const phaserCard = document.createElement("div");
    phaserCard.className = "card";
    phaserCard.innerHTML = `
      <div class="lbl"><h4>LIQUID PHASER (PRE-DELAY)</h4><span class="pill-tag" id="phsSt">Bypassed (Off)</span></div>
      <div class="row"><div class="lbl"><span>Phaser Preset</span></div><select class="sub" id="phsSel">
        <option value="0">Liquid Cola (4-Stage)</option>
        <option value="1">Slow Space Sweep</option>
        <option value="2">Y2K Jet Spiral</option>
        <option value="3">Deep Bubble Notch</option>
        <option value="4">Crystal Dual-LFO</option>
        <option value="5">Fast Underwater</option>
      </select></div>
      <div class="row"><div class="lbl"><span>Phaser Mix (0% = Off)</span><b id="vPhsM">Off (0%)</b></div><input type="range" id="phsM" min="0" max="100" value="0"></div>
    `;
    pane3.appendChild(lofiCard);
    pane3.appendChild(phaserCard);
  }

  const PHS_PRESETS = [
    { rate: 0.35, base: 720, depth: 520, q: 2.2 },
    { rate: 0.14, base: 540, depth: 420, q: 1.6 },
    { rate: 0.65, base: 1100, depth: 850, q: 3.4 },
    { rate: 0.22, base: 420, depth: 310, q: 2.8 },
    { rate: 0.48, base: 920, depth: 680, q: 1.9 },
    { rate: 1.45, base: 800, depth: 600, q: 2.5 }
  ];

  let fxWired = false, lofiDry, lofiWet, lofiHpF, lofiLpF, phsDry, phsWet, phsLfo, phsLfoGain, phsFilters = [];
  const origSync = window.syncParams;

  window.syncParams = function() {
    if (typeof origSync === "function") origSync();
    if (typeof ctx === "undefined" || !ctx || typeof tapeDly === "undefined" || !tapeDly) return;

    if (!fxWired) {
      fxWired = true;
      tapeDly.disconnect();

      lofiDry = ctx.createGain();
      lofiWet = ctx.createGain();
      const lofiSum = ctx.createGain();
      const crusher = ctx.createScriptProcessor(2048, 2, 2);
      let holdL = 0, holdR = 0, cnt = 0;
      crusher.onaudioprocess = ev => {
        const inL = ev.inputBuffer.getChannelData(0), inR = ev.inputBuffer.getChannelData(1);
        const outL = ev.outputBuffer.getChannelData(0), outR = ev.outputBuffer.getChannelData(1);
        const lm = +(document.getElementById("lofiM")?.value || 0);
        if (lm === 0) { outL.set(inL); outR.set(inR); return; }
        const bits = +(document.getElementById("lofiBits")?.value || 12);
        const red = +(document.getElementById("lofiRed")?.value || 4);
        const step = Math.pow(0.5, bits - 1);
        for (let i = 0; i < inL.length; i++) {
          if (++cnt >= red) {
            cnt = 0;
            holdL = step * Math.floor(inL[i] / step + 0.5);
            holdR = step * Math.floor(inR[i] / step + 0.5);
          }
          outL[i] = holdL;
          outR[i] = holdR;
        }
      };

      tapeDly.connect(lofiDry);
      window._crusher=crusher;window._crusherOn=false;
      lofiDry.connect(lofiSum);
      lofiWet.connect(lofiSum);

      phsDry = ctx.createGain();
      phsWet = ctx.createGain();
      const phsSum = ctx.createGain();
      phsLfo = ctx.createOscillator();
      phsLfoGain = ctx.createGain();
      phsLfo.connect(phsLfoGain);

      let chain = lofiSum;
      for (let i = 0; i < 4; i++) {
        const ap = ctx.createBiquadFilter();
        ap.type = "allpass";
        phsLfoGain.connect(ap.frequency);
        chain.connect(ap);
        chain = ap;
        phsFilters.push(ap);
      }
      phsLfo.start();

      lofiSum.connect(phsDry);
      chain.connect(phsWet);
      phsDry.connect(phsSum);
      phsWet.connect(phsSum);

      phsSum.connect(dlyL);
      phsSum.connect(revPre);
      window._phsOut = phsSum; phsSum.connect(comp);
    }

    const lm = +(document.getElementById("lofiM")?.value || 0) / 100;
    const pm = +(document.getElementById("phsM")?.value || 0) / 100;
    const bits = document.getElementById("lofiBits")?.value || 12;
    const red = document.getElementById("lofiRed")?.value || 4;
    const p = PHS_PRESETS[+(document.getElementById("phsSel")?.value || 0)] || PHS_PRESETS[0];

    lofiDry.gain.value = lm === 0 ? 1 : (1 - lm * 0.7);
    lofiWet.gain.value = lm === 0 ? 0 : lm; if (lofiHpF && lofiLpF) { lofiHpF.frequency.value = +(document.getElementById("lofiHp")?.value || 60); lofiLpF.frequency.value = +(document.getElementById("lofiLp")?.value || 12000); } if(window._crusher){if(lm>0&&!window._crusherOn){tapeDly.connect(window._crusher);window._lofiHpF = ctx.createBiquadFilter(); lofiHpF.type = "highpass"; lofiHpF.Q.value = 0.7; lofiLpF = ctx.createBiquadFilter(); lofiLpF.type = "lowpass"; lofiLpF.Q.value = 0.7; crusher.connect(lofiHpF); lofiHpF.connect(lofiLpF); lofiLpF.connect(lofiWet);window._crusherOn=true;}else if(lm===0&&window._crusherOn){try{tapeDly.disconnect(window._crusher);window._crusher.disconnect();}catch(e){}window._crusherOn=false;}}

    phsDry.gain.value = pm === 0 ? 1 : (1 - pm * 0.5);
    phsWet.gain.value = pm === 0 ? 0 : pm * 0.85;
    phsLfo.frequency.value = pm === 0 ? 0.01 : p.rate;
    phsLfoGain.gain.value = pm === 0 ? 0 : p.depth;
    phsFilters.forEach(f => { f.frequency.value = p.base; f.Q.value = p.q; });

    const setT = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
    setT("vBits", bits + " bit");
    setT("vRed", red + "x"); setT("vLofiHp", (document.getElementById("lofiHp")?.value || 60) + " Hz"); setT("vLofiLp", (document.getElementById("lofiLp")?.value || 12000) + " Hz");
    setT("vLofiM", lm === 0 ? "Off (0%)" : Math.round(lm * 100) + "%");
    setT("lofiSt", lm === 0 ? "Bypassed (Off)" : "Active");
    setT("vPhsM", pm === 0 ? "Off (0%)" : Math.round(pm * 100) + "%");
    setT("phsSt", pm === 0 ? "Bypassed (Off)" : "Active");
  };

  ["lofiBits", "lofiRed", "lofiHp", "lofiLp", "lofiM", "phsSel", "phsM"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", () => window.syncParams());
  });
})();
