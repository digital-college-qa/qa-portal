// Pair 2. Keep the drawings language-independent except for the labels supplied by t.
(() => {
  const ink = '#f5fbff', cyan = '#83eaff', gold = '#ffda84';
  const blue = '#103b78', mid = '#17498a', light = '#1a5594';
  const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
  const rect = (x, y, w, h, r, fill, stroke = ink) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const path = (d, fill = 'none', stroke = ink, width = 3) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (x, y, r, fill, stroke = ink) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const text = (x, y, value, size = 26, color = ink, align = 'middle', weight = 700) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${align}" stroke="none" font-weight="${weight}">${value}</text>`;
  const group = (x, y, children, scale = 1, angle = 0) =>
    `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${angle})">${children}</g>`;
  const drawing = art => `<g font-family="Arial, sans-serif" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${art}</g>`;
  // A reusable cup, centred at x=0, from the top of the lid down to y=218.
  function cup(x, y, scale) {
    return group(x, y, `
      ${path('M-73 31H73L55 204Q54 218 0 218T-55 204Z', light)}
      ${path('M42 35H71L53 204Q50 211 25 214Z', blue, 'none')}
      ${path('M-60 51L-48 186M-46 53L-45 66', 'none', cyan, 5)}
      ${path('M-54 199Q0 210 54 199', 'none', ink, 2)}
      ${path('M-74 21L-67 5Q-65 0 0 0T67 5L74 21', blue)}
      ${path('M-66 7Q0 16 66 7', 'none', cyan)}
      ${path('M-76 19Q0 28 76 19L81 32Q0 46-81 32Z', blue)}
      ${path('M-17 6H6M-47 30H42', 'none', ink, 2)}
      <g transform="translate(0 119) rotate(31)">
        <ellipse rx="30" ry="43" fill="${blue}" stroke="${cyan}"/>
        ${path('M-2 -42C-36 -14 35 16 2 42', 'none', ink, 5)}
        ${path('M10 -31Q21 -23 21 -11', 'none', cyan, 4)}
      </g>`, scale);
  }
  const tick = (x, y, r) => group(x, y,
    dot(0, 0, 20, light, cyan) + path('M-10 0L-3 7L10 -7', 'none', ink, 5), r / 20);
  function monitor(x, y, width, height, content) {
    const half = width / 2;
    return group(x, y, `
      ${group(half, height, `
        ${path('M-30 -6L-47 66H47L30 -6Z', light)}
        ${path('M-34 14H34L36 25H-36Z', blue, 'none')}
        ${rect(-82, 60, 164, 15, 6, blue)}
        ${path('M-64 67H6', 'none', cyan)}
      `)}
      ${rect(0, 0, width, height, 20, mid)}
      ${rect(12, 12, width - 24, height - 38, 10, blue, cyan)}
      ${dot(half, height - 13, 4, mid, cyan)}
      ${path(`M${width - 44} ${height - 13}h19`, 'none', cyan)}
      ${content}`);
  }
  function server() {
    return group(489, 137, `
      ${path('M0 34L47 0H219L172 34Z', blue)}
      ${path('M172 34L219 0V273L172 307Z', light)}
      ${repeat(6, i => path(`M183 ${54 + i * 9}l23 -16`, 'none', cyan, 3))}
      ${rect(0, 34, 172, 273, 3, mid)}
      ${repeat(4, i => group(10, 45 + i * 63, `
        ${rect(0, 0, 152, 57, 6, blue)}
        ${rect(9, 11, 72, 35, 4, blue)}
        ${repeat(7, j => path(`M${18 + j * 9} 19v19`, 'none', cyan))}
        ${dot(101, 20, 6, i % 2 ? blue : cyan)}
        ${dot(123, 20, 6, cyan)}
        ${path('M97 38h40', 'none', ink, 4)}
      `))}
      ${group(175, 235, `
        ${repeat(3, i => group(0, 55 - i * 27, `
          ${path('M-61 0V26C-61 48 61 48 61 26V0Z', i === 1 ? mid : light)}
          ${path('M-44 17L-44 24M-34 19L-34 26', 'none', cyan, 4)}
          ${dot(41, 20, 4, cyan, 'none')}`))}
        <ellipse rx="61" ry="17" fill="${blue}" stroke="${ink}"/>
        ${path('M-41 -4Q0 -15 41 -4', 'none', cyan)}
      `)}
    `);
  }
  function packet(x, label) {
    return group(x, 187, `
      ${text(87, 18, label, 26, cyan)}
      ${path('M-15 62H173', 'none', cyan, 6)}
      ${path('M162 50L183 62L162 74Z', cyan, cyan)}
      ${dot(4, 62, 6, blue, cyan)}
      ${repeat(3, i => rect(49 + i * 24, 53, 17, 17, 3, i === 1 ? mid : blue, cyan))}
      ${rect(2, 95, 166, 54, 8, mid, cyan)}
      ${text(85, 130, 'quantity: 2', 25)}
    `);
  }
  function network(t) {
    return drawing(`
      ${text(153, 105, t('Телефон', 'Телефон'), 31)}
      ${text(597, 105, t('Сервер и база данных', 'Сервер мен дерекқор'), 30)}
      ${text(1037, 105, t('Экран бариста', 'Бариста экраны'), 29)}
      ${packet(281, t('Запрос', 'Сұрау'))}
      ${packet(721, t('Ответ', 'Жауап'))}
      ${group(38, 119, `
        ${path('M0 94H-4V131H0M0 149H-4V176H0M227 107H231V163H227', blue)}
        ${rect(0, 0, 227, 380, 37, mid)}
        ${rect(10, 10, 207, 360, 29, blue, cyan)}
        ${rect(77, 18, 73, 16, 8, ink, 'none')}
        ${dot(140, 26, 3, blue, 'none')}
        ${text(114, 76, '№ 47', 32)}
        ${path('M27 92H200', 'none', cyan)}
        ${cup(68, 108, .51)}${cup(159, 108, .51)}
        ${text(114, 252, 'Капучино')}
        ${rect(25, 277, 177, 56, 12, mid, cyan)}
        ${text(114, 315, '2 400 ₸', 30)}
        ${rect(77, 354, 73, 5, 3, ink, 'none')}
      `)}
      ${server()}
      ${monitor(910, 165, 261, 242, `
        ${text(130, 52, '№ 47', 32)}
        ${path('M28 68H233', 'none', cyan)}
        ${cup(95, 84, .52)}
        ${text(181, 150, '× 1', 36, gold)}
      `)}
      ${[153, 598, 1040].map((x, i) => group(x, 510, `
        ${rect(-127, 0, 254, 62, 9, mid, i === 2 ? gold : cyan)}
        ${text(0, 41, (i === 2 ? '1' : '2') + ' × капучино', 29, i === 2 ? gold : cyan)}
      `)).join('')}
    `);
  }

  function robot(step) {
    const running = step === 1 || step === 2;
    const accent = step === 3 ? gold : cyan;
    function leg(knee, ankle) {
      return `
        ${path(`M0 -38L${knee} -23L${ankle} -10`, 'none', ink, 13)}
        ${path(`M0 -38L${knee} -23L${ankle} -10`, 'none', mid, 8)}
        ${dot(knee, -23, 7, blue, cyan)}
        ${path(`M${ankle - 9} -1v-12h18l9 7v5Z`, mid)}
      `;
    }
    return group(116, 172, `
      ${running ? path('M-80 -77H-48M-86 -60H-64M-60 -30H-37', 'none', cyan) : ''}
      ${running ? leg(-15, -39) + leg(24, 32) : leg(-13, -18) + leg(13, 17)}
      ${rect(-33, -68, 21, 33, 6, blue, cyan)}
      ${rect(-20, -78, 43, 46, 11, light)}
      ${rect(-2, -61, 16, 12, 3, blue, cyan)}
      ${path('M-13 -119L-19 -137')}
      ${dot(-19, -137, 6, accent, accent)}
      ${rect(-32, -119, 74, 51, 19, light)}
      ${rect(-12, -110, 54, 32, 12, blue, cyan)}
      ${dot(-28, -94, 9, blue)}
      ${path('M4 -99V-89M25 -99V-89', 'none', accent, 5)}
      ${step > 1 ? `
        ${path('M17 -53L54 -47L69 -60', 'none', ink, 12)}
        ${path('M17 -53L54 -47L69 -60', 'none', light, 6)}
        ${path('M38 -67V-84H91V-56H66L56 -37H44L49 -57H38Z', mid, accent)}
        ${rect(91, -78, 13, 18, 3, light, accent)}
        ${path('M51 -72H72M80 -74V-65', 'none', accent)}
        ${step === 2 ? path('M110 -69h23M109 -77l14 -12M109 -61l14 12', 'none', cyan, 4) : ''}
      ` : ''}
      ${group(-11, -57, `
        ${path('M0 0L-3 15L7 23', 'none', ink, 15)}
        ${path('M0 0L-3 15L7 23', 'none', light, 10)}
        ${dot(0, 0, 8, blue, cyan)}
        ${dot(7, 23, 7, mid)}
      `, 1, step > 1 ? -86 : running ? 100 : 0)}
      ${step === 3 ? group(77, -117, `
        ${path('M0 -25L25 18H-25Z', blue, gold)}
        ${path('M0 -9V2', 'none', gold, 5)}
        ${dot(0, 10, 2.5, gold, 'none')}`) : ''}
    `);
  }
  function level(step) {
    return group(0, 124, `
      ${rect(-133, 0, 266, 197, 10, blue)}
      ${group(-128, 0, `
        <g opacity=".43">
        ${path('M-3 104L55 33L103 105L157 46L252 135', 'none', cyan, 2)}
        ${path('M26 68L47 57L57 63L65 51M165 53L179 79L165 75', 'none', cyan, 2)}
        ${repeat(3, i => group([25, 51, 231][i], 172, `
          ${path('M0 0V-30M-21 -25L-7 -44H-17L-5 -64H-11L0 -88L11 -64H5L17 -44H7L21 -25Z', mid, cyan, 2)}
        `, i === 1 ? .6 : 1))}
        </g>
        ${robot(step)}
        ${path('M-4 172H260', 'none', cyan, 3)}
        ${repeat(8, i => path(`M${13 + i * 32} 179l-9 10m23 -10l-9 10`, 'none', cyan, 2))}
      `)}
    `);
  }
  function game(t) {
    const days = [
      [t('Понедельник', 'Дүйсенбі'), t('Появился', 'Пайда болды')],
      [t('Вторник', 'Сейсенбі'), t('Идёт', 'Жүріп келеді')],
      [t('Среда', 'Сәрсенбі'), t('Стреляет на ходу', 'Жүріп келе жатып атады')],
      [t('Четверг', 'Бейсенбі'), t('Замер после выстрела', 'Атқан соң қатып қалды')]
    ];
    return drawing(`
      ${text(31, 429, 'main', 25, cyan, 'start')}
      ${path('M103 421H1157M1142 410L1157 421L1142 432', 'none', cyan, 4)}
      ${path('M452 421C554 421 540 498 645 498H814C917 498 925 421 1041 421', 'none', ink, 4)}
      ${days.map(([day, action], i) => group(159 + i * 294, 0, `
        ${text(0, 106, day, 28)}
        ${level(i)}
        ${text(0, 361, action, action.length >= 20 ? 21 : 26, i === 3 ? gold : ink)}
        <path d="M0 377V${i === 2 ? 475 : 399}" stroke="${i === 3 ? gold : cyan}" stroke-width="2" stroke-dasharray="6 7"/>
        ${group(0, i === 2 ? 498 : 421, `
          ${dot(0, 0, 19, blue, i === 3 ? gold : ink)}
          ${text(0, 8, i + 1, 23, i === 3 ? gold : ink)}
        `)}
      `)).join('')}
      ${text(325, 507, t('Отдельная ветка', 'Бөлек тармақ'), 25)}
      ${path('M451 498H574M561 488L574 498L561 508', 'none', ink)}
      ${text(747, 560, t('Коммит с бластером', 'Бластер қосылған коммит'), 25, cyan)}
    `);
  }
  function served(t) {
    return drawing(`
      ${text(219, 108, t('Экран бариста', 'Бариста экраны'), 29)}
      ${text(623, 108, t('Выдача заказа', 'Тапсырысты беру'), 29)}
      ${path('M563 132H683L726 175M563 132L520 175M517 159L520 175L536 172M710 172L726 175L728 159', 'none', cyan)}
      ${path('M27 487H1173V523H27ZM27 496H1173', mid)}
      ${repeat(23, i => path(`M${33 + i * 50} 516l11 -12m2 12l11 -12`, 'none', cyan, 2))}
      ${monitor(32, 140, 373, 271, `
        ${text(186, 56, '№ 47', 31)}
        ${path('M32 76H341', 'none', cyan)}
        ${cup(81, 96, .55)}${cup(179, 96, .55)}
        ${tick(285, 156, 37)}
      `)}
      ${cup(521, 191, 1.12)}${cup(727, 191, 1.12)}
      ${path('M424 384L431 367L447 384H801L817 367L824 384L806 486H443Z', mid)}
      ${path('M433 399H815M455 418L464 467M469 418L478 467M793 418L784 467M779 418L770 467', 'none', cyan)}
      ${rect(560, 416, 128, 54, 6, blue)}
      ${text(624, 454, '№ 47', 32)}
      ${group(866, 88, `
        ${path('M0 0H303V358' + 'l-15 -10 -15 10'.repeat(10) + 'H0Z', blue)}
        ${text(152, 50, t('Чек № 47', '№ 47 чек'), 30)}
        <path d="M20 77H283M20 193H283" stroke="${cyan}" stroke-dasharray="7 7"/>
        ${text(152, 119, 'Капучино', 26, ink, 'middle', 400)}
        ${text(152, 163, '2 × 1 200 ₸', 31)}
        ${text(24, 239, t('Итого', 'Барлығы'), 25, cyan, 'start')}
        ${text(277, 239, '2 400 ₸', 30, cyan, 'end')}
        ${repeat(36, i => rect(28 + i * 7, 271, [2, 5, 3, 4, 1, 3, 5][i % 7], 50, 0, ink, 'none'))}
      `)}
      ${text(605, 570, t('2 в заказе   =   2 на экране   =   2 на выдаче', 'Тапсырыста 2   =   экранда 2   =   қолда 2'), 30, cyan)}
    `);
  }
  Object.assign(window.ORIENTATION_ART ||= {}, {network, game, served});
})();
