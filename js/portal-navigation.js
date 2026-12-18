/* One navigation renderer shared by portal pages and standalone coffee pages. */
(function () {
  "use strict";
  const revision = "20261214-one-shop";
  const lang = () => QAVersions.read("qc_lang", "ru") === "kz" ? "kz" : "ru";
  const version = () => QAVersions.current;
  const save = (key, value) => QAVersions.write(key, value);
  const labels = {
    portal: ["QA Portal", "QA Portal"], learn: ["Уроки", "Сабақтар"],
    kb: ["База знаний", "Білім қоры"],
    defense: ["Защита", "Қорғау"]
  };
  const t = key => labels[key][lang() === "kz" ? 1 : 0];
  function stampLinks(root) {
    root.querySelectorAll("a[href]").forEach(link => {
      const url = new URL(link.getAttribute("href"), location.href);
      if (url.origin !== location.origin) return;
      url.searchParams.set("ui", revision);
      link.setAttribute("href", url.pathname + url.search + url.hash);
    });
  }
  function render(active, root = document.getElementById("header")) {
    const kk = lang() === "kz", tr = (ru, kz) => kk ? kz : ru;
    const icons = {
      hub: '<path d="m3 10 9-7 9 7v10H4V10m5 10v-7h6v7"/>',
      learn: '<path d="m2 8 10-5 10 5-10 5zm4 3v6c4 3 8 3 12 0v-6m4-3v8"/>',
      kb: '<path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1zm0 0v15"/>',
      shop: '<path d="M4 8h12v7a6 6 0 0 1-12 0zm12 1h2a3 3 0 0 1 0 6h-2M3 22h15M7 2v3m5-3v3"/>',
      releases: '<path d="M8 3v12a4 4 0 1 0 4 4M8 8h8V3m0 5 4-4m-4 4-4-4"/>',
      defense: '<path d="M3 4h18v11H3zm9 11v3m-4 3 4-3 4 3M7 11l3-3 2 2 4-4"/>',
      user: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0"/>'
    };
    const icon = id => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`;
    const items = [["index.html", tr("Главная", "Басты бет"), "hub"], ["learn.html", t("learn"), "learn"], ["kb.html", t("kb"), "kb"], ["defense.html", t("defense"), "defense"]];
    // Меню qala coffe: открыть магазин и сменить версию — больше ничего (остальные разделы убраны 14.12.2026).
    const releases = QAVersions.releases;
    const project = [
      ["home.html", "shop", tr("Открыть кофейню", "Кофехананы ашу"), tr("Сайт, который тестируем", "Біз тестілейтін сайт")],
      ...Object.keys(releases).map(v => [`home.html?version=${v}`, "v" + v, tr(`Версия ${v}`, `${v} нұсқа`), releases[v].title[kk ? 1 : 0]])
    ];
    const inProject = active === "shop";
    // Вход на портал — профиль студента в учебном API (api-state.html): ключ X-Api-Key и свой магазин qala coffe.
    let me = null;
    try { me = JSON.parse(localStorage.getItem("qc_api_profile")); } catch (_) { me = null; }
    if (!me || !/^[a-z0-9]{2,24}$/.test(me.name || "")) me = null;
    if (me) me.title = String(me.title || "").replace(/[<>&"']/g, "").slice(0, 40); // «Мантор», «мини Мантор» — у админов
    const profileLink = `<a class="p-profile ${me ? "in" : "out"}${active === "apistate" ? " active" : ""}" href="api-state.html" title="${tr("Ключ и профиль", "Кілт пен профиль")}" aria-label="${me ? tr(`Ключ и профиль: ${me.title || me.name}`, `Кілт пен профиль: ${me.title || me.name}`) : tr("Войти: ключ и профиль", "Кіру: кілт пен профиль")}">${icon("user")}<span>${me ? (me.role === "admin" && me.title ? me.title : me.name) : tr("Войти", "Кіру")}</span></a>`;
    root.innerHTML = `
      <div class="wrap p-head">
        <a class="p-logo" href="index.html"><span class="logo-mark">Q</span> ${t("portal")}</a>
        <nav class="p-nav" aria-label="${tr("Основная навигация", "Негізгі навигация")}">
          ${items.map(([href, title, id]) => `<a href="${href}" class="p-nav-link ${active === id ? "active" : ""}" ${active === id ? 'aria-current="page"' : ''}>${icon(id)}<span>${title}</span></a>`).join("")}
          <div class="p-project">
            <button class="p-project-toggle ${inProject ? "active" : ""}" id="project-toggle" type="button" aria-expanded="false" aria-controls="project-panel">${icon("shop")}<span>qala coffe</span><svg class="p-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.7"/></svg></button>
            <section id="project-panel" class="p-project-panel" aria-labelledby="project-title" hidden>
              <div class="p-project-intro"><span class="p-project-badge">${tr("УЧЕБНЫЙ ПРОЕКТ", "ОҚУ ЖОБАСЫ")}</span><h2 id="project-title">qala coffe <span>☕</span></h2><p>${tr("Кофейня, которую мы тестируем. Выбери версию — она сохранится для всего портала.", "Біз тестілейтін кофехана. Нұсқаны таңда — ол бүкіл порталға сақталады.")}</p></div>
              <div class="p-project-links">${project.map(([href, id, title, note]) => { const on = id === "v" + version(); return `<a href="${href}" class="p-project-link ${on ? "active" : ""}" ${on ? 'aria-current="true"' : ''}>${icon(id === "shop" ? "shop" : "releases")}<span><strong>${title}${on ? ` · ${tr("сейчас", "қазір")}` : ""}</strong><small>${note}</small></span><span class="p-link-arrow" aria-hidden="true">↗</span></a>`; }).join("")}</div>
            </section>
          </div>
        </nav>
        <div class="p-right">
        <div class="lang" role="group" aria-label="${tr("Язык портала", "Портал тілі")}">
          <button type="button" data-lang="ru" aria-pressed="${lang() === "ru"}" class="${lang() === "ru" ? "on" : ""}">RU</button>
          <button type="button" data-lang="kz" aria-pressed="${lang() === "kz"}" class="${lang() === "kz" ? "on" : ""}">KZ</button>
        </div>
        ${profileLink}
        </div>
      </div>`;
    stampLinks(root);
    const toggle = root.querySelector("#project-toggle"), panel = root.querySelector("#project-panel");
    const setOpen = open => { panel.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); };
    toggle.addEventListener("click", () => setOpen(panel.hidden));
    toggle.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); panel.querySelector("a").focus(); }
    });
    root.addEventListener("keydown", e => {
      if (e.key === "Escape" && !panel.hidden) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener("click", e => { if (!e.target.closest(".p-project")) setOpen(false); });
    root.addEventListener("focusout", e => { if (!root.querySelector(".p-project").contains(e.relatedTarget)) setOpen(false); });
    root.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => {
      save("qc_lang", b.dataset.lang);
      location.reload();
    }));
    const measure = () => {
      document.documentElement.style.setProperty("--portal-header-height", `${root.offsetHeight}px`);
    };
    measure();
    if (window.ResizeObserver) new ResizeObserver(measure).observe(root);
  }

  window.QAPortalNavigation = Object.freeze({ render, revision });
  // The lab owns the outer shell, including the runner's live shop preview.
  if (document.body.classList.contains("coffee-release") &&
      !document.body.classList.contains("shop-embedded") && !window.__QA_RUNNER && window.parent === window) {
    const shell = document.createElement("div");
    shell.className = "portal-shell";
    const root = document.createElement("header");
    root.id = "portal-header";
    shell.append(root);
    document.body.prepend(shell);
    render("shop", root);
  }
})();
