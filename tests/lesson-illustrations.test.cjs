const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),context={window:{}};
for(const name of ['illustration-data','illustration-gallery'])vm.runInNewContext(fs.readFileSync(path.join(root,`js/learn/${name}.js`),'utf8'),context);
const data=context.window.LEARN_ILLUSTRATIONS,api=context.window.LEARN_GALLERY;

test('all 26 lessons have complete bilingual slides with local safe images',()=>{
  const counts=[2,3,2,4,2,3,3,4,7,4,6,4,5,3,3,3,2,1,1,1,2,2,1,1,2,3];
  assert.equal(Object.keys(data).length,counts.length);
  for(let n=1;n<=counts.length;n++){
    const pair=data[`qa-${n}`];// pair 9 walks through the DevTools panels one slide each
    assert.equal(pair.ru.length,counts[n-1]);assert.equal(pair.ru.length,pair.kz.length);
    for(const lang of ['ru','kz'])for(const row of pair[lang]){
      assert.ok(row.title&&row.alt&&row.caption);
      if(row.task){
        assert.match(row.src,/^img\/lessons\/screens\/[a-z-]+\.png$/);
        const image=fs.readFileSync(path.join(root,row.src));
        assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
        assert.ok(image.readUInt32BE(16)>=400 && image.readUInt32BE(20)>=150);
        continue;
      }
      for(const src of [row.src,row.mobile].filter(Boolean)){
        assert.match(src,/^img\/[\w/-]+\.svg(?:\?v=\d+)?$/);const image=fs.readFileSync(path.join(root,src.split('?')[0]),'utf8');
        assert.match(image,/<svg\b/);assert.doesNotMatch(image,/<script|<foreignObject|https?:\/\/(?!www\.w3\.org)/i);
      }
    }
  }
  assert.match(data['qa-4'].ru[3].caption,/Продукт.*обходной путь/);
  assert.ok(data['qa-7'].ru[0].src.includes('compare-ru'),'the example compares a fictional cinema without solving the shop exercise');
});

test('each example opens under its own task, with step numbers valid for all 20 variants',()=>{
  const lessons={window:{LEARN_PAIRS:{}}};
  for(let n=1;n<=26;n++){
    const route='qa-'+n;
    vm.runInNewContext(fs.readFileSync(path.join(root,'js/learn/guided/'+route+'.js'),'utf8'),lessons);
    const tasks=lang=>data[route][lang].filter(row=>row.task).map(row=>row.task);
    assert.ok(tasks('ru').length);assert.deepEqual(tasks('ru'),tasks('kz'));
    for(const lang of ['ru','kz'])for(const row of data[route][lang].filter(r=>r.task)){
      const html=api.taskExamples(route,lang,row.task);
      assert.ok(html.includes(row.src)&&html.includes('<details')&&!html.includes('data-variant'));
      const step=row.title.match(/^(\d)\.(\d+)/);
      for(const v of lessons.window.LEARN_PAIRS[route][lang].variants)assert.ok((v.tasks||v.steps)[row.task-1]);
      if(!step)continue;
      assert.equal(+step[1],row.task);
      for(const v of lessons.window.LEARN_PAIRS[route][lang].variants){
        assert.ok(v.tasks[row.task-1].includes(step[0]),route+' '+v.title+' '+step[0]);
      }
    }
  }
  assert.equal(api.taskExamples('qa-27','ru',1),'');
  assert.match(api.taskExamples('qa-16','kz',1),/vip-kz\.png/);
  assert.match(api.taskExamples('qa-15','ru',3),/test-steps\.png/);
});

