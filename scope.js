(() => {
  const st = document.createElement("style");
  st.textContent = `
    .app{background:linear-gradient(180deg,rgba(46,16,22,.49),rgba(22,7,10,.58))!important;backdrop-filter:blur(10px)!important}
    .card{background:rgba(255,255,255,.045)!important;border-color:rgba(244,154,166,.22)!important}
    .scope-wrap{background:radial-gradient(circle at 50% 50%,rgba(62,14,22,.55),rgba(14,4,6,.82))!important}
  `;
  document.head.appendChild(st);

  const ice = Array.from({length: 5}, (_, i) => ({
    x: 0.15 + i * 0.18, y: 0.25 + (i % 2) * 0.42,
    sz: 16 + (i % 3) * 7, rot: i * 0.8, sp: 0.003 + i * 0.001
  }));

  const cvs = document.getElementById("scope"), c = cvs.getContext("2d");
  window.draw = function() {
    if (window._ecoMode) return;
    requestAnimationFrame(window.draw);
    const w = cvs.width = cvs.offsetWidth, h = cvs.height = cvs.offsetHeight;
    c.clearRect(0, 0, w, h);

    ice.forEach(b => {
      b.rot += b.sp;
      const py = b.y * h + Math.sin(b.rot * 2) * 5;
      c.save(); c.translate(b.x * w, py); c.rotate(b.rot);
      const g = c.createLinearGradient(-b.sz/2, -b.sz/2, b.sz/2, b.sz/2);
      g.addColorStop(0, "rgba(255,255,255,0.52)");
      g.addColorStop(0.5, "rgba(255,255,255,0.18)");
      g.addColorStop(1, "rgba(255,255,255,0.24)");
      c.fillStyle = g; c.strokeStyle = "rgba(255,255,255,0.48)"; c.lineWidth = 1.1;
      c.beginPath(); c.roundRect(-b.sz/2, -b.sz/2, b.sz, b.sz, 5); c.fill(); c.stroke();
      c.restore();
    });

    let buf = null;
    if (typeof analyser !== "undefined" && analyser && typeof playing !== "undefined" && playing) {
      buf = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteTimeDomainData(buf);
    }

    for (let layer = 0; layer < 3; layer++) {
      c.beginPath();
      c.strokeStyle = layer === 0 ? "#FF3B56" : layer === 1 ? "rgba(244,154,166,0.55)" : "rgba(255,215,180,0.32)";
      c.lineWidth = layer === 0 ? 2.4 : 1.3;
      c.shadowColor = "#F40009"; c.shadowBlur = layer === 0 ? 12 : 0;
      const len = buf ? buf.length : 96;
      for (let i = 0; i < len; i++) {
        const x = (i / (len - 1)) * w;
        const raw = buf ? ((buf[i] - 128) / 128) * 4.8 : 0;
        const env = Math.sin((i / (len - 1)) * Math.PI);
        const y = h / 2 + raw * (h * 0.44) * env * (1 - layer * 0.22) + Math.sin(i * 0.18 + layer + performance.now() * 0.004) * (buf ? 2.5 : 0.8);
        i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
    c.shadowBlur = 0;

    if (typeof dots !== "undefined") {
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i]; d.y -= 0.0045; d.a -= 0.016;
        if (d.a <= 0) { dots.splice(i, 1); continue; }
        c.beginPath(); c.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        c.strokeStyle = `rgba(255,235,238,${d.a})`;
        c.fillStyle = `rgba(255,255,255,${d.a * 0.25})`;
        c.fill(); c.stroke();
      }
    }
  };
})();
window.draw();
