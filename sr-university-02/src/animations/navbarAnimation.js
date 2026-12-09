import {
  gsap,
  SplitText,
  ScrollTrigger,
} from "./gsap.js";

// ==========================================
// NAVBAR ANIMATION
// ==========================================

let activeCleanup = null;

export function initializeNavbarAnimation() {
  if (activeCleanup) return activeCleanup;

  const navbar = document.querySelector(".navbar");
  const menu = document.querySelector("#navigation-menu");
  const toggle = document.querySelector("#menu-toggle");

  if (!navbar || !menu || !toggle) {
    return () => {};
  }

  const root = document.documentElement;

  const label = toggle.querySelector(".menu-label");
  const iconLines = toggle.querySelectorAll(".menu-icon span");

  const menuItems = menu.querySelectorAll(".menu-item");
  const linkTexts = menu.querySelectorAll(".link-text");
  const menuLinks = menu.querySelectorAll("a");

  const menuRight = menu.querySelector(".menu-right");
  const menuFooter = menu.querySelector(".menu-footer");

  const menuImage = menu.querySelector(".menu-image");
  const imageCaption = menu.querySelector(".image-caption");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const desktop = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (min-width: 901px)"
  );

  const listeners = [];
  const splits = [];
  const magneticTweens = [];

  let isOpen = false;
  let disposed = false;

  let imageTween = null;
  let imageRequest = 0;

  // ==========================================
  // EVENT LISTENER HELPER
  // ==========================================

  function listen(element, event, handler, options) {
    if (!element) return;

    element.addEventListener(
      event,
      handler,
      options
    );

    listeners.push(() => {
      element.removeEventListener(
        event,
        handler,
        options
      );
    });
  }

  // ==========================================
  // SPLITTEXT
  // ==========================================

  linkTexts.forEach((element) => {
    const split = new SplitText(element, {
      type: "chars",
      aria: "auto",
    });

    splits.push(split);
  });

  const characters = splits.flatMap(
    (split) => split.chars
  );

  // ==========================================
  // GSAP CONTEXT
  // ==========================================

  let timeline;

  const context = gsap.context(() => {
    gsap.set(menu, {
      autoAlpha: 0,
      clipPath: "inset(0% 0% 100% 0%)",
    });

    gsap.set(menuItems, {
      y: 25,
      opacity: 0,
    });

    gsap.set(characters, {
      yPercent: 110,
      opacity: 0,
    });

    gsap.set(menuRight, {
      x: 35,
      autoAlpha: 0,
    });

    gsap.set(menuFooter, {
      y: 15,
      autoAlpha: 0,
    });

    // ========================================
    // CINEMATIC MENU TIMELINE
    // ========================================

    timeline = gsap.timeline({
      paused: true,

      defaults: {
        ease: "power3.out",
      },
    });

    timeline
      .to(menu, {
        autoAlpha: 1,

        clipPath: "inset(0% 0% 0% 0%)",

        duration: 0.8,
        ease: "power3.inOut",
      })

      .to(
        menuItems,
        {
          y: 0,
          opacity: 1,

          duration: 0.5,
          stagger: 0.045,
        },
        0.3
      )

      .to(
        characters,
        {
          yPercent: 0,
          opacity: 1,

          duration: 0.5,
          stagger: 0.007,
        },
        0.35
      )

      .to(
        menuRight,
        {
          x: 0,
          autoAlpha: 1,

          duration: 0.8,
        },
        0.4
      )

      .to(
        menuFooter,
        {
          y: 0,
          autoAlpha: 1,

          duration: 0.5,
        },
        0.85
      );
  });

  // ==========================================
  // IMAGE PREVIEW RESET
  // ==========================================

  function resetPreviewAnimation() {
    imageRequest++;

    imageTween?.kill();
    imageTween = null;

    if (menuImage) {
      gsap.set(menuImage, {
        opacity: 1,
        scale: 1,
      });
    }
  }

  // ==========================================
  // OPEN AND CLOSE MENU
  // ==========================================

  function setMenu(nextState, immediate = false) {
    if (disposed) return;

    isOpen = nextState;

    toggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    toggle.classList.toggle(
      "is-active",
      isOpen
    );

    if (!isOpen && menu.contains(document.activeElement)) {
      toggle.focus({
        preventScroll: true,
      });
    }

    menu.toggleAttribute(
      "inert",
      !isOpen
    );

    menu.setAttribute(
      "aria-hidden",
      String(!isOpen)
    );

    root.classList.toggle(
      "menu-open",
      isOpen
    );

    if (label) {
      label.textContent =
        isOpen ? "Close" : "Menu";
    }

    if (isOpen) {
      menu.scrollTop = 0;
    } else {
      resetPreviewAnimation();
    }

    const duration =
      reducedMotion.matches || immediate
        ? 0
        : 0.3;

    // ========================================
    // MENU ICON ANIMATION
    // ========================================

    gsap.to(iconLines[0], {
      rotation: isOpen ? 45 : 0,
      y: isOpen ? 3 : 0,

      duration,
      overwrite: true,
    });

    gsap.to(iconLines[1], {
      rotation: isOpen ? -45 : 0,
      y: isOpen ? -3 : 0,

      duration,
      overwrite: true,
    });

    // ========================================
    // PLAY OR REVERSE TIMELINE
    // ========================================

    if (reducedMotion.matches || immediate) {
      timeline
        .progress(isOpen ? 1 : 0)
        .pause();

    } else if (isOpen) {
      timeline
        .timeScale(1)
        .play();

    } else {
      timeline
        .timeScale(1.6)
        .reverse();
    }
  }

  // ==========================================
  // MENU TOGGLE
  // ==========================================

  listen(toggle, "click", () => {
    setMenu(!isOpen);
  });

  // ==========================================
  // LENIS NAVIGATION
  // ==========================================

  function handleLinkClick(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (isOpen) {
      setMenu(false, true);
    }

    // Global Lenis anchor handler
    // will manage section scrolling.
  }

  menuLinks.forEach((link) => {
    listen(
      link,
      "click",
      handleLinkClick
    );
  });

  listen(
    navbar.querySelector(".brand"),
    "click",
    handleLinkClick
  );

  listen(
    navbar.querySelector(".nav-admission"),
    "click",
    handleLinkClick
  );

  // ==========================================
  // CINEMATIC IMAGE PREVIEW
  // ==========================================

  function changePreview(link) {
    if (
      !isOpen ||
      disposed ||
      !menuImage ||
      !desktop.matches
    ) {
      return;
    }

    const image = link.dataset.image;
    const caption = link.dataset.caption;

    if (!image) return;

    resetPreviewAnimation();

    const request = imageRequest;

    if (menuImage.getAttribute("src") === image) {
      if (imageCaption && caption) {
        imageCaption.textContent = caption;
      }

      return;
    }

    const nextImage = new Image();

    nextImage.onload = () => {
      if (
        disposed ||
        !isOpen ||
        request !== imageRequest
      ) {
        return;
      }

      if (reducedMotion.matches) {
        menuImage.src = image;

        if (imageCaption && caption) {
          imageCaption.textContent = caption;
        }

        return;
      }

      imageTween = gsap.timeline();

      imageTween
        .to(menuImage, {
          opacity: 0,
          scale: 1.04,

          duration: 0.18,
          ease: "power2.in",
        })

        .add(() => {
          menuImage.src = image;

          if (imageCaption && caption) {
            imageCaption.textContent = caption;
          }
        })

        .fromTo(
          menuImage,
          {
            opacity: 0,
            scale: 1.1,
          },
          {
            opacity: 1,
            scale: 1,

            duration: 0.65,
            ease: "power3.out",
          }
        );
    };

    nextImage.onerror = () => {
      if (
        disposed ||
        request !== imageRequest
      ) {
        return;
      }

      gsap.set(menuImage, {
        opacity: 1,
        scale: 1,
      });
    };

    nextImage.src = image;
  }

  menuLinks.forEach((link) => {
    listen(link, "pointerenter", () => {
      changePreview(link);
    });

    listen(link, "focus", () => {
      changePreview(link);
    });
  });

  // ==========================================
  // GSAP MAGNETIC BUTTONS
  // ==========================================

  const magneticButtons = [
    ...navbar.querySelectorAll("[data-nav-magnetic]"),
    ...menu.querySelectorAll("[data-nav-magnetic]"),
  ];

  magneticButtons.forEach((button) => {
    const inner = button.querySelector(
      "[data-nav-magnetic-inner]"
    );

    if (!inner) return;

    const moveX = gsap.quickTo(inner, "x", {
      duration: 0.45,
      ease: "power3.out",
    });

    const moveY = gsap.quickTo(inner, "y", {
      duration: 0.45,
      ease: "power3.out",
    });

    magneticTweens.push({
      inner,
      moveX,
      moveY,
    });

    listen(button, "pointermove", (event) => {
      if (
        !desktop.matches ||
        reducedMotion.matches
      ) {
        return;
      }

      const rect =
        button.getBoundingClientRect();

      const x =
        event.clientX -
        rect.left -
        rect.width / 2;

      const y =
        event.clientY -
        rect.top -
        rect.height / 2;

      moveX(x * 0.18);
      moveY(y * 0.18);
    });

    listen(button, "pointerleave", () => {
      moveX(0);
      moveY(0);
    });
  });

  // ==========================================
  // KEYBOARD ACCESSIBILITY
  // ==========================================

  listen(document, "keydown", (event) => {
    if (!isOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();

      setMenu(false);

      toggle.focus({
        preventScroll: true,
      });

      return;
    }

    if (event.key !== "Tab") return;

    const focusable = [
      toggle,
      ...menuLinks,
    ].filter(
      (element) =>
        element.getClientRects().length > 0
    );

    const first = focusable[0];

    const last =
      focusable[focusable.length - 1];

    if (!focusable.includes(document.activeElement)) {
      event.preventDefault();
      first?.focus();

    } else if (
      event.shiftKey &&
      document.activeElement === first
    ) {
      event.preventDefault();
      last?.focus();

    } else if (
      !event.shiftKey &&
      document.activeElement === last
    ) {
      event.preventDefault();
      first?.focus();
    }
  });

  // ==========================================
  // REDUCED MOTION
  // ==========================================

  listen(reducedMotion, "change", () => {
    if (reducedMotion.matches) {
      setMenu(isOpen, true);

      magneticTweens.forEach(({ inner, moveX, moveY }) => {
        moveX.tween.kill();
        moveY.tween.kill();

        gsap.set(inner, {
          x: 0,
          y: 0,
        });
      });
    }
  });

  // ==========================================
  // SCROLLTRIGGER NAVBAR STYLING
  // ==========================================

  function updateNavbar(self) {
    navbar.classList.toggle(
      "is-scrolled",
      self.scroll() > 60
    );
  }

  const navbarTrigger = ScrollTrigger.create({
    id: "royal-navbar",

    start: 0,
    end: "max",

    onUpdate: updateNavbar,
    onRefresh: updateNavbar,
  });

  // ==========================================
  // CLEANUP
  // ==========================================

  activeCleanup = () => {
    if (disposed) return;

    disposed = true;

    imageRequest++;

    listeners.forEach((remove) => {
      remove();
    });

    imageTween?.kill();

    navbarTrigger.kill();

    magneticTweens.forEach(
      ({ inner, moveX, moveY }) => {
        moveX.tween.kill();
        moveY.tween.kill();

        gsap.set(inner, {
          clearProps: "transform",
        });
      }
    );

    gsap.killTweensOf(iconLines);

    gsap.set(iconLines, {
      clearProps: "transform",
    });

    context.revert();

    splits.forEach((split) => {
      split.revert();
    });

    root.classList.remove("menu-open");

    toggle.classList.remove("is-active");

    navbar.classList.remove("is-scrolled");

    toggle.setAttribute(
      "aria-expanded",
      "false"
    );

    menu.setAttribute("inert", "");

    menu.setAttribute(
      "aria-hidden",
      "true"
    );

    if (label) {
      label.textContent = "Menu";
    }

    activeCleanup = null;
  };

  if (import.meta.env.DEV) {
    console.log(
      "ROYAL SAPPHIRE NAVBAR READY"
    );
  }

  return activeCleanup;
}

export default initializeNavbarAnimation;