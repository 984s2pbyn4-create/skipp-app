import {gcm} from '@noble/ciphers/aes';
const $=q=>document.querySelector(q), rows=new Map();
const inApp=window.parent!==window&&location.pathname.endsWith('/remote495.html');
const waiting=new Map();
function parentTransfer(payload,signal){
  return new Promise((resolve,reject)=>{
    const id=crypto.getRandomValues(new Uint32Array(4)).join('-');
    const cancel=()=>{waiting.delete(id);reject(Error());};
    signal.addEventListener('abort',cancel,{once:true});
    waiting.set(id,value=>{signal.removeEventListener('abort',cancel);waiting.delete(id);value?resolve(JSON.parse(value)):reject(Error());});
    parent.postMessage({type:'send495',payload,id},location.origin);
  });
}
if(inApp){
  let started=false;
  window.addEventListener('message',e=>{
    if(e.source!==parent||e.origin!==location.origin)return;
    const m=e.data;
    if(m?.type==='key495'&&!started){started=true;startPhone(m.secret);}
    if(m?.type==='reply495')waiting.get(m.id)?.(m.payload);
  });
}else startPhone(location.hash.slice(1));
function startPhone(key){

if(!/^[a-f0-9]{64}$/.test(key)){$('#status').textContent='Отсканируйте QR-код заново';throw Error();}
if(!inApp)history.replaceState(null,'','/');
const bytes=Uint8Array.from(key.match(/../g),v=>parseInt(v,16));
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const id=()=>Array.from(random(16),x=>x.toString(16).padStart(2,'0')).join('');
function encode(a){let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);}
const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
let states=[],draft=null,pending=null,busy=false;
let boards=[],shown='',uploading=false;
const section=()=>$('#section').value;
const now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset());$('#day').value=now.toISOString().slice(0,10);
$('#day').onchange=()=>draw();
$('#section').onchange=()=>{draw();poll();};
function drawBoards(){
  const stamp=JSON.stringify(boards);
  if(stamp===shown||$('#boards').contains(document.activeElement))return;
  shown=stamp;
  const root=$('#boards');root.textContent=boards.length?'':'Нет обычных досок';
  for(const board of boards){
    const h=document.createElement('h2');h.textContent=board.title;root.append(h);
    for(const card of board.cards){
      const label=document.createElement('label'),sel=document.createElement('select');
      label.textContent=card.title;label.append(sel);root.append(label);
      for(const col of board.cols)sel.add(new Option(col.title,col.id));
      sel.value=card.col;
      sel.onchange=()=>{
        if(pending){sel.value=card.col;return;}
        pending={rid:id(),move:{board:board.id,id:card.id,from:card.col,to:sel.value}};
        sel.disabled=true;shown='';poll();
      };
    }
  }
}
function draw(){
  if(draft)return;
  const mode=section();
  $('#boards').hidden=mode!=='boards';$('#transfer').hidden=mode!=='file';$('#day').hidden=mode!=='cal';
  $('#tasks').hidden=['file','boards'].includes(mode);
  if(mode==='boards'){drawBoards();return;}
  if(mode==='file')return;
  const list=$('#list'),q=$('#find').value.toLowerCase();list.textContent='';
  for(const t of rows.values()){
    if(mode==='cal'&&t.due!==$('#day').value||mode==='mine'&&t.names.length||mode==='orders'&&!t.names.length)continue;
    const text=t.title+'\n'+[t.due,states.find(x=>x.id===t.status)?.name,...t.names].filter(Boolean).join(' · ');
    if(!text.toLowerCase().includes(q))continue;
    const b=document.createElement('button');b.textContent=text;b.onclick=()=>{if(!pending)openTask(t);};list.append(b);
  }
  if(!list.children.length)list.textContent='Нет задач';
}
function openTask(t){
  if(pending)return;$('#remove').hidden=!t.id;draft=t;$('main').hidden=true;$('form').hidden=false;
  $('#state').textContent='';for(const s of states)$('#state').add(new Option(s.name,s.id));
  for(const k of ['title','note','due','priority','remindAt'])$('#'+k).value=t[k]||'';
  $('#state').value=t.status;$('#error').textContent='';$('#copy').hidden=true;
}
function closeTask(){draft=null;$('form').hidden=true;$('main').hidden=false;draw();}
$('#cancel').onclick=closeTask;
$('#new').onclick=()=>openTask({id:null,status:states[0].id,priority:'mid',due:section()==='cal'?$('#day').value:''});
$('#find').oninput=draw;
function submit(copy){
  if(pending||!$('form').reportValidity())return;
  const edit={id:copy?null:draft.id,rev:draft.rev,status:$('#state').value};
  for(const k of ['title','note','due','priority','remindAt'])edit[k]=$('#'+k).value;
  pending={edit,rid:id()};for(const e of $('form').elements)e.disabled=true;
  $('#error').textContent='Ждём подтверждения от ТВ…';poll();
}
$('form').onsubmit=e=>{e.preventDefault();submit(false);};
$('#copy').onclick=()=>submit(true);
$('#remove').onclick=()=>{
  if(pending||!draft.id||!confirm('Переместить «'+draft.title+'» в корзину на ТВ?'))return;
  pending={rid:id(),edit:{id:draft.id,rev:draft.rev,remove:true}};
  for(const e of $('form').elements)e.disabled=true;
  poll();
};
async function exchange(msg,signal){
  const iv=random(12),ct=gcm(bytes,iv).encrypt(new TextEncoder().encode(JSON.stringify(msg)));
  let env;
  if(inApp)env=await parentTransfer(JSON.stringify({iv:encode(iv),ct:encode(ct)}),signal);
  else {
  const res=await fetch('/exchange',{method:'POST',headers:{'X-Skipp':'1'},body:JSON.stringify({iv:encode(iv),ct:encode(ct)}),signal});
  if(!res.ok)throw Error();
  env=await res.json();
  }
  const result=JSON.parse(new TextDecoder().decode(gcm(bytes,decode(env.iv)).decrypt(decode(env.ct))));
  if(result.rid!==msg.rid||result.kind!=='reply')throw Error();
  return result;
}
$('#upload').onclick=async()=>{
  const file=$('#file').files[0],out=$('#progress');
  if(!file||!file.size||file.size>16777216){out.textContent='Выберите файл JSON до 16 МБ';return;}
  if(pending||uploading)return;
  uploading=true;$('#upload').disabled=$('#section').disabled=true;
  try{
    const raw=new Uint8Array(await file.arrayBuffer()),size=98304,total=Math.ceil(raw.length/size),session=id();
    const d=JSON.parse(new TextDecoder().decode(raw));
    if(!Array.isArray(d?.tasks)&&d?.skipp!=='enc1'){out.textContent='Выберите обычную резервную копию СКиПП';return;}
    for(let i=0;i<total;i++){
      const msg={rid:id(),kind:'request',chunk:{id:session,total,i,data:encode(raw.subarray(i*size,(i+1)*size))}};
      let reply;
      for(let retry=0;retry<3&&!reply;retry++){
        const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),16000);
        try{reply=await exchange(msg,ctl.signal);}catch(_){}finally{clearTimeout(timer);}
      }
      if(!reply)throw Error();
      if(reply.error){out.textContent=reply.error==='waiting'?'На телевизоре уже ожидает файл':'ТВ не принял файл. Повторите позже';return;}
      out.textContent='Передано '+Math.round(100*(i+1)/total)+'%';
    }
    out.textContent='Файл передан. Нажмите «Принять файл» на ТВ и подтвердите импорт.';
  }catch(_){out.textContent='Проверьте файл JSON и подключение к ТВ';}
  finally{uploading=false;$('#upload').disabled=$('#section').disabled=false;}
};
async function poll(){
  if(busy||uploading)return;busy=true;
  const send=pending, rid=send?.rid||id(), ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),16000);
  try{
    const msg={rid,kind:'request',move:send?.move,boards:section()==='boards',edit:send?.edit,known:rows.size>800?{}:Object.fromEntries(Array.from(rows,([k,t])=>[k,t.rev]))};
    const data=await exchange(msg,ctl.signal);
    if(data.boards)boards=data.boards;
    if(data.error==='busy'){$('#status').textContent='Закройте диалог на ТВ. Повторяем…';return;}
    if(data.ids){
      const ids=new Set(data.ids);for(const k of rows.keys())if(!ids.has(k))rows.delete(k);
      for(const row of data.rows)rows.set(row.id,row);
      states=data.states;$('#new').disabled=!states.length;
    }
    if(send?.move){
      pending=null;shown='';
      if(data.error)alert('Карточка изменилась на ТВ. Проверьте столбец.');
    }else if(send){
      pending=null;for(const e of $('form').elements)e.disabled=false;
      if(data.saved)closeTask();
      else if(data.error==='conflict'){
        $('#error').textContent='На ТВ карточка изменилась или удалена. Ваша версия осталась в форме.\nНа ТВ · '+(rows.get(draft.id)?.title||'нет карточки');
        $('#copy').hidden=false;
      }else $('#error').textContent='Проверьте поля и статус задачи';
    }
    $('#status').textContent=(data.saved?'Сохранено':'Связь с ТВ')+' · '+new Date().toLocaleTimeString();draw();
  }catch(_){$('#status').textContent='Нет ответа ТВ. Повторяем подключение…';}
  finally{clearTimeout(timer);busy=false;}
}
setInterval(poll,2600);poll();

}
