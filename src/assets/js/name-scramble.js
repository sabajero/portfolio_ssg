(function () {
  const CHARS = "abcdefghijklmnopqrstuvwxyz@#*&0123456789";
  const SEQUENCE = [
    "Jero",
    "sabajero",
    "ren balanta",
    "jerónimo gutiérrez balanta",
    "balanta",
    "guti",
  ];
  const SCRAMBLE_MS = 300;
  const HOLD_MS = 1100;
  const FRAME_MS = 35;

  const isLanding = document.body.classList.contains("landing");
  const mobileQuery = window.matchMedia("(hover: none), (max-width: 820px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(".bl-name").forEach((el) => {
    const display = el.querySelector(".bl-name__display");
    if (!display) return;
    const original = display.dataset.original || display.textContent.trim();

    let active = false;
    let mobileLocked = false;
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
      if (document.hidden) {
        timer = setTimeout(runStep, 500);
        return;
      }

      const target = SEQUENCE[stepIndex % SEQUENCE.length];
      stepIndex++;

      const start = performance.now();
      display.classList.add("is-nickname");

      clearInterval(interval);
      const scrambleLen = Math.min(target.length, 10);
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
          display.textContent = randomText(scrambleLen);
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

    function syncMobileAuto() {
      if (isLanding && mobileQuery.matches) {
        mobileLocked = true;
        el.classList.add("is-active");
        if (!reducedMotion) startLoop();
      } else if (mobileLocked) {
        mobileLocked = false;
        el.classList.remove("is-active");
        stopLoop();
      }
    }

    el.addEventListener("mouseenter", () => {
      if (!mobileLocked) startLoop();
    });
    el.addEventListener("mouseleave", () => {
      if (!mobileLocked) stopLoop();
    });
    el.addEventListener("focus", () => {
      if (!mobileLocked) startLoop();
    });
    el.addEventListener("blur", () => {
      if (!mobileLocked) stopLoop();
    });

    syncMobileAuto();
    mobileQuery.addEventListener("change", syncMobileAuto);
  });

  // Tap-to-open toggle for Contact pill on mobile/touchscreens (never intercepts links)
  const contacts = Array.from(document.querySelectorAll(".bl-contact"));
  contacts.forEach((contact) => {
    const trigger = contact.querySelector(".bl-contact__trigger");
    if (!trigger) return;
    trigger.addEventListener("click", (e) => {
      if (!mobileQuery.matches) return;
      e.stopPropagation();
      const willOpen = !contact.classList.contains("is-open");
      contacts.forEach((c) => c.classList.remove("is-open"));
      if (willOpen) contact.classList.add("is-open");
    });
  });
  document.addEventListener("click", (e) => {
    contacts.forEach((c) => {
      if (!c.contains(e.target)) c.classList.remove("is-open");
    });
  });
})();
