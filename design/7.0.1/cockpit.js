function hqData(){
 const open=D.tasks.filter(t=>!t.archived&&!isDone(t));
 const order=(a,b)=>((a.due||'9999')+(a.dueTime||'23:59')).localeCompare((b.due||'9999')+(b.dueTime||'23:59'));
 const late=open.filter(isOverdue).sort(order),day=open.filter(t=>t.due===today()&&!isOverdue(t)).sort(order);
 const events=(D.routine||[]).filter(x=>!x.wake&&!x.disabled&&x.at>Date.now()).sort((a,b)=>a.at-b.at);
 return {late,day,events,open:open.sort(order)}
}
function hqClock(t=new Date()){return pad(t.getHours())+':'+pad(t.getMinutes())}
function hqDate(t=new Date()){return t.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}
function hqTaskTime(t){return (t.due&&t.due!==today()?t.due.slice(8)+'.'+t.due.slice(5,7)+'  ':'')+(t.dueTime||(!t.due?'Без срока':t.due===today()?'Сегодня':''))}
function hqHome(){
 const {late,day,events,open}=hqData(),view=pref493('hq-view','0'),agenda=view==='2';
 const b=(a,n)=>'<button data-a="'+a+'">'+n+'</button>';
 const nav=['Обзор','Задачи','Распорядок'].map((n,i)=>'<button data-a="hqview" data-id="'+i+'" aria-pressed="'+(view===String(i))+'">'+n+'</button>').join('');
 const rows=open.slice(0,view==='1'?24:7).map(t=>'<button class="hq-row" data-open="task" data-id="'+esc(t.id)+'"><i></i><b>'+esc(t.title)+'</b><span style="color:'+(isOverdue(t)?'#ff9985':'#c3ee88')+'">'+esc(hqTaskTime(t))+'</span></button>').join('');
 const ev=events.slice(0,agenda?14:6).map(x=>'<button class="hq-row" data-a="event51" data-id="'+esc(x.id)+'"><strong>'+hqClock(new Date(x.at))+'</strong><b>'+esc(x.title)+'</b><span>'+esc(ymd(new Date(x.at))===today()?'Сегодня':new Date(x.at).toLocaleDateString('ru-RU',{day:'numeric',month:'short'}))+'</span></button>').join('');
 return '<section class="hq-base"><div class="hq-caption">ШТАБ &nbsp; / &nbsp; '+esc(hqDate())+'</div><nav>'+nav+'</nav>'+
 '<button class="hq-hero" data-a="hqstart"><span>❯❯❯ &nbsp; '+esc(name624())+'</span><b>Начать доклад</b><em>▶</em></button>'+
 '<div class="hq-stats">'+[['Просрочено',late.length],['На сегодня',day.length],['В работе',open.length]].map(([k,n],i)=>'<button data-a="hqgroup" data-id="'+i+'"><span>'+k+'</span><b>'+n+'</b></button>').join('')+'</div>'+
 '<div class="hq-grid'+(agenda?' agenda':'')+'"><div class="hq-jobs"><h3>Задачи</h3>'+(rows||'<p>Открытых задач нет</p>')+b('hqall','Все задачи →')+'</div><div><h3>Распорядок дня</h3>'+(ev||'<p>Нет предстоящих событий</p>')+b('hqagenda','Открыть распорядок →')+'</div></div>'+
 '<div class="hq-pref">'+b('hqauto','Визуальный доклад после заставки · '+(pref493('hqstart','on')==='on'?'вкл':'выкл'))+b('hqclassic','Обычный экран')+'</div></section>'
}
function hqCmd(text){
 let q=normalize64(text);
 for(const n of ['сержант',normalize64(name624())])if(q.startsWith(n+' '))q=q.slice(n.length+1);
 return ({'пауза':'pause','останови':'pause','подробнее':'details','открой задачу':'details','следующая задача':'next','следующая':'next','дальше':'next','продолжай':'resume','продолжить':'resume','завершить доклад':'end','заверши доклад':'end','конец доклада':'end'})[q]||'';
}
let hqActive=null;
function hqStart(greet=false,first=0){
 if(hqActive||guarded493()||SEC.decoy||document.hidden||SHEETS.length||voice495||taskListening623)return;
 const root=openSheet('<div class="hq-report"><header><b>❯❯❯ &nbsp; ШТАБ</b><span class="hq-who"></span><button data-r="end" aria-label="Завершить доклад">✕</button></header><nav></nav><section></section><div class="hq-state" role="status"></div><footer><button data-r="toggle"></button><button data-r="details">Подробнее</button><button data-r="next">Дальше →</button><button data-r="mic">Вкл. микрофон</button></footer></div>',{onClose:dispose});
 root.classList.add('hq-shell');root.parentElement.classList.add('hq-cover');
 const box=root.firstElementChild,find=q=>box.querySelector(q),area=find('section'),info=find('.hq-state'),bar=find('nav'),toggle=find('[data-r=toggle]'),micButton=find('[data-r=mic]');
 const pages=['Время','Просрочено','Сегодня','Далее'];
 const nativeMic=phone495&&!!NP('Brain');
 let page=first,rows=[],cur=0,elapsed=0,limit=0,stamp=performance.now(),paused=false,closed=false,editing=false,voice=false,waiting=false,bad=0,audio=null,seq=0,nowPlaying=false,interval,listenTimer;
 const cleanupWake=wake64Stop().catch(()=>{});
 hush500();hqActive={quit:exit};
 const top=()=>SHEETS.length&&SHEETS[SHEETS.length-1].ov===root.parentElement;
 const safe=()=>!closed&&root.isConnected&&!guarded493()&&!document.hidden&&!SEC.decoy;
 find('.hq-who').textContent=name624();
 bar.innerHTML=pages.map((t,i)=>'<button data-r="p'+i+'">'+t+'</button>').join('');
 micButton.hidden=!nativeMic;
 function killAudio(){seq++;if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null}nowPlaying=false}
 function stopMic(){voice=false;clearTimeout(listenTimer);if(waiting)NP('Brain')?.cancel().catch(()=>{});micButton.textContent="Вкл. микрофон";micButton.setAttribute('aria-pressed','false')}
 function dispose(){if(closed)return;closed=true;killAudio();stopMic();clearInterval(interval);document.removeEventListener("visibilitychange",hide);if(hqActive?.remind&&!guarded493())setTimeout(backupReminder,500);hqActive=null}
 function exit(){if(top())closeSheet();else dispose()}
 function hide(){if(document.hidden){pause();stopMic()}}
 document.addEventListener('visibilitychange',hide);
 function sayError(){info.textContent='Звук недоступен. Доклад продолжается на экране.'}
 async function speak(keys){
  killAudio();const n=seq;
  if(!keys.length||!sound500.enabled||!sound500.level)return;
  try{
   await cleanupWake;await load500;
   if(!safe()||n!==seq||!top())return;
   await prime64(keys);
   if(!safe()||n!==seq||!top())return;
   const data=audio51(keys);if(!data)throw Error();
   const a=audio=new Audio('data:audio/wav;base64,'+data);
   a.volume=sound500.level/100;
   const seconds=(data.length*.75-44)/48000;
   limit=Math.max(limit,seconds+1);
   a.onerror=()=>{if(n===seq){nowPlaying=false;sayError()}};a.onended=()=>{if(n===seq)nowPlaying=false};
   if(!paused){nowPlaying=true;await a.play()}
  }catch(e){if(safe()&&n===seq&&!paused){nowPlaying=false;sayError()}}
 }
 function pause(){
  paused=true;if(audio&&!audio.ended)audio.pause();toggle.textContent='Продолжить'
 }
 function resume(){
  if(!safe()||editing||!top())return;
  stamp=performance.now();paused=false;toggle.textContent='Пауза';
  if(audio&&!audio.ended&&audio.paused){nowPlaying=true;audio.play().catch(()=>{nowPlaying=false;sayError()})}
 }
 function commands(){
  info.textContent=voice?'Слушаю · Пауза · Подробнее · Следующая задача · Продолжай · Завершить доклад':page===1||page===2?'Нажмите на задачу, чтобы изменить срок или статус.':'Можно поставить на паузу или выбрать раздел.'
 }
 function paintClock(){
  const time=new Date(),date=find('.hq-date');
  if(!date)return;
  date.textContent=hqDate(time);
  find('.hq-hour').textContent=hqClock(time);
  find('.hq-sec').textContent=pad(time.getSeconds());
  const hands=find('.hq-face').children;
  [time.getHours()*30+time.getMinutes()*.5,time.getMinutes()*6+time.getSeconds()*.1,time.getSeconds()*6].forEach((a,i)=>hands[i].style.transform='rotate('+a+'deg)')
 }
 function countWords(){
  const num=rows.length,k=(page===1?'lateCount':'count')+num;
  if(!num)return [page===1?'extra1':'extra0'];
  return voice64Index[k]?[k]:[page===1?'late':'tasks',...num51(num)]
 }
 function list(){
  const left=Math.floor(cur/4)*4;
  area.innerHTML='<div class="hq-num"><strong>'+pages[page]+'</strong><b>'+rows.length+'</b><span>'+plural(rows.length,'задача','задачи','задач')+'</span><small>'+(rows.length?'Позиция '+(cur+1)+' из '+rows.length:'')+'</small></div><div class="hq-lines">'+(rows.slice(left,left+4).map((t,j)=>'<button data-r="row'+(j+left)+'" aria-current="'+(j+left===cur)+'"><span>'+pad(j+left+1)+'</span><b>'+esc(t.title)+'</b><em>'+esc(hqTaskTime(t))+'</em><small>'+esc(t.note|| (t.assignees||[]).map(x=>x.name).join(', ')||'Открыть карточку')+'</small></button>').join('')||'<h2>'+(page===1?'Просроченных задач нет':'На сегодня задач нет')+'</h2>')+'</div>';

 }
 function scene(p){
  page=p;cur=0;elapsed=0;stamp=performance.now();rows=[];paused=false;toggle.textContent='Пауза';
  const d=hqData(),now=new Date();let keys=[];area.scrollTop=0;
  box.dataset.scene=page;[...bar.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)));
  find('[data-r=next]').textContent=page===3?'Завершить':'Дальше →';
  if(page===0){
   const h=now.getHours();keys=[...(greet?['intro'+(h<5?3:h<12?0:h<18?1:h<23?2:3),'_']:[]),...date51(now),'_',...time51(now)];greet=false;limit=8;
   area.innerHTML='<div class="hq-digital"><span>МЕСТНОЕ ВРЕМЯ</span><div><b class="hq-hour"></b><em class="hq-sec"></em></div><strong class="hq-date"></strong></div><div class="hq-face"><i></i><i></i><i></i></div>';paintClock()
  }else if(page===1||page===2){
   rows=page===1?d.late:d.day;list();keys=countWords();limit=rows.length?Math.max(5,rows.length*3.25):3.2;
  }else{
   const ev=d.events[0],mins=ev?Math.max(1,Math.ceil((ev.at-Date.now())/60000)):0;
   let label=ev?hqClock(new Date(ev.at)):'Свободно';
   const meet=ev&&(ev.meeting||/совещани/i.test(ev.title));
   keys=!ev?['none']:meet&&voice64Index['meetingIn'+mins]?['meetingIn'+mins]:mins>999?[]:[meet?'meetIn':'event',...num51(mins,true),ending51(mins,'min1','min2','min')];
   limit=6;
   area.innerHTML='<div class="hq-digital"><span>БЛИЖАЙШЕЕ СОБЫТИЕ</span><h1>'+label+'</h1><strong>'+esc(ev?.title||'Событий нет')+'</strong><p>'+esc(ev?hqDate(new Date(ev.at)):'')+'</p></div>'+(ev?'<div class="hq-ring"><b>'+ (mins>=60?Math.floor(mins/60)+':'+pad(mins%60):mins)+'</b>'+(mins>=60?'ч : мин':'минут до начала')+'</div>':'')
  }
  find('[data-r=details]').hidden=!rows.length;commands();speak(keys)
 }
 function advance(){
  if(cur+1<rows.length){cur++;elapsed=cur*limit/rows.length;list();stamp=performance.now()}
  else if(page===3)exit();else scene(page+1)
 }
 function details(index=cur){
  if(editing||!rows[index]||!safe()||!top())return;
  const before=paused;pause();
  if(index!==cur){cur=index;elapsed=cur*limit/rows.length;list()}
  const id=rows[cur].id,t=D.tasks.find(x=>x.id===id);if(!t)return;
  editing=true;if(waiting)NP('Brain')?.cancel().catch(()=>{});let changed=false;
  const dlg=openSheet(head('Задача · Штаб')+'<div class="sh-b hq-edit"><h3>'+esc(t.title)+'</h3><p>'+esc(t.note||'')+'</p><div>'+esc((t.assignees||[]).map(x=>x.name).join(', '))+'</div><label>Срок<input type="date" value="'+esc(t.due||'')+'"></label><label>Время<input type="time" value="'+esc(t.dueTime||'')+'"></label><div class="btn-row"><button class="btn" data-tom>На завтра</button><button class="btn" data-save>Сохранить срок</button></div><p role="status"></p><button class="btn primary" data-done>Отметить выполненной</button></div>',{small:true,onClose:()=>{
   editing=false;if(!safe()||!top())return;
   if(changed){
    const d=hqData(),arr=page===1?d.late:d.day;
    const pos=arr.findIndex(x=>x.id===id),gone=pos===-1;
    const fraction=rows.length?elapsed*rows.length/limit-cur:0;
    rows=arr;cur=Math.max(0,Math.min(gone?cur:pos,arr.length-1));
    limit=arr.length?Math.max(5,arr.length*3.25):2;
    elapsed=arr.length?(cur+(gone?0:Math.max(0,fraction)))*limit/arr.length:0;
    killAudio();list();find('[data-r=details]').hidden=!rows.length;
   }
   if(!before)resume();commands()
  }});
  const date=$('input[type=date]',dlg),time=$('input[type=time]',dlg),msg=$('[role=status]',dlg);
  $('[data-tom]',dlg).onclick=()=>date.value=addDays(today(),1);
  async function save(done){
   if(!safe()||!dlg.isConnected||SHEETS[SHEETS.length-1]?.ov!==dlg.parentElement)return;
   const goal=tSt().find(x=>tDone(x.id));
   if(done&&!goal){msg.textContent='Добавьте статус выполнения в настройках.';return}
   if(!done&&!date.value){msg.textContent='Укажите дату.';return}
   const x=D.tasks.find(t=>t.id===id);
   if(!x||x!==t||x.archived||isDone(x)){msg.textContent='Запись изменилась. Откройте её заново.';return}
   const ok=commit(()=>{if(done)setOverall(x,goal.id);else{
    if((x.due!==date.value||x.dueTime!==time.value)&&x.remindAt){const dt=Date.parse(date.value+'T'+(time.value||'09:00'))-Date.parse(x.due+'T'+(x.dueTime||'09:00'));const nt=new Date(Date.parse(x.remindAt)+dt);if(Number.isFinite(+nt))x.remindAt=ymd(nt)+'T'+hqClock(nt)}
    x.due=date.value;x.dueTime=time.value;x.updatedAt=Date.now()
   }});
   if(!ok)return;
   changed=true;
   if(await LAST_COMMIT_RESULT){if(dlg.isConnected&&SHEETS[SHEETS.length-1]?.ov===dlg.parentElement)closeSheet()}
   else{changed=false;msg.textContent='Сохранение не удалось'}
  }
  $('[data-save]',dlg).onclick=()=>save(false);$('[data-done]',dlg).onclick=()=>save(true)
 }
 function dispatch(a){
  if(!safe()||!top()||editing)return;
  if(a==='end')exit();
  else if(a==='pause'||a==='toggle'&&!paused)pause();
  else if(a==='resume'||a==='toggle')resume();
  else if(a==='details')details();
  else if(a==='next')advance();
  else if(/^p[0-3]$/.test(a))scene(+a.slice(1));
  else if(/^row\d+$/.test(a))details(+a.slice(3));
  else if(a==='mic')enableMic()
 }
 async function listen(){
  if(!voice||closed)return;
  if(!safe()){stopMic();return}
  if(!waiting&&top()&&!editing){
   try{
    waiting=true;
    const r=await NP('Brain').listen();
    bad=0;
    if(voice&&safe()&&top()&&!editing)dispatch(hqCmd(r.text))
   }catch(e){
    if(voice&&!editing&&!/речь не распознана/i.test(String(e?.message))&&++bad>=3){stopMic();info.textContent='Микрофон недоступен. Проверьте Vosk и разрешения.'}
   }finally{waiting=false}
  }
  if(voice&&!closed)listenTimer=setTimeout(listen,280)
 }
 async function enableMic(){
  if(voice){stopMic();commands();return}
  if(!nativeMic||waiting||micButton.disabled)return;micButton.disabled=true;
  try{
   await cleanupWake;
   const stat=await NP('Brain').status();
   if(!stat.ru||!stat.nativeOk)throw Error();
   if(!safe()||!top())return;
   voice=true;bad=0;micButton.textContent='Микрофон вкл';micButton.setAttribute('aria-pressed','true');commands();listen()
  }catch(e){info.textContent='Для команд нужен Vosk. Проверьте модели и разрешение микрофона.'}finally{micButton.disabled=false}
 }
 box.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b)dispatch(b.dataset.r)});
 scene(first);
 interval=setInterval(()=>{
  if(!root.isConnected){dispose();return}
  if(!safe()){pause();if(voice)stopMic();return}
  paintClock();
  const t=performance.now(),dt=(t-stamp)/1000;stamp=t;
  if(paused||editing||!top())return;
  elapsed+=Math.min(.5,dt);
  if(elapsed>=limit&&(!nowPlaying||elapsed>limit+5)){if(page===3)exit();else scene(page+1);return}
  const index=Math.min(rows.length-1,Math.floor(elapsed*rows.length/limit));
  if(rows.length&&cur!==index){cur=index;list()}
 },150)
}
