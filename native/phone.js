import {gcm} from '@noble/ciphers/aes';
const $=q=>document.querySelector(q), rows=new Map();
const key=location.hash.slice(1);
if(!/^[a-f0-9]{64}$/.test(key)){$('#status').textContent='Отсканируйте QR-код заново';throw Error();}
history.replaceState(null,'','/');
const bytes=Uint8Array.from(key.match(/../g),v=>parseInt(v,16));
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const id=()=>Array.from(random(16),x=>x.toString(16).padStart(2,'0')).join('');
function encode(a){let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);}
const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
let states=[],draft=null,pending=null,busy=false;
function draw(){
  if(draft)return;
  const list=$('#list'),q=$('#find').value.toLowerCase();list.textContent='';
  for(const t of rows.values()){
    const text=t.title+'\n'+[t.due,states.find(x=>x.id===t.status)?.name,...t.names].filter(Boolean).join(' · ');
    if(!text.toLowerCase().includes(q))continue;
    const b=document.createElement('button');b.textContent=text;b.onclick=()=>openTask(t);list.append(b);
  }
  if(!list.children.length)list.textContent='Нет задач';
}
function openTask(t){
  draft=t;$('main').hidden=true;$('form').hidden=false;
  $('#state').textContent='';for(const s of states)$('#state').add(new Option(s.name,s.id));
  for(const k of ['title','note','due','priority','remindAt'])$('#'+k).value=t[k]||'';
  $('#state').value=t.status;$('#error').textContent='';$('#copy').hidden=true;
}
function closeTask(){draft=null;$('form').hidden=true;$('main').hidden=false;draw();}
$('#cancel').onclick=closeTask;
$('#new').onclick=()=>openTask({id:null,status:states[0].id,priority:'mid'});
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
async function poll(){
  if(busy)return;busy=true;
  const send=pending, rid=send?.rid||id(), ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),16000);
  try{
    const msg={rid,kind:'request',edit:send?.edit,known:rows.size>800?{}:Object.fromEntries(Array.from(rows,([k,t])=>[k,t.rev]))};
    const iv=random(12),ct=gcm(bytes,iv).encrypt(new TextEncoder().encode(JSON.stringify(msg)));
    const res=await fetch('/exchange',{method:'POST',headers:{'X-Skipp':'1'},body:JSON.stringify({iv:encode(iv),ct:encode(ct)}),signal:ctl.signal});
    if(!res.ok)throw Error();
    const env=await res.json();
    const data=JSON.parse(new TextDecoder().decode(gcm(bytes,decode(env.iv)).decrypt(decode(env.ct))));
    if(data.rid!==rid||data.kind!=='reply')throw Error();
    if(data.error==='busy'){$('#status').textContent='Закройте диалог на ТВ. Повторяем…';return;}
    if(data.ids){
      const ids=new Set(data.ids);for(const k of rows.keys())if(!ids.has(k))rows.delete(k);
      for(const row of data.rows)rows.set(row.id,row);
      states=data.states;$('#new').disabled=!states.length;
    }
    if(send){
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
