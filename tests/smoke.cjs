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
for(const [text,kind] of [['Заверши задачу купить бумагу','edit'],['Открой уведомления','alerts'],['Удали задачу купить бумагу','edit'],['Открой настройки','settings']])if(command495(text).type!==kind)throw Error(text);
if(answer500('Открой календарь','')!=='calendar')throw Error('voice pack');
run495('Заверши задачу купить бумагу');if(!isDone(capture)||isDone(D.tasks[0]))throw Error('premature completion');
console.log('Voice commands passed');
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
