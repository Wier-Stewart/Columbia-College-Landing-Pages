document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ========================================================================
     1. Scroll Reveal (Intersection Observer)
     ======================================================================== */
  const animatedElements = document.querySelectorAll(
    ".feature-card, .reveal"
  );

  if (animatedElements.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const el = entry.target;
          el.classList.add("is-visible");

          // Clear initial stagger delay once the card has entered
          el.addEventListener(
            "transitionend",
            () => el.classList.add("has-entered"),
            { once: true }
          );

          obs.unobserve(el);
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    animatedElements.forEach((el) => {
      el.classList.add("animate-ready");
      observer.observe(el);
    });
  }

  /* ========================================================================
     1b. FAQ Dynamic Stack-In
     ======================================================================== */
  const faqContainer = document.querySelector(".faq-container");
  const faqItems = faqContainer ? faqContainer.querySelectorAll(".faq") : [];

  if (faqContainer && faqItems.length && "IntersectionObserver" in window) {
    faqItems.forEach((item, index) => {
      item.style.setProperty("--faq-index", index);
    });

    faqContainer.classList.add("faq-stack-ready");

    const faqObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          faqContainer.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    faqObserver.observe(faqContainer);
  }

  /* ========================================================================
     2. Smooth Anchor Scrolling
     ======================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });

  /* ========================================================================
     3. Rotating Proof Strip (.trustbar / .proof-rotator)
     ======================================================================== */
  (function initProofRotator() {
    const slides = Array.from(document.querySelectorAll(".proof-item"));
    const dots = Array.from(document.querySelectorAll(".proof-dot"));
    if (!slides.length) return;

    let currentIndex = 0;
    let proofTimer = null;

    function showSlide(index) {
      currentIndex = (index + slides.length) % slides.length;

      slides.forEach((slide, i) => {
        slide.classList.toggle("active", i === currentIndex);
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === currentIndex);
        dot.setAttribute("aria-selected", i === currentIndex ? "true" : "false");
      });
    }

    function startRotation() {
      if (prefersReducedMotion) return;
      stopRotation();
      proofTimer = setInterval(() => {
        showSlide(currentIndex + 1);
      }, 4000);
    }

    function stopRotation() {
      if (proofTimer) {
        clearInterval(proofTimer);
        proofTimer = null;
      }
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        showSlide(idx);
        startRotation();
      });
    });

    const rotator = document.querySelector(".proof-rotator");
    if (rotator) {
      rotator.addEventListener("mouseenter", stopRotation);
      rotator.addEventListener("mouseleave", startRotation);
    }

    showSlide(0);
    startRotation();
  })();

  /* ========================================================================
     4. Responsive Feature Card Circle (Desktop Cycle / Mobile Scroll-Active)
     ======================================================================== */
  (function initFeatureCards() {
    const cards = Array.from(document.querySelectorAll(".feature-card"));
    if (!cards.length) return;

    const desktopQuery = window.matchMedia("(min-width: 993px)");
    let cycleTimer = null;
    let observer = null;
    let activeIndex = 0;

    function setActiveCard(targetCard) {
      cards.forEach((card) => {
        card.classList.toggle("active", card === targetCard);
      });
    }

    function stopAll() {
      if (cycleTimer) {
        clearInterval(cycleTimer);
        cycleTimer = null;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    }

    function startDesktopCycle() {
      stopAll();
      setActiveCard(cards[activeIndex]);

      if (prefersReducedMotion) return;

      cycleTimer = setInterval(() => {
        activeIndex = (activeIndex + 1) % cards.length;
        setActiveCard(cards[activeIndex]);
      }, 3200);
    }

    function startMobileScrollTrigger() {
      stopAll();
      cards.forEach((card) => card.classList.remove("active"));

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveCard(entry.target);
            }
          });
        },
        {
          rootMargin: "-30% 0px -30% 0px",
          threshold: 0.1,
        }
      );

      cards.forEach((card) => observer.observe(card));
    }

    function handleBreakpointChange(e) {
      if (e.matches) {
        startDesktopCycle();
      } else {
        startMobileScrollTrigger();
      }
    }

    cards.forEach((card, idx) => {
      card.addEventListener("mouseenter", () => {
        if (desktopQuery.matches) {
          activeIndex = idx;
          startDesktopCycle();
        }
      });
    });

    handleBreakpointChange(desktopQuery);
    desktopQuery.addEventListener("change", handleBreakpointChange);
  })();

  /* ========================================================================
     5. Hero Doodle Auto-Stroke Measurement
     ======================================================================== */
  document
    .querySelectorAll(
      ".hero--feature-doodles path, .hero--feature-doodles polyline, .hero--feature-doodles line"
    )
    .forEach((el, index) => {
      const length = Math.ceil(el.getTotalLength());
      el.style.setProperty("--len", length);
      el.style.setProperty("--doodle-delay", `${0.4 + index * 0.12}s`);
    });
});