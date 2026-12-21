const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Synthetic profiles and fixtures only. Never store real mentor content in this repository.
function panel(role, data, status = 200) {
  let requests = 0;
  const slot = {isConnected:true, innerHTML:'', querySelector:()=>({addEventListener(){}})};
  const context = {
    window: {}, location:{search:''}, URLSearchParams,
    localStorage: {getItem:k=>k==='qc_api_profile'?JSON.stringify({role,mentorKey:'qm-demo-'+'0'.repeat(32)}):null},
    fetch: async()=> { requests++; return {status, json:async()=>data}; }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/mentor-answers.js'),'utf8'),context);
  return {
    async render(n,variant) {
      context.window.LEARN_MENTOR.mount({querySelector:()=>slot},'qa-'+n,variant);
      await new Promise(resolve=>setImmediate(resolve));
      return slot.innerHTML;
    },
    requests:()=>requests
  };
}
test('students do not load the panel and denied requests never display the payload', async()=>{
  const s = panel('student',{});
  assert.equal(await s.render(17,1),'');
  assert.equal(s.requests(),0);
  const denied = panel('admin',{variants:{1:{area:'private-fixture'}}},403);
  assert.doesNotMatch(await denied.render(18,1),/private-fixture/);
});
test('standard and extended test reviews preserve code, case and per-variant notes', async()=>{
  const a = {tc:'TC-X',title:'Example',severity:'Low',test:'check("<")'};
  const view = panel('admin',{tasks:['one','two','three'],case:{title:'sample case',give:[],good:[]},
    variants:{1:a,2:{...a,taskNotes:['trace','compare','repeat'],testLabel:'fixture suite'}}});
  const first = await view.render(15,1);
  assert.match(first,/TC-X/);
  assert.match(first,/bug01\.spec\.js/);
  const second = await view.render(17,2);
  for(const text of ['fixture suite','trace','compare','repeat','sample case','&lt;']) assert.ok(second.includes(text));
  assert.doesNotMatch(second,/Пример заголовка/);
});
test('plan reviews have independent examples without synthetic bugs or tests', async()=>{
  const view = panel('admin',{tasks:['one','two','three'],oral:[['question','answer']],
    variants:{1:{rows:[['A','note A']]},2:{rows:[['B','note B']]}}});
  assert.match(await view.render(18,1),/note A/);
  const html = await view.render(18,2);
  assert.match(html,/note B/);
  assert.match(html,/answer/);
  assert.doesNotMatch(html,/note A|Баг варианта|Severity|spec\.js|Кейс пары|undefined/);
  assert.equal(view.requests(),1);
});
