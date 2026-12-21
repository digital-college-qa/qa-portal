const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/study-content.js'),'utf8'),context);
const topics=context.window.KB,ids=new Set(topics.map(t=>t.id));
function strings(v){return typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];}
test('all rewritten topics have concise explanation, contrasting examples and frequent mistakes',()=>{
  assert.equal(topics.length,79);assert.equal(ids.size,topics.length);
  for(const topic of topics)for(const lang of ['ru','kz']){
    const t=topic[lang];for(const field of ['title','short','good','bad'])assert.ok(t[field]?.trim(),topic.id+': '+field);
    assert.ok(t.short.length<1300,topic.id+': overly long definition');assert.notEqual(t.good,t.bad,topic.id);
    assert.ok(t.mistakes.length>0);assert.doesNotMatch(t.short,/\|.*\|/);
  }
});
test('all student-facing internal links resolve to existing pages and knowledge topics',()=>{
  for(const value of strings(context.window.STUDY_CONTENT))for(const [,href]of value.matchAll(/\]\(([^)]+)\)/g)){
    if(/^https?:/.test(href))continue;
    const url=new URL(href,'https://school.invalid/kb.html');assert.ok(fs.existsSync(path.join(root,url.pathname.slice(1))),href);
    if(url.pathname==='/kb.html'&&url.hash)assert.ok(ids.has(url.hash.slice(1)),href);
    if(url.searchParams.has('version'))assert.ok(['1.0','1.5','2.0'].includes(url.searchParams.get('version')),href);
  }
  for(const t of topics)for(const lang of ['ru','kz'])for(const link of t[lang].links||[])assert.ok(ids.has(link.href.split('#')[1]),link.href);
});
test('practical tools explain actions instead of requiring an external registration',()=>{
  for(const t of topics.filter(t=>t.block==='toolkit'&&t.id!=='tool-software-map'))for(const lang of ['ru','kz']){
    assert.ok(t[lang].steps.length>=2,t.id);assert.ok(t[lang].steps.every(s=>s.trim()),t.id);
  }
});
test('templates make preparation and data optional and keep expected/actual results separate',()=>{
  for(const id of ['test-case','bug-report']){
    const t=topics.find(t=>t.id===id);
    assert.match(t.ru.template,/Предусловия: \(необязательно/);assert.match(t.ru.template,/Тестовые данные: \(необязательно/);
    assert.match(t.ru.template,/Ожидаемый результат/);assert.match(t.ru.template,/Фактический результат/);
    assert.match(t.kz.template,/Алғышарт(тар)?: \(міндетті емес/);assert.match(t.kz.template,/Тест дере(гі|ктері): \(міндетті емес/);
    assert.doesNotMatch(t.ru.template,/RU.*KZ/);
  }
});
test('published automation snippets are valid JavaScript for the local Playwright project',()=>{
  let checked=0;
  for(const t of topics)for(const lang of ['ru','kz'])if(t[lang].code){
    const code=t[lang].code;
    assert.match(code,/^import \{ test, expect \} from '@playwright\/test';\n/,t.id);
    assert.doesNotThrow(()=>new vm.Script('(async()=>{'+code.replace(/^import[^\n]*\n/,'')+'\n})'),t.id);
    // the lab runner is gone: API calls need the full address (baseURL of the project is the site)
    assert.doesNotMatch(code,/request\.\w+\(\s*'(?!https:)/,t.id);
    checked++;
  }
  assert.equal(checked,12);
});
test('documented API bodies and cart IDs match the real teaching store',()=>{
  const {createStore}=require('../js/labs/store.js');const state={};
  const store=createStore({seed:[{id:3,price:1200,inStock:true,name:{ru:'Капучино',kz:'Капучино'}}],read:(k,f)=>state[k]??f,write:(k,v)=>state[k]=v});
  const body=topics.find(t=>t.id==='api-client').ru.requestBody;
  const result=store.handle({method:'POST',path:'/cart/items',body});assert.equal(result.status,201);
  assert.ok(result.body.items[0].id);assert.equal(result.body.items[0].itemId,undefined);
  const before=JSON.stringify(store.cartBody());
  assert.equal(store.handle({method:'POST',path:'/cart/items',body:JSON.stringify({productId:3,quantity:0,size:'M'})}).status,400);
  assert.equal(JSON.stringify(store.cartBody()),before);
  assert.equal(store.handle({method:'DELETE',path:'/cart/items/'+result.body.items[0].id}).status,204);
});
test('reset instructions distinguish local cart/price reset from account removal',()=>{
  const t=topics.find(t=>t.id==='api-client');assert.match(t.ru.steps.join(' '),/не удаляет аккаунты/);assert.match(t.kz.steps.join(' '),/аккаунт.*жоймайды/i);
});
test('test design topics explain every technique with tables and enough real examples',()=>{
  const data=context.window.STUDY_CONTENT,real=id=>(data.examples[id]||[]).slice(2);
  assert.ok(!ids.has('decision-table'),'«Сочетания условий» merged into design-techniques');
  for(const lang of ['ru','kz']){
    const eq=topics.find(t=>t.id==='eq-boundary')[lang].more,dt=topics.find(t=>t.id==='design-techniques')[lang].more;
    assert.ok((eq.match(/\n\|---/g)||[]).length>=2,'eq-boundary '+lang+': tables of invalid classes and real fields');
    assert.ok((dt.match(/\n\|---/g)||[]).length>=4,'design-techniques '+lang+': overview, decision table, transitions, pairwise');
    assert.match(dt,/Error guessing/,'design-techniques '+lang+': error guessing');
    assert.doesNotMatch(topics.find(t=>t.id==='principles')[lang].more,/пара 9|9-сабақ/);
  }
  assert.ok(real('eq-boundary').length>=8&&real('design-techniques').length>=10,'enough examples');
  for(let p=1;p<=7;p++)assert.ok(real('principles').filter(r=>r.ru[0].startsWith(`Принцип ${p} ·`)).length>=3,`principle ${p}: 3 examples`);
  for(const key of ['Таблица решений','Переходы','Попарное','По сценарию','Предугадывание'])assert.ok(real('design-techniques').filter(r=>r.ru[0].startsWith(key)).length>=2,key+': 2+ examples');
});
test('merged duplicate topics are gone and their old links redirect',()=>{
  const kb=fs.readFileSync(path.join(root,'js/kb.js'),'utf8');
  for(const [from,to] of [['decision-table','design-techniques'],['client-server','api-basics'],['api-first-request','api-client'],['tool-bugtracker','tracker'],['tool-youtrack','tool-jira']]){
    assert.ok(!ids.has(from)&&ids.has(to),from);assert.ok(kb.includes(`'${from}': '${to}'`),from+' redirect');
  }
  assert.ok(!('banks' in context.window.STUDY_CONTENT),'unused example banks removed');
});
test('topics of pairs 1–8 have a «Подробнее» section and at least 4 real examples',()=>{
  const data=context.window.STUDY_CONTENT;
  const early=topics.filter(t=>t.pairs.qa.some(n=>n<=8)||(!t.pairs.qa.length&&['k1','tools'].includes(t.block)));
  for(const t of early){
    for(const lang of ['ru','kz'])assert.ok(t[lang].more?.trim(),`${t.id} ${lang}: «Подробнее»`);
    assert.ok((data.examples[t.id]||[]).length-2>=4,`${t.id}: 4+ examples`);
  }
});
test('API topics have «Подробнее», 5 real examples each and do not copy each other',()=>{
  const data=context.window.STUDY_CONTENT,owner=new Map();
  const api=['api-basics','http-json','api-client','api-test-design','http-methods','json-data','postman-collection','api-variables','api-auth','tool-postman','tool-swagger','tool-storage'];
  for(const id of api){
    const t=topics.find(t=>t.id===id);
    for(const lang of ['ru','kz'])assert.ok(t[lang].more?.trim(),`${id} ${lang}: «Подробнее»`);
    const real=(data.examples[id]||[]).slice(2);assert.ok(real.length>=5,`${id}: 5+ examples`);
    for(const r of real){
      assert.ok(r.kz?.[1]?.trim(),`${id}: KZ for ${r.ru[0]}`);
      assert.ok(!owner.has(r.ru[1]),`${id} repeats an example of ${owner.get(r.ru[1])}: ${r.ru[0]}`);owner.set(r.ru[1],id);
    }
  }
  for(const lang of ['ru','kz'])assert.match(topics.find(t=>t.id==='tool-storage')[lang].more,/Cookies[\s\S]*Cache/,'tool-storage '+lang+': cookies and cache');
});
test('API examples state what the real teaching store answers',()=>{
  const {createStore}=require('../js/labs/store.js');const state={};
  const seed=[{id:3,price:1200,inStock:true,name:{ru:'Капучино',kz:'Капучино'}},{id:10,price:1700,inStock:false,name:{ru:'Тыквенный латте',kz:'Асқабақ латтесі'}}];
  const store=createStore({seed,read:(k,f)=>state[k]??f,write:(k,v)=>state[k]=v});
  const post=b=>store.handle({method:'POST',path:'/cart/items',body:JSON.stringify(b)});
  assert.equal(store.handle({method:'PUT',path:'/products/3'}).status,405);
  const both=post({productId:99,quantity:0});assert.equal(both.status,404);assert.equal(both.body.error.code,'PRODUCT_NOT_FOUND');
  assert.equal(post({productId:3,quantity:'2'}).body.error.code,'INVALID_QUANTITY');
  assert.equal(post({productId:3,quantity:11}).body.error.code,'INVALID_QUANTITY');
  const out=post({productId:10,quantity:1});assert.equal(out.status,409);assert.equal(out.body.error.code,'OUT_OF_STOCK');
  const large=post({productId:3,quantity:1,size:'L'});assert.equal(large.status,201);assert.equal(large.body.items[0].id,'3-L-0');
  assert.equal(store.handle({method:'DELETE',path:'/cart'}).status,204);
  const empty=store.handle({method:'GET',path:'/cart'}).body;assert.equal(empty.items.length,0);assert.equal(empty.quantity,0);
});

test('catalog artwork has four self-contained illustrations with independent SVG ids',()=>{
  const ctx={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'js/kb-art.js'),'utf8'),ctx);
  const art=ctx.window.KB_ART,seen=new Set();
  for(const key of ['theory','toolkit','practice','templates']){
    const svg=art[key];
    assert.match(svg,/aria-hidden="true"/);
    assert.match(svg,/class="art-motion"/);
    assert.doesNotMatch(svg,/<image|<script|https?:\/\/(?!www.w3.org)/i);
    for(const [,id] of svg.matchAll(/ id="([^"]+)"/g)){
      assert.ok(!seen.has(id),id);seen.add(id);
    }
    for(const [,id] of svg.matchAll(/url\(#([^)]*)\)/g)) assert.ok(svg.includes('id="'+id+'"'),id);
  }
});
