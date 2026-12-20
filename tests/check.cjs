process.env.TZ="UTC";
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8'),src=read('app.js');
for(const f of ['app.js','sw.js','premium-ui.js'])new vm.Script(read(f));
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start+1);assert(start>=0&&end>start,a);return src.slice(start,end);}
const test=part('function key493','function input493')+part('function alarm493','const seen493')+part('function syncView493','async function poll493')+part('async function quickAdd','async function handle')+part('async function encStr','function pinRec()');
const testFn=new Function('assert','return (async()=>{'+test+String.raw`
const parseD=s=>new Date(s+'T00:00:00'),ymd=d=>d.toISOString().slice(0,10),addDays=(s,n)=>ymd(new Date(+parseD(s)+86400000*n));
const document={},isDone=t=>t.status==='done',D={tasks:[]},SHEETS=[],SETTING_INPUTS=new Map(),tSt=()=>[{id:'new'}],firstT=()=>'new',uid=()=>'A';
let LAST_COMMIT_RESULT,STORAGE_READONLY=false,STORAGE_OK=true,PENDING_WRITES=0,mode=0;
function commit(fn){if(!mode)return false;LAST_COMMIT_RESULT=Promise.resolve(mode===2);if(mode===2)fn();return true;}
const lanReady=()=>true,setOverall=(t,status)=>t.status=status;
const el={value:'Test',focus(){}},$=()=>el,log=[],toast=x=>log.push(x);
for(mode of [0,1]){await quickAdd();assert.equal(log.length,0);}
mode=2;await quickAdd();assert.equal(log.length,1);el.value='';D.tasks=[];
assert.equal(['KeyG','KeyH','KeyB','KeyD','KeyT','KeyN'].map((k,i)=>key493(k,'ru',!i,false)).join(''),'Привет');
assert.equal(key493('KeyQ','en',true,true),'q');
assert.equal(key493('Backquote','ru',false,false),'ё');
assert.equal(key493('Digit3','ru',true,false),'№');
const t={due:'2026-03-05',remind:1};assert.equal(alarm493(t),Date.parse('2026-03-04T09:00'));
t.remindAt='2026-03-03T11:30';assert.equal(alarm493(t),Date.parse(t.remindAt));
t.archived=true;assert.equal(alarm493(t),0);
const s={versions:new Map(),seq:0,done:new Map()},msg={rid:'a'.repeat(32),kind:'request',edit:{id:null,title:'Задача',note:'',priority:'mid',due:'',remindAt:'',status:'new'}};
const created=await respond493(s,msg);assert.equal(created.saved,'A');
await respond493(s,msg);assert.equal(D.tasks.length,1);
msg.edit.id='A';msg.edit.rev=created.rows[0].rev;msg.edit.title='Телефон';msg.rid='b'.repeat(32);
assert.equal((await respond493(s,msg)).saved,'A');assert.equal(D.tasks[0].title,'Телефон');
D.tasks[0].title='ТВ';msg.rid='c'.repeat(32);assert.equal((await respond493(s,msg)).error,'conflict');assert.equal(D.tasks[0].title,'ТВ');
msg.edit.id=null;msg.rid='d'.repeat(32);msg.edit.due='2026-02-31';assert.equal((await respond493(s,msg)).error,'invalid');
const b64e=a=>Buffer.from(a).toString('base64'),b64d=s=>Buffer.from(s,'base64');
assert.equal(key493('Backquote','ru',true,false),'Ё');
assert.equal(key493('KeyA','ru',false,true),'Ф');
const toTrash=(kind,t)=>{assert.equal(kind,'task');D.tasks=D.tasks.filter(x=>x.id!==t.id)};
const del={kind:'request',rid:'1'.repeat(32),edit:{remove:true,id:'A',rev:syncView493(s)[0].rev}};
assert.equal((await respond493(s,del)).saved,'A');assert.equal(D.tasks.length,0);
D.boards=[{id:'b',cols:[{id:'z'}]}];D.bcards=[{id:'card',board:'b',col:'y'}];
const move={kind:'request',rid:'2'.repeat(32),move:{id:'card',board:'b',from:'y',to:'z'},boards:true};
assert.equal((await respond493(s,move)).boards[0].cards[0].col,'z');
const upload={kind:'request',rid:'3'.repeat(32),chunk:{id:'5'.repeat(32),total:2,i:0,data:b64e('пере')}};
await respond493(s,upload);await respond493(s,upload);
upload.rid='4'.repeat(32);upload.chunk.i=1;upload.chunk.data=b64e('нос');await respond493(s,upload);
assert.equal(await s.received.text(),'перенос');
const k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
assert.equal(await decStr(k,await encStr(k,'Тест')),'Тест');
`+'})()');
assert(src.includes("e.target.id==='ext-import'"));
testFn(assert).then(()=>console.log('SKiPP checks passed')).catch(e=>{console.error(e);process.exitCode=1;});
