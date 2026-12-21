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
    assert.match(guide.lead,/5 слайд/);
    assert.equal(guide.slides.length,5);
    for (const slide of guide.slides) {
      assert.ok(slide.title && slide.brief && slide.ready && slide.say);
      assert.equal(slide.panels.length,4);
      for (const [name,body] of slide.panels) assert.ok(name && body);
    }
    const required=[['ID','API'],['10','5'],['Severity','Priority'],['Network','Bruno','UI','API','3'],['Passed','Failed','Blocked']];
    guide.slides.forEach((slide,i)=>{
      for (const word of required[i]) assert.ok(slide.panels.flat().join(' ').includes(word),word);
    });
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
  test(lang+' · slide four distinguishes a server response from what the user sees', () => {
    const slide=window.DEFENSE_CONTENT[lang].slides[3];
    assert.doesNotMatch(slide.title+' '+slide.brief,/\b(API|UI|ID|HTTP|DevTools|Network)\b/);
    assert.match(slide.panels[0][1],/Network.*Response/);
    assert.ok(slide.exception[0] && slide.exception[1].includes(lang==='ru'?'по отдельности':'бөлек'));
    assert.ok(slide.speech.includes('6 000 ₸') && slide.speech.includes('5 000 ₸'));
    assert.ok(lesson(26).sample.text.includes(slide.speech.slice(1,-1)));
    const article=window.STUDY_CONTENT.topics.find(t=>t.id==='defense')[lang].more;
    assert.ok(article.includes('defense.html#df-slide-4'));
  });
  test(lang+' · each presentation ends at three minutes with two minutes left for questions', () => {
    const defense=window.DEFENSE_CONTENT[lang];
    const plan = JSON.parse(JSON.stringify(window.DEFENSE_PLAN));
    assert.deepEqual(plan,[
      ['map','0:00–0:25'],['checks','0:25–0:55'],['bug','0:55–1:35'],
      ['api','1:35–2:15'],['release','2:15–3:00']
    ]);
    assert.equal(defense.slides.length,plan.length);
    assert.ok(defense.questions[0] && defense.questions[1]);
    for (const [file,time] of plan) {
      assert.ok(lesson(26).sample.text.includes(time),time);
      const example = 'project-five-'+file+'-'+lang+'.png';
      assert.ok(fs.existsSync(path.join(__dirname,'..','img','lessons','screens',example)),example);
    }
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

test('defense links connect both languages to the same guides and copyable templates', () => {
  const byId = new Map(window.STUDY_CONTENT.topics.map(t => [t.id,t]));
  const topicsOf = l => window.DEFENSE_CONTENT[l].review.flatMap(g => g.topics.map(([,href]) => href));
  assert.deepEqual(topicsOf('ru'),topicsOf('kz'));
  for (const l of ['ru','kz']) {
    const guide = window.DEFENSE_CONTENT[l];
    const seen = new Set(), forms = new Set();
    for (const group of guide.review) {
      assert.ok(group.question && group.answer && group.title && group.topics.length);
      for (const [label,href] of group.topics) {
        const target = new URL(href,'https://school.invalid/');
        assert.equal(target.pathname,'/kb.html');
        const id = target.hash.slice(1), entry = byId.get(id)?.[l];
        assert.ok(label && entry?.short,id);
        seen.add(id);
        if (target.searchParams.get('open') === 'template') {
          assert.ok(entry.template && guide.templates.some(([,text])=>text===entry.template),id);
          forms.add(id);
        }
      }
    }
    for (const id of ['test-case','bug-report','checklist','api-test-design','qa-report']) assert.ok(forms.has(id),id);
    for (const id of ['principles','testing-approaches','agile','design-techniques','eq-boundary','api-basics','tool-network','devtools','playwright-basics','automation-suite','retest','regression']) assert.ok(seen.has(id),id);
    const speech = byId.get('defense')[l].more;
    for(let i=1;i<=7;i++) assert.ok(speech.includes('| '+i+'. '),l+' principle '+i);
    assert.match(byId.get('test-case')[l].template,/Blocked/);
    assert.match(byId.get('bug-report')[l].template,/Priority/);
  }
});
test('defense automation demonstrates a UI check and checks API results beyond HTTP status', () => {
  for (const l of ['ru','kz']) {
    const code = window.STUDY_CONTENT.topics.find(t=>t.id==='automation-suite')[l].code;
    assert.equal((code.match(/^test\(/gm)||[]).length,3);
    for (const str of ['page.goto','request.get','request.post','error.code','INVALID_QUANTITY','before.items','after.items']) assert.ok(code.includes(str),str);
  }
});
