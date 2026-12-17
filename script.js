/* =========================================================
   EDIT YOUR LINKS HERE — every button on the page uses these
   ========================================================= */
const CONFIG = {
  whatsappNumber: "919980543084",   // country code + number, no "+" or spaces
  whatsappMessage: "Hi! I'd like to know more about the art classes.",
  instagramUrl: "https://www.instagram.com/artist_monikagupta/",
  mapsUrl: "https://maps.google.com/?q=YOUR+STUDIO+ADDRESS",
  carouselAutoplayMs: 4000,          // set to 0 to turn autoplay off
};

/* ---------- Apply links ---------- */
const waLink = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(CONFIG.whatsappMessage)}`;
document.querySelectorAll(".js-whatsapp").forEach(a => (a.href = waLink));
document.querySelectorAll(".js-instagram").forEach(a => (a.href = CONFIG.instagramUrl));
document.querySelectorAll(".js-maps").forEach(a => (a.href = CONFIG.mapsUrl));
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Image placeholders: if a picture isn't added yet, show a striped box ---------- */
const TRANSPARENT = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
document.querySelectorAll("img.img-fallback").forEach(img => {
  const markMissing = () => {
    if (img.src === TRANSPARENT) return;
    img.src = TRANSPARENT;
    img.classList.add("img-missing");
  };
  img.addEventListener("error", markMissing);
  if (img.complete && img.naturalWidth === 0) markMissing();
});

/* ---------- Mobile menu ---------- */
const toggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  toggle.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
});
navLinks.querySelectorAll("a").forEach(a =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

/* ---------- Gallery carousel ---------- */
(function carousel() {
  const root = document.querySelector(".carousel");
  if (!root) return;
  const track = root.querySelector(".carousel-track");
  const slides = [...track.querySelectorAll(".slide")];
  const prev = root.querySelector(".prev");
  const next = root.querySelector(".next");
  const dotsWrap = document.querySelector(".carousel-dots");

  const dots = slides.map((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", `Go to slide ${i + 1}`);
    b.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(b);
    return b;
  });

  const maxScroll = () => track.scrollWidth - track.clientWidth;

  function currentIndex() {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    slides.forEach((s, i) => {
      const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    // at the very ends, snap the highlight to first/last
    if (track.scrollLeft <= 8) return 0;
    if (track.scrollLeft >= maxScroll() - 8) return slides.length - 1;
    return best;
  }

  function goTo(i) {
    const s = slides[(i + slides.length) % slides.length];
    const left = s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, Math.min(left, maxScroll())) });
  }

  function update() {
    const idx = currentIndex();
    dots.forEach((d, i) => d.classList.toggle("active", i === idx));
  }

  // distance of one slide (its width + the gap between slides)
  const step = () =>
    slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;

  // move one slide from wherever the gallery is now; loop around at the ends
  function move(dir) {
    const edge = step() / 2;   // "near enough" to an end (padding/snapping can leave a few px)
    const atStart = track.scrollLeft < edge;
    const atEnd = track.scrollLeft > maxScroll() - edge;
    if (dir < 0 && atStart) track.scrollTo({ left: maxScroll() });
    else if (dir > 0 && atEnd) track.scrollTo({ left: 0 });
    else track.scrollBy({ left: dir * step() });
  }

  prev.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));

  let raf;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  });
  window.addEventListener("resize", update);
  update();

  // autoplay — pauses while the visitor hovers or touches the gallery
  if (CONFIG.carouselAutoplayMs > 0 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let timer;
    const start = () => {
      stop();
      timer = setInterval(() => move(1), CONFIG.carouselAutoplayMs);
    };
    const stop = () => clearInterval(timer);
    ["mouseenter", "touchstart", "focusin"].forEach(e => root.addEventListener(e, stop, { passive: true }));
    ["mouseleave", "touchend", "focusout"].forEach(e => root.addEventListener(e, start, { passive: true }));
    start();
  }
})();
