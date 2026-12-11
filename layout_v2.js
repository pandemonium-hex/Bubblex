window._extSync = () => { if (typeof window.syncParams === "function") window.syncParams(); };
(() => {
  // 1. Безопасная ADSR-огибающая (Decay + Sustain + Release)
  const origCreateGain = AudioContext.prototype.createGain;
  AudioContext.prototype.createGain = function() {
    const g = origCreateGain.apply(this, arguments);
    const origExp = g.gain.exponentialRampToValueAtTime.bind(g.gain);
    g.gain.exponentialRampToValueAtTime = function(val, endTime) {
      const decEl = document.getElementById("dec");
      const susEl = document.getElementById("sus");
      const relEl = document.getElementById("rel");
      const atkEl = document.getElementById("atk");
      if (decEl && susEl && relEl && atkEl && val <= 0.001) {
        const now = g.context.currentTime;
        const atk = (+atkEl.value || 1) / 1000;
        const dec = (+decEl.value || 65) / 1000;
        const sus = (+susEl.value || 0) / 100;
        const rel = (+relEl.value || 72) / 1000;
        if (sus > 0.01 && (endTime - now) < (atk + rel + 0.1)) {
          const peak = Math.max(0.02, g.gain.value || 0.25);
          const susLvl = Math.max(0.0002, peak * sus);
          const hold = 0.16;
          origExp(susLvl, now + atk + dec);
          g.gain.setValueAtTime(susLvl, now + atk + dec + hold);
          return origExp(0.0001, now + atk + dec + hold + rel);
        }
      }
      return origExp(val, endTime);
    };
    return g;
  };

  // 2. Перестройка вкладок и карточек (Layers -> Character -> Fizz -> Waveform)
  setTimeout(() => {
    const p0 = document.getElementById("p0");
    if (!p0) return;

    const layersCard = document.getElementById("lSub")?.closest(".card");
    const charCard = document.getElementById("pluckSel")?.closest(".card");
    const waveCard = document.getElementById("waveSel")?.closest(".card");
    const fizzCard = document.getElementById("spkM")?.closest(".card");

    const setTitle = (card, title) => {
      const h4 = card?.querySelector("h4");
      if (h4) h4.textContent = title;
    };

    setTitle(layersCard, "LAYERS");
    setTitle(charCard, "CHARACTER");
    setTitle(fizzCard, "FIZZ");
    setTitle(waveCard, "WAVEFORM");

    p0.innerHTML = "";
    [layersCard, charCard, fizzCard, waveCard].forEach(c => { if (c) p0.appendChild(c); });

    document.querySelector('#tabSel option[value="4"]')?.remove();
    document.querySelector('#tabBar button[data-val="4"]')?.remove();
    document.getElementById("p4")?.remove();

    if (charCard && !document.getElementById("dec")) {
      const decRow = document.createElement("div");
      decRow.className = "row";
      decRow.innerHTML = `<div class="lbl"><span>Decay</span><b id="vDec">65 ms</b></div><input type="range" id="dec" min="15" max="1200" step="5" value="65">`;

      const susRow = document.createElement("div");
      susRow.className = "row";
      susRow.innerHTML = `<div class="lbl"><span>Sustain</span><b id="vSus">0%</b></div><input type="range" id="sus" min="0" max="100" step="1" value="0">`;

      charCard.appendChild(decRow);
      charCard.appendChild(susRow);

      const getRow = (id) => document.getElementById(id)?.closest(".row");
      ["pluckSel", "atk", "dec", "sus", "rel", "rate", "den", "brt", "dyn"].forEach(id => {
        const r = getRow(id);
        if (r) charCard.appendChild(r);
      });

      const relInp = document.getElementById("rel");
      if (relInp) {
        relInp.max = "3000";
        relInp.step = "5";
        const mark = document.createElement("div");
        const pct = ((600 - 35) / (3000 - 35)) * 100;
        mark.style.cssText = "position:relative;height:12px;margin-top:2px;font-size:9px;color:var(--mut)";
        mark.innerHTML = `<span style="position:absolute;left:${pct.toFixed(1)}%;transform:translateX(-50%)">▲ 600 ms | Extreme →</span>`;
        relInp.parentNode.appendChild(mark);
      }
    }

    // 3. Единое обновление всех цифр и звуковых модулей (Lo-Fi, Phaser, De-Mud, De-Harsh, Fizz)
    const updateAllModules = () => {
      const setT = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
      const val = (id) => document.getElementById(id)?.value;

      if (val("dec") != null) setT("vDec", val("dec") + " ms");
      if (val("sus") != null) setT("vSus", val("sus") + "%");
      if (val("rel") != null) {
        const rv = +val("rel");
        setT("vRel", rv > 600 ? rv + " ms (Extreme)" : rv + " ms");
      }
      if (val("lofiBits") != null) setT("vBits", val("lofiBits") + " bit");
      if (val("lofiRed") != null) setT("vRed", val("lofiRed") + "x");
      if (val("lofiHp") != null) setT("vLofiHp", val("lofiHp") + " Hz");
      if (val("lofiLp") != null) setT("vLofiLp", val("lofiLp") + " Hz");
      if (val("lofiM") != null) {
        const lm = +val("lofiM");
        setT("vLofiM", lm === 0 ? "Off (0%)" : lm + "%");
        setT("lofiSt", lm === 0 ? "Bypassed (Off)" : "Active");
      }
      if (val("phsM") != null) {
        const pm = +val("phsM");
        setT("vPhsM", pm === 0 ? "Off (0%)" : pm + "%");
        setT("phsSt", pm === 0 ? "Bypassed (Off)" : "Active");
      }
      if (val("mudDepth") != null) setT("vMudD", "-" + (+val("mudDepth")).toFixed(1) + " dB");
      if (val("msCut") != null) setT("vMsCut", val("msCut") + " Hz");
      if (val("harshDepth") != null) setT("vHarshD", "-" + (+val("harshDepth")).toFixed(1) + " dB");
      if (val("frzFb") != null) setT("vFrzFb", (+val("frzFb")).toFixed(1) + "%");
      if (val("spkHp") != null) setT("vSpkHp", val("spkHp") + " Hz");
      if (val("spkLp") != null) setT("vSpkLp", val("spkLp") + " Hz");
      if (val("spkM") != null) {
        const sm = +val("spkM");
        setT("vSpkM", sm === 0 ? "Off (0%)" : sm + "%");
        setT("spkSt", sm === 0 ? "Bypassed (Off)" : "Active");
      }
      if (typeof window.syncParams === "function") window.syncParams();
    };

    document.querySelectorAll("input, select").forEach(el => {
      el.addEventListener("input", updateAllModules);
      el.addEventListener("change", updateAllModules);
    });
    updateAllModules();
  }, 260);
})();

