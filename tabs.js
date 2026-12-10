(() => {
  setTimeout(() => {
    const sel = document.getElementById("tabSel");
    if (!sel) return;

    const bar = document.createElement("div");
    bar.id = "tabBar";
    bar.style.cssText = "display:flex;gap:5px;margin-bottom:12px;width:100%";

    const opts = Array.from(sel.options);
    opts.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = opt.textContent;
      btn.dataset.val = opt.value;
      btn.style.cssText = "flex:1;padding:10px 2px;font-size:12px;border-radius:12px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
      if (opt.value === sel.value || (idx === 0 && !sel.value)) btn.classList.add("on");

      btn.onclick = () => {
        sel.value = opt.value;
        sel.dispatchEvent(new Event("change"));
        bar.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.val === opt.value));
      };
      bar.appendChild(btn);
    });

    sel.style.display = "none";
    sel.parentNode.insertBefore(bar, sel);
  }, 180);
})();
