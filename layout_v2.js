(() => {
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
    // Порядок карточек: Layers -> Character -> Fizz -> Waveform
    [layersCard, charCard, fizzCard, waveCard].forEach(c => {
      if (c) p0.appendChild(c);
    });

    // Удаляем вкладку Elements
    document.querySelector('#tabSel option[value="4"]')?.remove();
    document.querySelector('#tabBar button[data-val="4"]')?.remove();
    document.getElementById("p4")?.remove();

    if (!charCard) return;

    // Создаём слайдеры Decay (дефолт 65 ms) и Sustain (дефолт 0% для сохранения заводского плака)
    const decRow = document.createElement("div");
    decRow.className = "row";
    decRow.innerHTML = `<div class="lbl"><span>Decay</span><b id="vDec">65 ms</b></div><input type="range" id="dec" min="15" max="1200" step="5" value="65">`;

    const susRow = document.createElement("div");
    susRow.className = "row";
    susRow.innerHTML = `<div class="lbl"><span>Sustain</span><b id="vSus">0%</b></div><input type="range" id="sus" min="0" max="100" step="1" value="0">`;

    charCard.appendChild(decRow);
    charCard.appendChild(susRow);

    // Выстраиваем точный порядок внутри Character
    const getRow = (id) => document.getElementById(id)?.closest(".row");
    ["pluckSel", "atk", "dec", "sus", "rel", "rate", "den", "brt", "dyn"].forEach(id => {
      const r = getRow(id);
      if (r) charCard.appendChild(r);
    });

    // Настраиваем Release до 3000 ms с отметкой 600 ms
    const relInp = document.getElementById("rel");
    const relLbl = document.getElementById("vRel");
    if (relInp && relLbl) {
      relInp.max = "3000";
      relInp.step = "5";
      const mark = document.createElement("div");
      const pct = ((600 - 35) / (3000 - 35)) * 100;
      mark.style.cssText = "position:relative;height:12px;margin-top:2px;font-size:9px;color:var(--mut)";
      mark.innerHTML = `<span style="position:absolute;left:${pct.toFixed(1)}%;transform:translateX(-50%)">▲ 600 ms | Extreme →</span>`;
      relInp.parentNode.appendChild(mark);
    }

    const syncAdsrLabels = () => {
      const dEl = document.getElementById("dec"), dLbl = document.getElementById("vDec");
      const sEl = document.getElementById("sus"), sLbl = document.getElementById("vSus");
      if (dEl && dLbl) dLbl.textContent = dEl.value + " ms";
      if (sEl && sLbl) sLbl.textContent = sEl.value + "%";
      if (relInp && relLbl) {
        const v = +relInp.value;
        relLbl.textContent = v > 600 ? `${v} ms (Extreme)` : `${v} ms`;
      }
    };

    ["dec", "sus", "rel"].forEach(id => {
      document.getElementById(id)?.addEventListener("input", syncAdsrLabels);
    });

    const origBind = window.bind;
    window.bind = function() {
      if (typeof origBind === "function") origBind();
      syncAdsrLabels();
    };
    window.bind();
  }, 240);
})();
