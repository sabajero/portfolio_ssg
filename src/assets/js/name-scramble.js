(function () {
  const CHARS = "abcdefghijklmnopqrstuvwxyz@#*&0123456789";
  const SEQUENCE = [
    "sabajero",
    "ren balanta",
    "jerónimo gutiérrez balanta",
    "balanta",
  ];
  const SCRAMBLE_MS = 300;
  const HOLD_MS = 1100;
  const FRAME_MS = 35;

  document.querySelectorAll(".bl-name").forEach((el) => {
    const display = el.querySelector(".bl-name__display");
    if (!display) return;
    const original = display.dataset.original || display.textContent.trim();

    let active = false;
    let stepIndex = 0;
    let timer = null;
    let interval = null;

    function clearTimers() {
      clearTimeout(timer);
      clearInterval(interval);
      timer = null;
      interval = null;
    }

    function randomText(len) {
      let out = "";
      for (let i = 0; i < len; i++) {
        out += CHARS[Math.floor(Math.random() * CHARS.length)];
      }
      return out;
    }

    function runStep() {
      if (!active) return;
      const target = SEQUENCE[stepIndex % SEQUENCE.length];
      stepIndex++;

      const start = performance.now();
      display.classList.add("is-nickname");

      clearInterval(interval);
      interval = setInterval(() => {
        if (!active) {
          clearTimers();
          return;
        }
        const elapsed = performance.now() - start;
        if (elapsed >= SCRAMBLE_MS) {
          clearInterval(interval);
          interval = null;
          display.textContent = target;
          timer = setTimeout(runStep, HOLD_MS);
        } else {
          display.textContent = randomText(target.length);
        }
      }, FRAME_MS);
    }

    function startLoop() {
      if (active) return;
      active = true;
      stepIndex = 0;
      runStep();
    }

    function stopLoop() {
      active = false;
      clearTimers();
      display.classList.remove("is-nickname");
      display.textContent = original;
    }

    el.addEventListener("mouseenter", startLoop);
    el.addEventListener("mouseleave", stopLoop);
    el.addEventListener("focus", startLoop);
    el.addEventListener("blur", stopLoop);
  });
})();
