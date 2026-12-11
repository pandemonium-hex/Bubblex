(() => {
  const SKINS = [
    { name: "1. Cola Y2K (Default)", bg: "#110608", g1: "#361016", g2: "#170609", p1: "#C82D42", p2: "#8F1829", p3: "#F49AA6", mut: "#c48e96", rgb1: "200,45,66", rgb3: "244,154,166", w0: "#FF3B56", w1: "rgba(244,154,166,0.6)", w2: "rgba(255,215,180,0.35)", glow: "#F40009" },
    { name: "2. Arctic Ice", bg: "#040d14", g1: "#0a2a42", g2: "#061624", p1: "#0096D6", p2: "#005F8A", p3: "#80D8FF", mut: "#8bb8d0", rgb1: "0,150,214", rgb3: "128,216,255", w0: "#00E5FF", w1: "rgba(128,216,255,0.65)", w2: "rgba(224,247,250,0.4)", glow: "#00B0FF" },
    { name: "3. Lime Fizz", bg: "#061208", g1: "#113618", g2: "#081c0c", p1: "#44C72C", p2: "#268016", p3: "#9EF58C", mut: "#92c489", rgb1: "68,199,44", rgb3: "158,245,140", w0: "#76FF03", w1: "rgba(178,255,89,0.7)", w2: "rgba(230,255,200,0.45)", glow: "#64DD17" },
    { name: "4. Orange Crush", bg: "#140903", g1: "#3d1a07", g2: "#1f0c03", p1: "#F06418", p2: "#A83B05", p3: "#FFB685", mut: "#cca085", rgb1: "240,100,24", rgb3: "255,182,133", w0: "#FF6D00", w1: "rgba(255,171,64,0.65)", w2: "rgba(255,224,178,0.4)", glow: "#FF3D00" },
    { name: "5. Cyber Grape", bg: "#0d0614", g1: "#291042", g2: "#140721", p1: "#9333EA", p2: "#5B1899", p3: "#D8B4FE", mut: "#b196cc", rgb1: "147,51,234", rgb3: "216,180,254", w0: "#D500F9", w1: "rgba(224,64,251,0.65)", w2: "rgba(243,229,245,0.4)", glow: "#AA00FF" },
    { name: "6. Bubblegum Pink", bg: "#13080d", g1: "#2d111e", g2: "#180910", p1: "#E66386", p2: "#DB5079", p3: "#E89EB8", mut: "#b88698", rgb1: "230,99,134", rgb3: "232,158,184", w0: "#FF4081", w1: "rgba(255,128,171,0.65)", w2: "rgba(255,225,235,0.4)", glow: "#F50057" },
    { name: "7. Mint Aero", bg: "#04120e", g1: "#0b382b", g2: "#051c16", p1: "#10B981", p2: "#067550", p3: "#6EE7B7", mut: "#88c2b0", rgb1: "16,185,129", rgb3: "110,231,183", w0: "#1DE9B6", w1: "rgba(100,255,218,0.65)", w2: "rgba(224,242,241,0.4)", glow: "#00BFA5" },
    { name: "8. Clean Water", bg: "#17678c", g1: "#45b3e0", g2: "#2487b3", p1: "#00A8E8", p2: "#007EA7", p3: "#E0F7FF", mut: "#dcf5ff", rgb1: "140,225,255", rgb3: "255,255,255", w0: "#FFFFFF", w1: "rgba(224,247,255,0.88)", w2: "rgba(165,243,252,0.58)", glow: "#38BDF8" },
    { name: "9. Obsidian Mono", bg: "#0a0b0d", g1: "#20242b", g2: "#101216", p1: "#7B8794", p2: "#4B5563", p3: "#D1D5DB", mut: "#9ca3af", rgb1: "123,135,148", rgb3: "209,213,219", w0: "#F3F4F6", w1: "rgba(209,213,219,0.6)", w2: "rgba(156,163,175,0.35)", glow: "#9CA3AF" }
  ];

  let activeSkin = SKINS[0];
  const dynStyle = document.createElement("style");
  document.head.appendChild(dynStyle);

  // Перекрашиваем 3-слойную волну и свечение осциллографа под активный скин
  const origStrokeDesc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "strokeStyle");
  if (origStrokeDesc && origStrokeDesc.set) {
    Object.defineProperty(CanvasRenderingContext2D.prototype, "strokeStyle", {
      set(val) {
        if (val === "#FF3B56" || val === "#E84A5F") val = activeSkin.w0;
        else if (val === "rgba(244,154,166,0.55)") val = activeSkin.w1;
        else if (val === "rgba(255,215,180,0.32)") val = activeSkin.w2;
        origStrokeDesc.set.call(this, val);
      },
      get() { return origStrokeDesc.get.call(this); }
    });
  }
  const origShadowDesc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "shadowColor");
  if (origShadowDesc && origShadowDesc.set) {
    Object.defineProperty(CanvasRenderingContext2D.prototype, "shadowColor", {
      set(val) {
        if (val === "#F40009") val = activeSkin.glow;
        origShadowDesc.set.call(this, val);
      },
      get() { return origShadowDesc.get.call(this); }
    });
  }

  const applySkin = (idx) => {
    const s = SKINS[+idx] || SKINS[0];
    activeSkin = s;
    localStorage.setItem("cola_y2k_skin", String(+idx || 0));
    const r = document.documentElement.style;
    r.setProperty("--bg", s.bg);
    r.setProperty("--p1", s.p1);
    r.setProperty("--p2", s.p2);
    r.setProperty("--p3", s.p3);
    r.setProperty("--mut", s.mut);

    const isClean = (+idx === 7);
    dynStyle.textContent = `
      body { background: radial-gradient(circle at 50% 0%, ${s.g1} 0%, ${s.g2} 60%, ${s.bg} 100%) !important; }
      .app { background: linear-gradient(180deg, rgba(${s.rgb1}, ${isClean ? "0.22" : "0.14"}), rgba(${isClean ? "210,242,255" : "12,12,16"}, ${isClean ? "0.14" : "0.58"})) !important; border-color: rgba(${s.rgb3}, 0.34) !important; }
      .card { border-color: rgba(${s.rgb3}, 0.25) !important; }
      .status-pill { background: rgba(${s.rgb1}, 0.2) !important; border-color: rgba(${s.rgb3}, 0.42) !important; }
      .nav-sel, select.sub, #recName, #recPath { background: ${s.g2} !important; border-color: rgba(${s.rgb3}, 0.35) !important; }
      .scope-wrap { background: radial-gradient(circle at 50% 50%, ${isClean ? "rgba(186,242,255,0.34)" : s.g1}, ${isClean ? "rgba(28,118,161,0.52)" : s.bg}) !important; border-color: rgba(${s.rgb3}, 0.42) !important; } .card { background: ${isClean ? "rgba(190,240,255,0.13)" : "rgba(255,255,255,0.045)"} !important; } .nav-sel, select.sub { background: ${isClean ? "linear-gradient(180deg, #278cb8, #1b6d94)" : s.g2} !important; }
      .bubbles-bg span { background: radial-gradient(circle at 30% 30%, rgba(255,255,255,.72), rgba(${s.rgb3},.32) 60%, transparent 100%) !important; }
      button.on, .badge.cur, .play-btn { background: linear-gradient(145deg, ${s.p1}, ${s.p2}) !important; box-shadow: 0 0 15px rgba(${s.rgb1}, 0.7) !important; }
      #recModal > div { background: linear-gradient(180deg, undefined, undefined) !important; border: 1px solid rgba(undefined, 0.5) !important; box-shadow: 0 24px 60px rgba(0,0,0,0.88) !important; }
      #recModal h3, #recModal .lbl span, .pill-tag { color: undefined !important; }
      .pill-tag { background: rgba(undefined, 0.22) !important; border-color: rgba(undefined, 0.35) !important; }
      .chip, #tabBar button, #recModal button { background: rgba(undefined, 0.18) !important; border: 1px solid rgba(undefined, 0.35) !important; color: #fff !important; }
      #tabBar button.on, .chip.on, #recSave { background: linear-gradient(145deg, undefined, undefined) !important; border-color: #fff !important; box-shadow: 0 0 14px rgba(undefined, 0.65) !important; }
      #userPresetSel { background: undefined !important; border-color: rgba(undefined, 0.35) !important; color: #fff !important; }

    `;
  };

  const savedIdx = +(localStorage.getItem("cola_y2k_skin") || 0);
  applySkin(savedIdx);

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

