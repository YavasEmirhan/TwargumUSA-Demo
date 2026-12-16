/* Twargum: shared behaviour. */
const T = (k, d) => ((window.TW_T || {})[k] || d);
{
  const P = window.TW_PRODUCTS || [];

  /* Mobile menu */
  const mb = document.querySelector(".menu-btn"), nav = document.querySelector("#site-nav");
  if (mb && nav) {
    const set = o => { mb.setAttribute("aria-expanded", o); nav.classList.toggle("open", o); };
    mb.addEventListener("click", () => set(mb.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  }
  const yr = document.querySelector("#year");
  if (yr) yr.textContent = new Date().getFullYear();


  /* Motion: scroll reveals, count-up figures, hero parallax (skipped under reduced motion) */
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && "IntersectionObserver" in window) {
    document.documentElement.classList.add("io");
    const countUp = el => {
      const m = el.textContent.trim().match(/^(\d+)(\D*)$/);
      if (!m || +m[1] >= 1000) return;
      const end = +m[1], suf = m[2], t0 = performance.now(), dur = 1200;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * e) + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      const b = e.target.matches(".kf li") && e.target.querySelector("b");
      if (b) countUp(b);
      io.unobserve(e.target);
    }), { threshold: 0.2 });
    const watch = () => document.querySelectorAll(".split figure, .kf, .kf li, .why li, .types li").forEach(el => { if (!el.classList.contains("in")) io.observe(el); });
    watch();
    const heroImg = document.querySelector(".hero.big .hs-media");
    if (heroImg) {
      let ticking = false;
      addEventListener("scroll", () => {
        if (ticking) return; ticking = true;
        requestAnimationFrame(() => { heroImg.style.setProperty("--py", Math.min(scrollY, 900) * 0.22 + "px"); ticking = false; });
      }, { passive: true });
    }
  }



  /* Home hero slides: rotate every few seconds, pausable, paused off screen and for reduced motion */
  const hs = document.querySelector(".hs");
  if (hs) {
    const imgs = [...hs.querySelectorAll(".hs-img")], titles = [...hs.querySelectorAll(".hs-t")];
    const dots = [...hs.querySelectorAll(".hs-dot")], pauseBtn = hs.querySelector(".hs-pause");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const DUR = 6500;
    let cur = 0, timer = null, userPaused = reduce, visible = true;
    const load = el => {
      el.querySelectorAll("[data-srcset]").forEach(n => { n.srcset = n.dataset.srcset; n.removeAttribute("data-srcset"); });
      el.querySelectorAll("img[data-src]").forEach(n => { n.src = n.dataset.src; n.removeAttribute("data-src"); });
    };
    const show = i => {
      cur = (i + imgs.length) % imgs.length;
      load(imgs[cur]); load(imgs[(cur + 1) % imgs.length]);
      imgs.forEach((el, k) => el.classList.toggle("is-on", k === cur));
      titles.forEach((el, k) => { el.classList.toggle("is-on", k === cur); if (k) el.setAttribute("aria-hidden", k === cur ? "false" : "true"); });
      dots.forEach((d, k) => d.setAttribute("aria-current", k === cur ? "true" : "false"));
      if (hs.classList.contains("run")) { hs.classList.remove("run"); void hs.offsetWidth; hs.classList.add("run"); }
    };
    const stop = () => { clearInterval(timer); timer = null; hs.classList.remove("run"); };
    const start = () => { if (userPaused || !visible || timer) return; hs.style.setProperty("--hs-t", DUR + "ms"); hs.classList.add("run"); timer = setInterval(() => show(cur + 1), DUR); };
    dots.forEach((d, k) => d.addEventListener("click", () => { stop(); show(k); start(); }));
    pauseBtn.addEventListener("click", () => {
      userPaused = !userPaused;
      pauseBtn.setAttribute("aria-pressed", userPaused); pauseBtn.setAttribute("aria-label", userPaused ? T("Play slides", "Play slides") : T("Pause slides", "Pause slides"));
      userPaused ? stop() : start();
    });
    if (reduce) { pauseBtn.setAttribute("aria-pressed", "true"); pauseBtn.setAttribute("aria-label", "Play slides"); }
    addEventListener("load", () => load(imgs[1]), { once: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(hs);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    start();
  }

  /* Industry tabs: keep the current tab in view inside the sideways-scrolling strip */
  const tabStrip = document.querySelector("#itabs");
  const curTab = tabStrip && tabStrip.querySelector('[aria-current="page"]');
  if (curTab) {
    const l = curTab.offsetLeft - tabStrip.offsetLeft;
    if (l + curTab.offsetWidth > tabStrip.clientWidth) tabStrip.scrollLeft = Math.max(0, l - 16);
  }

  /* Compound list: first cards visible, the rest on request (all cards are in the page for search engines) */
  const showAll = document.querySelector("#show-all");
  if (showAll) showAll.addEventListener("click", () => {
    const rest = [...document.querySelectorAll("#cards [data-more]")];
    rest.forEach(li => li.removeAttribute("data-more"));
    showAll.closest("li").remove();
    rest[0]?.querySelector("a")?.focus();
  });

  /* World map on About: animate only while it is on screen */
  const wmap = document.querySelector(".wmap");
  if (wmap) {
    const svg = wmap.querySelector("svg");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const set = on => { wmap.classList.toggle("run", on); if (svg.pauseAnimations) on && !still ? svg.unpauseAnimations() : svg.pauseAnimations(); };
    set(false);
    if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => set(e.isIntersecting)), { rootMargin: "80px" }).observe(wmap);
    else set(true);
  }

  /* Expanding photo strip */
  const items = [...document.querySelectorAll(".acc-i")];
  const open = el => items.forEach(i => i.toggleAttribute("data-open", i === el));
  items.forEach(i => {
    i.addEventListener("mouseenter", () => open(i));
    i.addEventListener("focus", () => open(i));
    i.addEventListener("click", () => open(i));
  });

  /* Contact page: compound code from the hash, form check */
  const form = document.querySelector("#quote-form");
  if (form) {
    const p = P.find(x => x.slug === location.hash.slice(1).toLowerCase());
    if (p) {
      form.querySelector("#q-code").value = p.code;
      const nm = ((window.TW_T || {}).names || {})[p.name] || p.name, full = nm + (p.grade ? ", " + p.grade : "");
      form.querySelector("#q-msg").value = window.TW_T ? T("prefill", "").replace("{code}", p.code).replace("{name}", full) : `Please send the datasheet and pricing for ${p.code} (${full}).`;
      const ind = { automotive: "Automotive parts", conveyor: "Conveyor belts", footwear: "Footwear soles", technical: "Technical goods", tire: "Tire retreading", flame: "Flame retardant" }[p.ind.find(k => k !== "general")];
      if (ind) form.querySelector("#q-ind").value = ind;
    }
    form.addEventListener("submit", e => {
      e.preventDefault();
      form.querySelectorAll(".err").forEach(x => x.remove());
      form.querySelectorAll("[aria-invalid]").forEach(x => { x.removeAttribute("aria-invalid"); x.removeAttribute("aria-describedby"); });
      const bad = [...form.querySelectorAll("[required]")].filter(i => !i.value.trim() || !i.checkValidity());
      if (bad.length) {
        bad.forEach(i => {
          const m = document.createElement("p");
          m.className = "err"; m.id = i.id + "-err";
          m.textContent = i.type === "email" && i.value ? T("email", "Enter an email address like name@company.com.") : T("required", "This field is required.");
          i.setAttribute("aria-invalid", "true"); i.setAttribute("aria-describedby", m.id);
          i.insertAdjacentElement("afterend", m);
        });
        bad[0].focus();
        return;
      }
      const done = document.querySelector("#quote-done");
      done.querySelector(".who").textContent = form.querySelector("#q-name").value.trim().split(" ")[0];
      form.hidden = true; done.hidden = false; done.focus();
    });
  }
}
