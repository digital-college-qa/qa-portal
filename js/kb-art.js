/* Small, self-contained illustrations for the knowledge base. */
(() => {
  'use strict';

  // Prefix every local paint reference so the four illustrations can share a page.
  function illustration(key, shadow, palettes, scene) {
    const id = 'kb-art-' + key + '-';
    const paints = Object.entries(palettes).map(([name, colors]) => {
      const stops = colors.split(' ');
      return `<linearGradient id="${id}${name}" x1="12%" y1="0%" x2="82%" y2="100%">${stops.map((color, i) =>
        `<stop offset="${i / (stops.length - 1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 120" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        ${paints}
        <filter id="${id}soft" x="-40%" y="-100%" width="180%" height="300%" color-interpolation-filters="sRGB">
          <feGaussianBlur stdDeviation="2.8"/>
        </filter>
      </defs>
      <ellipse cx="72" cy="99" rx="49" ry="10" fill="${shadow}" opacity=".21" filter="url(#${id}soft)"/>
      ${scene.replaceAll('url(#', 'url(#' + id)}
    </svg>`;
  }

  function sparkle(x, y, radius, color) {
    return `<path d="M0-7Q.7-.7 6 0Q.7.7 0 7Q-.7.7-6 0Q-.7-.7 0-7" fill="${color}" transform="translate(${x} ${y}) scale(${radius / 7})"/>`;
  }

  function book(x, y, spine, cover) {
    return `<g transform="translate(${x} ${y})">
      <path d="M2 39 47 15 105 34Q109 36 106 39L65 65Q62 67 57 65L3 44Z" fill="url(#${spine})"/>
      <path d="M58 52 104 25Q101 31 104 37L62 63 57 61Z" fill="url(#leaves)"/>
      <path d="M63 55 102 31M63 59 102 35" stroke="#afa1da" stroke-width=".8" opacity=".67"/>
      <path d="M6 24 64 49Q59 54 63 63L62 66Q60 67 56 65L4 44Q-1 42 0 35V33Q0 27 6 24Z" fill="url(#${spine})"/>
      <path d="M2 29Q3 27 7 25L43 2Q46 0 51 2L105 23Q110 25 106 28L65 53Q62 55 59 53L6 31Q3 30 2 29Z" fill="url(#${cover})"/>
      <path d="M4 28Q4 27 8 29L59 50Q62 51.5 66 49L105 25" stroke="#fff" stroke-width="1.4" opacity=".53"/>
      <path d="M3 32Q2 37 5 40L55 61" stroke="#fff" stroke-width="1.2" opacity=".23"/>
      <path d="M13 34Q10 39 13 45M49 49Q46 54 49 60" stroke="#fff" stroke-width="2.7" opacity=".48"/>
    </g>`;
  }

  const theory = illustration('theory', '#5430aa', {
    low: '9367ed 6938cc 431da1',
    lowCover: 'bca4ff 7b58e8',
    middle: 'cbbaff 9d7bef 7954cd',
    middleCover: 'e6dcff c0a4ff',
    high: 'a784ff 8052ed 532bbb',
    highCover: 'd4c1ff aa86ff 8152e8',
    leaves: 'c8bcf0 fffeff e4ddff',
    ribbon: 'ffe691 ffb528 ff8234'
  }, `
    ${sparkle(17, 24, 7, '#ae86fb')}
    ${sparkle(130, 78, 5, '#9668ef')}
    <circle cx="118" cy="20" r="2.6" fill="#c1a5ff"/>
    ${book(15, 44, 'low', 'lowCover')}
    ${book(20, 27, 'middle', 'middleCover')}
    <g class="art-motion">
      ${book(15, 9, 'high', 'highCover')}
      <path d="M27 31 83 54" stroke="#6237bd" stroke-width="1.5" opacity=".44"/>
      <path d="M29 30 84 52.5" stroke="#fff" opacity=".5"/>
      <path d="M55 25 84 36.5M49 29 67 36" stroke="#fff" stroke-width="3.3" opacity=".92"/>
      <path d="M90 60 102 53Q106 52 106 56L108 73 101 71 95 80 93 63Q93 60 90 60Z" fill="#512393" opacity=".23"/>
      <path d="M88 58 100 51Q104 50 104 54L106 70 99 68 93 77 91 61Q91 58 88 58Z" fill="url(#ribbon)"/>
      <path d="M91 58 100 53Q102 52 103 54" stroke="#fff3b3" stroke-width="1.4"/>
    </g>`);

  const toolkit = illustration('toolkit', '#136965', {
    edge: '55dccc 11a99b 047b7d',
    chrome: 'a0f9e8 40d7c3 12bba9',
    panel: 'ffffff f1fffd bcf4e9',
    rim: '81f3da 27d4bd 0a9f99',
    grip: '93f9de 23d6bd 049d94',
    collar: 'eaffff 9fe1df 609da7'
  }, `
    ${sparkle(110, 20, 7, '#24bca7')}
    <circle cx="122" cy="31" r="2.3" fill="#71dccc"/>
    <g transform="matrix(1 -.19 0 1 12 28)">
      <rect x="5" y="5" width="84" height="70" rx="10" fill="url(#edge)"/>
      <rect width="84" height="70" rx="9" fill="url(#chrome)"/>
      <path d="M2 12V9Q2 2 10 2H74" stroke="#dcfff8" stroke-width="2" opacity=".86"/>
      <path d="M4 19H80V61Q80 66 75 66H9Q4 66 4 61Z" fill="url(#panel)"/>
      <g fill="white"><circle cx="11" cy="10.5" r="2.7"/><circle cx="20" cy="10.5" r="2.7" opacity=".8"/><circle cx="29" cy="10.5" r="2.7" opacity=".57"/></g>
      <rect x="12" y="27" width="16" height="14" rx="3" fill="#89e9d8"/>
      <path d="M36 30H65M36 38H55M14 50H57M14 58H36" stroke="#92d8d5" stroke-width="4"/>
    </g>
    <g class="art-motion">
      <circle cx="79" cy="64" r="28" fill="#09797a" opacity=".19" filter="url(#soft)"/>
      <path d="M98 80 121 103" stroke="#067678" stroke-width="15"/>
      <path d="M95 75 107 87" stroke="url(#collar)" stroke-width="12"/>
      <path d="M106 86 121 101" stroke="url(#grip)" stroke-width="15"/>
      <path d="M108 83 123 98" stroke="#caffee" stroke-width="3.1" opacity=".74"/>
      <path d="M100 90 110 80" stroke="#0e8c89" stroke-width="2.9"/>
      <circle cx="82" cy="60" r="25" stroke="#067e7d" stroke-width="8"/>
      <circle cx="80" cy="57" r="25" fill="#e5fffc" fill-opacity=".85" stroke="url(#rim)" stroke-width="7"/>
      <circle cx="80" cy="57" r="21" stroke="#62c7c2" stroke-width="1.5"/>
      <path d="M54 49A27 27 0 0 1 93 33" stroke="#c0fff0" stroke-width="2.7"/>
      <path d="M65 52Q69 41 81 41" stroke="#fff" stroke-width="5.4"/>
      <path d="M68 68 90 46M75 72 94 53" stroke="white" stroke-width="4" opacity=".52"/>
      <path d="M81 84Q97 83 104 69" stroke="#70efdc" stroke-width="1.7"/>
    </g>`);

  const practice = illustration('practice', '#c15132', {
    edge: 'ffad67 f76538 c93728',
    body: 'ffe4b4 ffaa70 ff794c',
    screen: 'ff7b41 ff693f eb4734',
    symbol: 'ffffff fff6db'
  }, `
    ${sparkle(14, 30, 7, '#ff9556')}
    ${sparkle(130, 94, 6, '#ff9b64')}
    <circle cx="16" cy="95" r="2.2" fill="#ffac74"/>
    <g transform="matrix(1 -.19 0 1 22 30)">
      <path d="M4 4 86 0 96 7Q102 10 102 19V72Q102 83 91 84L18 84Q13 84 9 81L3 76Z" fill="url(#edge)"/>
      <rect width="95" height="78" rx="12" fill="url(#body)"/>
      <path d="M2 62V12Q2 2 12 2H82Q89 2 92 8" stroke="#fff1dd" stroke-width="2.1"/>
      <rect x="5" y="20" width="85" height="53" rx="7" fill="url(#screen)"/>
      <path d="M6 28Q6 21 14 21H81Q89 21 89 28V65" stroke="#da4933" stroke-width="2" opacity=".65"/>
      <path d="M9 72H81Q88 72 89 66" stroke="#ffd49d" stroke-width="1.6"/>
      <g fill="#fff9e9">
        <circle cx="13" cy="11.5" r="3.2"/>
        <circle cx="24" cy="11.5" r="3.2" opacity=".85"/>
        <circle cx="35" cy="11.5" r="3.2" opacity=".67"/>
      </g>
      <path d="M65 11H83" stroke="#ff734e" stroke-width="4" opacity=".66"/>
      <g class="art-motion">
        <path d="M34 38 22 49 34 60M54 33 43 65M63 38 75 49 63 60" stroke="#c6382c" stroke-width="8" opacity=".6"/>
        <path d="M33 35 21 46 33 57M53 30 42 62M62 35 74 46 62 57" stroke="url(#symbol)" stroke-width="7.4"/>
      </g>
    </g>`);

  const templates = illustration('templates', '#245794', {
    boardEdge: '559aff 336ed7 204eae',
    board: '9aceff 5c9afd 447ae7',
    sheet: 'ffffff f9fcff d9edff',
    clip: 'ffffff dfeaff 96b5e1',
    graphite: '42589b 213365',
    pencil: 'ffed89 ffb230 f98618',
    eraser: 'ffb399 f96967'
  }, `
    ${sparkle(15, 39, 6, '#69a2f3')}
    ${sparkle(116, 17, 5, '#548ff2')}
    <g transform="translate(20 21) rotate(-10)">
      <rect x="5" y="4" width="76" height="91" rx="9" fill="url(#boardEdge)"/>
      <rect width="76" height="91" rx="8" fill="url(#board)"/>
      <path d="M2 63V9Q2 2 10 2H68" stroke="#cce7ff" stroke-width="2.4"/>
      <rect x="10" y="14" width="60" height="71" rx="4" fill="#275bb5" opacity=".7"/>
      <rect x="8" y="11" width="60" height="71" rx="4" fill="url(#sheet)"/>
      <path d="M14 14H63" stroke="white" stroke-width="3"/>
      <path d="M22 14Q22 9 27 9H51Q57 9 57 14V21H22Z" fill="#4b75b9" opacity=".28"/>
      <path d="M20 17V10Q20 5 25 5H30C30-7 46-7 46 5H51Q56 5 56 10V17Z" fill="#5a81bc"/>
      <path d="M20 15V9Q20 4 25 4H30C30-8 46-8 46 4H51Q56 4 56 9V15Z" fill="url(#clip)"/>
      <path d="M22 9Q22 6 26 6H31M32 3Q34-4 41-2" stroke="white" stroke-width="2.2"/>
      <circle cx="38" cy="3" r="3" fill="#4877c0"/>
      ${[27,45,63].map((y,i) => `<g transform="translate(15 ${y})">
        <rect width="12" height="12" rx="3.5" fill="${i===2?'#dbeaff':'#548dff'}"/>
        ${i===2?'':'<path d="M2.6 6 5.4 8.6 10.1 3.5" stroke="white" stroke-width="2.2"/>'}
        <path d="M19 3H43M19 10H${i===1?33:39}" stroke="#a7c4ee" stroke-width="3.9"/>
      </g>`).join('')}
    </g>
    <g class="art-motion">
      <g transform="rotate(31 104 67)">
        <rect x="97" y="36" width="15" height="73" rx="7" fill="#24509c" opacity=".23" filter="url(#soft)"/>
        <path d="M96 40H112V93L104 109 96 93Z" fill="#ffc98a"/>
        <path d="M108 89 112 93 104 109Z" fill="#ed8d47"/>
        <path d="M100 101H108L104 109Z" fill="url(#graphite)"/>
        <path d="M96 40H112V93L108 90 104 93 100 90 96 93Z" fill="url(#pencil)"/>
        <path d="M108 41H112V93L108 90Z" fill="#f48627"/>
        <path d="M98 45H101V90L98 91Z" fill="#fff9bd"/>
        <rect x="96" y="26" width="16" height="18" rx="5" fill="url(#eraser)"/>
        <path d="M99 34V31Q99 29 102 29" stroke="#ffe5d6" stroke-width="2.4"/>
        <rect x="95.5" y="37" width="17" height="9" rx="1.6" fill="url(#clip)"/>
        <path d="M98 39V44" stroke="white" stroke-width="2"/>
      </g>
    </g>`);

  window.KB_ART = { theory, toolkit, practice, templates };
})();
