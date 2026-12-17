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
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !contact.classList.contains("is-open");
      contacts.forEach((c) => c.classList.remove("is-open"));
      if (willOpen) {
        contact.classList.add("is-open");
      } else if (document.activeElement && contact.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    });
  });

  // Capture-phase outside click: closes an open Contact menu without triggering
  // underlying landing canvas clicks (e.g. exploding scooters) on the same tap.
  document.addEventListener(
    "click",
    (e) => {
      const openContacts = contacts.filter((c) => c.classList.contains("is-open"));
      if (!openContacts.length) return;
      const clickedInside = openContacts.some((c) => c.contains(e.target));
      if (!clickedInside) {
        openContacts.forEach((c) => c.classList.remove("is-open"));
        if (document.activeElement && document.activeElement.closest(".bl-contact")) {
          document.activeElement.blur();
        }
        if (e.target && e.target.closest(".scooter-stage")) {
          e.stopPropagation();
        }
      }
    },
    true
  );

  // Landing page only: clamp pill expansion so it stops at the screen/container border
  // instead of ever wrapping to the next line.
  if (isLanding) {
    const container = document.querySelector(".baseline-index");
    if (container) {
      const BASE_PAD_EM = 0.42;

      function clampPill(el, targetPadEm) {
        const fontSize = parseFloat(getComputedStyle(el).fontSize) || 16;
        const extraPx = Math.max(0, (targetPadEm - BASE_PAD_EM) * fontSize);
        const rects = el.getClientRects();
        if (!rects.length) return;
        const lastRect = rects[rects.length - 1];
        const containerRight = container.getBoundingClientRect().right;
        const available = Math.max(0, containerRight - lastRect.right - 2);
        const allowedExtra = Math.min(extraPx, available);
        el.style.setProperty("--pill-expand-pad", `${(BASE_PAD_EM * fontSize + allowedExtra).toFixed(1)}px`);
      }

      function clearPill(el) {
        el.style.removeProperty("--pill-expand-pad");
      }

      container.querySelectorAll(".bl-link").forEach((el) => {
        el.addEventListener("mouseenter", () => clampPill(el, 1.75));
        el.addEventListener("focus", () => clampPill(el, 1.75));
        el.addEventListener("mouseleave", () => clearPill(el));
        el.addEventListener("blur", () => clearPill(el));
      });

      const activeNames = Array.from(container.querySelectorAll(".bl-name"));
      activeNames.forEach((el) => {
        el.addEventListener("mouseenter", () => clampPill(el, 1.4));
        el.addEventListener("focus", () => clampPill(el, 1.4));
        el.addEventListener("mouseleave", () => clearPill(el));
        el.addEventListener("blur", () => clearPill(el));
        if (el.classList.contains("is-active")) clampPill(el, 1.4);
      });

      function reclampActiveNames() {
        activeNames.forEach((el) => {
          if (el.classList.contains("is-active")) {
            clearPill(el);
            requestAnimationFrame(() => clampPill(el, 1.4));
          }
        });
      }

      window.addEventListener("resize", reclampActiveNames);
      window.addEventListener("orientationchange", reclampActiveNames);

      container.querySelectorAll(".bl-contact").forEach((contact) => {
        const trigger = contact.querySelector(".bl-contact__trigger");
        if (!trigger) return;
        contact.addEventListener("mouseenter", () => clampPill(trigger, 1.75));
        contact.addEventListener("focusin", () => clampPill(trigger, 1.75));
        contact.addEventListener("mouseleave", () => clearPill(trigger));
        contact.addEventListener("focusout", () => clearPill(trigger));
      });
    }
  }
})();
