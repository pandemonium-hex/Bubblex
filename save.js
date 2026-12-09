document.getElementById("recSave").onclick = async () => {
  const st = document.getElementById("topStatus");
  document.getElementById("recModal").style.display = "none";
  if (!window._recL || !window._recL.length) { st.textContent = "Error: Empty buffer"; return; }
  const blob = encodeWav(window._recL, window._recR, ctx.sampleRate);
  let name = (document.getElementById("recName").value || "ColaFizz.wav").trim();
  if (!name.endsWith(".wav")) name += ".wav";
  const reader = new FileReader();
  reader.onloadend = async () => {
    const dataUrl = reader.result, b64 = dataUrl.split(",")[1];
    let ok = false;
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
      const FS = window.Capacitor.Plugins.Filesystem;
      try { await FS.writeFile({ path: name, data: b64, directory: "DOCUMENTS", recursive: true }); st.textContent = "Saved -> Documents/" + name; ok = true; } catch (e) {}
      try { await FS.writeFile({ path: "../Download/" + name, data: b64, directory: "DOCUMENTS", recursive: true }); st.textContent = "Saved -> Download/" + name; ok = true; } catch (e) {}
    }
    if (!ok) {
      const a = document.createElement("a"); a.href = dataUrl; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      st.textContent = "Exported WAV: " + name;
    }
  };
  reader.readAsDataURL(blob);
};
