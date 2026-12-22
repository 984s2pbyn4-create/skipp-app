const vm=require('vm'),fs=require('fs');
let el={addEventListener(){},matches(){return false},classList:{contains(){return false}},getAttribute(){return null},style:{}};
let document={...el,baseURI:'https://localhost/',body:el,documentElement:el,querySelector(q){return q==='.lock-screen'?null:el},querySelectorAll(){return []},createElement(){return el}};
let ctx={document,console,navigator:{},location:{protocol:'https:'},URL,localStorage:{getItem(){return null},setItem(){},removeItem(){}},sessionStorage:{getItem(){return null}},setTimeout(){},setInterval(){},clearTimeout(){},addEventListener(){},crypto,matchMedia(){return {matches:false,addEventListener(){}}},performance,TextEncoder,TextDecoder,Intl,structuredClone};
ctx.window=ctx;
let source=fs.readFileSync('app.js','utf8').split('startApp().catch(err')[0];
vm.runInNewContext(source+`
if(!topHtml().includes('alerts493')||!viewDash().includes('data-counts'))throw Error('missing');
if(!viewBackup2().includes('ext-import'))throw Error();
console.log('Rendered dashboard, header and backup');
})();`,ctx);
vm.runInNewContext(source+`
phone495=true;
if(!button495().includes('M6 22h20M6 29h20M6 36h20'))throw Error('rank');
for(const [v,k] of [['Сержант, зачитай сводку','brief'],['Перенеси задачу купить бумагу на пятницу','move'],['Задачи','unknown'],['Покажи просроченные указания','overdue'],['Что у меня на завтра?','day'],['Открой календарь','tab'],['Покажи задачи Иванова','find']]){
 if(command495(v).type!==k)throw Error(v);
}
if(!run495('Зачитай сводку').includes('В работе'))throw Error('summary');
let capture;
openTaskForm=(t,o)=>capture=t||o.task;
run495('Создай задачу купить бумагу на завтра в десять утра');
if(capture.due!==addDays(today(),1)||capture.dueTime!=='10:00'||!capture.title.includes('бумагу'))throw Error(JSON.stringify(capture));
D.tasks=[{title:'Купить бумагу',status:firstT(),id:'A'}];
run495('Перенеси задачу купить бумагу на пятницу');
if(!capture.due||parseD(capture.due).getDay()!==5||D.tasks[0].due)throw Error('reschedule');
for(const [text,kind] of [['Заверши задачу купить бумагу','finish'],['Открой уведомления','alerts'],['Удали задачу купить бумагу','edit'],['Открой настройки','settings']])if(command495(text).type!==kind)throw Error(text);
if(answer500('Открой календарь','')!=='calendar')throw Error('voice pack');
if(!matches51(D.tasks,'бумагу',isDone).length||isDone(D.tasks[0]))throw Error('premature completion');
const now51=new Date(2026,1,1,17,30);
for(const [phrase,delta] of [['разбуди в 6 часов 00 минут',750],['напомни через десять минут о докладе',10],['разбуди в двадцать один час',210],['напомни через 2 часа о совещании',120]]){
  const alarm=parseAlarm51(phrase,now51);
  if(!alarm||alarm.at-Number(now51)!==delta*60000)throw Error(phrase);
}
for(const [phrase,kind] of [['Сержант, беспилотная опасность!','drone'],['ракетная опасность','rocket']])if(command495(phrase).kind!==kind)throw Error(phrase);
if(parseAlarm51('разбуди в 25:45',now51)||command495('отбой ракетной опасности').type==='danger')throw Error('false alarm');
if(date51(new Date(2026,11,31)).join()!=='today,30,d1,m12'||num51(221,true).join()!=='200,20,f1')throw Error('voice numbers');
const peer=clone(D);peer.tasks=[{id:'B',title:'ТВ',status:firstT(),updatedAt:Date.now()}];
if(merge51(D,peer,'today').tasks.length!==2||merge51(D,peer,'full').tasks[0].id!=='B'||D.tasks[0].id!=='A')throw Error('transfer');
for(const [phrase,kind] of [['Сержант, когда подъём?','wakeTime'],['Останови будильник','stopAlarm'],['Что ты умеешь?','help'],['Доброе утро','morning']]){
  if(command495(phrase).type!==kind)throw Error(phrase);
}
D.routine=[{at:Date.now()+60000,wake:true,disabled:true},{at:Date.now()+120000,wake:true}];
if(nextWake511()!==D.routine[1])throw Error('next wake');
if(parseAlarm51('разбуди в шесть утра',now51).at!==+now51+750*60000)throw Error('morning');
sound500.clips={ready1:'ok'};
let prior='';
for(let round=0;round<10;round++){
  const group=Array.from({length:7},greeting511);
  if(new Set(group).size!==7||prior===group[0])throw Error('greeting order');
  prior=group[6];
}
const timetable={tasks:Array.from({length:43},(_,i)=>({title:'Доклад '+i,due:today(),dueTime:'10:00',status:'open'})),routine:[],settings:{taskStatuses:[{id:'closed',done:true}]}};
timetable.tasks.push({title:'Готово',due:today(),status:'closed'},{title:'Завтра',due:addDays(today(),1),status:'open'});
const plan=agenda61(timetable,'Составь план на день').full;
if(!plan.includes('Доклад 42')||plan.includes('Готово')||plan.includes('Завтра')||!plan.includes('Совпадает'))throw Error('schedule');
if(!agenda61(timetable,'План на завтра').full.includes('Завтра'))throw Error('tomorrow');
if(!phrases61('Брифинг в 11:15')[0].includes('11 часов 15 минут'))throw Error('spoken time');
const check62={...timetable,tasks:[{title:'Совещание',due:addDays(today(),1),dueTime:'10:00',status:'open'}]};
for(const [q,answer] of [['Когда совещание?','Завтра в 10:00.'],['Во сколько завтра совещание?', 'В 10:00.'],['Сколько задач на завтра?', 'Завтра 1 задача.'],['Что на сегодня?', 'Сегодня ничего не запланировано.']]){
 const actual=direct62(agenda61(check62,q),q)?.text;
 if(actual!==answer)throw Error(q+' '+actual);
}
if(phrases61('Завтра в 10:00.')[0]!=='Завтра в десять утра.')throw Error('spoken hour');
if(concise62('Конечно! Первый. Второй. Третий.',false)!=='Первый. Второй.')throw Error('brevity');
if(!tip62('Как быстро подготовиться к совещанию?').startsWith('Сначала'))throw Error('direct tip');
const follow=follow62('А завтра?',[['Сколько задач сегодня?','']]);
if(direct62(agenda61(check62,follow),follow)?.text!=='Завтра 1 задача.')throw Error('context');
if(concise62('Планирование — это важно. Запишите цель.',false)!=='Запишите цель.')throw Error('preamble');
if(direct62(agenda61(timetable,'С чего начать подготовку к презентации?'),'С чего начать подготовку к презентации?'))throw Error('wrong topic');
console.log('Schedule, speech, voice commands, greeting rotation and transfer passed');
})();`,ctx);
vm.runInNewContext(source+`
for(const [cmd,result,id] of [
 ['Зачитай сводку','В работе 1. На сегодня 0.','one'],
 ['Зачитай сводку','В работе 10.','understood'],
 ['Что на сегодня?','На сегодня задач: 2.','two'],
 ['Что на завтра?','На завтра задач: 5.','five'],
 ['Что на завтра?','На завтра задач: 50.','understood'],
 ['Открой аналитику','','affirm'],['Открой доски','','affirm'],
 ['Удали задачу тест','Подтвердите удаление задачи.','delete_confirm'],
 ['Открой задачу тест','Такой задачи нет.','repeat']
])if(answer500(cmd,result)!==id)throw Error(cmd+' '+result);
})();`,ctx);
if(/TextToSpeech|greeting495|[.]speak[(]|speechSynthesis/.test(source+fs.readFileSync("native/Sergeant.java","utf8")))throw Error("Synthetic fallback");
