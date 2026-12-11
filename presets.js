(() => {
  const scope = document.querySelector(".scope-wrap");
  if (!scope) return;

  const bar = document.createElement("div");
  bar.style.cssText = "display:flex;gap:6px;margin-bottom:10px;align-items:center";
  bar.innerHTML = `
    <select class="sub" id="userPresetSel" style="flex:1;padding:7px 10px;font-size:12px">
      <option value="__def__">Preset: Default (Factory)</option>
    </select>
    <button type="button" class="chip" id="btnSavePreset" style="border-color:var(--p3);white-space:nowrap">💾 Save As</button>
    <button type="button" class="chip" id="btnDelPreset" title="Delete Preset" style="padding:6px 10px">🗑</button>
  `;
  scope.parentNode.insertBefore(bar, scope.nextSibling);

  const STORE_KEY = "cola_y2k_presets_v1";
  const getBank = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e) { return {}; } };
  const setBank = (b) => localStorage.setItem(STORE_KEY, JSON.stringify(b));

  const DEF_SNAP = {};
  const snapControls = () => {
    const data = { a4: window._a4 || 440, oct: typeof octSpan !== "undefined" ? octSpan : 3, layers: typeof layerOn !== "undefined" ? [...layerOn] : [true,true,true], dmOn: document.getElementById("btnDeMud")?.textContent === "ON", dhOn: document.getElementById("btnDeHarsh")?.textContent === "ON", msOn: document.getElementById("btnMsOnly")?.textContent === "ON", inputs: {} };
    document.querySelectorAll("input[id], select[id]").forEach(el => {
      if (el.id !== "tabSel" && el.id !== "userPresetSel" && !el.id.startsWith("rec")) data.inputs[el.id] = el.value;
    });
    return data;
  };

  setTimeout(() => Object.assign(DEF_SNAP, snapControls()), 150);

  const applySnap = (data) => {
    if (!data || !data.inputs) return;
    Object.entries(data.inputs).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) {
        el.value = val;
        if (id === "pluckSel" && typeof window.applyPluck === "function") window.applyPluck(val);
      }
    });
    if (data.a4 && window._a4 !== data.a4) document.getElementById("btn432")?.click();
    if (data.oct && typeof octSpan !== "undefined") document.querySelector(`#octSeg button[data-o="${data.oct}"]`)?.click();
    if (data.layers && typeof layerOn !== "undefined") {
      ["lSub", "lMid", "lHi"].forEach((lid, i) => {
        if (layerOn[i] !== data.layers[i]) document.getElementById(lid)?.click();
      });
    }
    if (typeof data.dmOn === "boolean" && (document.getElementById("btnDeMud")?.textContent === "ON") !== data.dmOn) document.getElementById("btnDeMud")?.click(); if (typeof data.dhOn === "boolean" && (document.getElementById("btnDeHarsh")?.textContent === "ON") !== data.dhOn) document.getElementById("btnDeHarsh")?.click(); if (typeof data.msOn === "boolean" && (document.getElementById("btnMsOnly")?.textContent === "ON") !== data.msOn) document.getElementById("btnMsOnly")?.click(); if (typeof bind === "function") bind();
    if (typeof window.syncParams === "function") window.syncParams();
  };

  const sel = document.getElementById("userPresetSel");
  const refreshList = (activeName = "__def__") => {
    const bank = getBank();
    sel.innerHTML = `<option value="__def__">Preset: Default (Factory)</option>`;
    Object.keys(bank).forEach(name => {
      const o = document.createElement("option");
      o.value = name;
      o.textContent = "★ " + name;
      sel.appendChild(o);
    });
    sel.value = activeName;
  };
  refreshList();

  sel.onchange = () => {
    const v = sel.value;
    if (v === "__def__") { applySnap(DEF_SNAP); document.getElementById("topStatus").textContent = "Loaded: Default"; return; }
    const bank = getBank();
    if (bank[v]) {
      applySnap(bank[v]);
      document.getElementById("topStatus").textContent = "Loaded: " + v;
    }
  };

  document.getElementById("btnSavePreset").onclick = () => {
    const cur = sel.value === "__def__" ? "" : sel.value;
    const name = prompt("Preset name:", cur || "Cola Ice " + (Object.keys(getBank()).length + 1));
    if (!name || !name.trim()) return;
    const clean = name.trim();
    const bank = getBank();
    bank[clean] = snapControls();
    setBank(bank);
    refreshList(clean);
    document.getElementById("topStatus").textContent = "Saved preset: " + clean + " ✓";
  };

  document.getElementById("btnDelPreset").onclick = () => {
    const v = sel.value;
    if (v === "__def__") return;
    const bank = getBank();
    delete bank[v];
    setBank(bank);
    refreshList("__def__");
    applySnap(DEF_SNAP);
    document.getElementById("topStatus").textContent = "Deleted: " + v;
  };
})();
