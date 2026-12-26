// Reveal animation: the banner starts once its image is ready,
// everything else starts when it scrolls into view.
const reveal = (el) => el.classList.add("is-revealed");

const banner = document.querySelector(".banner.reveal");
if (banner) {
  const image = banner.querySelector("img");
  const ready = image ? image.decode().catch(() => {}) : Promise.resolve();
  const timeout = new Promise((done) => setTimeout(done, 2000));
  Promise.race([ready, timeout]).then(() => reveal(banner));
}

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    reveal(entry.target);
    observer.unobserve(entry.target);
  }
}, { threshold: 0.1 });
document.querySelectorAll(".reveal:not(.banner)").forEach((el) => observer.observe(el));

// Subtle reveal for the rest of the text on case study pages.
const textObserver = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    textObserver.unobserve(target);
    target.classList.add("is-revealed");
    target.addEventListener("animationend", (event) => {
      if (event.target === target) target.classList.remove("reveal-text", "is-revealed");
    });
  }
}, { rootMargin: "0px 0px -40px" });
if (document.querySelector(".case-content") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const text = ["h2", "h3", "h4", "p", ".text-block ul"].map((tag) => `.case-content ${tag}`);
  document.querySelectorAll([...text, ".palette span"].join()).forEach((el) => {
    if (el.closest(".overview, .art")) return;
    el.classList.add("reveal-text");
    textObserver.observe(el);
  });
}

// Side menu: colour the section on screen.
const links = [...document.querySelectorAll(".side-nav nav a")];
if (links.length) {
  const sections = links.map((link) => document.querySelector(link.getAttribute("href")));
  const highlight = (current) => links.forEach((link, i) => {
    link.classList.toggle("is-active", i === current);
    if (i === current) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });

  // After a click, keep only the clicked item coloured until the page stops moving.
  let jumping = false;
  let timer;
  const waitForStop = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { jumping = false; }, 200);
  };
  const stopJump = () => { jumping = false; };
  links.forEach((link, i) => link.addEventListener("click", () => {
    jumping = true;
    highlight(i);
    waitForStop();
  }));
  // Scrolling by hand takes over straight away.
  window.addEventListener("wheel", stopJump, { passive: true });
  window.addEventListener("touchmove", stopJump, { passive: true });

  const update = () => {
    if (jumping) return waitForStop();
    const line = 240; // a section counts once its top is this close to the top of the window
    let current = 0; // the banner at the top counts as Overview
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) current = i;
    });
    highlight(current);
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("load", update);
}
