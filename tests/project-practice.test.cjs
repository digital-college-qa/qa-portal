const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const window = {};
const load = file => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', file),'utf8'), {window});
load('js/learn/course.js');
load('js/study-content.js');
load('js/defense/content.js');
for (let n = 17; n <= 26; n++) load('js/learn/guided/qa-' + n + '.js');

for (const lang of ['ru','kz']) {
  const lesson = n => window.LEARN_PAIRS['qa-'+n][lang];
  test(lang+' · practice keeps the assigned browser tests and shop versions', () => {
    assert.equal(lesson(17).variants.length,20);
    lesson(17).variants.forEach((v,i) => {
      const file = 'bug'+String(i+1).padStart(2,'0');
      assert.ok(v.tasks[0].includes(file+'.spec.js'));
      assert.ok(v.tasks[2].includes(file+' --repeat-each=3'));
    });
    for (let n=17; n<=26; n++) {
      const x=lesson(n);
      const topic=window.STUDY_CONTENT.topics.find(t=>t.id===x.guide.article);
      assert.ok(topic?.[lang].more.trim(),x.guide.article);
      assert.ok(x.guide.start && x.guide.check && x.sample.text);
      if (n===17) continue;
      assert.equal(x.variants.length,n===18?20:4);
      if(n===18) {
        assert.ok(x.case?.template && x.case.submit);
        x.variants.forEach((v,i) => {
          const next = i%4+1;
          assert.ok(v.title.includes(['(CRT)','(CAT / SRC)','(PRD)','(ORD)'][next-1]));
          assert.equal(v.tasks.length,3);
          assert.ok(v.tasks[0].includes('menu.html?req=1&version=1.5'));
          assert.ok(v.tasks[1].includes('120') && v.tasks[1].includes('60'));
          assert.ok(v.tasks[2].includes(lang==='ru'?'вариант '+next+'**':next+'-нұсқасын**'));
          for(const step of ['1.3','3.3']) assert.ok(v.template.includes(step));
        });
      }
      const version = n<=21 ? '1.5' : '2.0';
      assert.ok(x.links.some(([,href])=>href.includes('version='+version)),n);
      if (n>=21) {
        assert.ok(x.links.some(([,href])=>href==='defense.html'));
        assert.doesNotMatch(JSON.stringify(x), /rehearse\.html/);
      }
    }
  });
  test(lang+' · AI cases carry over into execution and regression', () => {
    ['CRT','MNU','PRD','ORD'].forEach((id,i) => {
      for(const n of [19,20,24]) for (const suffix of ['001','002'])
        assert.ok(lesson(n).variants[i].template.includes('TC-'+id+'-'+suffix),n+' '+id);
      const plan = lesson(22).variants[i];
      const endpoint = ['GET /cart','GET /products','GET /products/3','GET /cart'][i];
      assert.ok(plan.steps.join(' ').includes(endpoint));
      assert.ok(plan.prompt.includes(['cart.html?version=2.0','menu.html?version=2.0','product.html?id=3&version=2.0','checkout.html?version=2.0'][i]));
      assert.ok(plan.steps.join(' ').includes('npx playwright test project22'));
    });
  });
  test(lang+' · students prepare a standalone file and can see acceptance criteria', () => {
    const guide = window.DEFENSE_CONTENT[lang];
    for(const text of [guide.lead, ...[25,26].flatMap(n=>lesson(n).variants.map(v=>v.steps.join(' ')))]) {
      assert.match(text,/PowerPoint/);
      assert.match(text,/PDF/);
    }
    assert.equal(guide.talk.length,4);
    assert.ok(!('simple' in guide || 'modes' in guide));
    for(const [name,requirement] of guide.accept) assert.ok(name && requirement);
    const checks = guide.accept.flat().join(' ');
    for(const word of ['10','5','UI','API','Network','3','Failed','Passed','Blocked']) assert.ok(checks.includes(word), word);
    assert.ok(guide.ai.includes('PowerPoint'));
    assert.doesNotMatch(JSON.stringify(guide),/rehearse\.html/);
    const article = window.STUDY_CONTENT.topics.find(t=>t.id==='defense')[lang].more;
    assert.match(article,/defense\.html/);
    assert.doesNotMatch(article,/rehearse\.html/);
  });
  test(lang+' · each presentation ends at three minutes with two minutes left for questions', () => {
    const defense=window.DEFENSE_CONTENT[lang];
    assert.equal(defense.timeline.length,4);
    assert.match(defense.timeline[3],/3:00–5:00/);
    assert.match(lesson(26).sample.text,/2:15–3:00/);
    assert.match(window.STUDY_CONTENT.topics.find(t=>t.id==='defense')[lang].more,/5:00/);
  });
}

test('a single project guide and no academic scoring in the portal', () => {
  const publicCopy = ['js/portal.js','js/learn.js','js/mentor-answers.js','js/theme.js','js/defense.js']
    .map(file => fs.readFileSync(path.join(__dirname,'..',file),'utf8'));
  publicCopy.push(JSON.stringify(window.DEFENSE_CONTENT), JSON.stringify(window.STUDY_CONTENT),
    JSON.stringify(window.LEARN_PAIRS));
  for (const text of publicCopy) assert.doesNotMatch(text,
    /Оценка за пару|[0-9]+\s*балл|[0-9]+\s*ұпай|0–100|50\/100|оценки нет|Сабақ бағасы|бағаланбайды|расширенной защиты|Кеңейтілген қорғау|qc_defense_mode|data-mode="simple"/i);
});
