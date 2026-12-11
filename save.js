(() => {
  const PATH_KEY = "cola_y2k_save_path";
  const dirSel = document.getElementById("recDirSel");
  if (dirSel) dirSel.closest(".row")?.remove();

  const pathInp = document.getElementById("recPath");
  if (pathInp) {
    const lbl = pathInp.closest(".row")?.querySelector(".lbl span");
    if (lbl) lbl.textContent = "Save Path";

    const saved = localStorage.getItem(PATH_KEY);
    pathInp.value = saved || "Download";
    pathInp.oninput = () => localStorage.setItem(PATH_KEY, pathInp.value.trim());

    const wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;gap:6px;align-items:center";
    pathInp.parentNode.insertBefore(wrap, pathInp);
    wrap.appendChild(pathInp);

    const pickDirBtn = document.createElement("button");
    pickDirBtn.type = "button";
    pickDirBtn.textContent = "📁";
    pickDirBtn.style.cssText = "padding:8px 11px;border-radius:12px;font-size:13px;flex-shrink:0";
    wrap.appendChild(pickDirBtn);

    pickDirBtn.onclick = async () => {
      if (window.showDirectoryPicker) {
        try {
          const dirHandle = await window.showDirectoryPicker();
          if (dirHandle && dirHandle.name) {
            pathInp.value = dirHandle.name;
            localStorage.setItem(PATH_KEY, pathInp.value);
            return;
          }
        } catch (e) {}
      }
      const choices = ["Download", "Documents/ColaY2K", "Music/ColaY2K"];
      const cur = choices.indexOf(pathInp.value);
      const next = choices[(cur + 1) % choices.length];
      pathInp.value = next;
      localStorage.setItem(PATH_KEY, next);
    };
  }
  const getWavData = () => {
    if (!window._recL || !window._recL.length) return null;
    const blob = encodeWav(window._recL, window._recR, ctx.sampleRate);
    let name = (document.getElementById("recName")?.value || "ColaY2K.wav").trim();
    if (!name.endsWith(".wav")) name += ".wav";
    return { blob, name };
  };

  const saveBtn = document.getElementById("recSave");
  if (saveBtn) {
    saveBtn.onclick = async () => {
      const st = document.getElementById("topStatus");
      document.getElementById("recModal").style.display = "none";
      const rec = getWavData();
      if (!rec) { st.textContent = "Error: Empty buffer"; return; }

      let rawFolder = (pathInp?.value || "Download").trim();
      localStorage.setItem(PATH_KEY, rawFolder);
      rawFolder = rawFolder.replace(/^\/?storage\/emulated\/0\/?/i, "").replace(/^\/+|\/+$/g, "");
      const isDl = /^Download/i.test(rawFolder);
      const subFolder = rawFolder.replace(/^Documents\/?/i, "").replace(/^Download\/?/i, "");
      const relPath = subFolder ? (subFolder + "/" + rec.name) : rec.name;

      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result, b64 = dataUrl.split(",")[1];
        let ok = false;
        if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
          const FS = window.Capacitor.Plugins.Filesystem;
          try {
            const target = isDl ? ("../Download/" + relPath) : relPath;
            await FS.writeFile({ path: target, data: b64, directory: "DOCUMENTS", recursive: true });
            st.textContent = "Saved -> " + (isDl ? "Download/" : "Documents/") + relPath;
            ok = true;
          } catch (e) {}
          if (!ok) {
            try {
              await FS.writeFile({ path: rec.name, data: b64, directory: "DOCUMENTS", recursive: true });
              st.textContent = "Saved -> Documents/" + rec.name;
              ok = true;
            } catch (e) {}
          }
        }
        if (!ok) {
          const a = document.createElement("a"); a.href = dataUrl; a.download = rec.name; document.body.appendChild(a); a.click(); a.remove();
          st.textContent = "Exported WAV: " + rec.name;
        }
      };
      reader.readAsDataURL(rec.blob);
    };
  }
  const shareBtn = document.getElementById("recShare");
  if (shareBtn) {
    shareBtn.onclick = async () => {
      const st = document.getElementById("topStatus");
      document.getElementById("recModal").style.display = "none";
      const rec = getWavData();
      if (!rec) { st.textContent = "Error: Empty buffer"; return; }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const b64 = reader.result.split(",")[1];
        const Cap = window.Capacitor && window.Capacitor.Plugins;
        if (Cap && Cap.Filesystem && Cap.Share) {
          try {
            const res = await Cap.Filesystem.writeFile({ path: rec.name, data: b64, directory: "CACHE", recursive: true });
            await Cap.Share.share({ title: rec.name, url: res.uri, dialogTitle: "Save or Share WAV" });
            st.textContent = "System Picker opened: " + rec.name;
            return;
          } catch (e) {
            st.textContent = "Picker err: " + (e.message || "cancelled");
            return;
          }
        }
        const a = document.createElement("a"); a.href = reader.result; a.download = rec.name; document.body.appendChild(a); a.click(); a.remove();
        st.textContent = "Downloaded: " + rec.name;
      };
      reader.readAsDataURL(rec.blob);
    };
  }
})();