(() => {
  setTimeout(() => {
    const pane3 = document.getElementById("p3");
    const mudCard = document.getElementById("cardDeMud");
    const harshCard = document.getElementById("cardDeHarsh");
    const compCard = document.getElementById("btnComp")?.closest(".card");
    if (!pane3 || !mudCard || !harshCard) return;

    const btnMud = document.getElementById("btnDeMud");
    const btnHarsh = document.getElementById("btnDeHarsh");
    const mudDepthRow = document.getElementById("mudDepth")?.closest(".row");
    const msCutRow = document.getElementById("msCut")?.closest(".row");
    const harshDepthRow = document.getElementById("harshDepth")?.closest(".row");

    // 1. Объединённая карточка DE-HARSH (сначала High, затем Low)
    const unifiedCard = document.createElement("div");
    unifiedCard.className = "card";
    unifiedCard.id = "cardUnifiedDeHarsh";
    unifiedCard.innerHTML = `<h4>DE-HARSH</h4>`;

    if (btnHarsh && harshDepthRow) {
      const hSub = document.createElement("div");
      hSub.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin:6px 0 2px";
      hSub.innerHTML = `<span style="font-size:11px;font-weight:700;color:var(--p3)">High (3.2 / 4.2 / 6.8 kHz)</span>`;
      hSub.appendChild(btnHarsh);
      unifiedCard.appendChild(hSub);
      unifiedCard.appendChild(harshDepthRow);
    }

    if (btnMud && mudDepthRow) {
      const lSub = document.createElement("div");
      lSub.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin:10px 0 2px;padding-top:8px;border-top:1px solid rgba(255,255,255,.1)";
      lSub.innerHTML = `<span style="font-size:11px;font-weight:700;color:var(--p3)">Low (130 / 240 / 380 Hz)</span>`;
      lSub.appendChild(btnMud);
      unifiedCard.appendChild(lSub);
      unifiedCard.appendChild(mudDepthRow);
    }

    // 2. Отдельная карточка SIDE LOW-CUT (M/S) со своей кнопкой ON/OFF
    const msCard = document.createElement("div");
    msCard.className = "card";
    msCard.id = "cardSideLowCut";
    msCard.innerHTML = `
      <div class="lbl"><h4>SIDE LOW-CUT (M/S)</h4><button type="button" id="btnMsOnly" style="padding:4px 10px;font-size:11px">OFF</button></div>
      <div class="sub-desc">Cleans stereo Side mud below cutoff frequency while keeping bass centered</div>
    `;
    if (msCutRow) msCard.appendChild(msCutRow);

    // Вставляем обе карточки перед Master Glue Compressor и убираем старые рамки
    if (compCard) {
      pane3.insertBefore(unifiedCard, compCard);
      pane3.insertBefore(msCard, compCard);
    } else {
      pane3.appendChild(unifiedCard);
      pane3.appendChild(msCard);
    }
    mudCard.remove();
    harshCard.remove();

    // Независимое управление кнопкой Side Low-Cut (M/S)
    let msOn = false;
    const btnMs = document.getElementById("btnMsOnly");
    const msInp = document.getElementById("msCut");
    let savedMsVal = msInp ? msInp.value : "330";

    const applyMsState = () => {
      if (!msInp) return;
      if (!msOn) {
        if (+msInp.value > 60) savedMsVal = msInp.value;
        msInp.value = "60";
      } else {
        if (+msInp.value <= 60) msInp.value = savedMsVal || "330";
      }
      if (typeof window.syncParams === "function") window.syncParams();
      const lbl = document.getElementById("vMsCut");
      if (lbl) lbl.textContent = msOn ? (msInp.value + " Hz") : "Off (60 Hz)";
    };

    if (btnMs) {
      btnMs.onclick = () => {
        msOn = !msOn;
        btnMs.textContent = msOn ? "ON" : "OFF";
        btnMs.classList.toggle("on", msOn);
        applyMsState();
      };
    }
    if (msInp) {
      msInp.addEventListener("input", () => {
        if (+msInp.value > 60 && !msOn && btnMs) {
          msOn = true;
          btnMs.textContent = "ON";
          btnMs.classList.add("on");
        }
        savedMsVal = msInp.value;
      });
    }
    applyMsState();
  }, 320);
})();
