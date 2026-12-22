// Pair 1. Drawings inside the shared 1200 × 600 blueprint frame.
(() => {
  const white = '#f5fbff', ice = '#83eaff', gold = '#ffda84', deep = '#103b78', mid = '#184d8e';
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const path = (d, stroke = white, width = 3, fill = 'none') =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}"/>`;
  const rect = (x, y, w, h, r = 0, stroke = white, fill = deep, width = 3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (x, y, r, stroke = white, fill = deep, width = 3) =>
    `<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" fill="${fill}" stroke-width="${width}"/>`;
  const text = (x, y, label, size = 26, color = white, bold = false, anchor = 'middle') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold ? 700 : 400}" text-anchor="${anchor}" stroke="none" fill="${color}">${label}</text>`;
  const move = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;
  const group = art => `<g fill="none" font-family="Arial, sans-serif" stroke-linecap="round" stroke-linejoin="round">${art}</g>`;

  function drink(x, y) {
    return move(x, y, `
      ${path('M-29 10L-21 83Q0 89 21 83L29 10Z', white, 3, mid)}
      ${path('M-26 31Q0 35 26 31M-23 66Q0 70 23 66M-17 78Q0 82 17 78', ice, 2)}
      ${path('M-28 0L-33 11Q0 15 33 11L28 0Z', white, 3, deep)}
      ${path('M-24 6H25M-11 48C-8 34 15 40 9 53S-15 61-11 48ZM-6 57C-9 48 6 53 4 42', ice, 2)}
    `);
  }

  function team(t) {
    const goal = `
      ${dot(-4, 60, 54)}${dot(-4, 60, 47, ice, mid, 2)}
      ${repeat(12, i => `<path transform="rotate(${30 * i} -4 60)" d="M-4 18v7" stroke="${white}" stroke-width="3"/>`)}
      ${path('M-30 53L-4 60V91', white, 5)}${dot(-4, 60, 4, ice, deep)}
      ${drink(53, 34)}${path('M-78 121H90M-67 113H-44', ice, 2)}`;
    const rule = `
      ${rect(-67, 10, 111, 113, 6)}${rect(-58, 20, 93, 94, 2, ice, mid, 2)}
      ${rect(-35, 3, 48, 21, 7)}${path('M-24 13H2M-45 42l5 5 9-11M-45 63l5 5 9-11', ice)}
      ${path('M-20 42H21M-20 63H2M-45 88H-3M-45 100H-19', white, 2)}
      ${dot(49, 81, 39)}${path('M43 40V31H55V40M39 30H59M78 53l7-7M81 43l7 7M17 81h5M76 81h5M49 48v5M49 109v5', ice)}
      ${text(49, 90, '15', 26, white, true)}`;
    const design = `
      ${rect(-58, 2, 94, 123, 12)}${path('M-24 10H1M-24 116H1M-57 18H35', ice, 2)}
      ${path('M-44 33H5M-44 42H-11M-75 3V125M-80 3H-68M-80 125H-68', white, 2)}
      ${rect(-49, 51, 77, 33, 4, ice, mid, 2)}${text(-11, 75, '09:30', 23, ice, true)}
      ${rect(-49, 92, 77, 13, 5, white, mid, 2)}
      ${path('M48 109L52 86L78 13Q81 5 93 10L96 14L68 93ZM52 86L68 93M77 21L92 27M82 25L59 88', white, 2.5, mid)}
      ${path('M43 117h51M49 124h29', ice, 2)}`;
    const front = `
      ${rect(-86, 7, 172, 95, 7)}${rect(-78, 15, 156, 73, 2, ice, mid, 2)}
      ${path('M-78 30H78M-68 22h2m7 0h2m7 0h2M-17 102l-3 12h40l-3-12M-36 115H36')}
      ${path('M-57 49L-68 59L-57 69M-34 49L-23 59L-34 69M-50 74L-42 44', ice)}
      ${rect(-11, 42, 79, 35, 4, white, deep, 2)}${text(29, 68, '09:30', 23, white, true)}
      ${path('M53 65L62 98L69 88L81 83Z', ice, 3, deep)}
      ${path('M-67 123H66M-72 115H-51M51 115H71', ice, 2)}`;
    const back = `
      ${repeat(3, i => move(-83, 9 + i * 37, `
        ${rect(0, 0, 121, 31, 4, white, mid)}
        ${dot(14, 15, 4, ice, ice, 1)}${dot(29, 15, 4, ice, deep, 2)}
        ${repeat(8, j => path(`M${46 + j * 8} 10v11`, white, 2))}`))}
      ${path('M3 49V109C3 128 94 128 94 109V49Z', white, 3, deep)}
      ${path('M3 70C3 89 94 89 94 70M3 90C3 109 94 109 94 90', ice, 2)}
      <ellipse cx="48.5" cy="49" rx="45.5" ry="14" stroke="${white}" stroke-width="3" fill="${mid}"/>
      ${path('M15 93V96M15 112V115M15 73V76', white, 4)}`;
    const qa = `
      ${rect(-89, 9, 137, 108, 6)}${path('M-88 32H47M-76 21h2m8 0h2m8 0h2M-75 99H-43', ice)}
      ${text(-53, 57, '09:29', 22)}${path('M-17 42l12 12M-5 42L-17 54', gold, 4)}
      ${text(-53, 86, '09:30', 22)}
      ${path('M53 92L83 122L92 113L62 83Z', white, 3, mid)}
      ${dot(33, 70, 37)}${dot(33, 70, 30, ice, mid, 2)}
      ${path('M18 70l10 11 21-24', ice, 5)}`;
    const release = `
      ${rect(-75, 27, 150, 81, 6)}
      ${path('M-75 106L-93 121H93L75 106M-16 113H16M-66 98H66', white, 3, mid)}
      ${path('M-37 69C-74 69-70 26-43 27C-38 0 1-10 16 17C38 8 49 21 47 35C73 34 72 69 47 69Z', ice, 3, mid)}
      ${path('M0 81V31M-17 48L0 31L17 48', white, 4)}
      ${path('M35 85l8 8 17-19M-54 85h27', ice)}`;
    const ready = `
      ${path('M-83 115H85M-70 123H68M-70 53V114M71 52V114', ice)}
      ${rect(-80, 5, 160, 38, 3, ice, mid)}${text(0, 33, '09:30', 30, white, true)}
      ${repeat(8, i => path(`M${-80 + i * 20} 44v6a10 10 0 0 0 20 0v-6`, white, 2, deep))}
      <g transform="translate(0 64) scale(.57)">${drink(0, 0)}</g>
      ${path('M-61 103H-29M30 103H60M33 79l7 8 15-17', ice, 3)}`;

    // Read left to right, then follow the arrows back to the pickup counter.
    const steps = [
      [goal, 'Product Manager', t('Забрать кофе', 'Жұмысқа бара жатып'), t('по пути на работу', 'кофе алып кету')],
      [rule, t('Бизнес-аналитик', 'Бизнес-талдаушы'), t('На приготовление', 'Кофе дайындауға'), t('нужно 15 минут', '15 минут қажет')],
      [design, 'UI/UX' + t('-дизайнер', ' дизайнері'), t('Макет выбора', 'Уақытты таңдау'), t('времени выдачи', 'экранының макеті')],
      [front, 'Frontend', t('На сайте можно', 'Сайтта 09:30 уақытын'), t('выбрать 09:30', 'таңдауға болады')],
      [back, 'Backend', t('Сервер сохраняет', 'Сервер тапсырысты'), t('время выдачи', 'алу уақытын сақтайды')],
      [qa, 'QA', t('В 09:15 можно выбрать', '09:15-те таңдау'), t('09:30, а 09:29 нельзя', '09:30-дан басталады')],
      [release, 'DevOps', t('Обновление доступно', 'Жаңа нұсқа барлығына'), t('всем клиентам', 'қолжетімді')],
      [ready, t('Самовывоз', 'Өзің алып кету'), t('Кофе готов', 'Кофе дәл уақытында'), t('к назначенному часу', 'дайын болды')]
    ];
    return group(`
      ${repeat(3, i => move(301 + 299 * i, 148, path('M-32 0H32L20-10M32 0L20 10M32 267H-32L-20 257M-32 267L-20 277', ice, 4)))}
      ${path('M1048 309V341L1038 331M1048 341L1058 331', ice, 4)}
      ${steps.map(([art, role, first, second], i) => move(151 + (i < 4 ? i : 7 - i) * 299, i < 4 ? 82 : 349, `
        ${i < 7 ? text(-111, 20, '0' + (i + 1), 21, ice, true) : ''}
        ${art}${text(0, 156, role, 27, ice, true)}
        ${text(0, 188, first, 24)}${text(0, 217, second, 24)}`)).join('')}
    `);
  }

  function lift(t) {
    const note = (x, y, title, a, b, color = ice) => `
      ${text(x, y, title, 29, color, true, 'start')}
      ${text(x, y + 35, a, 25, white, false, 'start')}
      ${text(x, y + 65, b, 25, white, false, 'start')}`;
    const lead = (d, x, y, color = ice) =>
      path(d, deep, 7) + path(d, color, 2.5) + dot(x, y, 5, color, deep, 3);
    const shaft = `
      ${[357, 795].map(x => move(x, 83, `
        ${rect(0, 0, 26, 492, 0, white, mid)}
        ${repeat(25, i => path(`M1 ${i * 19 + 17}l24-16`, ice, 1.5))}
      `)).join('')}
      ${path('M384 87H794M383 164H792V174H383M393 176V529M781 176V529', white, 2)}
      ${path('M383 532H795V550H383ZM398 538H780M382 575H798', white, 3, mid)}
      ${repeat(18, i => path(`M${389 + i * 22} 574l18-22`, ice, 1.5))}
      ${path('M744 156V415M767 156V415M556 216V124M563 216V124M619 125V163H750V250M612 125V155H758V250', ice, 2.5)}
      ${rect(633, 104, 75, 45, 6, white, mid)}
      ${repeat(7, i => path(`M${644 + i * 8} 109v35`, ice, 2))}
      ${path('M622 123H633M636 151v11h64v-11M530 161h90', white)}
      ${dot(587, 126, 32)}${dot(587, 126, 26, ice, mid, 2)}
      ${repeat(8, i => `<path transform="rotate(${i * 45} 587 126)" d="M587 101v21" stroke="${white}" stroke-width="2"/>`)}
      ${dot(587, 126, 8)}
      ${dot(752, 131, 22)}${dot(752, 131, 15, ice, mid, 2)}${dot(752, 131, 5)}
      ${rect(737, 244, 35, 131, 3, white, mid)}
      ${repeat(9, i => path(`M741 ${255 + i * 13}h27`, ice, 2))}
      ${path('M554 195H624V205H554ZM437 205L530 179H639L715 205', ice, 2)}
      ${rect(403, 101, 107, 52, 4, white, mid, 2)}
      ${path('M422 108v37M432 117h24M432 126h24M432 135h24M510 118h24v45M510 130h14v33', ice, 2)}
      ${[475, 493].map(x => dot(x, 126, 5, ice, deep, 2)).join('')}
    `;
    const cabin = `
      ${rect(404, 205, 320, 326, 3, white, mid)}
      ${rect(413, 214, 302, 310, 2, white, deep, 2)}
      ${rect(426, 264, 276, 251, 0, ice, deep, 2)}
      ${path('M426 265L474 299H655L702 265M473 299V489L426 515M655 299V489L702 515M474 489H655', ice, 2)}
      ${path('M473 360H655M473 366H655M490 366V372M638 366V372M464 496H661M448 504H676', ice, 2)}
      ${rect(518, 275, 91, 12, 6, white, mid, 2)}
      ${path('M526 281h75M506 280h-8M617 280h8M513 272l-6-4M615 272l6-4', ice, 2)}
      ${rect(436, 222, 77, 34, 4, ice, deep, 2)}
      ${text(490, 249, '5', 27, ice, true)}
      ${path('M458 248V230L449 239M458 230L467 239', ice, 3)}
      ${rect(530, 222, 163, 34, 4, gold, deep, 2)}
      ${path('M541 248l11-20 11 20ZM552 235v6M552 245v0', gold, 2)}
      ${text(628, 247, '630 кг', 25, gold, true)}
      ${[426, 674].map(x => `
        ${rect(x, 264, 28, 251, 0, white, mid)}
        ${path(`M${x + 8} 271V507M${x + 20} 271V507`, ice, 1.5)}
      `).join('')}
      ${rect(414, 516, 301, 10, 0, white, deep, 2)}
      ${repeat(16, i => path(`M${423 + i * 18} 518l-3 5`, ice, 2))}
      ${path('M516 332H469l11-10M469 332l11 10M612 332H659l-11-10M659 332l-11 10', ice, 4)}
      ${[456, 672].map(x => `
        ${rect(x - 3, 389, 6, 112, 2, ice, deep, 2)}
        ${repeat(4, i => dot(x, 404 + 28 * i, 4, ice, ice, 2))}
      `).join('')}
      <g stroke-dasharray="7 6">${repeat(4, i => path(`M462 ${404 + i * 28}H668`, ice, 2))}</g>
      ${path('M548 430V386H581V430M554 428V393H575V428', white, 2, mid)}
      ${rect(517, 426, 95, 76, 12, white, deep)}
      ${rect(544, 421, 40, 6, 2, white, mid, 2)}
      ${repeat(5, i => path(`M${532 + i * 16} 439v50`, ice, 2))}
      ${rect(568, 444, 36, 22, 2, gold, deep, 2)}
      ${path('M576 451h20M576 458h12', gold, 2)}
      ${dot(531, 508, 6)}${dot(598, 508, 6)}
    `;
    const panel = move(48, 195, `
      ${rect(0, 0, 243, 216, 13, white, mid)}${rect(9, 9, 225, 198, 8, ice, deep, 1.5)}
      ${[5,6,3,4,1,2].map((n, i) => {
        const x = 53 + 68 * (i % 2), y = 45 + 61 * Math.floor(i / 2);
        const color = n === 5 ? ice : white;
        return dot(x, y, 23, color, n === 5 ? mid : deep) +
          (n === 5 ? dot(x, y, 29, ice, 'none', 2) : '') + text(x, y + 9, n, 26, color, true);
      }).join('')}
      ${path('M161 23V193', ice, 2)}
      ${repeat(5, row => repeat(4, col => dot(181 + 11 * col, 35 + row * 10, 2, ice, ice, 1)))}
      ${dot(197, 108, 13, ice)}${path('M183 134h28', ice, 2)}
      ${dot(197, 167, 23, gold)}
      ${path('M184 174h26l-4-5v-8a9 9 0 0 0-18 0v8ZM195 179h4', gold, 2.5)}
      ${path('M229 151q12 15 0 31M243 141q22 25 0 52M259 133q30 33 0 68', gold, 2)}
    `);
    return group(`
      ${shaft}${cabin}${panel}
      ${note(27, 108, t('Кнопка «5»', '«5» түймесі'), t('Нажали дважды.', 'Екі рет басқанда'), t('Этаж всё ещё выбран?', 'таңдау сақтала ма?'))}
      ${lead('M214 99H321V186H101V209', 101, 209)}
      ${note(27, 470, t('Вызов помощи', 'Көмек шақыру'), t('Диспетчер слышит', 'Диспетчер жолаушыны'), t('пассажира?', 'ести ме?'), gold)}
      ${lead('M268 460H317V421H245V388', 245, 388, gold)}
      ${note(853, 108, t('Перегруз', 'Артық жүк'), t('При 640 кг кабина', 'Салмақ 640 кг болса,'), t('остаётся на месте?', 'лифт орнында тұра ма?'), gold)}
      ${lead('M1163 193H865L821 239H701', 701, 239, gold)}
      ${note(853, 276, t('Аварийный свет', 'Апаттық жарық'), t('Включается, если', 'Электр қуаты өшсе,'), t('отключить питание?', 'жарық жана ма?'))}
      ${lead('M1163 361H842L802 320H724L680 281H637', 637, 281)}
      ${note(853, 443, t('Датчики дверей', 'Есік датчиктері'), t('Чемодан на пути.', 'Есіктің алдында шабадан'), t('Двери откроются?', 'тұрса, есік ашыла ма?'))}
      ${lead('M1163 528H863L822 488H679', 679, 488)}
    `);
  }

  Object.assign(window.ORIENTATION_ART ||= {}, {team, lift});
})();
