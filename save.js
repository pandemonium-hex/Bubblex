(() => {
  const dirSel = document.getElementById("recDirSel");
  const pathInp = document.getElementById("recPath");
  if (dirSel && pathInp) {
    dirSel.onchange = () => { pathInp.value = dirSel.value; };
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

      let rawFolder = (pathInp?.value || dirSel?.value || "Documents/ColaY2K").trim();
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
