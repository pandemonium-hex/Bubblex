(() => {
  const btns = document.querySelector(".top-btns");
  if (!btns) return;
  const b = document.createElement("button");
  b.id = "btn432";
  b.textContent = "440 Hz";
  b.title = "Switch Master Tuning: 440 Hz / 432 Hz";
  btns.insertBefore(b, btns.firstChild);

  window._a4 = 440;
  b.onclick = () => {
    window._a4 = window._a4 === 440 ? 432 : 440;
    b.textContent = window._a4 + " Hz";
    b.classList.toggle("on", window._a4 === 432);
  };
})();
