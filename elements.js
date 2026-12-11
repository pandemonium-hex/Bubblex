(() => {
  const nav = document.getElementById("tabSel");
  const app = document.querySelector(".app");
  if (!nav || !app) return;

  const opt = document.createElement("option");
  opt.value = "4";
  opt.textContent = "Elements";
  nav.appendChild(opt);
  const mOpt = nav.querySelector("option[value='3']");
  if (mOpt) nav.insertBefore(opt, mOpt);
  setTimeout(() => {
    const p3 = document.getElementById("p3");
    const compCard = document.getElementById("btnComp")?.closest(".card");
    if (p3 && compCard) p3.appendChild(compCard);
  }, 50);
  document.addEventListener("visibilitychange", () => {
    if (typeof ctx !== "undefined" && ctx && typeof playing !== "undefined" && playing && ctx.state !== "running") {
      ctx.resume().catch(() => {});
    }
  });


  const pane4 = document.createElement("div");
  pane4.className = "pane";
  pane4.id = "p4";
  pane4.innerHTML = `
    <div class="card">
      <h4>PLUCK WAVEFORM & FM</h4>
      <div class="row"><div class="lbl"><span>Oscillator Wave</span></div><select class="sub" id="waveSel">
        <option value="square">Square (Classic Hollow)</option>
        <option value="sine">Sine (Pure Drop)</option>
        <option value="triangle">Triangle (Velvet)</option>
        <option value="sawtooth">Sawtooth (Crisp)</option>
        <option value="half">Half-Square (25% Pulse)</option>
        <option value="qtr">Half-Half-Square (12.5% Pulse)</option>
        <option value="fm1">FM Glass Bell (1 : 2.5)</option>
        <option value="fm2">FM Ice Crystal (1 : 3.5)</option>
      </select></div>
      <div class="sub-desc">Changes the core oscillator geometry and FM harmonics of every bubble</div>
    </div>
    <div class="card">
      <div class="lbl"><h4>SPARKLE (COLA FIZZ NOISE)</h4><span class="pill-tag" id="spkSt">Bypassed (Off)</span></div>
      <div class="row"><div class="lbl"><span>Sparkle High-Pass</span><b id="vSpkHp">4800 Hz</b></div><input type="range" id="spkHp" min="800" max="12000" value="4800"></div>
      <div class="row"><div class="lbl"><span>Sparkle Low-Pass</span><b id="vSpkLp">11500 Hz</b></div><input type="range" id="spkLp" min="2500" max="16000" value="11500"></div>
      <div class="row"><div class="lbl"><span>Sparkle Mix (0% = Off)</span><b id="vSpkM">Off (0%)</b></div><input type="range" id="spkM" min="0" max="100" value="0"></div>
    </div>
  `;
  app.appendChild(pane4);

  function makePulseWave(ctx, duty) {
    const n = 64, real = new Float32Array(n), imag = new Float32Array(n);
    for (let k = 1; k < n; k++) imag[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    return ctx.createPeriodicWave(real, imag);
  }

  let spkSrc = null, spkHpF = null, spkLpF = null, spkGain = null, halfW = null, qtrW = null;
  const origSync = window.syncParams;

  window.syncParams = function() {
    if (typeof origSync === "function") origSync();
    if (typeof ctx === "undefined" || !ctx || typeof hpF === "undefined" || !hpF) return;

    if (!spkGain) {
      const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        // Искрящийся микро-пузырьковый шум (pinkish + micro-pops)
        const white = Math.random() * 2 - 1;
        const pop = Math.random() > 0.996 ? (Math.random() * 2 - 1) * 2.2 : 0;
        d[i] = (white * 0.45 + pop) * 0.25;
      }
      spkSrc = ctx.createBufferSource();
      spkSrc.buffer = buf;
      spkSrc.loop = true;

      spkHpF = ctx.createBiquadFilter(); spkHpF.type = "highpass"; spkHpF.Q.value = 0.7;
      spkLpF = ctx.createBiquadFilter(); spkLpF.type = "lowpass"; spkLpF.Q.value = 0.7;
      spkGain = ctx.createGain(); spkGain.gain.value = 0;

      spkSrc.connect(spkHpF);
      spkHpF.connect(spkLpF);
      spkLpF.connect(spkGain);
      spkGain.connect(hpF);
      spkSrc.start();

      halfW = makePulseWave(ctx, 0.25);
      qtrW = makePulseWave(ctx, 0.125);
    }

    const sm = +(document.getElementById("spkM")?.value || 0) / 100;
    const isPlay = typeof playing !== "undefined" && playing;
    spkHpF.frequency.value = +(document.getElementById("spkHp")?.value || 4800);
    spkLpF.frequency.value = +(document.getElementById("spkLp")?.value || 11500);
    spkGain.gain.value = (sm === 0 || !isPlay) ? 0 : Math.pow(sm, 1.6) * 0.35;

    const setT = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
    setT("vSpkHp", spkHpF.frequency.value + " Hz");
    setT("vSpkLp", spkLpF.frequency.value + " Hz");
    setT("vSpkM", sm === 0 ? "Off (0%)" : Math.round(sm * 100) + "%");
    setT("spkSt", sm === 0 ? "Bypassed (Off)" : "Active");
  };

  // Перехватываем создание осциллятора в triggerBubble для поддержки кастомных волн и FM
  const origCreateOsc = AudioContext.prototype.createOscillator;
  AudioContext.prototype.createOscillator = function() {
    const osc = origCreateOsc.apply(this, arguments);
    const wSel = document.getElementById("waveSel")?.value || "square";
    if (wSel === "square") return osc;

    const origStart = osc.start.bind(osc);
    osc.start = function(when) {
      // Меняем форму волны только у основных плаков (тип square)
      if (osc.type === "square") {
        if (wSel === "sine" || wSel === "triangle" || wSel === "sawtooth") {
          osc.type = wSel;
        } else if (wSel === "half" && halfW) {
          osc.setPeriodicWave(halfW);
        } else if (wSel === "qtr" && qtrW) {
          osc.setPeriodicWave(qtrW);
        } else if (wSel === "fm1" || wSel === "fm2") {
          osc.type = "sine";
          const ratio = wSel === "fm1" ? 2.5 : 3.5;
          const mod = origCreateOsc.call(this.context);
          const modG = this.context.createGain();
          const f0 = osc.frequency.value || 440;
          mod.frequency.setValueAtTime(f0 * ratio, when || 0);
          modG.gain.setValueAtTime(f0 * (wSel === "fm1" ? 1.4 : 1.9), when || 0);
          modG.gain.exponentialRampToValueAtTime(1, (when || 0) + 0.14);
          mod.connect(modG);
          modG.connect(osc.frequency);
          mod.start(when);
          mod.stop((when || 0) + 0.65);
          mod.onended = () => { try { mod.disconnect(); modG.disconnect(); } catch (e) {} };
        }
      }
      return origStart(when);
    };
    return osc;
  };

  ["waveSel", "spkHp", "spkLp", "spkM"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", () => window.syncParams());
  });
  const playBtn = document.getElementById("btnPlay");
  if (playBtn) playBtn.addEventListener("click", () => setTimeout(() => window.syncParams(), 30));
})();
