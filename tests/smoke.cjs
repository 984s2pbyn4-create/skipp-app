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
