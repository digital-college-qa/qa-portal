// Static rehearsal board. Only the text draft persists locally. Evidence stays in this tab.
(() => {
  const $ = q => document.querySelector(q);
  const load = key => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  };
  const kz = load('qc_lang') === 'kz';
  document.documentElement.lang = kz ? 'kk' : 'ru';
  const t = (ru, kk) => kz ? kk : ru;
  const key = 'qc_board_v1_' + (kz ? 'kz' : 'ru');
  const fields = [
    ['Проект и вклад','Жоба мен үлес','Кинотеатр · проверка покупки','Кинотеатр · сатып алуды тексеру'],
    ['Вход','Бастау','Афиша','Афиша'],
    ['Выбор','Таңдау','Сеанс','Сеанс'],
    ['Основной шаг','Негізгі қадам','Места','Орындар'],
    ['Результат','Нәтиже','Оплата','Төлем'],
    ['Позитивный кейс','Оң кейс','Обычное место и VIP','Жай орын мен VIP'],
    ['Негативный кейс','Теріс кейс','Седьмое место отклонено','Жетінші орын қосылмады'],
    ['API','API','GET /films/7 · 200 · 2 500 ₸','GET /films/7 · 200 · 2 500 ₸'],
    ['Автотест','Автотест','Итог · Failed · BUG-8','Сома · Failed · BUG-8'],
    ['Баг или проверка','Баг немесе тексеру','BUG-8 · неверная сумма','BUG-8 · сома қате'],
    ['Версия и шаги','Нұсқа мен қадамдар','2.0 · Chrome · выбрать обычное место и VIP','2.0 · Chrome · жай орын мен VIP таңдау'],
    ['По правилу','Ереже бойынша','2 500 + 3 500 ₸ = 6 000 ₸','2 500 + 3 500 ₸ = 6 000 ₸'],
    ['Факт','Нақты нәтиже','На экране 5 000 ₸','Экранда 5 000 ₸'],
    ['Прогон','Тексеру','1 Passed · 2 Failed · 0 Blocked','1 Passed · 2 Failed · 0 Blocked'],
    ['Риск','Тәуекел','Один баг · потеря 1 000 ₸ за заказ','Бір баг · әр тапсырыстан 1 000 ₸ шығын'],
    ['Что осталось','Не қалды','Не проверял на телефоне','Телефонда тексермедім'],
    ['Решение','Шешім','Отложить выпуск','Шығаруды кейінге қалдыру'],
    ['Следующий шаг','Келесі қадам','После исправления повторить расчёт и проверить возврат','Түзеткеннен кейін соманы қайта есептеп, қайтаруды тексеру']
  ];
  const example = fields.map(f=>t(f[2], f[3]));
  const label = i => t(fields[i][0],fields[i][1]);
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  let draft = load(key);
  if (!Array.isArray(draft) || draft.length !== fields.length) draft = null;
  let values = draft || example, photo = '', six = false, index = 0;
  const v = i => esc(values[i] || '—');
  const card = i => '<div class="card c'+i+'"><small>'+label(i)+'</small>'+v(i)+'</div>';
  const group = (...ids) => '<div class="cards">'+ids.map(card).join('')+'</div>';
  const button = (id, title) => '<button id="'+id+'">'+title+'</button>';
  $('header').innerHTML = '<a href="defense.html">← QA Portal</a>'+button('mode','')+button('edit',t('Мой проект','Менің жобам'))+
    button('sample',t('Пример','Үлгі'))+button('print','PDF')+button('screen',t('Во весь экран','Толық экран'));
  $('footer').innerHTML = button('prev','←')+'<b id="count"></b>'+button('next','→')+
    '<output></output>'+button('start','')+button('reset',t('Сброс','Қайта бастау'));
  function render() {
    const map = '<div class="path">'+[1,2,3,4].map(i=>'<strong>'+v(i)+'</strong>').join('')+'</div>';
    const src = values === example ? 'img/lessons/screens/vip-marked-'+(kz?'kz':'ru')+'.png' : photo;
    const proof = src ? '<img src="'+src+'" alt="'+label(12)+'">' : '';
    const checks = group(5,6,7,8), result = group(13,14,15), decision = group(17);
    const pages = six ? [
      ['0:00 – 0:20',v(0),map],
      ['0:20 – 0:45',t('Как проверял','Тексеру жолы'),checks],
      ['0:45 – 1:30',v(9),group(10,11)],
      ['1:30 – 2:15',v(12),proof || group(11)],
      ['2:15 – 2:35',label(13),result],
      ['2:35 – 3:00',v(16),decision]
    ] : [
      ['0:00 – 0:45',v(0),map+checks],
      ['0:45 – 2:15',v(9),'<div class="proof">'+group(10,11,12)+proof+'</div>'],
      ['2:15 – 3:00',v(16),result+decision]
    ];
    $('main').innerHTML = pages.map(([time,title,body],i)=>
      '<section class="'+(i===index?'active':'')+'"><div class="meta">'+
      (values===example?t('Учебный пример','Оқу мысалы'):v(0))+' · '+(i+1)+' / '+pages.length+
      '<span>'+time+'</span></div><h1>'+title+'</h1>'+body+'</section>').join('');
    $('#mode').textContent = six ? t('На доску · 3','Тақта · 3') : t('Без доски · 6','Тақтасыз · 6');
    $('#sample').textContent = values===example && draft ? t('К черновику','Нобайға') : t('Пример','Үлгі');
    $('#sample').disabled = values===example && !draft;
    $('#count').textContent = (index+1)+' / '+pages.length;
    $('#prev').disabled = index===0;
    $('#next').disabled = index===pages.length-1;
  }
  $('#mode').onclick = () => { index = six ? Math.floor(index/2) : index*2; six = !six; render(); };
  $('#prev').onclick = () => { index--; render(); };
  $('#next').onclick = () => { index++; render(); };
  $('#sample').onclick = () => { values = values===example ? draft : example; render(); };
  $('#print').onclick = () => window.print();
  if (!document.fullscreenEnabled) $('#screen').hidden = true;
  $('#screen').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  document.addEventListener('keydown', e => {
    if ($('dialog').open) return;
    if (e.key==='ArrowLeft') $('#prev').click();
    if (e.key==='ArrowRight') $('#next').click();
  });
  const form = $('form');
  $('#edit').onclick = () => {
    form.innerHTML = '<p>'+t('Текст сохранится в этом браузере. Скриншот без личных данных виден до перезагрузки. Для защиты выбери PDF → Сохранить как PDF.','Мәтін осы браузерде сақталады. Жеке дерексіз сурет бетті жаңартқанша көрінеді. Қорғау үшін PDF → PDF ретінде сақтау пәрменін таңда.')+'</p>'+
      fields.map((f,i)=>'<label>'+label(i)+'<input maxlength="'+(i>0&&i<5?16:i<10?36:60)+'" placeholder="'+esc(example[i])+'" value="'+esc(draft?.[i]||'')+'"></label>').join('')+
      '<label>'+t('Снимок','Сурет')+'<input type="file" accept="image/png,image/jpeg,image/webp"></label>'+
      '<div>'+button('save',t('Показать','Көрсету'))+' <button type="button" id="close">'+t('Отмена','Бас тарту')+'</button></div>';
    $('#close').onclick = () => $('dialog').close();
    $('dialog').showModal();
  };
  form.onsubmit = () => {
    draft = Array.from(form.querySelectorAll('input:not([type])'), input=>input.value.trim());
    const file = form.querySelector('[type=file]').files[0];
    if (file && ['image/png','image/jpeg','image/webp'].includes(file.type)) {
      if (photo) URL.revokeObjectURL(photo);
      photo = URL.createObjectURL(file);
    }
    try { localStorage.setItem(key,JSON.stringify(draft)); }
    catch { alert(t('Сохранение недоступно. Выгрузи PDF.','Сақтау мүмкін емес. PDF жүктеп ал.')); }
    values = draft;
    render();
  };
  let start = null, elapsed = 0;
  function tick() {
    const seconds = Math.floor((elapsed + (start===null ? 0 : performance.now()-start))/1000);
    const left = seconds<180 ? 180-seconds : Math.max(0,300-seconds);
    if (seconds>=300) { elapsed = 300000; start = null; }
    $('output').textContent = (seconds<180?t('Показ','Көрсетілім'):seconds<300?t('Вопросы','Сұрақтар'):t('Стоп','Тоқта'))+' '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    $('output').classList.toggle('warn',left<=15);
    $('#start').textContent = start===null ? t('Старт','Бастау') : t('Пауза','Кідіріс');
    $('#start').disabled = seconds>=300;
  }
  $('#start').onclick = () => {
    if (start===null) start = performance.now();
    else { elapsed += performance.now()-start; start = null; }
    tick();
  };
  $('#reset').onclick = () => { elapsed = 0; start = null; tick(); };
  render(); tick(); setInterval(tick,500);
})();
