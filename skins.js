(() => {
  const SKINS = [
    { name: "1. Cola Y2K (Default)", bg: "#110608", g1: "#361016", g2: "#170609", p1: "#C82D42", p2: "#8F1829", p3: "#F49AA6", mut: "#c48e96", rgb1: "200,45,66", rgb3: "244,154,166", scope: "#E84A5F" },
    { name: "2. Arctic Ice", bg: "#040d14", g1: "#0a2a42", g2: "#061624", p1: "#0096D6", p2: "#005F8A", p3: "#80D8FF", mut: "#8bb8d0", rgb1: "0,150,214", rgb3: "128,216,255", scope: "#29B6F6" },
    { name: "3. Lime Fizz", bg: "#061208", g1: "#113618", g2: "#081c0c", p1: "#44C72C", p2: "#268016", p3: "#9EF58C", mut: "#92c489", rgb1: "68,199,44", rgb3: "158,245,140", scope: "#66E84D" },
    { name: "4. Orange Crush", bg: "#140903", g1: "#3d1a07", g2: "#1f0c03", p1: "#F06418", p2: "#A83B05", p3: "#FFB685", mut: "#cca085", rgb1: "240,100,24", rgb3: "255,182,133", scope: "#FF7B33" },
    { name: "5. Cyber Grape", bg: "#0d0614", g1: "#291042", g2: "#140721", p1: "#9333EA", p2: "#5B1899", p3: "#D8B4FE", mut: "#b196cc", rgb1: "147,51,234", rgb3: "216,180,254", scope: "#A855F7" },
    { name: "6. Bubblegum Pink", bg: "#13080d", g1: "#2d111e", g2: "#180910", p1: "#E66386", p2: "#DB5079", p3: "#E89EB8", mut: "#b88698", rgb1: "230,99,134", rgb3: "232,158,184", scope: "#FF759F" },
    { name: "7. Mint Aero", bg: "#04120e", g1: "#0b382b", g2: "#051c16", p1: "#10B981", p2: "#067550", p3: "#6EE7B7", mut: "#88c2b0", rgb1: "16,185,129", rgb3: "110,231,183", scope: "#34D399" },
    { name: "8. Golden Honey", bg: "#120d04", g1: "#382709", g2: "#1c1304", p1: "#D99B16", p2: "#946504", p3: "#FDE08D", mut: "#c7b27d", rgb1: "217,155,22", rgb3: "253,224,141", scope: "#FBBF24" },
    { name: "9. Obsidian Mono", bg: "#0a0b0d", g1: "#20242b", g2: "#101216", p1: "#7B8794", p2: "#4B5563", p3: "#D1D5DB", mut: "#9ca3af", rgb1: "123,135,148", rgb3: "209,213,219", scope: "#E5E7EB" }
  ];

  const dynStyle = document.createElement("style");
  document.head.appendChild(dynStyle);

  const applySkin = (idx) => {
    const s = SKINS[+idx] || SKINS[0];
    localStorage.setItem("cola_y2k_skin", String(+idx || 0));
    const r = document.documentElement.style;
    r.setProperty("--bg", s.bg);
    r.setProperty("--p1", s.p1);
    r.setProperty("--p2", s.p2);
    r.setProperty("--p3", s.p3);
    r.setProperty("--mut", s.mut);

    dynStyle.textContent = `
      body { background: radial-gradient(circle at 50% 0%, ${s.g1} 0%, ${s.g2} 60%, ${s.bg} 100%) !important; }
      .app { background: linear-gradient(180deg, rgba(${s.rgb1}, 0.14), rgba(12, 12, 16, 0.62)) !important; border-color: rgba(${s.rgb3}, 0.28) !important; }
      .card { border-color: rgba(${s.rgb3}, 0.22) !important; }
      .status-pill { background: rgba(${s.rgb1}, 0.18) !important; border-color: rgba(${s.rgb3}, 0.38) !important; }
      .nav-sel, select.sub, #recName, #recPath { background: ${s.g2} !important; border-color: rgba(${s.rgb3}, 0.32) !important; }
      .scope-wrap { background: radial-gradient(circle at 50% 50%, ${s.g1}, ${s.bg}) !important; border-color: rgba(${s.rgb3}, 0.26) !important; }
      .bubbles-bg span { background: radial-gradient(circle at 30% 30%, rgba(255,255,255,.65), rgba(${s.rgb3},.28) 60%, transparent 100%) !important; }
      button.on, .badge.cur, .play-btn { background: linear-gradient(145deg, ${s.p1}, ${s.p2}) !important; box-shadow: 0 0 14px rgba(${s.rgb1}, 0.65) !important; }
    `;
    window._skinScopeColor = s.scope;
    window._skinRgb = s.rgb1;
  };

  const savedIdx = +(localStorage.getItem("cola_y2k_skin") || 0);
  applySkin(savedIdx);

  // Добавляем компактную строчку выбора скина в самый низ вкладки Master
  setTimeout(() => {
    const pane3 = document.getElementById("p3");
    if (!pane3) return;
    const row = document.createElement("div");
    row.style.cssText = "grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);margin-top:2px";
    row.innerHTML = `<span style="font-size:11px;color:var(--mut);white-space:nowrap">🎨 Color Theme</span><select class="sub" id="skinSel" style="max-width:210px;padding:6px 10px;font-size:12px"></select>`;
    pane3.appendChild(row);

    const sel = document.getElementById("skinSel");
    SKINS.forEach((sk, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = sk.name;
      sel.appendChild(o);
    });
    sel.value = savedIdx;
    sel.onchange = () => applySkin(sel.value);
  }, 150);
})();
