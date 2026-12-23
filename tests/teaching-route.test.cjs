const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),context={window:{}};
const html=fs.readFileSync(path.join(root,'learn.html'),'utf8');
for(const [,src] of html.matchAll(/<script src="([^"?]+)/g)) {
  if(src==='js/study-content.js'||src.startsWith('js/learn/'))vm.runInNewContext(fs.readFileSync(path.join(root,src),'utf8'),context,{filename:src});
}
const data=context.window.STUDY_CONTENT,pairs=context.window.LEARN_PAIRS,ids=new Set(data.topics.map(t=>t.id));
test('the course catalog keeps each lesson title, summary and link with its own illustration',()=>{
  const course=context.window.LEARN_COURSES.qa,art=context.window.LESSON_ART;
  const scenes=new Set();
  const toolFiles={10:['bruno.png','postman.svg'],14:['playwright.svg']};
  for(let n=1;n<=26;n++){
    const svg=art.icon(n);
    assert.match(svg,/^<svg/);
    assert.doesNotMatch(svg,/<script|<text|<foreignObject/);
    const files=toolFiles[n] || [];
    assert.equal((svg.match(/<image\b/g)||[]).length,files.length);
    for (const file of files) {
      const src='img/lessons/tools/'+file;
      assert.ok(svg.includes('<image href="'+src+'"'));
      const asset=fs.readFileSync(path.join(root,src));
      if (file.endsWith('.svg')) {
        assert.match(asset.toString(),/<svg\b/);
        assert.doesNotMatch(asset.toString(),/<script|<image|<foreignObject|\bhref=/i);
      } else assert.equal(asset.toString('hex',0,8),'89504e470d0a1a0a');
    }
    for(const [,paint] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(art.defs.includes('id="'+paint+'"'));
    scenes.add(svg);
  }
  assert.equal(scenes.size,26);
  for(const [i,lang] of ['ru','kz'].entries()){
    const app={};
    vm.runInNewContext(fs.readFileSync(path.join(root,'js/learn.js'),'utf8'),{
      window:{...context.window,addEventListener(){},scrollTo(){}},
      document:{getElementById:()=>app},location:{hash:'#qa',search:''},URLSearchParams,
      localStorage:{getItem:k=>k==='qc_lang'?JSON.stringify(lang):null,setItem(){}}
    });
    assert.doesNotMatch(app.innerHTML,/class="p-lead"|kb\.html#start-here/);
    for(const stage of course.stages) {
      assert.ok(app.innerHTML.includes(stage.name[i]) && app.innerHTML.includes(stage.sub[i]));
    }
    const cards=[...app.innerHTML.matchAll(/href="#qa-(\d+)">([\s\S]*?)<\/a>/g)];
    assert.equal(cards.length,26);
    cards.forEach(([,number,body],index)=>{
      assert.equal(+number,index+1);
      assert.ok(body.includes(course.titles[number][i]) && body.includes(pairs['qa-'+number].summary[i]));
      assert.ok(body.includes(art.icon(number)));
    });
  }
});
test('bakery introductions have a shared scene and a filled example in each lesson language',()=>{
  for(const id of ['qa-3','qa-4','qa-9']){
    const prefix=path.join(root,'img','lessons',id+'-bakery');
    assert.ok(fs.existsSync(prefix+'.webp'),id);
    for(const lang of ['ru','kz']){
      const story=pairs[id][lang].story;
      for(const key of ['title','body','tip','alt','link'])assert.ok(story[key].trim(),id+' '+lang+' '+key);
      assert.ok(fs.existsSync(prefix+'-'+lang+'.webp'),id+' '+lang);
    }
  }
});

test('each lesson from 1 to 16 starts with its own everyday example in both languages',()=>{
  const {stories,draw}=context.window.LEARN_STORIES;
  for(const lang of ['ru','kz']){
    const titles=new Set();
    for(let n=1;n<=16;n++){
      const route='qa-'+n;
      const intro=stories[route]?.[lang] || pairs[route][lang].story;
      assert.ok(intro.title && intro.body && intro.tip,route);
      titles.add(intro.title);
      if(stories[route]){
        assert.ok(intro.example.includes('\n'),route);
        const art=draw(route,lang);
        assert.match(art,/^<svg /);
        assert.doesNotMatch(art,/undefined|<script|<foreignObject|https?:/i);
        assert.notEqual(art,draw(route,lang==='ru'?'kz':'ru'));
      }
    }
    assert.equal(titles.size,16);
  }
  assert.equal(draw('qa-17','ru'),'');
});

test('pair 8 keeps the assigned shop version in each retest and its worksheet',()=>{
  for(const lang of ['ru','kz']){
    const x=pairs['qa-8'][lang];
    assert.doesNotMatch(x.guide.start,/1\.[05]/);
    x.variants.forEach((v,i)=>{
      const version=[2,19].includes(i+1)?'1.0':'1.5';
      assert.ok(v.tasks[2].includes('menu.html?version='+version));
      assert.ok(v.template.split('\n').find(line=>/^(Задача 3|3-тапсырма)/.test(line)).includes(version));
    });
  }
});

test('first day is two 80-minute illustrated explanations, without worksheets or assignments',()=>{
  const art=context.window.ORIENTATION_ART;
  assert.equal(typeof context.window.LEARN_ORIENTATION,'function');
  for(const [id,figures] of Object.entries({'qa-1':['welcome','order','team','lift','roadmap'],'qa-2':['network','game','served']})){
    const pair=pairs[id];
    assert.equal(pair.format,'orientation');
    for(const lang of ['ru','kz']){
      const x=pair[lang];
      assert.equal(x.sections.length,7);
      assert.equal(x.sections.reduce((sum,s)=>sum+s.minutes,0),80);
      assert.ok(x.sections.every(s=>s.title && s.short && s.blocks.length));
      assert.ok(x.sections[0].blocks[0].message && x.sections.at(-1).blocks.at(-1).message);
      for(const key of ['case','task','tasks','template','variants','sample'])assert.ok(!(key in x));
      const drawings=Array.from(x.sections.flatMap(s=>s.blocks).filter(b=>b.image));
      assert.deepEqual(drawings.map(b=>b.image),figures);
      // Мини-игра бариста — только по кнопке рядом с чертежом заказа № 47 в первой паре.
      const games=x.sections.flatMap((s,i)=>s.blocks.map((b,n)=>b.game?i+':'+s.blocks[n-1].image:null)).filter(Boolean);
      assert.deepEqual(Array.from(games),id==='qa-1'?['1:order']:[]);
      for(const b of drawings){
        assert.ok(b.alt && b.caption);
        const ru=art[b.image]((a,b)=>a),kz=art[b.image]((a,b)=>b);
        assert.notEqual(ru,kz);
        assert.doesNotMatch(ru+kz,/undefined|<script|<foreignObject|https?:/i);
      }
    }
  }
});

test('lessons 3–16 link each bilingual worksheet to a worked example and a knowledge article',()=>{
  for(let n=3;n<=16;n++)for(const lang of ['ru','kz']){
    const lesson=pairs['qa-'+n][lang];
    const guide=n===16 ? lesson.continuation : lesson.guide;
    assert.ok(guide.start.trim() && guide.check.trim() && lesson.sample.text.trim());
    const topic=data.topics.find(t=>t.id===guide.article);
    assert.ok(topic?.[lang].more?.trim(),n+' '+lang+' '+guide.article);
    assert.equal(lesson.variants.length,20);
    for(const variant of lesson.variants){
      assert.equal(variant.tasks.length,3);
      assert.ok(variant.template.trim());
    }
  }
  assert.equal(pairs['qa-16'].draftRoute,'qa-15');
  assert.equal(pairs['qa-16'].draftVersion,pairs['qa-15'].draftVersion);
  for(const lang of ['ru','kz']){
    assert.equal(pairs['qa-15'][lang].variants,pairs['qa-16'][lang].variants);
    assert.match(pairs['qa-15'][lang].guide.start,/15/);
    assert.match(pairs['qa-16'][lang].continuation.start,/16/);
  }
});

test('unified course pairs are guided, bilingual and carry a filled sample under the template',()=>{
  const course=context.window.LEARN_COURSES.qa,ready=Object.keys(pairs).filter(id=>id.startsWith('qa-'));
  assert.equal(Object.keys(course.titles).length,26);
  assert.equal(JSON.stringify(course.stages.map(s=>s.pairs)),'[[1,8],[9,13],[14,16],[17,20],[21,26]]');
  assert.equal(ready.length,26);
  for(const id of ready){
    const pair=pairs[id];
    assert.ok(course.titles[id.slice(3)],id);
    if(id==='qa-1'||id==='qa-2'){assert.equal(pair.format,'orientation');continue;}
    assert.ok(['guided-first-lesson','two-level'].includes(pair.format),id);
    if(pair.format==='two-level')continue;
    for(const lang of ['ru','kz']){
      const x=pair[lang];
      assert.equal(x.examples.length,4,id);assert.equal(x.templateAfter,0,id);assert.ok(x.template.trim(),id);
      assert.ok(!('teacher' in x),id);assert.equal(x.practiceKind,'written',id);
      assert.ok(x.sample.title&&x.sample.note&&x.sample.text,id);
      assert.doesNotMatch(x.sample.text,/<[^>]+>/,id+': образец заполнен до конца');
      assert.equal(x.tasks.length,pair.ru.tasks.length,id);
      assert.equal(x.template.split('\n').length,pair.ru.template.split('\n').length,id+': шаблоны RU и KZ');
      const width=(x.exampleLabels||[1,2,3,4,5]).length+1;assert.ok(x.examples.every(e=>e.length===width&&e.every(v=>v.trim())),id);
      for(const [,href]of x.links)if(href.startsWith('kb.html#'))assert.ok(ids.has(href.split('#')[1]),id+' '+href);
      if(x.image)assert.ok(fs.existsSync(path.join(root,x.image.src)),id);
    }
  }
});
test('a two-level pair has 4 equal-level task variants and templates for both levels; the full level adds terms, why and 4 questions',()=>{
  const two=Object.entries(pairs).filter(([,pair])=>pair.format==='two-level');
  assert.equal(two.length,24);
  const words=list=>list.join(' ').split(/\s+/).length;
  // Пара 14 — первая с кодом: по просьбе ментора (14.12.2026) в «Объяснении» разобрано, что такое JS и что за что
  // отвечает в файле теста (таблица), поэтому ей дано больше места. Остальные пары — в обычных рамках.
  const roomy={'qa-14':{learn:6,simple:600,full:330}};
  for(const [id,pair] of two){
    const lim=roomy[id]||{learn:4,simple:250,full:270};
    assert.ok(pair.summary.length===2&&pair.sourcePairs.length,id);
    for(const lang of ['ru','kz']){
      const x=pair[lang],list=x.options||x.steps||[];
      assert.ok(x.intro.trim()&&x.topic.trim()&&x.task.trim(),id);assert.ok(!('teacher' in x),id);assert.equal(x.practiceKind,'written',id);
      assert.ok(x.learn.length>=1&&x.learn.length<=lim.learn&&list.length>=2,id);
      assert.ok(words([...x.learn,x.task,...list])<=lim.simple,`${id} ${lang}: простой уровень короткий`);
      assert.ok(x.terms.length>=3&&x.terms.every(t=>t.length===3&&t.every(v=>v.trim())),id);
      assert.equal(x.why.length,4,id+': четыре пункта «почему»');
      assert.ok(words([...x.terms.flat(),...x.why])<=lim.full,`${id} ${lang}: продвинутый уровень добавляет немного`);
      for(const w of x.why){const m=w.match(/\(kb\.html#([^)]+)\)/);assert.ok(m&&ids.has(m[1]),`${id} ${lang}: ссылка на базу знаний в «почему»`);}
      assert.ok(x.sample.note.trim()&&x.sample.text.trim(),id);
      assert.ok(Array.isArray(x.variants)&&x.variants.length===(x.case?20:4),`${id} ${lang}: 4 варианта (новый формат — 20, по одному на студента)`);
      // the sample may hold real code with brackets, so look only for the template's own hints
      const allTemplates=[x.template,x.whyTemplate,...x.variants.map(v=>v.template)].join('\n');
      const hints=[...allTemplates.matchAll(/\([^()\n]+\)/g)].map(m=>m[0]);
      assert.ok(hints.every(h=>!x.sample.text.includes(h)),id+': образец заполнен до конца');
      for(const tpl of [x.template,x.whyTemplate]){
        assert.match(tpl,/\([^()\n]+\)/,id+': в шаблоне есть места для ответа');
        assert.equal(tpl.split('\n').length,(tpl===x.template?pair.ru.template:pair.ru.whyTemplate).split('\n').length,id+': шаблоны RU и KZ');
      }
      x.variants.forEach((v,idx)=>{
        const vList=v.options||v.steps||[];
        assert.ok(v.title&&v.title.trim()&&v.task&&v.task.trim()&&v.template&&v.template.trim(),`${id} ${lang} variant ${idx+1}`);
        assert.ok(vList.length>=2,`${id} ${lang} variant ${idx+1}: шаги или опции`);
        assert.ok(words([...x.learn,v.task,...vList])<=lim.simple,`${id} ${lang} variant ${idx+1}: короткий объём`);
        assert.match(v.template,/\([^()\n]+\)/,`${id} ${lang} variant ${idx+1}: места для ответа`);
        assert.equal(v.template.split('\n').length,pair.ru.variants[idx].template.split('\n').length,`${id} variant ${idx+1}: шаблоны RU и KZ`);
      });
      assert.equal(x.whyTemplate.split('\n').length,4,id+': четыре вопроса «почему» для 100 баллов');
      assert.ok(x.links.some(([,href])=>!href.startsWith('kb.html#')),id+': ссылка на сайт для задачи');
      for(const [,href]of x.links)if(href.startsWith('kb.html#'))assert.ok(ids.has(href.split('#')[1]),id+' '+href);
      if(x.image)assert.ok(x.image.alt.trim()&&x.image.caption.trim()&&fs.existsSync(path.join(root,x.image.src)),id);
    }
  }
});
test('a pair in the new format has 3 short tasks per variant and a case with a template in both languages',()=>{
  const fresh=Object.entries(pairs).filter(([,pair])=>pair.ru.case);
  assert.ok(['qa-3','qa-4'].every(id=>pairs[id].ru.case),'pairs 3–4 have cases');
  for(const [id,pair] of fresh)for(const lang of ['ru','kz']){
    const x=pair[lang],c=x.case;
    assert.ok(c&&c.title.trim()&&c.submit.trim()&&c.situation.length>=1,`${id} ${lang}: кейс`);
    assert.match(c.template,/\([^()\n]+\)/,`${id} ${lang}: места для ответа в кейсе`);
    assert.equal(c.template.split('\n').length,pair.ru.case.template.split('\n').length,`${id}: шаблоны кейса RU и KZ`);
    assert.doesNotMatch(JSON.stringify([c,x.variants.map(v=>v.tasks)]),/балл|ұпай/i,`${id} ${lang}: без баллов на странице пары`);
    x.variants.forEach((v,idx)=>assert.ok(Array.isArray(v.tasks)&&v.tasks.length===3&&v.tasks.every(t=>t.trim()),`${id} ${lang} variant ${idx+1}: 3 задачи`));
    assert.equal(new Set(x.variants.map(v=>v.tasks[0])).size,x.variants.length,`${id} ${lang}: у каждого студента своя задача 1`);
    assert.equal(new Set(x.variants.map(v=>v.template)).size,x.variants.length,`${id} ${lang}: у каждого варианта свой шаблон`);
  }
});
test('only the unified course is on the site; old course 1 and 2 routes lead to it',()=>{
  assert.equal(JSON.stringify(Object.keys(context.window.LEARN_COURSES)),'["qa"]');
  assert.equal(Object.keys(pairs).filter(id=>!id.startsWith('qa-')).length,0);
  assert.ok(!('lessons' in data));
  assert.ok(!fs.existsSync(path.join(root,'js/learn/k1-plan.js')));
  const learn=fs.readFileSync(path.join(root,'js/learn.js'),'utf8');
  const routes=JSON.parse('{'+learn.match(/const OLD_ROUTES = \{([\s\S]*?)\};/)[1].replace(/(k[12]):/g,'"$1":')+'}');
  for(const course of ['k1','k2']){assert.equal(routes[course].length,26,course);assert.ok(routes[course].every(n=>Number.isInteger(n)&&n>=1&&n<=26),course);}
});
test('every topic has a few complete examples; topics of the course show at least three',()=>{
  for(const [id,rows]of Object.entries(data.examples)){
    const topic=data.topics.find(t=>t.id===id);
    assert.ok(rows.length>=2&&rows.length<=24,id);
    if(topic.pairs.qa.length&&topic.block!=='tools')assert.ok(rows.length>=3,id);
    for(const lang of ['ru','kz'])for(const row of rows){assert.equal(row[lang].length,3,id);assert.ok(row[lang].every(s=>typeof s==='string'&&s.trim()),id);}
  }
});
test('knowledge base topics point to pairs of the unified course',()=>{
  for(const topic of data.topics){
    assert.equal(JSON.stringify(Object.keys(topic.pairs)),'["qa"]',topic.id);
    assert.ok(topic.pairs.qa.every(n=>Number.isInteger(n)&&n>=1&&n<=26),topic.id);
    assert.notEqual(topic.block,'k2',topic.id);
  }
  assert.equal(new Set(data.topics.flatMap(t=>t.pairs.qa)).size,26);
  assert.ok(data.topics.find(t=>t.id==='severity-priority').pairs.qa.includes(4));
});
test('lessons and knowledge base load exactly the same canonical teaching data',()=>{
  const kb=fs.readFileSync(path.join(root,'kb.html'),'utf8');
  const canonical=page=>page.match(/src="(js\/study-content\.js\?v=[^"]+)"/)?.[1];
  assert.ok(canonical(html));assert.equal(canonical(html),canonical(kb));
  assert.ok(!html.includes('k1-plan')&&!kb.includes('k1-plan'));
  assert.ok(!html.includes('js/learn/student-route.js'));assert.ok(!kb.includes('js/kb/a-t00-t08.js'));
});
