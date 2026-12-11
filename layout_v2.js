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
    setTitle(waveCard, "WAVEFORM");
    setTitle(fizzCard, "FIZZ");

    p0.innerHTML = "";
    [layersCard, charCard, waveCard, fizzCard].forEach(c => {
      if (c) p0.appendChild(c);
    });

    // Удаляем вкладку Elements из селектора и горизонтального бара
    const opt4 = document.querySelector('#tabSel option[value="4"]');
    if (opt4) opt4.remove();
    const tabBtn4 = document.querySelector('#tabBar button[data-val="4"]');
    if (tabBtn4) tabBtn4.remove();
    const p4 = document.getElementById("p4");
    if (p4) p4.remove();
  }, 240);
})();