test('API examples distinguish the rejected write from the successful state read',()=>{
  const svg=name=>fs.readFileSync(path.join(root,'img/lessons/'+name+'-ru.svg'),'utf8');
  const quantity=svg('api-negative-quantity');
  for(const value of ['DELETE /cart','POST /cart/items','HTTP 400','INVALID_QUANTITY','GET /cart','HTTP 200','quantity = 2','Passed'])assert.ok(quantity.includes(value),value);
  assert.doesNotMatch(quantity,/items: \[\]|session\/reset/);
  for(const lang of ['ru','kz'])for(const key of ['src','mobile']){
    const image=n=>fs.readFileSync(path.join(root,data['qa-'+n][lang][0][key].split('?')[0]),'utf8');
    assert.match(image(11),/PATCH \/cart\/items\//);
    assert.match(image(11),/DELETE \/cart\/items\//);
    assert.doesNotMatch(image(11),/PATCH \/products|DELETE \/cart</);
    assert.match(image(12),/items\[1\]/);
    assert.match(image(13),/quantity = 2/);
    assert.match(image(16),/toHaveText/);
  }
  const ids=svg('api-ids');assert.ok(ids.includes('4-S-0'));assert.ok(ids.includes('DELETE /cart/items/4-S-0'));assert.ok(ids.includes('{{lineId}}'));
  assert.ok(svg('api-methods').includes('PATCH'));assert.ok(svg('api-tester').includes('Network'));
});

function harness(route='qa-4',lang='ru'){
  const nodes={};
  for(const key of ['count','title','caption','error','img','mobile','dialog','dialog-title','large','prev','next','open','zoom','close']){
    nodes[key]={textContent:'',hidden:true,handlers:{},addEventListener(event,fn){this.handlers[event]=fn;}};
  }
  nodes.dialog.showModal=function(){this.open=true;};nodes.dialog.close=function(){this.open=false;};
  const handlers={},gallery={querySelector:s=>nodes[s.slice(13,-1)],addEventListener:(e,fn)=>handlers[e]=fn};
  api.bind({querySelector:()=>gallery},route,lang);
  return {nodes,handlers};
}

test('arrows wrap in both directions and update the matching title, caption, alt and mobile source',()=>{
  const {nodes:n}=harness();n.next.handlers.click();const row=data['qa-4'].ru[1];
  assert.equal(n.count.textContent,'2 / 4');assert.equal(n.img.alt,row.alt);assert.equal(n.img.src,row.src);assert.equal(n.mobile.srcset,row.src);assert.equal(n.caption.textContent,row.caption);
  n.prev.handlers.click();assert.equal(n.mobile.srcset,data['qa-4'].ru[0].mobile);
  n.prev.handlers.click();assert.equal(n.count.textContent,'4 / 4');assert.equal(n.title.textContent,data['qa-4'].ru[3].title);
  n.next.handlers.click();assert.equal(n.count.textContent,'1 / 4');
});

test('keyboard navigation and the enlarged dialog stay on the same example without lesson rerendering',()=>{
  const {nodes:n,handlers}=harness('qa-2','kz');n.open.handlers.click();assert.equal(n.dialog.open,true);
  let prevented=false;handlers.keydown({key:'ArrowRight',preventDefault:()=>{prevented=true;}});
  assert.equal(prevented,true);assert.equal(n.large.src,data['qa-2'].kz[1].src);assert.equal(n['dialog-title'].textContent,data['qa-2'].kz[1].title);
  n.close.handlers.click();assert.equal(n.dialog.open,false);
  n.img.handlers.error();assert.equal(n.error.hidden,false);n.prev.handlers.click();assert.equal(n.error.hidden,true);
});

test('rendering has accessible native buttons and no automatic slide timer',()=>{
  const html=api.render('qa-1','ru');assert.match(html,/aria-live="polite"/);assert.match(html,/Предыдущая иллюстрация/);assert.match(html,/<picture>/);assert.match(html,/<dialog/);
  assert.equal(api.render('qa-27','ru'),'');assert.doesNotMatch(fs.readFileSync(path.join(root,'js/learn/illustration-gallery.js'),'utf8'),/setInterval|setTimeout/);
});
