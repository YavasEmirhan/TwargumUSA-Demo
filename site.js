/* Twargum USA: shared behaviour. Pages opt in through data-page on <body>. */
{
  const P = window.TW_PRODUCTS || [];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const GRADES = { "Economy": 1, "Premium": 2, "Premium Plus": 3 };
  const pips = g => GRADES[g] ? `<span class="pips" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= GRADES[g] ? "on" : ""}"></i>`).join("")}</span>` : "";
  const kg = n => n.toLocaleString("en-US");

  const IND = {
    all: { label: "All compounds", img: "compound-slabs.jpg", title: "All 40 compounds",
      text: "Every Twargum compound in one list. Pick an industry above to see the compounds made for it and what to expect from them.",
      uses: ["Automotive parts", "Conveyor belts", "Footwear soles", "Technical goods", "Tire and tread", "Flame-retardant applications"] },
    automotive: { label: "Automotive parts", img: "auto-parts.jpg", title: "Compounds for automotive parts",
      text: "SBR/NR compounds for molded and extruded automotive rubber parts and spare parts. Choose by strength class (TW-20, TW-21) or by abrasion rating (TW-30, TW-31), or start from the general-purpose TW-5 grades.",
      uses: ["Molded rubber parts", "Extruded profiles", "Spare parts for the aftermarket", "Parts with high wear or load"] },
    conveyor: { label: "Conveyor belts", img: "belt-rolls.jpg", title: "Compounds for conveyor belts",
      text: "Compounds for conveyor belt producers, from general covers to abrasion-rated top covers for belts that carry heavy, sharp material.",
      uses: ["Belt top and bottom covers", "Belts for abrasive bulk material", "General-duty belting"] },
    footwear: { label: "Footwear soles", img: "soles.jpg", title: "Compounds for footwear soles",
      text: "Black, colored, crepe and white sole compounds, plus PAH-free masterbatches that you finish with your own cure system.",
      uses: ["Black soles", "Colored soles", "Crepe-look soles", "White and light-colored soles"] },
    technical: { label: "Technical goods", img: "vbelt.jpg", title: "Compounds for technical rubber goods",
      text: "Technical compounds from 50 to 78 Shore A in three grades, including an abrasion-resistant compound for liners and wear parts.",
      uses: ["Molded and extruded industrial parts", "Soft and hard parts", "Liners and wear parts", "Your own cure package (masterbatch)"] },
    tire: { label: "Tire & tread", img: "tire-building.jpg", title: "Tire and tread compounds",
      text: "Mold-cure tread and tire compounds for OTR, truck highway, truck construction, passenger car, forklift solid, agricultural and 4x4 off-road tires.",
      uses: ["OTR tires", "Truck highway and construction treads", "Passenger car treads", "Forklift solid tires", "Agricultural tires", "4x4 and off-road tires"] },
    flame: { label: "Flame retardant", img: "conveyor-mine.jpg", title: "Flame-retardant compound",
      text: "MG-TP flame-retardant, antistatic compound for rubber parts used in underground mining and other fire-rated applications. Certificate available on request.",
      uses: ["Mining applications", "Fire-rated rubber goods"] },
    general: { label: "General purpose", img: "sheet-roll.jpg", title: "General-purpose compounds",
      text: "SBR/NR general-purpose compounds in three grades, plus hard, soft and masterbatch versions for everyday molded and extruded goods.",
      uses: ["Everyday molded goods", "Extruded goods", "Hard and soft parts", "Your own cure package (masterbatch)"] }
  };
  const ORDER = ["all", "automotive", "conveyor", "footwear", "technical", "tire", "flame", "general"];
  const inInd = k => k === "all" ? P : P.filter(p => p.ind.includes(k));

  const card = p => `<li><a class="cc" href="compound.html#${p.slug}">
    <span class="top-row"><span class="code">${esc(p.code)}</span>${p.grade ? `<span class="grade">${pips(p.grade)}${esc(p.grade)}</span>` : ""}</span>
    <span class="name">${esc(p.name)}</span>
    <span class="use">${esc(p.use)}</span>
    <span class="foot"><span>${p.hardness ? esc(p.hardness) + " Shore A" : "Masterbatch"}</span><b>Details</b></span>
  </a></li>`;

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
    const heroImg = document.querySelector(".hero.big>img");
    if (heroImg) {
      let ticking = false;
      addEventListener("scroll", () => {
        if (ticking) return; ticking = true;
        requestAnimationFrame(() => { heroImg.style.setProperty("--py", Math.min(scrollY, 900) * 0.22 + "px"); ticking = false; });
      }, { passive: true });
    }
  }


  const page = document.body.dataset.page;

  /* Compounds page: industry routed on the hash */
  if (page === "compounds") {
    const tabs = document.querySelector("#itabs");
    const heroImg = document.querySelector("#ind-img");
    tabs.innerHTML = ORDER.map(k => `<a href="#${k}" data-k="${k}">${esc(IND[k].label)}<span class="n">${inInd(k).length}</span></a>`).join("");
    let expanded = false;
    document.querySelector("#cards").addEventListener("click", e => {
      if (e.target.closest("#show-all")) { expanded = true; show(); document.querySelectorAll("#cards .cc")[12]?.focus(); }
    });
    const show = () => {
      let k = location.hash.slice(1);
      if (!IND[k]) k = "all";
      const d = IND[k], items = inInd(k);
      tabs.querySelectorAll("a").forEach(a => a.setAttribute("aria-current", a.dataset.k === k));
      document.querySelector("#ind-title").textContent = d.title;
      document.querySelector("#ind-text").textContent = d.text;
      document.querySelector("#ind-uses").innerHTML = d.uses.map(u => `<li>${esc(u)}</li>`).join("");
      const pal = [...new Set(items.flatMap(p => p.pallet))].sort((a, b) => a - b);
      document.querySelector("#ind-count").textContent = items.length;
      document.querySelector("#ind-pallet").textContent = pal.length > 1 ? `${kg(pal[0])} to ${kg(pal[pal.length - 1])} kg` : `${kg(pal[0])} kg`;
      const hs = items.map(p => p.hardness).filter(Boolean).map(h => parseInt(h));
      document.querySelector("#ind-hard").textContent = hs.length ? `${Math.min(...hs)} to ${Math.max(...hs)}` : "n/a";
      const lim = k === "all" && !expanded ? 12 : items.length;
      document.querySelector("#cards").innerHTML = items.slice(0, lim).map(card).join("") +
        (lim < items.length ? `<li class="more-li"><button type="button" class="btn ghost" id="show-all">Show all ${items.length} compounds</button></li>` : "");
      document.querySelector("#cards-h").textContent = k === "all" ? "All compounds" : `${items.length} compound${items.length > 1 ? "s" : ""} for ${d.label.toLowerCase()}`;
      if (!heroImg.src.endsWith("img/" + d.img)) {
        heroImg.classList.add("out");
        setTimeout(() => { heroImg.src = "img/" + d.img; heroImg.onload = () => heroImg.classList.remove("out"); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300);
      }
      heroImg.alt = d.label;
      document.title = `${d.label === "All compounds" ? "Rubber compounds" : d.label + " compounds"} | Twargum USA`;
      const cur = tabs.querySelector('[aria-current="true"]');
      if (cur) {
        /* keep the active tab visible by scrolling the tab strip sideways only, never the page */
        const strip = tabs, l = cur.offsetLeft - strip.offsetLeft, r = l + cur.offsetWidth;
        if (l < strip.scrollLeft || r > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = Math.max(0, l - 16);
      }
    };
    addEventListener("hashchange", () => { expanded = false; show(); document.querySelector("#browse").scrollIntoView({ block: "start" }); });
    show();
    /* arriving with an industry in the link: jump to the browser, and again once fonts and images settle, unless the visitor has scrolled */
    if (IND[location.hash.slice(1)]) {
      let moved = false;
      const stop = () => { moved = true; };
      ["wheel", "touchstart", "keydown"].forEach(ev => addEventListener(ev, stop, { once: true, passive: true }));
      const jump = () => { if (!moved) document.querySelector("#browse").scrollIntoView({ block: "start", behavior: "instant" }); };
      requestAnimationFrame(jump);
      if (document.fonts) document.fonts.ready.then(jump);
      addEventListener("load", jump);
    }

    /* Expanding photo strip */
    const items = [...document.querySelectorAll(".acc-i")];
    const open = el => items.forEach(i => i.toggleAttribute("data-open", i === el));
    items.forEach(i => {
      i.addEventListener("mouseenter", () => open(i));
      i.addEventListener("focus", () => open(i));
      i.addEventListener("click", () => open(i));
    });
  }

  /* Compound detail page: product routed on the hash */
  if (page === "compound") {
    const root = document.querySelector("#detail");
    const render = () => {
      const p = P.find(x => x.slug === location.hash.slice(1).toLowerCase());
      if (!p) {
        root.innerHTML = `<div class="wrap band"><h1>Choose a compound</h1><p class="lead" style="margin-top:16px">This page shows one compound at a time. Pick one from the full list.</p><div class="acts"><a class="btn" href="compounds.html">See all compounds</a></div></div>`;
        document.title = "Compound details | Twargum USA";
        return;
      }
      document.title = `${p.code}${p.grade ? " " + p.grade : ""} ${p.name} | Twargum USA`;
      const main = IND[p.ind[0]];
      const fam = p.fam ? P.filter(x => x.fam === p.fam) : [];
      const row = (label, v, unit, note) => v ? `<tr><th scope="row">${label}${note ? `<br><small style="font-size:13px">${note}</small>` : ""}</th><td>${esc(v)} <small>${unit}</small></td></tr>` : "";
      const noVals = !p.tensile;
      root.innerHTML = `
      <section class="hero page" aria-labelledby="d-h">
        <img src="img/${main.img}" alt="" width="1200" height="800">
        <div class="wrap">
          <p class="crumbs"><a href="compounds.html">Compounds</a> / <a href="compounds.html#${p.ind[0]}">${esc(main.label)}</a> / ${esc(p.code)}</p>
          <div class="dhead">
            <div>
              <h1 id="d-h"><span class="dcode">${esc(p.code)}</span><span class="sr">, </span><span class="dname" style="display:block">${esc(p.name)}</span></h1>
              ${p.grade ? `<p class="dgrade">${pips(p.grade)} ${esc(p.grade)} grade</p>` : ""}
            </div>
            <p class="lead dlead">${esc(p.use)}.</p>
          </div>
        </div>
      </section>
      <section class="band"><div class="wrap dgrid">
        <div>
          <h2 style="font-size:clamp(26px,3vw,34px);margin-bottom:18px">Typical values</h2>
          ${noVals ? `<p class="lead">${p.hardness ? `Hardness ${esc(p.hardness)} Shore A. ` : ""}This is a masterbatch supplied without accelerators: you add your own cure system, so the final values depend on your recipe. Our lab can test it with your cure package.</p>` : `
          <table class="spec">
            <caption>Typical values from Twargum lab testing. Each lot ships with its own measured values.</caption>
            <tbody>
              ${row("Hardness", p.hardness, "Shore A")}
              ${row("Tensile strength", p.tensile, "MPa")}
              ${row("Elongation at break", p.elongation, "%")}
              ${row("Specific gravity", p.sg, "g/cm³")}
              ${row("Abrasion loss", p.abrasion, "mm³", "Lower is better")}
            </tbody>
          </table>`}
          ${fam.length > 1 ? `
          <h2 style="font-size:clamp(22px,2.4vw,28px);margin:44px 0 6px">Compare the grades</h2>
          <p class="lead" style="font-size:16px">Same family, ${fam.length === 2 ? "two" : "three"} performance levels. Pick the lowest grade that meets your spec.</p>
          <div class="scroll"><table class="fam">
            <thead><tr><th>Code</th><th>Grade</th><th>Tensile, MPa</th><th>Abrasion, mm³</th><th>Hardness</th></tr></thead>
            <tbody>${fam.map(x => `<tr class="${x === p ? "me" : ""}"><td>${x === p ? esc(x.code) : `<a href="#${x.slug}">${esc(x.code)}</a>`}</td><td>${esc(x.grade)}</td><td>${esc(x.tensile)}</td><td>${esc(x.abrasion)}</td><td>${esc(x.hardness)}</td></tr>`).join("")}</tbody>
          </table></div>` : ""}
        </div>
        <aside style="display:grid;gap:14px">
          <div class="box">
            <h3>Ships with every lot</h3>
            <ul>
              <li><b>Test report</b>: physical values and lab analysis</li>
              <li><b>Rheometer chart</b></li>
              <li><b>Cure time</b> for your press</li>
            </ul>
          </div>
          <div class="box">
            <h3>Supply</h3>
            <ul>
              <li><b>Form</b>: thickness, width and strip cut to your line</li>
              <li><b>Pallet</b>: ${p.pallet.map(kg).join(" or ")} kg</li>
              <li><b>Ships from</b>: <span class="ph">[US warehouse, City, ST]</span></li>
            </ul>
          </div>
          <div class="box">
            <h3>Used for</h3>
            <div class="chips">${p.ind.map(k => `<a href="compounds.html#${k}">${esc(IND[k].label)}</a>`).join("")}</div>
          </div>
          <div class="acts" style="margin-top:6px">
            <a class="btn" href="contact.html#${p.slug}">Request datasheet</a>
            <a class="btn ghost" href="contact.html#${p.slug}">Ask for a sample</a>
          </div>
        </aside>
      </div></section>
      <section class="band alt" aria-labelledby="rel-h"><div class="wrap">
        <div class="shead"><h2 id="rel-h">More for ${esc(main.label.toLowerCase())}</h2><a class="btn ghost" href="compounds.html#${p.ind[0]}">See all ${inInd(p.ind[0]).length}</a></div>
        <ul class="cards">${inInd(p.ind[0]).filter(x => x !== p).slice(0, 4).map(card).join("")}</ul>
      </div></section>`;
    };
    addEventListener("hashchange", () => { render(); scrollTo(0, 0); });
    render();
  }

  /* Contact page: compound code from the hash, form check */
  const form = document.querySelector("#quote-form");
  if (form) {
    const p = P.find(x => x.slug === location.hash.slice(1).toLowerCase());
    if (p) {
      form.querySelector("#q-code").value = p.code;
      form.querySelector("#q-msg").value = `Please send the datasheet and pricing for ${p.code} (${p.name}${p.grade ? ", " + p.grade : ""}).`;
      const ind = { automotive: "Automotive parts", conveyor: "Conveyor belts", footwear: "Footwear soles", technical: "Technical goods", tire: "Tire & tread", flame: "Flame retardant" }[p.ind.find(k => k !== "general")];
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
          m.textContent = i.type === "email" && i.value ? "Enter an email address like name@company.com." : "This field is required.";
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
