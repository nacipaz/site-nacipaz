/* ==========================================================================
   NACIPAZ — Interações Globais (Menu, Scroll Reveal e Carrosséis)
   ========================================================================== */

(function () {
  // 1) Sombra sutil no cabeçalho ao rolar
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 2) Menu mobile
  const toggleBtn = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("nav-mobile");
  if (toggleBtn && mobileNav) {
    const closeMenu = () => {
      mobileNav.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.setAttribute("aria-label", "Abrir menu");
      document.body.style.overflow = "";
    };

    toggleBtn.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      document.body.style.overflow = open ? "hidden" : "";
    });

    // Fecha com a tecla Esc e devolve o foco ao botão do menu
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
        closeMenu();
        toggleBtn.focus();
      }
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  // 3) Links de redes sociais e WhatsApp vindos do config.js
  //    Links sem endereço configurado ficam ocultos (nada de botão que leva a "#")
  const social = (window.NACIPAZ_CONFIG && window.NACIPAZ_CONFIG.SOCIAL) || {};
  const waDigits = String(social.whatsapp || "").replace(/\D/g, "");
  const socialUrl = (key) => {
    if (key === "whatsapp") return waDigits.length >= 12 ? `https://wa.me/${waDigits}` : "";
    return social[key] || "";
  };
  document.querySelectorAll("[data-social]").forEach((el) => {
    const url = socialUrl(el.getAttribute("data-social"));
    if (url) {
      el.setAttribute("href", url);
      el.hidden = false;
    } else if (el.classList.contains("social-btn")) {
      el.hidden = true;
    }
  });
  document.querySelectorAll("[data-whatsapp-block]").forEach((el) => {
    el.hidden = !socialUrl("whatsapp");
  });

  // 4) Scroll Reveal com IntersectionObserver
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const io = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  // 5) Carrosséis nativos leves (Projetos)
  document.querySelectorAll("[data-carousel]").forEach((root) => {
    const track = root.querySelector(".carousel__track");
    const slides = Array.from(root.querySelectorAll(".carousel__slide"));
    const prevBtn = root.querySelector(".carousel__btn--prev");
    const nextBtn = root.querySelector(".carousel__btn--next");
    const dotsWrap = root.querySelector(".carousel__dots");
    if (!track || slides.length <= 1) return;

    let idx = 0;
    const dots = slides.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "carousel__dot" + (i === 0 ? " is-active" : "");
      b.setAttribute("aria-label", `Ir para a imagem ${i + 1}`);
      b.addEventListener("click", () => goTo(i));
      if (dotsWrap) dotsWrap.appendChild(b);
      return b;
    });

    function goTo(nextIdx) {
      idx = (nextIdx + slides.length) % slides.length;
      track.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goTo(idx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(idx + 1));

    // Suporte a deslize (touch) no celular
    let startX = 0;
    root.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", (e) => {
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 45) goTo(diff < 0 ? idx + 1 : idx - 1);
    }, { passive: true });
  });
})();
