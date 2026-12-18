// Old bookmarks still let students recover text they saved on this device.
(() => {
  const read = key => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  };
  const lang = read('qc_lang') === 'kz' ? 'kz' : 'ru';
  const draft = read('qc_board_v1_' + lang);
  const lines = Array.isArray(draft) ? draft.filter(x => typeof x === 'string' && x.trim()) : [];
  if (!lines.length) {
    location.replace('defense.html');
    return;
  }
  const kz = lang === 'kz';
  document.documentElement.lang = kz ? 'kk' : 'ru';
  const main = document.querySelector('main');
  const title = document.createElement('h1');
  title.textContent = kz ? 'Сақталған нобай' : 'Сохранённый черновик';
  const note = document.createElement('p');
  note.textContent = kz
    ? 'Мәтініңді осы браузерден көшіріп, PowerPoint немесе PDF таныстырылымыңа қос.'
    : 'Скопируй свой текст из этого браузера в презентацию PowerPoint или PDF.';
  const text = document.createElement('pre');
  text.textContent = lines.join('\n');
  main.querySelector('a').textContent = kz ? 'Жобаны қабылдау талаптары →' : 'Критерии приёмки проекта →';
  main.append(title, note, text);
})();
