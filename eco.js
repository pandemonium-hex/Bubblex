(() => {
  const btns = document.querySelector(".top-btns");
  if (!btns) return;
  const b = document.createElement("button");
  b.id = "btnEco";
  b.textContent = "⚡";
  b.title = "Optimize: Off animations & oscilloscope";
  btns.insertBefore(b, btns.firstChild);

  window._ecoMode = false;
  const origDraw = window.draw;
  window.draw = function() {
    if (window._ecoMode) return;
    if (typeof origDraw === "function") origDraw();
  };

  b.onclick = () => {
    window._ecoMode = !window._ecoMode;
    b.classList.toggle("on", window._ecoMode);
    const bg = document.getElementById("bg");
    const app = document.querySelector(".app");
    const cvs = document.getElementById("scope");
    if (window._ecoMode) {
      if (bg) bg.style.display = "none";
      if (app) app.style.backdropFilter = "none";
      if (cvs) {
        const c = cvs.getContext("2d");
        c.clearRect(0, 0, cvs.width, cvs.height);
        c.fillStyle = "rgba(244,154,166,0.45)";
        c.font = "12px sans-serif";
        c.textAlign = "center";
        c.fillText("⚡ Eco Mode: Visuals paused (Audio 100% active)", cvs.width / 2, cvs.height / 2 + 4);
      }
    } else {
      if (bg) bg.style.display = "block";
      if (app) app.style.backdropFilter = "blur(10px)";
      if (typeof window.draw === "function") window.draw();
    }
  };
})();
