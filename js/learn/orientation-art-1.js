/* Чертежи к первому дню. Размеры в системе координат 1200 × 600. */
(() => {
  const ink = '#f5fbff', cyan = '#83eaff', gold = '#ffda84';
  const label = (x, y, value, size = 26, color = ink, anchor = 'middle') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Arial, sans-serif" font-weight="600" font-size="${size}" fill="${color}" stroke="none">${value}</text>`;
  const cup = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})" fill="#103b78">
    <path d="M-37 13h74l-10 100h-54zM-43 12h86l-2-8h-82zM-38 4l3-9h70l3 9"/>
    <path d="M-35 37h70l-5 50h-60z" fill="#184f92"/>
    <g stroke="${cyan}" transform="translate(0 62) rotate(34)"><ellipse rx="11" ry="17"/><path d="M0-17C-10 0 10 0 0 17"/></g>
    <path d="M-24 96l1 10M-29 22l1 9" opacity=".65"/>
  </g>`;
  const code = (x,y,width) => `<g transform="translate(${x} ${y})" stroke="${ink}">${
    Array.from({length:width},(_,i)=>`<path d="M${5*i} 0v26" stroke-width="${[1,3,2,1,4,2,3][i%7]}"/>`).join('')
  }</g>`;
  const welcome = t => `<g stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="3">
    ${label(98,116,t('Сайт кофейни','Кофехана сайты'),27,cyan,'start')}
    ${label(815,118,t('Количество в корзине','Себеттегі саны'),27,cyan,'start')}
    <rect x="99" y="150" width="627" height="312" rx="18" fill="#103b78"/>
    <rect x="117" y="167" width="591" height="276" rx="6" fill="#0b3066"/>
    <circle cx="413" cy="158" r="3" fill="${cyan}" stroke="none"/>
    <path d="M118 202h590m-578-18h3m10 0h3m10 0h3m23 0h480" opacity=".75"/>
    <g stroke="${cyan}"><circle cx="164" cy="249" r="5"/><path d="M622 225h10l6 24h30l7-17h-40"/><circle cx="645" cy="259" r="3"/><circle cx="665" cy="259" r="3"/></g>
    ${label(432,252,'qala coffe',34)}
    <rect x="155" y="282" width="521" height="140" rx="10" stroke-opacity=".45"/>
    ${cup(223,308,.83)}
    ${label(308,343,t('Капучино','Капучино'),30,ink,'start')}
    ${label(308,384,'1 200 ₸',27,cyan,'start')}
    <rect x="505" y="335" width="151" height="55" rx="27" stroke="${cyan}"/>
    <path d="M523 363h20m75 0h20m-10-10v20"/>
    ${label(581,375,'2',36,cyan)}
    <path stroke="${cyan}" d="M84 107H55v142h98m-10-8 10 8-10 8M803 111h-41v252h-99m11-8-11 8 11 8"/>
    <path d="M99 462h627l68 71H31z" fill="#144789"/><path d="M31 533q2 15 24 15h713q24 0 26-15M348 533v5h130v-5"/>
    <path d="M122 476h579l24 29H98zM110 490h603M355 514h116l10 12H344z" stroke-width="2"/>
    <path d="${Array.from({length:16},(_,i)=>`M${142+i*36} 476l${(i-7.5)*2.5} 29`).join(' ')}" stroke-width="1.8"/>
    <!-- Служебный пропуск -->
    <path d="M914 154l63 85h37l-63-85m117 0-63 85h-28l56-85" stroke="${cyan}"/>
    <rect x="844" y="247" width="300" height="301" rx="18" fill="#144789"/>
    <rect x="958" y="262" width="72" height="9" rx="4"/>
    <rect x="971" y="219" width="46" height="48" rx="6" fill="#103b78"/>
    <circle cx="994" cy="233" r="5"/>
    <circle cx="994" cy="342" r="48" stroke="${cyan}"/>
    <circle cx="994" cy="331" r="17"/>
    <path d="M961 375q33-45 66 0"/>
    ${label(994,437,'Junior QA',36)}
    ${label(994,473,t('Отдел качества','Сапа бөлімі'),23,cyan)}
    ${code(895,494,41)}
  </g>`;

  const order = t => `<g fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    ${label(193,118,t('Корзина','Себет'),29,cyan)}
    ${label(578,118,t('Чек','Түбіртек'),29,cyan)}
    ${label(983,118,t('Экран бариста','Бариста экраны'),29,cyan)}
    <rect x="61" y="146" width="264" height="368" rx="32" fill="#0c3067"/>
    <path d="M65 204h256M67 455h252M156 493h74" stroke-opacity=".6"/>
    <path d="M149 166h84q0 14-14 14h-56q-14 0-14-14z"/>
    <path d="M93 180v-3m6 3v-7m6 7v-11m163 1h20v10h-20zM293 173v4" stroke-width="2"/>
    ${label(193,243,'№ 47',28)}
    ${cup(148,270,.84)}${cup(235,270,.84)}
    ${label(192,414,'× 2',35,cyan)}
    ${label(192,481,'2 400 ₸',24)}
    <path d="M345 322h59l-13-12m13 12-13 12M748 322h48l-13-12m13 12-13 12" stroke="${cyan}" stroke-width="4"/>
    <path d="M423 154h310v344${'l-15.5-10-15.5 10'.repeat(10)}z" fill="#174784"/>
    ${label(578,196,'qala coffe',25)}
    ${label(578,235,'№ 47',30)}
    <path d="M444 254h268M444 350h268" stroke-dasharray="6 7" opacity=".8"/>
    ${label(578,294,'Капучино',26)}
    ${label(578,332,'2 × 1 200 ₸',29,cyan)}
    ${label(578,396,'2 400 ₸',35)}
    ${code(481,430,40)}
    <rect x="816" y="163" width="344" height="285" rx="18" fill="#0c3067"/>
    <rect x="834" y="180" width="308" height="239" rx="7"/>
    <circle cx="988" cy="433" r="4"/>
    <path d="M948 448l-18 35h116l-18-35M888 494h200M834 245h308"/>
    ${label(988,224,'№ 47',30)}
    ${cup(909,278,.93)}
    ${label(1044,342,'× 1',42,gold)}
    <g stroke="${gold}"><ellipse cx="1044" cy="328" rx="66" ry="42" stroke-dasharray="8 6"/>
      <path d="M1097 355l76 78v120h-52m12-10-12 10 12 10"/></g>
    ${label(192,564,t('Выбрано 2','Таңдалды · 2'),28,cyan)}
    ${label(578,564,t('Оплачено 2','Төленді · 2'),28,cyan)}
    ${label(959,564,t('Видна 1 порция','1 порция көрінеді'),28,gold)}
  </g>`;
  const roadmap = t => {
    const points = [
      [170,160,t('Ты здесь','Сен осындасың'),t('Пары 1–2','1–2-сабақтар')],
      [455,160,t('Ручные проверки','Қолмен тексеру'),t('Пары 3–8','3–8-сабақтар')],
      [740,160,t('Экзамен 1','1-емтихан'),t('Пары 9–10','9–10-сабақтар')],
      [1025,160,'REST API','DevTools'],
      [1025,430,t('Экзамен 2','2-емтихан'),t('Анализ запросов','Сұрауларды талдау')],
      [740,430,t('Автотесты','Автотесттер'),'Playwright'],
      [455,430,t('Экзамен 3','3-емтихан'),t('Проверки и код','Тексеру және код')],
      [170,430,t('Защита проекта','Жобаны қорғау'),t('Портфолио','Портфолио')]
    ];
    const gamepad = '<path d="M-13-19H13Q32-29 38-6L43 15Q44 35 26 25L16 13H-16L-26 25Q-44 35-43 15L-38-6Q-32-29-13-19Z"/><path d="M-31 0h18m-9-9V9"/><circle cx="16" cy="3" r="3"/><circle cx="28" cy="-5" r="3"/>';
    const icons = [
      '<path d="M0 37Q-29-3-29-12A29 29 0 1 1 29-12Q29-3 0 37Z"/><circle cy="-12" r="11"/>',
      '<rect x="-25" y="-32" width="50" height="64" rx="5"/><path d="M-15-15l4 5 9-10m7 6h10m-30 13 4 5 9-10M5 1h10m-30 14 4 5 9-10m7 7h10"/>',
      gamepad, '<path d="M-30-15H30L17-28M30-15L17-2M30 15H-30L-17 2M-30 15l13 13"/>',
      gamepad, '<path d="M-16-17L-34 0l18 17M16-17L34 0 16 17M8-28L-8 28"/>',
      gamepad, '<path d="M-34-30H34V17H-34ZM0 17V34M-18 34H18M-17-6l10 10L16-17"/>'
    ];
    return `<g stroke="#f5fbff" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">
      <path stroke="${cyan}" d="M170 160H1107Q1165 160 1165 220V370Q1165 430 1107 430H170M1152 278l13 16 13-16"/>
      ${[315,600,885].map(x=>`<path stroke="${cyan}" d="M${x-9} 146l14 14-14 14M${x+9} 416l-14 14 14 14"/>`).join('')}
      ${points.map(([x,y,a,b],i)=>{
        const accent = i===0 ? gold : i===2 || i===4 || i===6 ? cyan : ink;
        return `<g transform="translate(${x} ${y})" stroke="${accent}">
          <circle r="61" fill="#174784"/>${icons[i]}
          ${label(0,101,a,27,accent)}${label(0,138,b,24)}
        </g>`;
      }).join('')}
    </g>`;
  };
  Object.assign(window.ORIENTATION_ART ||= {}, {welcome, order, roadmap});
})();
