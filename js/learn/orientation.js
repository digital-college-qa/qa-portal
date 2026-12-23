/* Reading-only first day. Exercises and their saved state belong to the other lesson formats. */
(() => {
  const number = i => String(i + 1).padStart(2, '0');
  function blueprint(key, t) {
    const titles = {
      welcome: t('Рабочее место QA', 'QA маманының жұмыс орны'),
      order: t('Заказ № 47 до исправления', 'Түзетуге дейінгі № 47 тапсырыс'),
      team: t('Самовывоз к 09:30', '09:30-да алып кету'),
      lift: t('Поездка на пятый этаж', 'Бесінші қабатқа көтерілу'),
      roadmap: t('Карта курса QA', 'QA курсының картасы'),
      network: t('Как передаётся заказ', 'Тапсырыс қалай беріледі?'),
      game: t('История изменений в Git', 'Git жүйесіндегі өзгерістер тарихы'),
      served: t('Заказ № 47 после исправления', 'Түзетуден кейінгі № 47 тапсырыс')
    };
    const fig = number(Object.keys(titles).indexOf(key));
    return `<svg viewBox="0 0 1200 600" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="bp-${key}" patternUnits="userSpaceOnUse" width="120" height="120">
          <path d="M24 0v120M48 0v120M72 0v120M96 0v120M0 24h120M0 48h120M0 72h120M0 96h120" stroke="#fff" opacity=".065"/>
          <path d="M0 120V0H120" stroke="#fff" fill="none" stroke-width="2" opacity=".12"/>
        </pattern>
      </defs>
      <rect width="1200" height="600" fill="#103b78"/>
      <rect width="1200" height="600" fill="url(#bp-${key})"/>
      <path d="M26 64H1174" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
      <g fill="#f5fbff" font-family="Consolas, monospace" font-size="25">
        <text x="30" y="42" fill="#83eaff">FIG. ${fig} /</text>
        <text x="194" y="42">${titles[key]}</text>
        <text x="1170" y="42" text-anchor="end" opacity=".8">qala coffe</text>
      </g>
      ${window.ORIENTATION_ART[key](t)}
    </svg>`;
  }

  // The same vector drawing moves to the viewer so that SVG ids stay unique.
  function bindViewer(root) {
    const dialog = root.querySelector('dialog'), viewport = dialog.querySelector('.or-viewport');
    const plus = dialog.querySelector('[data-zoom="1"]'), minus = dialog.querySelector('[data-zoom="-1"]');
    let source, scale;
    function zoom(next) {
      const x = (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth;
      const y = (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight;
      scale = Math.max(1, Math.min(5, next));
      viewport.style.setProperty('--zoom', scale);
      minus.disabled = scale === 1;
      plus.disabled = scale === 5;
      viewport.scrollLeft = x * viewport.scrollWidth - viewport.clientWidth / 2;
      viewport.scrollTop = y * viewport.scrollHeight - viewport.clientHeight / 2;
    }
    root.querySelectorAll('.or-enlarge').forEach(button => button.addEventListener('click', () => {
      source = button;
      viewport.replaceChildren(button.querySelector('svg'));
      dialog.querySelector('strong').textContent = source.closest('section').querySelector('h2').textContent;
      dialog.showModal();
      zoom(viewport.clientWidth < 610 ? 2 : 1);
      viewport.scrollTo(0,0);
    }));
    plus.onclick = () => zoom(scale + 1);
    minus.onclick = () => zoom(scale - 1);
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => source.prepend(viewport.querySelector('svg')));
  }

  function bindContents(root) {
    const menu = root.querySelector('.or-contents');
    const buttons = [...menu.querySelectorAll('button')], sections = [...root.querySelectorAll('[data-part]')];
    const narrow = matchMedia('(max-width: 900px)');
    menu.open = !narrow.matches;
    const follow = () => {
      const readingLine = document.getElementById('header').getBoundingClientRect().bottom + 100;
      let active = 0;
      sections.forEach((section, i) => { if (section.getBoundingClientRect().top <= readingLine) active = i; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) active = sections.length - 1;
      if (buttons[active].hasAttribute('aria-current')) return;
      menu.querySelector('[aria-current]')?.removeAttribute('aria-current');
      buttons[active].setAttribute('aria-current','location');
    };
    buttons.forEach((button, i) => button.onclick = () => {
      if (narrow.matches) menu.open = false;
      sections[i].focus({preventScroll:true});
      sections[i].scrollIntoView({block:'start'});
    });
    const lifetime = new AbortController();
    narrow.addEventListener('change', () => { menu.open = !narrow.matches; }, {signal:lifetime.signal});
    window.addEventListener('scroll', follow, {passive:true,signal:lifetime.signal});
    window.addEventListener('hashchange', () => lifetime.abort(), {once:true});
    follow();
  }

  /* Мини-игра живёт в отдельном окне barista/ и загружается только по нажатию. Закрыли — браузер освобождает её память. */
  function openBarista(button, lang) {
    if (document.querySelector('.or-barista')) return;
    const dialog = document.createElement('dialog'), frame = document.createElement('iframe'), lifetime = new AbortController();
    dialog.className = 'or-barista';
    dialog.setAttribute('aria-label', frame.title = lang === 'kz' ? 'Qala Coffee. № 47 тапсырыс' : 'Qala Coffee. Заказ № 47');
    // Метка времени: страница игры не берётся из кеша, поэтому исправления видны сразу после обновления урока.
    frame.src = 'barista/index.html?lang=' + lang + '&t=' + Date.now();
    frame.allow = 'autoplay';
    dialog.append(frame);
    document.body.append(dialog);
    const on = (target, type, fn) => target.addEventListener(type, fn, {signal: lifetime.signal});
    const close = () => {
      if (lifetime.signal.aborted) return;
      lifetime.abort();
      dialog.remove();
      history.back();
      button.focus({preventScroll:true});
    };
    // «Назад» (кнопка, жест, Esc) не закрывает игру молча: она открывает настройки, где есть выход.
    const settings = () => frame.contentWindow.postMessage({type:'qala-barista-settings'}, location.origin);
    const guard = () => history.pushState({barista:true}, '');
    guard();
    on(window, 'popstate', () => { guard(); settings(); });
    on(window, 'message', e => { if (e.origin === location.origin && e.source === frame.contentWindow && e.data?.type === 'qala-barista-close') close(); });
    on(dialog, 'cancel', e => { e.preventDefault(); settings(); });
    on(frame, 'load', () => frame.contentWindow.focus());
    dialog.showModal();
  }

  window.LEARN_ORIENTATION = (app, lesson, lang, head, nav, inline) => {
    const t = (ru, kz) => lang === 'kz' ? kz : ru;
    const gloss = t('Словарь пары', 'Сабақ сөздігі'), min = t('мин', 'мин');
    const sections = lesson.sections;
    const rows = entries => `<dl class="or-rows">${entries.map(([title,text]) =>
      `<div><dt>${inline(title)}</dt><dd>${inline(text)}</dd></div>`).join('')}</dl>`;

    function block(b) {
      if (typeof b === 'string') return `<p>${inline(b)}</p>`;
      if (b.image) return `<figure>
        <button type="button" class="or-enlarge" aria-haspopup="dialog" aria-label="${t('Увеличить чертёж','Сызбаны үлкейту')}. ${inline(b.alt)}">
          ${blueprint(b.image, t)}
          <span aria-hidden="true"><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8" cy="8" r="6"/><path d="M12.5 12.5l6 6M5 8h6M8 5v6"/></svg>${t('Увеличить', 'Үлкейту')}</span>
        </button>
        <figcaption>${inline(b.caption)}</figcaption>
      </figure>`;
      if (b.message) return `<div class="or-letter">
        <div class="or-sender"><b>Дана</b> · ${t('Руководитель QA', 'QA тобының жетекшісі')}<time>${b.time}</time></div>
        <p>${inline(b.message)}</p></div>`;
      if (b.game) return `<div class="or-game">
        <p><b>${t('Смена за стойкой','Сөре артындағы ауысым')}</b>${t('Мини-игра по желанию, без оценки. Свари кофе гостям и собери заказ № 47.','Қалауың бойынша ойнайтын шағын ойын, баға қойылмайды. Қонақтарға кофе қайнатып, № 47 тапсырысты дайында.')}</p>
        <button type="button" class="btn" data-barista>${t('Попробовать себя в роли бариста','Бариста рөлінде өзіңді сынап көр')}</button></div>`;
      if (b.note) return `<p class="or-note">${inline(b.note)}</p>`;
      if (b.rows) return rows(b.rows);
      if (b.table) {
        const [titles,...body] = b.table;
        return `<table><thead><tr>${titles.map(s=>`<th scope="col">${inline(s)}</th>`).join('')}</tr></thead><tbody>
          ${body.map(([title,...cells]) => `<tr><th scope="row">${inline(title)}</th>${cells.map((s,i) =>
            `<td data-label="${inline(titles[i+1])}">${inline(s)}</td>`).join('')}</tr>`).join('')}
        </tbody></table>`;
      }
      if (b.trace) return `<ol class="or-trace">${b.trace.map(([where,field,value]) =>
        `<li><div><b>${inline(where)}</b><span>${inline(field)}</span></div><strong>× ${inline(value)}</strong></li>`).join('')}</ol>`;
      if (b.git || b.steps || b.roadmap) {
        const style = b.git ? 'git' : b.roadmap ? 'roadmap' : 'steps';
        return `<ol class="or-path or-${style}">${(b.git || b.steps || b.roadmap).map(([name,text,detail],i) =>
          `<li><span aria-hidden="true">${number(i)}</span><div><b>${inline(name)}${detail?' · '+inline(text):''}</b><p>${inline(detail || text)}</p></div></li>`).join('')}</ol>`;
      }
      throw new Error('Unknown orientation block');
    }

    app.innerHTML = `<div class="wrap section ln or-day">${head}
      <div class="or-layout">
        <details class="or-contents">
          <summary>${t('Объяснение', 'Түсіндіру')}<span>${sections.reduce((v,s)=>v+s.minutes,0)} ${min}</span></summary>
          <nav aria-label="${t('Разделы пары','Сабақ бөлімдері')}">
            ${sections.map((s,i)=>`<button type="button"><span>${number(i)}</span>${inline(s.short)}</button>`).join('')}
            <button type="button" class="or-gloss-link">${gloss}</button>
          </nav>
        </details>
        <article>
          ${sections.map((s,i) => `<section tabindex="-1" data-part>
            <header><h2>${inline(s.title)}</h2><small>${s.minutes} ${min}</small></header>
            ${s.blocks.map(block).join('')}
          </section>`).join('')}
          <section tabindex="-1" data-part><h2>${gloss}</h2>${rows(lesson.terms.map(([local,en,def])=>[local+' · '+en,def]))}</section>
          ${nav}
        </article>
      </div>
      <dialog aria-labelledby="or-detail">
        <div class="or-toolbar"><strong id="or-detail"></strong>
          <button type="button" data-zoom="-1" aria-label="${t('Уменьшить','Кішірейту')}">−</button>
          <button type="button" data-zoom="1" aria-label="${t('Увеличить','Үлкейту')}">+</button>
          <button type="button" data-close aria-label="${t('Закрыть','Жабу')}">×</button>
        </div>
        <div class="or-viewport" tabindex="0"></div>
      </dialog>
    </div>`;
    bindContents(app);
    bindViewer(app);
    app.querySelectorAll('[data-barista]').forEach(button => button.addEventListener('click', () => openBarista(button, lang)));
  };
})();