(() => {
  const modalStyle = document.createElement("style");
  document.head.appendChild(modalStyle);
  const origSetItem = Storage.prototype.setItem;
  const syncModalColors = () => {
    const idx = +(localStorage.getItem("cola_y2k_skin") || 0);
    const map = [
      ["#361016","#170609","#C82D42","#8F1829","#F49AA6","200,45,66","244,154,166"],
      ["#0a2a42","#061624","#0096D6","#005F8A","#80D8FF","0,150,214","128,216,255"],
      ["#113618","#081c0c","#44C72C","#268016","#9EF58C","68,199,44","158,245,140"],
      ["#3d1a07","#1f0c03","#F06418","#A83B05","#FFB685","240,100,24","255,182,133"],
      ["#291042","#140721","#9333EA","#5B1899","#D8B4FE","147,51,234","216,180,254"],
      ["#2d111e","#180910","#E66386","#DB5079","#E89EB8","230,99,134","232,158,184"],
      ["#0b382b","#051c16","#10B981","#067550","#6EE7B7","16,185,129","110,231,183"],
      ["#45b3e0","#2487b3","#00A8E8","#007EA7","#E0F7FF","140,225,255","255,255,255"],
      ["#20242b","#101216","#7B8794","#4B5563","#D1D5DB","123,135,148","209,213,219"]
    ];
    const [g1,g2,p1,p2,p3,rgb1,rgb3] = map[idx] || map[0];
    modalStyle.textContent = `
      #recModal > div { background: linear-gradient(180deg, ${g1}, ${g2}) !important; border: 1px solid rgba(${rgb3}, 0.5) !important; box-shadow: 0 24px 60px rgba(0,0,0,0.88) !important; }
      #recModal h3, #recModal .lbl span { color: ${p3} !important; }
      #recModal input { background: ${g2} !important; border-color: rgba(${rgb3}, 0.38) !important; color: #fff !important; }
      #recModal button { background: rgba(${rgb1}, 0.22) !important; border: 1px solid rgba(${rgb3}, 0.38) !important; color: #fff !important; }
      #recModal #recSave { background: linear-gradient(145deg, ${p1}, ${p2}) !important; border-color: #fff !important; box-shadow: 0 0 14px rgba(${rgb1}, 0.7) !important; }
    `;
  };
  syncModalColors();
  setInterval(syncModalColors, 500);
})();
