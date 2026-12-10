(() => {
  const scope = document.querySelector(".scope-wrap");
  if (!scope) return;

  const bar = document.createElement("div");
  bar.style.cssText = "display:flex;gap:6px;margin-bottom:10px;align-items:center;flex-wrap:wrap";
  bar.innerHTML = `
    <button type="button" class="chip p-slot on" data-s="0">Default</button>
    <button type="button" class="chip p-slot" data-s="1">Slot 1</button>
    <button type="button" class="chip p-slot" data-s="2">Slot 2</button>
    <button type="button" class="chip p-slot" data-s="3">Slot 3</button>
    <button type="button" class="chip p-slot" data-s="4">Slot 4</button>
    <button type="button" class="chip" id="btnSaveSlot" style="margin-left:auto;border-color:var(--p3)">💾 Save</button>
  `;
  scope.parentNode.insertBefore(bar, scope.nextSibling);

  const DEF_SNAP = {};
  const snapControls = () => {
    const data = { a4: window._a4 || 440, oct: typeof octSpan !== "undefined" ? octSpan : 3, layers: typeof layerOn !== "undefined" ? [...layerOn] : [true,true,true], inputs: {} };
    document.querySelectorAll("input[id], select[id]").forEach(el => {
      if (el.id !== "tabSel" && !el.id.startsWith("rec")) data.inputs[el.id] = el.value;
    });
    return data;
  };

  // Запоминаем заводской дефолт при самом старте
  setTimeout(() => Object.assign(DEF_SNAP, snapControls()), 120);

  const applySnap = (data) => {
    if (!data || !data.inputs) return;
    Object.entries(data.inputs).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) {
        el.value = val;
        if (id === "pluckSel" && typeof window.applyPluck === "function") window.applyPluck(val);
      }
    });
    if (data.a4 && window._a4 !== data.a4) {
      const b432 = document.getElementById("btn432");
      if (b432) b432.click();
    }
    if (data.oct && typeof octSpan !== "undefined") {
      const ob = document.querySelector(`#octSeg button[data-o="${data.oct}"]`);
      if (ob) ob.click();
    }
    if (data.layers && typeof layerOn !== "undefined") {
      ["lSub", "lMid", "lHi"].forEach((lid, i) => {
        if (layerOn[i] !== data.layers[i]) document.getElementById(lid)?.click();
      });
    }
    if (typeof bind === "function") bind();
    if (typeof window.syncParams === "function") window.syncParams();
  };

  let curSlot = "0";
  const updateMarkers = () => {
    bar.querySelectorAll(".p-slot").forEach(b => {
      const s = b.dataset.s;
      b.classList.toggle("on", s === curSlot);
      if (s !== "0") b.textContent = localStorage.getItem("cola_slot_" + s) ? `Slot ${s} ●` : `Slot ${s}`;
    });
  };
  updateMarkers();

  bar.querySelectorAll(".p-slot").forEach(b => b.onclick = () => {
    curSlot = b.dataset.s;
    updateMarkers();
    if (curSlot === "0") { applySnap(DEF_SNAP); return; }
    const raw = localStorage.getItem("cola_slot_" + curSlot);
    if (raw) {
      try { applySnap(JSON.parse(raw)); document.getElementById("topStatus").textContent = `Loaded Slot ${curSlot}`; } catch (e) {}
    } else {
      document.getElementById("topStatus").textContent = `Slot ${curSlot} is empty (press 💾 Save)`;
    }
  });

  document.getElementById("btnSaveSlot").onclick = () => {
    if (curSlot === "0") {
      curSlot = "1";
      updateMarkers();
    }
    localStorage.setItem("cola_slot_" + curSlot, JSON.stringify(snapControls()));
    updateMarkers();
    document.getElementById("topStatus").textContent = `Saved to Slot ${curSlot} ✓`;
  };
})();
