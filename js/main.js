/* ============================================================
   MAHARAJ SWEETS — interactions & animations
   ============================================================ */
(function () {
  "use strict";

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- Screenshot / no-animation mode (?shot) ---------- */
  const SHOT = /(?:\?|&)shot\b/.test(location.search);
  if (SHOT) {
    document.documentElement.style.scrollBehavior = "auto";
    document.addEventListener("DOMContentLoaded", () =>
      $$("[data-reveal]").forEach((el) => el.classList.add("in"))
    );
  }

  /* ---------- Sticky nav state ---------- */
  const nav = $("#nav");
  const toTop = $("#toTop");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 40);
    toTop.classList.toggle("show", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  $$("#navLinks a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.classList.remove("open");
      document.body.style.overflow = "";
    })
  );

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$("[data-reveal]");
  if (SHOT) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Animated counters ---------- */
  const counters = $$("[data-count]");
  const runCounter = (el) => {
    const target = +el.dataset.count;
    const dur = 1600;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            runCounter(e.target);
            cio.unobserve(e.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Parallax (hero + story) ---------- */
  const heroBg = $(".hero-bg");
  const storyBg = $("[data-parallax]");
  let ticking = false;
  const parallax = () => {
    const y = window.scrollY;
    if (heroBg) heroBg.style.transform = `translateY(${y * 0.25}px) scale(1.12)`;
    if (storyBg) {
      const rect = storyBg.parentElement.getBoundingClientRect();
      const offset = (rect.top - window.innerHeight / 2) * -0.08;
      storyBg.style.transform = `translateY(${offset}px)`;
    }
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(parallax);
        ticking = true;
      }
    },
    { passive: true }
  );
  parallax();

  /* ---------- Category filters ---------- */
  const filters = $$(".filter");
  const products = $$(".product");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const cat = btn.dataset.filter;
      products.forEach((p, i) => {
        const match = cat === "all" || p.dataset.cat === cat;
        if (match) {
          p.classList.remove("hide");
          p.style.transitionDelay = `${i * 50}ms`;
          requestAnimationFrame(() => {
            p.style.opacity = "1";
            p.style.transform = "none";
          });
        } else {
          p.style.opacity = "0";
          p.style.transform = "scale(.94)";
          setTimeout(() => p.classList.add("hide"), 250);
        }
      });
    });
  });

  /* ---------- FAQ accordion ---------- */
  $$(".acc-item").forEach((item) => {
    const head = $(".acc-head", item);
    const body = $(".acc-body", item);
    head.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      $$(".acc-item").forEach((other) => {
        other.classList.remove("open");
        $(".acc-body", other).style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        body.style.maxHeight = body.scrollHeight + "px";
      }
    });
  });

  /* ---------- Pincode checker ---------- */
  const pinBtn = $("#pinBtn");
  const pinInput = $("#pinInput");
  const pinResult = $("#pinResult");
  if (pinBtn) {
    pinBtn.addEventListener("click", () => {
      const v = (pinInput.value || "").trim();
      pinResult.classList.remove("ok", "no");
      if (!/^\d{6}$/.test(v)) {
        pinResult.textContent = "Please enter a valid 6-digit pincode.";
        pinResult.classList.add("no");
        return;
      }
      // Demo logic: even last digit = same-day, else 2–4 days
      const sameDay = +v[5] % 2 === 0;
      pinResult.textContent = sameDay
        ? `🎉 Great news! Same-day delivery available at ${v}.`
        : `✅ We deliver to ${v} in 2–4 days.`;
      pinResult.classList.add("ok");
    });
    pinInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") pinBtn.click();
    });
  }

  /* ---------- Contact form ---------- */
  const form = $("#contactForm");
  const note = $("#formNote");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#cName").value.trim();
      const email = $("#cEmail").value.trim();
      if (!name || !email) {
        note.style.color = "var(--maroon-soft)";
        note.textContent = "Please fill in your name and email.";
        return;
      }
      note.style.color = "#2e7d32";
      note.textContent = `Dhanyavaad, ${name.split(" ")[0]}! Our team will reach out within 24 hours.`;
      form.reset();
    });
  }

  /* ---------- Quick add micro-feedback ---------- */
  $$(".btn-mini, .quick").forEach((b) => {
    if (b.closest(".news")) return;
    b.addEventListener("click", (e) => {
      if (b.tagName === "BUTTON") {
        const original = b.textContent;
        b.textContent = "Added ✓";
        b.style.background = "linear-gradient(135deg,#2e7d32,#1b5e20)";
        b.style.color = "#fff";
        setTimeout(() => {
          b.textContent = original;
          b.style.background = "";
          b.style.color = "";
        }, 1300);
      }
    });
  });

  /* ---------- Year (footer) ---------- */
  const yr = new Date().getFullYear();
  $$(".footer-bottom p").forEach((p) => {
    p.innerHTML = p.innerHTML.replace("2026", yr);
  });
})();
