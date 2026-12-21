// Render the fictional cinema defense locally. Run node scripts/build-defense-examples.cjs
// after installing the runner dependencies and Playwright Chromium (or set QA_BROWSER_PATH).
const { chromium } = require('../server/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '../img/lessons/screens');
const { runInNewContext } = require('node:vm');
const window = {};
runInNewContext(fs.readFileSync(path.join(__dirname, '../js/defense/content.js'), 'utf8'), { window });
const pages = window.DEFENSE_PLAN.map(([key]) => key);
const times = window.DEFENSE_PLAN.map(([,time]) => time);
const css = `
  :root{--ink:#281f1c;--dark:#30231f;--green:#126149;--red:#a3312c;--brown:#ac4c16;--gold:#f7b86c;--soft:#eee8e2}
  *{box-sizing:border-box}
  body{margin:0;display:grid;grid-template-rows:78px 1fr 58px;width:1440px;height:810px;
    font:17px/1.23 Arial,sans-serif;color:var(--ink);background:#f4f1ed}
  header,footer,h2{display:flex;align-items:center;background:var(--ink);color:white}
  header{padding:0 25px 0 20px;justify-content:space-between;border-left:10px solid var(--gold)}
  h1,h2,h3,p,pre{margin:0}
  h1{font-size:34px}
  header aside{display:grid;gap:3px;text-align:right;font-weight:bold}
  header time{font-size:16px;color:var(--gold)}
  main,.row,.stack{display:grid;gap:15px;min-width:0;min-height:0}
  main{padding:17px 25px;grid-template-rows:var(--lines)}
  .row{grid-template-columns:var(--cols);grid-template-rows:100%}
  .stack{grid-template-rows:1fr 1fr}
  section,.box,.note,.step{background:#fff;box-shadow:inset 0 0 0 1px #ded7cf;min-width:0;min-height:0}
  section{display:flex;flex-direction:column}
  h2{justify-content:space-between;padding:0 15px;font-size:19px;background:var(--tone,var(--dark));min-height:39px}
  h2>span{font-size:15px}
  h3{font-size:18px;color:var(--tone,var(--dark))}
  .green{--tone:var(--green);--lite:#e0f3e9}
  .red{--tone:var(--red);--lite:#fce6e2}
  .brown{--tone:var(--brown);--lite:#ffecd6}
  .note{display:grid;gap:8px;align-content:center;padding:10px 15px;box-shadow:none;background:var(--lite,white);
    border-left:5px solid var(--tone,var(--dark))}
  table{border-collapse:collapse;width:100%;height:100%;font-size:16px;line-height:1.18}
  td,th{padding:3px 11px;border:1px solid #e1dbd5;text-align:left}
  th,.fields td:first-child{background:var(--soft);font-size:15px;color:#69574d}
  td:first-child{font-weight:bold;white-space:nowrap}
  tr:nth-child(even){background:#faf9f7}
  .check td:last-child,.check th:last-child,.check th:nth-child(3),.check td:nth-child(3),
  .cases td:last-child,.cases th:last-child,.auto td:last-child,.auto th:last-child{text-align:center}
  .check td:nth-child(3){color:var(--brown)}
  .stats :is(td,th):not(:first-child){text-align:right}
  .ok,.stats td:nth-child(3){color:var(--green);background:#e0f3e9;font-weight:bold}
  .bad,.stats td:nth-child(4){color:var(--red);background:#fde4e0;font-weight:bold}
  .failed td:not(.bad){background:#fff2ef}
  .failed td:first-child{color:var(--red)}
  footer{font-size:19px;font-weight:bold}
  footer b{background:var(--gold);min-width:250px;color:var(--ink);align-self:stretch;
    display:grid;place-items:center;padding:0 10px}
  footer>span{padding:0 21px}
  .step{display:grid;grid-template-rows:40px auto 32px;position:relative}
  .step:not(:first-child)::before{content:"→";position:absolute;top:40%;right:100%;font-size:23px;font-weight:bold;
    color:#906340;width:32px;text-align:center}
  .step h3{display:flex;align-items:center}
  .step h3 b{display:grid;place-items:center;width:49px;height:40px;background:var(--tone,var(--dark));color:white;margin-right:12px}
  .step p,.step small{padding:0 14px;align-self:center}
  .step small{display:flex;justify-content:space-between;font-weight:bold;font-size:15px;color:#68574f}
  .step small b{color:var(--tone,var(--dark))}
  .demo{display:flex;align-items:center;justify-content:space-evenly;padding:0 18px;gap:20px;flex:1}
  .ticket{display:grid;gap:13px;width:100%;padding:16px 20px;border-radius:12px;background:#fbf7f0;
    border:1px solid #dbcec2}
  .ticket p,.ticket strong{display:flex;justify-content:space-between}
  .ticket strong{font-size:20px;padding-top:13px;border-top:1px dashed #bda38e}
  .ticket b{color:var(--brown)}
  .example{padding:12px 16px;display:grid;gap:10px;align-content:center}
  .example b{font-size:27px}
  .example p:not(.outcome),.caption{color:#594840}
  section>.example{flex:1}
  .caption{padding:10px 14px}
  .limit{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:center;padding:10px 12px;font-size:16px}
  .limit div{border:1px solid #dddfe6;background:#f5f6fa;border-radius:6px;overflow:hidden}
  .limit b,.limit div > span{display:block;padding:6px 10px}
  .limit b{color:white;background:#222a44}
  .limit div > span{color:#a3312c;font-weight:bold}
  .screen{display:flex;align-items:center;justify-content:space-evenly;gap:8px;flex:1;padding:6px 9px}
  .screen img{width:495px;height:auto}
  .flags{display:grid;text-align:center;gap:19px}
  .flags div{font-size:15px;color:#65554f}
  .flags b{display:block;font-size:23px;color:var(--red)}
  .flags strong{padding:7px}
  .endpoint{padding:11px 15px;background:var(--dark);color:white;font-weight:bold}
  .code{background:var(--dark);color:white;display:grid;align-content:space-between;padding:18px 20px;box-shadow:none}
  .code h3{color:var(--gold);font-size:19px}
  pre{font:17px/1.42 Consolas,monospace}
  pre span{color:#96e8c4}
  pre b{color:#ffbcb2}
  .code p{background:var(--red);font-weight:bold;padding:10px 12px}
  .outcome{font-size:21px;font-weight:bold;color:var(--tone)}
  .nobr{white-space:nowrap;font-size:inherit;color:inherit}
`;
const row=(widths, ...items)=>`<div class="row" style="--cols:${widths}">${items.join('')}</div>`;
const note=(tone,title,text)=>`<div class="note ${tone}"><h3>${title}</h3><p>${text}</p></div>`;
const panel=(tone,title,sub,body)=>`<section class="${tone}"><h2><strong>${title}</strong><span>${sub}</span></h2>${body}</section>`;
const cell=(text,tone)=>`<td class="${tone}">${text}</td>`;
const pass=cell('Passed','ok'),fail=cell('Failed','bad');
function table(type,columns,rows){
  const headings=columns.length?`<thead><tr>${columns.map(c=>'<th>'+c+'</th>').join('')}</tr></thead>`:'';
  const content=rows.map(cells=>`<tr class="${cells.includes(fail)?'failed':''}">${cells.map(v=>
    String(v).startsWith('<td')?v:'<td>'+v+'</td>').join('')}</tr>`).join('');
  return `<table class="${type}">${headings}<tbody>${content}</tbody></table>`;
}
function cinema(lang){
  const t=(ru,kz)=>lang==='ru'?ru:kz;
  const id='ID', status=t('Статус','Мәртебе'),rule=t('Правило','Ереже');
  const actual=t('Факт','Нақты нәтиже'), priority=t('Приоритет','Басымдық');
  const step=(i,tone,title,body,code,refs)=>`<div class="step ${tone}"><h3><b>0${i}</b>${title}</h3>
    <p>${body}</p><small><b>${code}</b><span>${refs}</span></small></div>`;
  const page=(idx,title,lines,body,key,summary)=>`<!DOCTYPE html><html lang="${t('ru','kk')}"><meta charset="UTF-8">
    <style>${css}</style><body><header><h1>${title}</h1><aside>КИНОТЕАТР 2.0 &nbsp; · &nbsp; 15.12.2026
    <time>${t('Учебный пример','Оқу мысалы')} &nbsp; ${idx+1} / 5 &nbsp;&nbsp; ${times[idx]}</time></aside></header>
    <main style="--lines:${lines}">${body}</main><footer><b>${key}</b><span>${summary}</span></footer></body></html>`;
  const map=page(0,t('Как покупатель выбирает места и проверяет сумму','Көрермен орынды қалай таңдап, соманы қалай тексереді?'),
    '132px 1fr 136px',
    row('repeat(4,1fr)',
      step(1,'',t('Афиша','Афиша'),t('Открываю фильм и сверяю цену обычного места.','Фильмді ашып, жай орынның бағасын тексеремін.'),'FILM-1','TC-003, AT-01'),
      step(2,'brown',t('Сеанс','Сеанс'),t('Выбираю показ в 19:00. Проверяю лимит мест.','19:00 сеансын таңдап, орын санының шегін тексеремін.'),'SEAT-1','TC-002, TC-004'),
      step(3,'green',t('Места','Орындар'),t('Меняю одно из двух обычных мест на VIP.','Екі жай орынның бірін VIP орынға ауыстырамын.'),'SEAT-2','TC-001, TC-005'),
      step(4,'red',t('Перед оплатой','Төлем алдында'),t('После возврата сверяю итог в заказе и ответе API.','Қайтып келген соң тапсырыс пен API сомасын салыстырамын.'),'SUM-1','TC-001, AT-02, AT-03')
    ).replace('style="--cols','style="gap:32px;--cols')+
    row('1.55fr 1fr',
      panel('',t('Какие правила я проверил','Қандай ережелерді тексердім?'),t('Без скидок','Жеңілдік жоқ'),table('',[rule,t('Ожидаемый результат','Күтілетін нәтиже'),t('Риск для покупателя','Сатып алушыға қауіп')],[
        ['FILM-1',t('Обычное место стоит 2 500 ₸.','Жай орын 2 500 ₸ тұрады.'),t('Завышенная цена билета','Билет бағасы қымбаттайды')],
        ['SEAT-1',t('За один раз можно выбрать до 6 мест.','Бір жолы 6 орынға дейін таңдауға болады.'),t('Лишний билет в заказе','Тапсырыста артық билет бар')],
        ['SEAT-2',t('VIP стоит 3 500 ₸. Замена сохраняет 2 места.','VIP бағасы 3 500 ₸. Ауыстырғанда 2 орын қалады.'),t('Лишнее или потерянное место','Орын саны өзгеріп кетеді')],
        ['SUM-1',t('Итог равен сумме цен выбранных мест.','Жалпы сома орын бағаларының қосындысына тең.'),t('Неверная сумма к оплате','Төлем сомасы қате шығады')],
        ['SUM-1',t('При возврате к заказу сумма не меняется.','Тапсырысқа оралғанда сома өзгермейді.'),t('Видна старая цена','Бұрынғы баға көрінеді')]
      ])),
      panel('brown',t('Расчёт по тарифам','Тариф бойынша есеп'),'TC-001',
        `<div class="demo"><div class="ticket"><h3>${t('Сеанс в 19:00','19:00 сеансы')}</h3>
        <p>${t('Ряд 3, место 5','3-қатар, 5-орын')}<b>2 500 ₸</b></p>
        <p>${t('Ряд 8, место 5, VIP','8-қатар, 5-орын, VIP')}<b>3 500 ₸</b></p>
        <strong>${t('Итого за два билета','Екі билеттің сомасы')}<b>6 000 ₸</b></strong></div></div>
        <p class="caption">${t('Без замены два обычных места стоят 5 000 ₸.','Ауыстырғанға дейін екі жай орын 5 000 ₸ тұрады.')}</p>`)
    )+
    row('repeat(3,1fr)',
      note('brown',t('Почему начал с суммы','Неге сомадан бастадым?'),t('Неверная сумма влияет на решение об оплате. Я начал с самого рискованного перехода между местами и заказом.','Қате сома төлем жасауға әсер етеді. Алдымен орын таңдаудан тапсырысқа өтуді тексердім.')),
      note('green',t('Мой вклад','Менің үлесім'),t('Составил чек-лист из 10 пунктов, выполнил 5 кейсов, повторил запрос в Bruno и написал 3 автотеста.','10 тармақтан тұратын чек-лист жасадым. 5 кейсті орындап, сұранысты Bruno-да қайталадым. 3 автотест жаздым.')),
      note('',t('Условия проверки','Тексеру шарттары'),t('ПК, Chrome 142, Windows 11, RU, 1 280 px. В каждом кейсе новый заказ на тот же сеанс.','ДК, Chrome 142, Windows 11, KZ, 1 280 px. Әр кейсте бір сеансқа жаңа тапсырыс аштым.'))
    ),t('Главный риск','Негізгі тәуекел'),t('После смены места покупатель может увидеть прежнюю сумму. Я сравнил экран с тарифами и ответом API.','Орынды ауыстырған соң ескі сома көрінуі мүмкін. Оны тарифпен және API жауабымен салыстырдым.'));

  const example=(tone,title,formula,detail)=>`<div class="box example ${tone}"><h3>${title}</h3>
    <b>${formula}</b><p>${detail}</p></div>`;
  const checks=page(1,t('Как я проверил места, тарифы и возврат к заказу','Орынды, тарифті және тапсырысқа оралуды қалай тексердім?'),
    '1fr 163px',
    row('1fr 1.1fr',
      panel('',t('Чек-лист','Чек-лист'),'9 Passed / 1 Failed',table('check',[id,t('Ожидаемый результат','Күтілетін нәтиже'),priority,status],[
        ['CL-01',t('В афише обычное место стоит 2 500 ₸','Афишадағы жай орын бағасы 2 500 ₸'),'Medium',pass],
        ['CL-02',t('Можно выбрать сеанс на 19:00','19:00 сеансын таңдауға болады'),'Medium',pass],
        ['CL-03',t('Два обычных места за 5 000 ₸','Екі жай орынның құны 5 000 ₸'),'High',pass],
        ['CL-04',t('Можно выбрать шесть мест','Алты орынды таңдауға болады'),'Medium',pass],
        ['CL-05',t('Блокировка седьмого места','Жетінші орынға тыйым салу'),'High',pass],
        ['CL-06',t('После снятия одного места остаётся пять','Бір орынды алып тастаса, бесеуі қалады'),'Medium',pass],
        ['CL-07',t('Цена VIP по тарифу 3 500 ₸','VIP орынның бағасы 3 500 ₸'),'High',pass],
        ['CL-08',t('Два места после замены','Ауыстырғаннан кейін екі орын қалады'),'High',pass],
        ['CL-09',t('Сразу после замены сумма 6 000 ₸','Ауыстырған сәттегі сома 6 000 ₸'),'High',pass],
        ['CL-10',t('При возврате в заказ сумма 6 000 ₸','Тапсырысқа оралғандағы сома 6 000 ₸'),'High',fail]
      ])),
      panel('brown',t('Тест-кейсы','Тест-кейстер'),'4 Passed / 1 Failed',table('cases',[id,t('Действие','Әрекет'),t('Ожидание','Күтілгені'),actual,status],[
        ['TC-001',t('Заменить место на VIP. Вернуться к сеансу и открыть заказ','Бір орынды VIP-ке ауыстырып, сеансқа оралу. Тапсырысты ашу'),'6 000 ₸','5 000 ₸',fail],
        ['TC-002',t('К шести местам добавить седьмое','Алты орынға жетіншісін қосу'),t('Запрет','Тыйым'),t('6 мест','6 орын'),pass],
        ['TC-003',t('Взять два обычных места','Екі жай орынды таңдау'),'5 000 ₸','5 000 ₸',pass],
        ['TC-004',t('Взять шесть обычных мест','Алты жай орынды таңдау'),'15 000 ₸','15 000 ₸',pass],
        ['TC-005',t('Сверить сумму сразу после замены на VIP','VIP-ке ауыстырған сәтте соманы тексеру'),'6 000 ₸','6 000 ₸',pass]
      ])+`<div class="limit"><div><b>${t('Сеанс в 19:00 · Выбрано 6 мест','19:00 сеансы · 6 орын таңдалды')}</b>
        <span>${t('Можно выбрать не более 6 мест','Ең көбі 6 орын таңдауға болады')}</span></div>
        <p>${t('TC-002 прошёл. Седьмое место не добавилось, запрос не ушёл. Выбранные места сохранились.','TC-002 өтті. Жетінші орын қосылмады, сұраныс жіберілмеді. Алты орын сақталды.')}</p></div>`)
    )+
    row('repeat(3,1fr)',
      example('green',t('Граничные значения','Шекаралық мәндер'),'6 / 7 &nbsp; · &nbsp; TC-004, TC-002',t('Проверил допустимый максимум и первое значение за пределом.','Рұқсат етілген ең үлкен мән мен шектен кейінгі алғашқы мәнді тексердім.')),
      example('brown',t('Классы эквивалентности','Эквиваленттік кластар'),t('Обычное / VIP','Жай орын / VIP'),t('Для каждого тарифа выбрал по одному месту. Цены внутри класса одинаковы.','Әр тарифтен бір орын таңдадым. Бір кластағы бағалар бірдей.')),
      example('red',t('Переходы состояний','Күй ауысулары'),'TC-005 → TC-001',t('Сравнил две точки одного пути. Сумма меняется только после возврата.','Бір жолдың екі кезеңін салыстырдым. Сома тек оралғаннан кейін өзгереді.'))
    ),t('Что нашёл','Не таптым?'),t('CL-10 и TC-001 выявили одно расхождение. Чтобы его повторить, нужно заново открыть заказ.','CL-10 және TC-001 бір сәйкессіздікті анықтады. Оны қайталау үшін тапсырысты қайта ашу керек.'));

  const ticket=fs.readFileSync(path.join(dir,'vip-'+lang+'.png')).toString('base64');
  const stack=(...items)=>'<div class="stack">'+items.join('')+'</div>';
  const bug=page(2,t('BUG-8. После возврата в заказ видна прежняя сумма','BUG-8. Тапсырысқа оралғанда бұрынғы сома көрінеді'),
    '346px 1fr',
    row('1.07fr 1fr',
      panel('red',t('Как воспроизвести','Қалай қайталауға болады?'),'SUM-1 → CL-10 → TC-001',table('fields',[],[
        [t('Условия','Шарттар'),t('Кинотеатр 2.0, Chrome 142, Windows 11, RU. Сеанс в 19:00, без скидок.','Кинотеатр 2.0, Chrome 142, Windows 11, KZ. 19:00, жеңілдік жоқ.')],
        [t('Шаг 1','1-қадам'),t('Выбрать два обычных места. В заказе 5 000 ₸.','Екі жай орынды таңдау. Тапсырыс сомасы 5 000 ₸.')],
        [t('Шаг 2','2-қадам'),t('Заменить одно место на VIP. Проверить итог 6 000 ₸.','Бір орынды VIP-ке ауыстыру. Сома 6 000 ₸ екенін тексеру.')],
        [t('Шаг 3','3-қадам'),t('Вернуться к сеансу и снова открыть этот заказ.','Сеансқа оралып, осы тапсырысты қайта ашу.')],
        [t('Ожидание','Күтілгені'),cell(t('Два места. Сумма остаётся 6 000 ₸.','Екі орын. Сома 6 000 ₸ болып қалады.'),'ok')],
        [actual,cell(t('Два места. На экране снова 5 000 ₸.','Екі орын. Экранда қайтадан 5 000 ₸ тұр.'),'bad')]
      ])),
      panel('',t('Снимок после шага 3','3-қадамнан кейінгі экран'),t('Заказ № 42','№ 42 тапсырыс'),
        `<div class="screen"><img alt="" src="data:image/png;base64,${ticket}">
        <div class="flags"><div><b>Major</b>Severity</div><div><b>High</b>Priority</div>
        <strong class="bad">Reopened</strong></div></div>`)
    )+
    row('1.07fr 1fr',
      panel('brown',t('Где расходятся суммы','Сома қай жерде сәйкес келмейді?'),t('Без скидок','Жеңілдік жоқ'),table('',[t('Источник','Дереккөз'),t('Данные','Деректер'),t('Итог','Сома')],[
        [t('Тарифы','Тарифтер'),'2 500 ₸ + 3 500 ₸',cell('6 000 ₸','ok')],
        [t('До возврата','Оралғанға дейін'),'TC-005',cell('6 000 ₸','ok')],
        ['API','GET /orders/42',cell('6 000 ₸','ok')],
        [t('После возврата','Оралғаннан кейін'),'TC-001',cell('5 000 ₸','bad')]
      ])),
      stack(
        note('red',t('Почему Major и High','Неге Major және High?'),t('Покупатель видит на 1 000 ₸ меньше перед оплатой. Это влияет на решение купить билет. Исправление нужно до релиза.','Төлем алдында 1 000 ₸ кем көрсетіледі. Бұл сатып алу шешіміне әсер етеді. Қатені релизге дейін түзету керек.')),
        note('brown',t('Почему Reopened','Неге Reopened?'),t('В версии 1.5 уже был такой дефект. Повторил TC-001 в 2.0 после исправления и снова увидел 5 000 ₸. Открыл BUG-8 повторно.','1.5 нұсқасында осындай ақау болған. Түзетуден кейін 2.0 нұсқасында TC-001 тестін қайталадым. Тағы 5 000 ₸ көріп, BUG-8 есебін қайта аштым.'))
      )
    ),t('Что доказано','Не дәлелденді?'),t('На экране сумма на 1 000 ₸ ниже расчёта. Списание денег не проверял. Причину в коде ещё нужно найти.','Экрандағы сома есептен 1 000 ₸ кем. Ақшаның шоттан алынуын тексермедім. Себебін кодтан әлі іздеу керек.'));

  const api=page(3,t('Сервер вернул 6 000 ₸, а сайт показал 5 000 ₸','Сервер 6 000 ₸ қайтарды, ал сайт 5 000 ₸ көрсетті'),
    '1fr 1fr',
    row('1fr 1fr',
      panel('green',t('1. Что вернул сервер?','1. Сервер не қайтарды?'),t('Заказ № 42','№ 42 тапсырыс'),
        '<div class="endpoint">GET /orders/42 &nbsp; · &nbsp; '+t('Запрос данных заказа № 42','№ 42 тапсырыс туралы деректерді сұрау')+'</div>'+
        table('',[t('Что проверял','Нені тексердім?'),t('Что ожидал','Күткенім'),t('В браузере','Браузерде'),t('В Bruno','Bruno-да')],[
          [t('Код ответа сервера','Сервер жауабының коды'),'200','200','200'],
          [t('Номер заказа (id)','Тапсырыс нөмірі (id)'),'42','42','42'],
          [t('Сумма заказа (total)','Тапсырыс сомасы (total)'),'6 000 ₸',cell('6 000 ₸','ok'),cell('6 000 ₸','ok')]
        ])+`<p class="caption">${t('Во вкладке «Сеть» (Network) открыл ответ сервера. Повторил запрос в Bruno. Код 200 означает, что запрос выполнен. Сумму проверил по тарифам.','«Желі» (Network) қойындысында сервер жауабын аштым. Сұранысты Bruno арқылы қайталадым. 200 коды сұраныстың орындалғанын білдіреді. Соманы тариф бойынша тексердім.')}</p>`),
      panel('',t('2. Что увидел покупатель?','2. Сатып алушы не көрді?'),t('Тот же заказ № 42','Сол № 42 тапсырыс'),table('',[t('Действие','Әрекет'),t('Что изменилось','Не өзгерді?'),t('Сумма','Сома')],[
        [t('Выбрал места','Орын таңдадым'),t('Два обычных билета по 2 500 ₸','Әрқайсысы 2 500 ₸ тұратын екі жай билет'),'5 000 ₸'],
        [t('Заменил место','Орын ауыстырдым'),t('Один билет за 2 500 ₸ и один за 3 500 ₸','Бір билет 2 500 ₸, екіншісі 3 500 ₸'),'6 000 ₸'],
        [t('Открыл заказ снова','Қайта аштым'),t('В ответе сервера верная сумма','Сервер жауабындағы сома дұрыс'),cell('6 000 ₸','ok')],
        [t('Сверил экран','Экранды қарадым'),t('Сайт показал прежнюю сумму','Сайт бұрынғы соманы көрсетті'),cell('5 000 ₸','bad')]
      ])+`<p class="caption">${t('Разница в 1 000 ₸ появилась после возврата к заказу. К отчёту об ошибке BUG-8 приложил снимок экрана и ответ сервера для заказа № 42.','1 000 ₸ айырма тапсырысқа оралғанда пайда болды. BUG-8 есебіне № 42 тапсырыстың скриншотын және сервер жауабын тіркедім.')}</p>`),
    )+
    row('1fr 1fr',
      panel('brown',t('3. Что проверили три автотеста?','3. Үш автотест нені тексерді?'),'Playwright',table('auto',[t('Тест','Тест'),t('Что проверял','Нені тексердім?'),t('Ожидал','Күткенім'),t('Получил','Нәтиже'),t('Итог','Қорытынды')],[
        ['AT-01',t('Цена обычного места на экране','Экрандағы жай орын бағасы'),'2 500 ₸','2 500 ₸',cell(t('Прошёл','Өтті'),'ok')],
        ['AT-02',t('Сумма в ответе сервера','Сервер жауабындағы сома'),'6 000 ₸','6 000 ₸',cell(t('Прошёл','Өтті'),'ok')],
        ['AT-03',t('Сумма на экране после возврата','Қайта ашқандағы экрандағы сома'),'6 000 ₸','5 000 ₸',cell(t('Нашёл ошибку','Қате тапты'),'bad')]
      ])+`<p class="caption">${t('AT-02 проверяет ответ сервера (API). AT-01 и AT-03 проверяют то, что видит покупатель на экране (UI). Ошибку нашёл только третий тест.','AT-02 сервер жауабын (API) тексереді. AT-01 және AT-03 сатып алушының экранда не көретінін (UI) тексереді. Қатені үшінші тест қана тапты.')}</p>`),
      `<div class="box code"><h3>${t('4. Как тест AT-03 нашёл ошибку?','4. AT-03 тесті қатені қалай тапты?')}</h3>
        <div>${t('Первая строка находит сумму на экране. Вторая проверяет, что после возврата к заказу там написано «6 000 ₸».','Бірінші жол экрандағы соманы табады. Екінші жол тапсырысқа оралғанда «6 000 ₸» деп жазылғанын тексереді.')}</div>
        <pre>const total = page.getByTestId('total');
await expect(total).toHaveText(<span>'6 000 ₸'</span>);</pre>
        <div>${t('Проверил вручную и снова увидел 5 000 ₸. После исправления повторю эти же шаги и запущу тест ещё раз.','Қолмен тексергенде де 5 000 ₸ көрдім. Қатені түзеткеннен кейін осы қадамдарды қайталап, тесті қайта іске қосамын.')}</div>
        <p>${t('Ожидал 6 000 ₸. На экране было 5 000 ₸.','6 000 ₸ күттім. Экранда 5 000 ₸ болды.')}</p></div>`
    ),t('Принцип 5','5-принцип'),t('Тесты устаревают. Я добавил смену места и возврат к заказу. Так нашёл ошибку, которую старый тест пропускал.','Тесттер ескіреді. Орын ауыстыру мен тапсырысқа оралуды қосқанда, бұрын байқалмаған қате көрінді.'));

  const release=page(4,t('Моё решение о релизе и план повторной проверки','Релиз туралы шешімім және қайта тексеру жоспары'),
    '211px 1fr 123px',
    row('1fr 1fr',
      panel('',t('Итоги прогона','Тексеру нәтижелері'),t('Версия 2.0','2.0 нұсқасы'),table('stats',[t('Набор','Жиынтық'),t('Всего','Барлығы'),'Passed','Failed','Blocked'],[
        [t('Чек-лист','Чек-лист'),10,9,1,0],
        [t('Тест-кейсы','Тест-кейстер'),5,4,1,0],
        [t('Автотесты','Автотесттер'),3,2,1,0]
      ])),
      panel('red',t('Один уникальный дефект','Бір ғана ақау'),'BUG-8 · Major · High',
        `<div class="example red"><b>CL-10 → TC-001 → AT-03</b>
        <p>${t('Все три проверки выявили один симптом. Перед оплатой сумма на экране на 1 000 ₸ ниже суммы в ответе API.','Үш тексеру де бір мәселені көрсетті. Төлем алдында экрандағы сома API жауабындағы сомадан 1 000 ₸ кем.')}</p>
        <p class="outcome">${t('Открыт 1 баг (BUG-8), закрыто 0.','1 ашық баг (BUG-8), 0 жабық баг.')}</p></div>`)
    )+
    row('1.45fr 1fr',
      panel('green',t('Что проверить после исправления','Түзетуден кейін нені тексеру қажет?'),t('Следующая сборка','Келесі нұсқа'),table('',[t('Задача','Міндет'),t('Как проверить','Қалай тексеремін?'),t('Условие успеха','Сәтті өту шарты')],[
        [t('Ретест','Қайта тексеру'),t('Повторить TC-001 и AT-03 с теми же местами.','TC-001 мен AT-03 тесттерін сол орындармен қайталау.'),t('Оба места сохранены. В UI и API по 6 000 ₸.','Екі орын сақталды. UI мен API сомасы 6 000 ₸.')],
        [t('Регресс','Регрессия'),t('Проверить два обычных места и замену на VIP без возврата.','Екі жай орынды және VIP-ке ауыстырған сәттегі соманы тексеру.'),t('TC-003 даёт 5 000 ₸. TC-005 даёт 6 000 ₸.','TC-003 үшін 5 000 ₸. TC-005 үшін 6 000 ₸.')],
        [t('Регресс','Регрессия'),t('Проверить выбор 6 и 7 мест. Повторить AT-01 и AT-02.','6 және 7 орынды таңдап көру. AT-01 мен AT-02 тесттерін қайталау.'),t('Шесть мест доступны, седьмое не добавляется. Оба теста проходят.','Алты орын таңдалады, жетіншісі қосылмайды. Екі тест те өтеді.')]
      ])),
      stack(
        note('brown',t('Что осталось за рамками','Нені тексермедім?'),t('Не проверял списание, возврат денег и скидки. Для этих сценариев нужны отдельные данные и тестовый платёж.','Төлемді, ақшаны қайтаруды және жеңілдіктерді тексермедім. Оларға бөлек деректер мен сынақ төлемі керек.')),
        note('green',t('Когда пересмотрю решение','Шешімді қашан қайта қараймын?'),t('Когда ретест и регресс пройдут, приложу отчёт новой сборки и предложу закрыть BUG-8.','Қайта тексеру мен регрессия сәтті өтсе, жаңа нұсқаның есебін қосып, BUG-8 ақауын жабуды ұсынамын.'))
      )
    )+
    row('1fr 1fr',
      note('',t('Почему HTTP 200 недостаточно?','HTTP 200 неге жеткіліксіз?'),t('Код подтверждает успешный запрос. Дополнительно сверил total с ценами билетов и суммой на экране.','Код сұраныстың сәтті орындалғанын көрсетеді. total мәнін билет бағасымен және экрандағы сомамен де салыстырдым.')),
      note('',t('Почему один баг мешает выпуску?','Бір ақау релизге неге кедергі?'),t('Сбой затрагивает сумму перед оплатой. Для решения важны последствия для покупателя и повторяемость.','Қате төлем алдындағы сомаға әсер етеді. Шешім үшін оның көрерменге әсері мен қайталануы маңызды.'))
    ),t('Решение','Шешім'),t('Предлагаю отложить выпуск версии 2.0 до исправления BUG-8, успешного ретеста и регресса.','BUG-8 түзетіліп, қайта тексеру мен регрессия сәтті өткенше 2.0 нұсқасын шығаруды кейінге қалдыруды ұсынамын.'));
  // Keep currency values and test IDs together without changing the code sample.
  return [map,checks,bug,api,release].map(html=>html.replace(
    /<pre>[\s\S]*?<\/pre>|<img [^>]+>|\b(?:TC|CL|AT|BUG|SUM|SEAT|FILM)-\d+|\b\d+ \d{3} (?:₸|px)/g,
    match=>match.startsWith('<')?match:'<span class="nobr">'+match+'</span>'
  ));
}

async function render(){
  const browser=await chromium.launch({executablePath:process.env.QA_BROWSER_PATH||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:810}});
    for(const lang of ['ru','kz']){
      const slides=cinema(lang);
      for(const [i,html] of slides.entries()){
        await page.setContent(html);
        await page.evaluate(()=>document.fonts.ready);
        const issues=await page.evaluate(()=>[...document.querySelectorAll('body,main,section,.box,.note,footer,header,td,th,h1,h2,.row,.step,.screen,.stack,.code,pre,.example')]
          .filter(el=>el.scrollHeight-el.clientHeight>1||el.scrollWidth-el.clientWidth>1)
          .map(el=>[el.className||el.tagName,el.textContent.slice(0,28),el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth]));
        const filename='project-five-'+pages[i]+'-'+lang+'.png';
        if(issues.length){
          console.error('Overflow',filename,issues);
          process.exitCode=1;
        }
        await page.screenshot({path:path.join(dir,filename)});
        console.log(filename);
      }
    }
  }finally{
    await browser.close();
  }
}
render().catch(err=>{console.error(err);process.exitCode=1;});
