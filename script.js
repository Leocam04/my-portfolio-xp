document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("start-btn");
  const startMenu = document.getElementById("start-menu");
  const restoreAllBtn = document.getElementById("restore-all-btn");
  const clockEl = document.getElementById("tray-clock");
  const navLinks = document.querySelectorAll("[data-target]");
  const taskbarTabs = document.querySelectorAll(".task-tab");
  const windows = document.querySelectorAll(".win-window");

  // 1. Reloj en vivo de la bandeja del sistema
  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    if (clockEl) {
      clockEl.textContent = `${hours}:${minutes}`;
    }
  }
  updateClock();
  setInterval(updateClock, 15000);

  // 2. Navegación con scroll suave y restauración automática si la ventana estaba cerrada o minimizada
  function syncMaximizedBodyLock() {
    const hasMaximized = document.querySelector(".win-window.is-maximized:not(.is-closed)");
    document.body.style.overflow = hasMaximized ? "hidden" : "";
  }

  let isProgrammaticScroll = false;
  let scrollLockTimer = null;

  function scrollToSection(sectionId) {
    const targetWindow = document.getElementById(sectionId);
    if (!targetWindow) return;

    windows.forEach((w) => {
      if (w !== targetWindow && w.classList.contains("is-maximized")) {
        w.classList.remove("is-maximized");
        const maxBtn = w.querySelector('[data-action="maximize"]');
        if (maxBtn) {
          maxBtn.textContent = "□";
          maxBtn.title = "Maximizar";
        }
      }
    });

    targetWindow.classList.remove("is-closed", "is-minimized");
    syncMaximizedBodyLock();
    setActiveTab(sectionId);

    isProgrammaticScroll = true;
    clearTimeout(scrollLockTimer);
    scrollLockTimer = setTimeout(() => {
      isProgrammaticScroll = false;
    }, 700);

    targetWindow.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function setActiveTab(sectionId) {
    taskbarTabs.forEach((tab) => {
      const isMatch = tab.dataset.target === sectionId;
      tab.classList.toggle("is-active", isMatch);
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.dataset.target;
      if (!targetId) return;

      event.preventDefault();
      closeStartMenu();
      scrollToSection(targetId);
    });
  });

  // 3. Scroll-spy: marca el botón correspondiente según la posición del scroll
  function updateActiveTabOnScroll() {
    if (isProgrammaticScroll) return;

    const openWindows = Array.from(windows).filter(
      (win) => !win.classList.contains("is-closed")
    );
    if (openWindows.length === 0) return;

    const atTop = window.scrollY <= 20;
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 20;

    if (atTop) {
      setActiveTab(openWindows[0].id);
      return;
    }

    if (atBottom) {
      setActiveTab(openWindows[openWindows.length - 1].id);
      return;
    }

    const anchorY = 110;
    let current = openWindows[0];
    for (const win of openWindows) {
      if (win.getBoundingClientRect().top <= anchorY) {
        current = win;
      }
    }
    setActiveTab(current.id);
  }

  window.addEventListener("scroll", updateActiveTabOnScroll, { passive: true });

  // 4. Controles de ventana (_, □, ×)
  document.querySelectorAll(".win-ctrl-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const win = btn.closest(".win-window");
      if (!win) return;

      const action = btn.dataset.action;
      if (action === "minimize") {
        win.classList.remove("is-maximized");
        win.classList.toggle("is-minimized");
        const maxBtn = win.querySelector('[data-action="maximize"]');
        if (maxBtn) {
          maxBtn.textContent = "□";
          maxBtn.title = "Maximizar";
        }
      } else if (action === "maximize") {
        win.classList.remove("is-minimized");
        const isMax = win.classList.toggle("is-maximized");
        btn.textContent = isMax ? "❐" : "□";
        btn.title = isMax ? "Restaurar" : "Maximizar";
      } else if (action === "close") {
        win.classList.remove("is-maximized");
        win.classList.add("is-closed");
        const maxBtn = win.querySelector('[data-action="maximize"]');
        if (maxBtn) {
          maxBtn.textContent = "□";
          maxBtn.title = "Maximizar";
        }
      }
      syncMaximizedBodyLock();
    });
  });

  // 5. Menú Inicio y selector de tema
  function closeStartMenu() {
    if (!startMenu || !startBtn) return;
    startMenu.hidden = true;
    startBtn.classList.remove("is-active");
    startBtn.setAttribute("aria-expanded", "false");
  }

  if (startBtn && startMenu) {
    startBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = startMenu.hidden;
      startMenu.hidden = !willOpen;
      startBtn.classList.toggle("is-active", willOpen);
      startBtn.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (event) => {
      if (!startMenu.hidden && !startMenu.contains(event.target) && event.target !== startBtn) {
        closeStartMenu();
      }
    });
  }

  if (restoreAllBtn) {
    restoreAllBtn.addEventListener("click", () => {
      windows.forEach((win) => win.classList.remove("is-closed", "is-minimized"));
      closeStartMenu();
    });
  }

  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.body.classList.remove("theme-teal", "theme-navy", "theme-dark");
      document.body.classList.add(btn.dataset.theme);
      closeStartMenu();
    });
  });

  // 6. Formulario de contacto con Web3Forms y diálogo clásico Win95
  const contactForm = document.getElementById("contact-form");
  const contactDialog = document.getElementById("contact-dialog");
  const contactDialogText = document.getElementById("contact-dialog-text");
  const contactSubmitBtn = document.getElementById("contact-submit-btn");
  const closeDialogBtn = document.getElementById("close-dialog-btn");

  if (contactForm && contactDialog) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const originalText = contactSubmitBtn ? contactSubmitBtn.textContent : "";
      if (contactSubmitBtn) {
        contactSubmitBtn.disabled = true;
        contactSubmitBtn.textContent = "Enviando...";
      }

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          body: new FormData(contactForm),
          headers: { Accept: "application/json" },
        });
        const data = await response.json();

        if (response.ok && data.success) {
          if (contactDialogText) {
            contactDialogText.textContent =
              "¡Mensaje enviado correctamente! Gracias por escribir, te responderé pronto.";
          }
          contactForm.reset();
        } else {
          if (contactDialogText) {
            contactDialogText.textContent =
              data.message || "No se pudo enviar el mensaje. Intenta de nuevo o usa Email directo.";
          }
        }
      } catch {
        if (contactDialogText) {
          contactDialogText.textContent =
            "Error de conexión al enviar. Verifica tu internet o usa Email directo.";
        }
      } finally {
        contactDialog.hidden = false;
        if (contactSubmitBtn) {
          contactSubmitBtn.disabled = false;
          contactSubmitBtn.textContent = originalText;
        }
      }
    });
  }

  if (closeDialogBtn && contactDialog) {
    closeDialogBtn.addEventListener("click", () => {
      contactDialog.hidden = true;
    });
  }
});
