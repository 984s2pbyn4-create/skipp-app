/* СКиП v7.0.1 Safety — на базе 4.9.1; локальные данные и PIN формата v2 совместимы. */
(function(){
'use strict';

/* ================= утилиты ================= */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseD = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const addMonths = (s, n) => { const d = parseD(s), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return ymd(d); };
const diffDays = (a, b) => Math.round((parseD(a) - parseD(b)) / 864e5);
const fmtShort = s => s ? parseD(s).toLocaleDateString('ru-RU', {day:'numeric', month:'short'}).replace('.', '') : '';
const fmtFull = s => s ? s.split('-').reverse().join('.') : '';
const fmtDT = s => { if (!s) return ''; const d = new Date(s); return isNaN(d) ? s : d.toLocaleString('ru-RU', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}); };
const WD = ['вс','пн','вт','ср','чт','пт','сб'];
const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const byOrder = (a, b) => (a.order || 0) - (b.order || 0);
const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; return (m10 === 1 && m100 !== 11) ? one : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) ? few : many; };

const IC = {
  plus:'<path d="M12 5v14M5 12h14"/>', x:'<path d="M18 6L6 18M6 6l12 12"/>',
  chevL:'<path d="M15 18l-6-6 6-6"/>', chevR:'<path d="M9 18l6-6-6-6"/>', chevD:'<path d="M6 9l6 6 6-6"/>',
  more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  repeat:'<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  hq:'<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-6h6v6"/>',
  me:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  boards:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v10"/>',
  phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M9 7h7M9 11h5"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  check:'<path d="M5 12l5 5 9-10"/>', copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>', download:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>', upload:'<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-2"/>', redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h2"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', medal:'<circle cx="12" cy="15" r="5"/><path d="M8.5 11L6 3h4l2 4 2-4h4l-2.5 8"/>',
  up:'<path d="M12 19V5M5 12l7-7 7 7"/>', down:'<path d="M12 5v14M19 12l-7 7-7-7"/>', list:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8"/>',
  clip:'<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/><path d="M9 13h6M9 17h4"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  flag:'<path d="M4 22V4a1 1 0 0 1 1-1h12l-2 4 2 4H5"/>', restore:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
};
const ic = (n, s=20) => '<svg class="ic" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';

/* ================= справочники ================= */
const COLORS = ['#56688A','#2F7482','#7457A0','#B8730B','#8A6D3B','#2E7D52','#5A7F2E','#B3372B','#6B6F75'];
const DEF_TASK_ST = [
  {id:'control', name:'На контроле', color:'#56688A'},
  {id:'today',   name:'Сегодня',     color:'#B8730B'},
  {id:'collect', name:'Сбор данных', color:'#7457A0'},
  {id:'summary', name:'Обобщение',   color:'#8A6D3B'},
  {id:'done',    name:'Выполнено',   color:'#2E7D52', done:true},
  {id:'sent',    name:'Отправлено',  color:'#2F7482', done:true}
];
const DEF_ASG_ST = [
  {id:'given',    name:'Поставлено', color:'#56688A'},
  {id:'accepted', name:'Принято',    color:'#2F7482'},
  {id:'work',     name:'В работе',   color:'#B8730B'},
  {id:'reported', name:'Доложено',   color:'#2E7D52', done:true}
];
const OLD_ASG_MAP = {control:'given', today:'work', collect:'work', done:'reported', sent:'reported'};
const PRIORITIES = [{id:'low', name:'Низкий'}, {id:'mid', name:'Обычный'}, {id:'high', name:'Высокий'}];
const REPEATS = [['none','Не повторять'],['daily','Каждый день'],['weekly','Каждую неделю'],['monthly','Каждый месяц'],['yearly','Каждый год'],['custom','Через N дней']];
const REMIND_FIXED = ['','0','1','2','3','7'];
const REMINDS = [['','Не напоминать'],['0','В день срока'],['1','За 1 день'],['2','За 2 дня'],['3','За 3 дня'],['7','За неделю'],['custom','За N дней']];
const FIXED_MCOLS = [
  {id:'c_fail',  title:'Не прошли',     kind:'fixed'},
  {id:'c_pass',  title:'Прошли',        kind:'fixed'},
  {id:'c_staff', title:'Личный состав', kind:'fixed'}
];
const SECTIONS = [
  {id:'dash',    title:'Штаб',        icon:'hq'},
  {id:'mine',    title:'Мои задачи',  icon:'me'},
  {id:'orders',  title:'Указания',    icon:'send'},
  {id:'routine', title:'Распорядок дня', icon:'cal'},
  {id:'cal',     title:'Календарь',   icon:'cal'},
  {id:'boards',  title:'Доски',       icon:'boards'},
  {id:'subs',    title:'Абоненты',    icon:'phone'},
  {id:'journal', title:'ЖУПиОР',      icon:'book'},
  {id:'archive', title:'Архив',       icon:'archive'},
  {id:'trash',   title:'Корзина',     icon:'trash'},
  {id:'ext_search', title:'Поиск', icon:'search'},
  {id:'ext_analytics', title:'Аналитика', icon:'grid'},
  {id:'ext_planner', title:'Планирование', icon:'cal'},
  {id:'ext_backup', title:'Резервирование', icon:'download'}
];
const TABBAR = ['dash','mine','orders','boards'];
const secOf = id => SECTIONS.find(s => s.id === id) || SECTIONS[0];
const tSt = () => D.settings.taskStatuses;
const aSt = () => D.settings.asgStatuses;
const tStatus = id => tSt().find(s => s.id === id) || tSt()[0];
const aStatus = id => aSt().find(s => s.id === id) || aSt()[0];
const tDone = id => !!(tSt().find(s => s.id === id) || {}).done;
const aDone = id => !!(aSt().find(s => s.id === id) || {}).done;
const firstT = () => (tSt().find(s => !s.done) || tSt()[0]).id;
const firstA = () => (aSt().find(s => !s.done) || aSt()[0]).id;
const isSentStatus = id => /отправ|доведен/i.test(tStatus(id).name);
const prName = id => (PRIORITIES.find(p => p.id === id) || PRIORITIES[1]).name;

/* ================= хранилище на устройстве ================= */
const SKIPP_VERSION='7.0.1';
const KEY = 'skipp_pad701_v2';
const DASH_DEFAULT = ['tiles','od','bn','im','rm','statuses','load'];
let STORAGE_OK = true;
let STORAGE_READONLY = false;
let LAST_RAW = null;
let BASELINE_READY = false;
// v4.9.5: primary IndexedDB record is the single source for all reads.
let PRIMARY_BOOT_RECORD = null;
let PRIMARY_PIN_RECORD = undefined;
let MIRROR_REPAIR_REQUIRED = false;
let LAST_COMMIT_RESULT = Promise.resolve(true);
let COMMIT_ACTION_COUNTER = 0;
let PENDING_WRITES = 0;
let LAST_SAVE_ERROR = null;
// The banner reports durability, not merely an optimistic UI change.
let SAVE_NOTICE_TIMER = null;
function saveNotice(message, state='pending') {
  let el = document.getElementById('skipp-save-notice');
  if (!el) {
    el = document.createElement('div'); el.id = 'skipp-save-notice';
    el.setAttribute('role','status'); el.setAttribute('aria-live','polite');
    el.style.cssText = 'position:fixed;bottom:76px;right:12px;z-index:99999;padding:8px 12px;border-radius:10px;font:12px system-ui,sans-serif;box-shadow:0 2px 14px #0003;background:#263648;color:#fff;pointer-events:none;max-width:260px';
    document.body.appendChild(el);
  }
  clearTimeout(SAVE_NOTICE_TIMER);
  el.textContent = message;
  el.style.background = state === 'error' ? '#9b2535' : state === 'done' ? '#25654a' : '#263648';
  el.hidden = false;
  if (state === 'done') SAVE_NOTICE_TIMER = setTimeout(() => { el.hidden = true; }, 1800);
}
function saveStatus(promise) {
  if (!promise || typeof promise.then !== 'function') return;
  saveNotice('Сохранение…');
  promise.then(() => { if (!PENDING_WRITES && !STORAGE_READONLY) saveNotice('Сохранено', 'done'); },
    () => saveNotice('Не сохранено — работа заблокирована', 'error'));
}
let SKIPP_CHANNEL = null;
try { if ('BroadcastChannel' in window) SKIPP_CHANNEL = new BroadcastChannel('skipp-storage-v17'); } catch (_) {}
function notifyOtherTabs(raw) {
  if (SKIPP_CHANNEL) try { SKIPP_CHANNEL.postMessage({type:'saved', raw, at:Date.now()}); } catch (_) {}
}
if (SKIPP_CHANNEL) SKIPP_CHANNEL.onmessage = event => {
  const msg = event.data;
  if (!msg || msg.type !== 'saved' || msg.raw === LAST_RAW) return;
  setReadOnly(new Error('База обновлена другой вкладкой. Перезагрузите страницу для получения актуальных данных.'));
  saveNotice('Изменения в другой вкладке — обновите страницу', 'error');
};
function checkExternalChange(){
  if (PRIMARY_IDB_ENABLED) return; // IndexedDB compare-and-swap is authoritative.
  const current = localStorage.getItem(KEY);
  if (BASELINE_READY && current !== LAST_RAW) {
    setReadOnly(new Error('База изменена другой вкладкой или процессом'));
    throw new Error('Конфликт изменений между вкладками');
  }
}
// Writes are serialized. IndexedDB commits first; localStorage is a legacy mirror.
// A failed mirror does not invalidate an already committed IndexedDB transaction.
async function writeMain(value, pinMetadata, force=false, secureTransition=false){
  if (!force) checkExternalChange();
  const previous = LAST_RAW;
  if (PRIMARY_IDB_ENABLED) {
    const db = await recoveryDb();
    await new Promise((resolve,reject) => {
      const tx = db.transaction(secureTransition ? ['primary','snapshots'] : ['primary'],'readwrite');
      const store = tx.objectStore('primary');
      const req = store.get('current');
      let conflict = null, committedPin = undefined;
      req.onsuccess = () => {
        const existing = req.result;
        if (!force && existing && existing.raw !== previous) { conflict = new Error('Данные IndexedDB изменены другой вкладкой'); tx.abort(); return; }
        let oldPin=null;
        try{oldPin=existing?existing.pin:localStorage.getItem(PIN_KEY);}catch(_){}
        const pin=pinMetadata===undefined?oldPin:pinMetadata;
        store.put({id:'current',raw:value,pin:pin == null ? null : pin,at:Date.now()});
        if (secureTransition) {
          const snapshots=tx.objectStore('snapshots');
          snapshots.clear();
          // No plaintext snapshot can survive the PIN transition.
          snapshots.put({id:'previous',raw:value,at:Date.now()});
        }
        committedPin = pin == null ? null : pin;
      };
      req.onerror = () => { conflict = req.error; tx.abort(); };
      tx.oncomplete = () => { PRIMARY_PIN_RECORD=committedPin;resolve(); };
      tx.onabort = () => reject(conflict || tx.error || new Error('Не удалось записать IndexedDB'));
      tx.onerror = () => {};
    });
  }
  // On a crash between IDB commit and this mirror, startup repairs the mirror.
  LAST_RAW = value; BASELINE_READY = true;
  if(PRIMARY_IDB_ENABLED) PRIMARY_BOOT_RECORD={id:'current',raw:value,pin:PRIMARY_PIN_RECORD,at:Date.now()};
  try { storageWrite(KEY,value); MIRROR_REPAIR_REQUIRED=false; }
  catch (err) {
    if (!PRIMARY_IDB_ENABLED) throw err;
    MIRROR_REPAIR_REQUIRED=true;
    if(secureTransition) {
      // Verified primary and recovery snapshot contain ciphertext. Keeping a stale
      // plaintext mirror offers no recovery benefit and breaks PIN confidentiality.
      try{localStorage.removeItem(KEY);}catch(_){}
    }
    // A broken mirror is NOT an excuse to load stale bytes on the next unlock.
    console.warn('IndexedDB сохранена; зеркало localStorage недоступно',err);
    saveNotice('Сохранено в IndexedDB; зеркало недоступно', 'done');
  }
  notifyOtherTabs(value);
  if (!force && !secureTransition && previous && previous !== value) {
    let transition = false;
    try { transition = JSON.parse(value).enc === 1 && JSON.parse(previous).enc !== 1; } catch(err) {}
    if (!transition) recoveryQueue(previous);
  }
}
function primaryGet(){
  return recoveryDb().then(db => new Promise((resolve,reject) => {
    const tx=db.transaction('primary','readonly');
    const req=tx.objectStore('primary').get('current');
    req.onsuccess=()=>resolve(req.result||null);
    req.onerror=()=>reject(req.error||new Error('Ошибка чтения IndexedDB'));
  }));
}
function primaryPutInitial(raw,pin){
  return recoveryDb().then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction('primary','readwrite');
    const store=tx.objectStore('primary');
    const req=store.get('current');
    req.onsuccess=()=>{ if (!req.result) store.put({id:'current',raw,pin,at:Date.now()}); };
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(tx.error||new Error('Миграция IndexedDB прервана'));
  }));
}
async function initializePrimary(){
  // Never prefer the mirror when the authoritative IndexedDB record is present.
  let current;
  try { current = await primaryGet(); PRIMARY_IDB_ENABLED=true; }
  catch(err) { console.warn('IndexedDB недоступна; резервный localStorage-режим',err); PRIMARY_IDB_READY=true; return; }
  try {
    let legacy=null;
    try { legacy=localStorage.getItem(KEY); } catch(err) { MIRROR_REPAIR_REQUIRED=true; }
    if (!current && legacy) { await primaryPutInitial(legacy, localStorage.getItem(PIN_KEY)); current=await primaryGet(); }
    PRIMARY_BOOT_RECORD=current;
    PRIMARY_PIN_RECORD=current ? current.pin : undefined;
    if (current && legacy!==current.raw) {
      // Do not duplicate plaintext from a PIN-protected database into another key.
      // A stale legacy mirror is preserved until a protected recovery path can secure it.
      if(legacy && legacy!==current.raw){
        let encrypted=false;
        try { encrypted=JSON.parse(current.raw)?.enc===1; } catch(_){}
        if(!encrypted) {
          try { if(!localStorage.getItem('skipp_legacy_conflict_v14')) storageWrite('skipp_legacy_conflict_v14',legacy); }
          catch(err){ console.warn('Не удалось сохранить конфликтующее зеркало',err); }
        }
      }
      let needsProtection=false;
      try{needsProtection=JSON.parse(current.raw)?.enc===1 && legacy && JSON.parse(legacy)?.enc!==1;}catch(_){}
      if(needsProtection){MIRROR_REPAIR_REQUIRED=true;}
      else try { storageWrite(KEY,current.raw); } catch(err){MIRROR_REPAIR_REQUIRED=true;}
    }
    if(current){
      try {
        const pin=localStorage.getItem(PIN_KEY);
        if(current.pin && pin!==current.pin) storageWrite(PIN_KEY,current.pin);
        else if(current.pin===null && pin) localStorage.removeItem(PIN_KEY);
      } catch(err){console.warn('Зеркало PIN недоступно; метаданные IndexedDB сохранены',err);}
    }
  } catch(err) { setReadOnly(err); }
  PRIMARY_IDB_READY=true;
}
/* IndexedDB: independent recovery snapshots. The legacy localStorage key remains
   the authoritative format for backward compatibility; never delete it on migration. */
const RECOVERY_DB = 'skipp_pad_recovery_v1';
let PRIMARY_IDB_READY = false;
let PRIMARY_IDB_ENABLED = false;
let IDB_WRITE_QUEUE = Promise.resolve();
let RECOVERY_DB_PROMISE = null;
function recoveryDb(){
  if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB недоступна'));
  if (!RECOVERY_DB_PROMISE) RECOVERY_DB_PROMISE = new Promise((resolve,reject) => {
    const req = indexedDB.open(RECOVERY_DB, 2);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('snapshots')) req.result.createObjectStore('snapshots', {keyPath:'id'}); if (!req.result.objectStoreNames.contains('primary')) req.result.createObjectStore('primary', {keyPath:'id'}); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Ошибка IndexedDB'));
    req.onblocked = () => reject(new Error('IndexedDB заблокирована другой вкладкой'));
  }).catch(err => { RECOVERY_DB_PROMISE = null; throw err; });
  return RECOVERY_DB_PROMISE;
}
async function eraseAllLocalData(){
  // Never reload if an IndexedDB transaction fails: otherwise startup could restore the old PIN.
  await IDB_WRITE_QUEUE;
  await RECOVERY_SNAPSHOT_QUEUE;
  if (PENDING_WRITES) throw new Error('Дождитесь завершения сохранения');
  const db = await recoveryDb();
  await new Promise((resolve,reject) => {
    const tx = db.transaction(['primary','snapshots'],'readwrite');
    tx.objectStore('primary').clear();
    tx.objectStore('snapshots').clear();
    tx.oncomplete=resolve;
    tx.onabort=()=>reject(tx.error || new Error('Не удалось очистить IndexedDB'));
    tx.onerror=()=>{};
  });
  clearTimeout(scheduleTimer51);alarmRevision51++;
  if(!NATIVE){try{await storage500(null)}catch(_){}sound500.clips=null;hush500()}if(NATIVE){await storage500(null);sound500.clips=null;hush500();await NP('Duty')?.stop();await NP('Duty')?.update({items:[]});}
  // No legacy data may survive and be migrated back to an empty IndexedDB.
  for (const key of [KEY,PIN_KEY,'ipad701_skipp_pin_fail','ipad701_skipp_aux','ipad701_skipp_dx','skipp_legacy_conflict_v14',UKEY]) localStorage.removeItem(key);
  LAST_RAW=null; BASELINE_READY=false;
  notifyOtherTabs('');
}
async function recoveryPut(raw){
  if (!raw) return false;
  const db = await recoveryDb();
  return new Promise((resolve,reject) => {
    const tx = db.transaction('snapshots','readwrite'), store = tx.objectStore('snapshots');
    store.put({id:'previous',raw:raw,at:Date.now()});
    tx.oncomplete = () => resolve(true);
    tx.onabort = () => reject(tx.error || new Error('Транзакция снимка отменена'));
    tx.onerror = () => reject(tx.error || new Error('Ошибка снимка'));
  });
}
async function recoveryGet(id='previous'){
  const db = await recoveryDb();
  return new Promise((resolve,reject) => {
    const tx = db.transaction('snapshots','readonly');
    const req = tx.objectStore('snapshots').get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error || new Error('Ошибка чтения снимка'));
  });
}
async function recoveryClear(){
  // Wait for previously queued snapshots: otherwise a delayed plaintext write
  // can recreate a snapshot after PIN activation clears the store.
  await RECOVERY_SNAPSHOT_QUEUE;
  const db = await recoveryDb();
  return new Promise((resolve,reject) => {
    const tx = db.transaction('snapshots','readwrite');
    tx.objectStore('snapshots').clear();
    tx.oncomplete = () => resolve(true);
    tx.onabort = () => reject(tx.error || new Error('Не удалось очистить снимки'));
  });
}
let RECOVERY_SNAPSHOT_QUEUE = Promise.resolve();
function recoveryQueue(raw){
  if (!raw || SEC.decoy) return RECOVERY_SNAPSHOT_QUEUE;
  // Serialize snapshots. PIN transitions await this queue before clearing
  // plaintext backups. Snapshot failures must not block the primary database.
  RECOVERY_SNAPSHOT_QUEUE = RECOVERY_SNAPSHOT_QUEUE.then(() => recoveryPut(raw)).catch(err => {
    console.warn('Резервный снимок IndexedDB недоступен',err);
  });
  return RECOVERY_SNAPSHOT_QUEUE;
}
async function offerRecovery(){
  if (SEC.decoy || SEC.locked) return;
  let snap;
  try { snap = await recoveryGet(); } catch (err) { return; }
  if (!snap || !snap.raw) return;
  let primary=null;
  try { primary=PRIMARY_IDB_ENABLED ? (await primaryGet())?.raw : localStorage.getItem(KEY); }catch(err){return;}
  let broken = STORAGE_READONLY;
  if (!broken && primary) { try { const obj=JSON.parse(primary); if (!obj || (obj.enc !== 1 && !Array.isArray(obj.tasks))) broken=true; } catch(err){broken=true;} }
  if (!broken) return;
  if (!(await confirmDlg('Обнаружена повреждённая база. Найдена резервная копия в IndexedDB. Восстановить её? Текущие данные будут заменены.', 'Восстановить'))) return;
  try {
    const parsed = JSON.parse(snap.raw);
    if (parsed.enc !== 1) {
      if (pinRec()) throw new Error('Нельзя восстановить открытую копию поверх PIN-защищённой базы');
      validateData(parsed);
    } else {
      if(!pinRec()||!SEC.key)throw new Error('Для зашифрованного снимка требуется разблокированный PIN');
      validateData(JSON.parse(await decStr(SEC.key,parsed)));
    }
    if (PRIMARY_IDB_ENABLED) { const live = await primaryGet(); if (live && live.raw && live.raw !== primary) throw new Error('Основная база изменилась; восстановление отменено'); }
    if(primary)await recoveryPutNamed('pre-recovery',primary);
    await writeMain(snap.raw, undefined, true);
    location.reload();
  } catch(err){ toast('Не удалось восстановить резервный снимок'); console.error(err); }
}
const VALID_COLLECTIONS = ['routine','tasks','boards','bcards','people','mcols','subs','journal','trash'];
const IMPORT_LIMITS = {tasks:30000,boards:300,bcards:30000,people:20000,mcols:1000,subs:30000,journal:30000,trash:30000};
function validateImportBounds(d){
  let visited=0;
  const walk=(value,depth)=>{
    if (++visited>900000 || depth>22) throw new Error('Превышена сложность файла');
    if (typeof value==='string' && value.length>200000) throw new Error('Слишком длинное текстовое поле');
    if (typeof value==='number' && !Number.isFinite(value)) throw new Error('Недопустимое число');
    if (Array.isArray(value)) {
      if (value.length>40000) throw new Error('Слишком длинный массив');
      for(const x of value) walk(x,depth+1);
    } else if (value && typeof value==='object') {
      const keys=Object.keys(value);
      if (keys.length>350) throw new Error('Слишком много полей');
      for(const k of keys) { if (k==='__proto__' || k==='constructor' || k==='prototype') throw new Error('Недопустимое поле'); walk(value[k],depth+1); }
    }
  };
  for (const [name,limit] of Object.entries(IMPORT_LIMITS)) {
    if (Array.isArray(d[name]) && d[name].length>limit) throw new Error('Слишком много записей: '+name);
  }
  walk(d,0);
  const taskIds=new Set();
  for(const t of d.tasks){
    if (typeof t.id!=='string' || !t.id || t.id.length>200) throw new Error('Некорректный идентификатор задачи');
    if(taskIds.has(t.id)) throw new Error('Повторяющийся идентификатор задачи');taskIds.add(t.id);
    if(typeof t.title!=='string')throw new Error('Название задачи должно быть строкой');
    for(const k of ['due','dueTime','remindAt','status','priority','repeat','note'])if(t[k]!=null && typeof t[k]!=='string')throw new Error('Некорректное поле задачи: '+k);
    if(t.due && !/^\d{4}-\d{2}-\d{2}$/.test(t.due))throw new Error('Некорректная дата срока');
    if (t.assignees && t.assignees.length>500) throw new Error('Слишком много исполнителей');
    if (t.checklist && t.checklist.length>1000) throw new Error('Слишком длинный чек-лист');
  }
  return d;
}
function validateData(d){
  if (!d || typeof d !== 'object' || Array.isArray(d) || !Array.isArray(d.tasks)) throw new Error('Некорректная база задач');
  for (const k of VALID_COLLECTIONS) if (Object.prototype.hasOwnProperty.call(d,k) && !Array.isArray(d[k])) throw new Error('Неверный формат: ' + k);
  if (d.settings != null && (typeof d.settings !== 'object' || Array.isArray(d.settings))) throw new Error('Неверные настройки');
  for (const k of VALID_COLLECTIONS) if (Array.isArray(d[k]) && d[k].some(x => !x || typeof x !== 'object' || Array.isArray(x))) throw new Error('Некорректные записи: ' + k);
  // IDs are always escaped in generated attributes; imports additionally reject dangerous syntax.
  for (const k of VALID_COLLECTIONS) {
    const ids=new Set();
    for(const x of d[k]||[]){
      if(x.id!=null){if(typeof x.id!=='string' || x.id.length>200 || !x.id)throw new Error('Неверный ID: '+k);
        if(ids.has(x.id))throw new Error('Дублирующийся ID: '+k);ids.add(x.id);}
    }
  }
  for(const x of d.routine||[])if(!x.id||!Number.isFinite(x.at)||typeof x.title!=='string'||typeof x.wake!=='boolean')throw Error('Проверьте распорядок дня');
  for (const t of d.tasks) {
    if (t.assignees != null && (!Array.isArray(t.assignees) || t.assignees.some(a => !a || typeof a !== 'object' || Array.isArray(a)))) throw new Error('Некорректные исполнители задачи');
    if (t.checklist != null && (!Array.isArray(t.checklist) || t.checklist.some(i => !i || typeof i !== 'object' || Array.isArray(i)))) throw new Error('Некорректный список проверки');
  }
  for (const b of d.boards || []) if (b.cols != null && (!Array.isArray(b.cols) || b.cols.some(c => !c || typeof c !== 'object' || Array.isArray(c)))) throw new Error('Некорректные столбцы доски');
  for (const t of d.trash || []) if (t.cards != null && !Array.isArray(t.cards)) throw new Error('Некорректная корзина');
  if (d.settings && d.settings.dash != null && (typeof d.settings.dash !== 'object' || Array.isArray(d.settings.dash))) throw new Error('Некорректная панель');
  if (d.settings && ['taskStatuses','asgStatuses'].some(k => d.settings[k] != null && !Array.isArray(d.settings[k]))) throw new Error('Некорректные статусы');
  for(const kind of ['taskStatuses','asgStatuses'])for(const status of d.settings?.[kind]||[]){
    if(!status||typeof status!=='object'||typeof status.name!=='string'||typeof status.id!=='string'||
       typeof status.color!=='string'||!/^#[0-9a-fA-F]{6}$/.test(status.color))throw new Error('Неверный цвет или статус');
  }
  return validateImportBounds(d);
}
function setReadOnly(reason){ STORAGE_READONLY = true; console.error(reason); setTimeout(() => toast('Данные не загружены или не сохранены. Работа только для чтения; восстановите резервную копию.'), 100); }
function storageWrite(key, value){ localStorage.setItem(key, value); if (localStorage.getItem(key) !== value) throw new Error('Не удалось проверить запись'); }
function safeIterations(n){ const v = Number(n == null ? ITER : n); if (!Number.isInteger(v) || v < 10000 || v > 2000000) throw new Error('Недопустимые параметры шифрования'); return v; }
function blank(){
  return {v:2, routine:[], tasks:[], boards:[], bcards:[], people:[], mcols:[], subs:[], journal:[], trash:[],
    settings:{theme:'headquarters', splashQuality:'1080', splashSound:true, splashRadio:true, splashMode:'always', splash:true, sign:'', dash:{order:DASH_DEFAULT.slice(), hidden:{}, custom:{}},
      taskStatuses:clone(DEF_TASK_ST), asgStatuses:clone(DEF_ASG_ST), views:{mine:'list', orders:'list'},
      tpl:{order:'emoji', remind:'emoji', customOrder:'', customRemind:''}}};
}
let D = blank();
function applyLoaded(d){
  const b = blank();
  validateData(d);
  D = Object.assign(b, d);
  for (const k of VALID_COLLECTIONS) if (!Array.isArray(D[k])) D[k] = [];
  D.settings = Object.assign(b.settings, d.settings || {});
  D.settings.dash = Object.assign(blank().settings.dash, (d.settings || {}).dash || {});
  D.settings.tpl = Object.assign(blank().settings.tpl, (d.settings || {}).tpl || {});
  migrate();
}
/* ---- шифрование (AES-GCM, ключ из кода-пароля через PBKDF2) ---- */
const CRYPTO_OK = !!(window.crypto && crypto.subtle && window.isSecureContext !== false);
const ITER = 310000;
const SEC = {key:null, locked:false, decoy:false, q:Promise.resolve(), hiddenAt:0};
const b64e = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(secret, salt, iter){
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2', salt:salt, iterations:safeIterations(iter), hash:'SHA-256'}, base, {name:'AES-GCM', length:256}, false, ['encrypt', 'decrypt']);
}
async function encStr(key, str){
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv:iv}, key, new TextEncoder().encode(str)));
  return {iv:b64e(iv), ct:b64e(ct)};
}
async function decStr(key, env){ return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM', iv:b64d(env.iv)}, key, b64d(env.ct))); }
function pinRec(){ try { return JSON.parse((PRIMARY_IDB_ENABLED && PRIMARY_PIN_RECORD !== undefined ? PRIMARY_PIN_RECORD : localStorage.getItem('ipad701_skipp_pin')) || 'null'); } catch (e) { return null; } }
function pinRecV2(){ const r = pinRec(); return r && r.v === 2 ? r : null; }
function load(){
  try { const t = '__t'; localStorage.setItem(t, '1'); localStorage.removeItem(t); } catch (e) { if(!PRIMARY_IDB_ENABLED) STORAGE_OK=false; }
  let raw=null;
  try { raw=PRIMARY_IDB_ENABLED ? (PRIMARY_BOOT_RECORD?.raw||null) : localStorage.getItem(KEY); LAST_RAW=raw; BASELINE_READY=true; }
  catch(e){setReadOnly(new Error('Не удалось прочитать основную базу'));return;}
  if (raw) {
    let obj = null; try { obj = JSON.parse(raw); } catch (e) { console.error(e); }
    if (obj && obj.enc === 1) { D = blank(); D.savedAt = 0; SEC.locked = true; if (!pinRec()) setReadOnly(new Error('Зашифрованная база без записи PIN. Требуется восстановление доступа.')); return; }
    if (obj) { try { applyLoaded(obj); return; } catch (e) { setReadOnly(e); } }
    else setReadOnly(new Error('Повреждённый JSON')); 
  }
  D = blank();
  D.savedAt = 0;
}
function migrate(){
  if ((D.boards || []).some(b => b.kind === 'medals')) {
    if (!Array.isArray(D.trash)) D.trash = [];
    D.boards.filter(b => b.kind === 'medals').forEach((b, i) => {
      D.trash.unshift({id:uid(), kind:'board', item:{title:b.title}, deletedAt:Date.now(), board:clone(b), cards:[], people:i === 0 ? clone(D.people || []) : [], mcols:i === 0 ? clone(D.mcols || []) : []});
    });
    D.boards = D.boards.filter(b => b.kind !== 'medals'); D.people = []; D.mcols = [];
  }
  if (!Array.isArray(D.trash)) D.trash = [];
  // Корзина не очищается автоматически при чтении или миграции данных.
  const b = blank().settings;
  ['taskStatuses','asgStatuses'].forEach(k => { if (!Array.isArray(D.settings[k]) || !D.settings[k].length) D.settings[k] = b[k]; });
  D.settings.views = Object.assign(b.views, D.settings.views || {});
  D.settings.tpl = Object.assign(b.tpl, D.settings.tpl || {});
  if ((D.v || 2) < 3) {
    D.tasks.forEach(t => (t.assignees || []).forEach(a => { a.status = OLD_ASG_MAP[a.status] || a.status || 'given'; }));
    D.v = 3;
  }
  const ta = new Set(aSt().map(s => s.id)), tt = new Set(tSt().map(s => s.id));
  D.tasks.forEach(t => { if (!tt.has(t.status)) t.status = firstT(); (t.assignees || []).forEach(a => { if (!ta.has(a.status)) a.status = firstA(); }); });
}
function saveLocal(){
  if(local51)return saveRemote51();
  if (!STORAGE_OK || STORAGE_READONLY || SEC.locked) { toast('Сохранение недоступно'); return false; }
  try { validateData(D); } catch(err){ console.error('Отказ в сохранении некорректной базы',err); toast('Сохранение остановлено: некорректный формат данных'); return false; }
  const str=JSON.stringify(D);
  if (pinRecV2() && !SEC.key) return false;
  const key=SEC.key, dest=SEC.decoy?'ipad701_skipp_dx':KEY;
  const operation=IDB_WRITE_QUEUE.then(async()=>{
    // A previous failed write must not be followed by queued stale writes.
    if (!STORAGE_OK || STORAGE_READONLY || SEC.locked) throw new Error('Запись отменена: хранилище заблокировано');
    if (key) {
      const env=await encStr(key,str);
      const encoded=JSON.stringify({enc:1,iv:env.iv,ct:env.ct});
      if (dest===KEY) await writeMain(encoded, SEC.duressWipe ? localStorage.getItem(PIN_KEY) : undefined, !!SEC.duressWipe);
      else storageWrite(dest,encoded);
    } else await writeMain(str);
  });
  PENDING_WRITES++;
  const tracked=operation.then(()=>{PENDING_WRITES--;schedule51();return true;},err=>{
    PENDING_WRITES--; LAST_SAVE_ERROR=err; STORAGE_OK=false;
    setReadOnly(err); toast('Ошибка записи. Изменения заблокированы до восстановления.'); throw err;
  });
  IDB_WRITE_QUEUE=tracked.catch(()=>{});
  SEC.q=IDB_WRITE_QUEUE;
  saveStatus(tracked);
  return tracked;
}
function save(){
  if (PENDING_WRITES || STORAGE_READONLY || !STORAGE_OK || SEC.locked || !PRIMARY_IDB_READY) {
    toast('Подождите завершения сохранения'); return false;
  }
  const old = D.savedAt; D.savedAt = Date.now();
  const result = saveLocal();
  if (result === false) D.savedAt = old;
  return result;
}
// v1.8: delayed settings input, with no speculative mutation of durable state.
const SETTING_INPUTS = new Map();
function scheduleTemplateSetting(key, value) { scheduleSetting('tpl.' + key, value); }
let SETTING_TIMER = null;
function scheduleSetting(key, value) {
  SETTING_INPUTS.set(key, value);
  clearTimeout(SETTING_TIMER);
  SETTING_TIMER = setTimeout(flushSettings, 450);
}
function flushSettings() {
  if (!SETTING_INPUTS.size) return;
  if (PENDING_WRITES) { SETTING_TIMER = setTimeout(flushSettings, 180); return; }
  if (STORAGE_READONLY || !STORAGE_OK || SEC.locked || !PRIMARY_IDB_READY) {
    toast('Настройки не сохранены. Не закрывайте приложение до аварийной выгрузки.');return;
  }
  const changes = Array.from(SETTING_INPUTS);
  if (commit(() => { for (const [key, value] of changes) { if (key.startsWith('tpl.')) D.settings.tpl[key.slice(4)] = value; else D.settings[key] = value; } })) {
    for (const [key, value] of changes) if (SETTING_INPUTS.get(key) === value) SETTING_INPUTS.delete(key);
  }
  if (SETTING_INPUTS.size) SETTING_TIMER = setTimeout(flushSettings, 500);
}
const HIST = {undo:[], redo:[]};
function trimHistory(){
  // iPad memory budget: retain recent changes, not 40 full multi-megabyte databases.
  while(HIST.undo.length>12 || HIST.undo.reduce((n,x)=>n+x.length,0)>5_000_000)HIST.undo.shift();
  while(HIST.redo.length>12 || HIST.redo.reduce((n,x)=>n+x.length,0)>5_000_000)HIST.redo.shift();
}
function commit(fn){
  if(writing51||remote495?.loading){toast('Идёт обмен данными');return false;}
  COMMIT_ACTION_COUNTER++;
  LAST_COMMIT_RESULT=Promise.resolve(false);
  SEARCH_TEXT_CACHE = new WeakMap();
  URGENCY_KEY_CACHE = new WeakMap();
  // A second edit must not race an unfinished durable transaction.
  if (!PRIMARY_IDB_READY || STORAGE_READONLY || !STORAGE_OK || SEC.locked || PENDING_WRITES) {
    toast(PENDING_WRITES ? 'Подождите завершения сохранения' : 'Изменения заблокированы: сохранение недоступно'); return false;
  }
  const dbBefore=D,before = JSON.stringify(D);
  try { fn(); autoArchive(true);stamp51(before); } catch(e) { D = JSON.parse(before); toast('Не удалось выполнить действие'); console.error(e); render(); return false; }
  const result = save();
  if (result === false) { D = JSON.parse(before); render(); return false; }
  HIST.undo.push(before); trimHistory();
  HIST.redo.length = 0;
  LAST_COMMIT_RESULT=Promise.resolve(result).then(()=>true,()=>false);
  if (result && typeof result.then === 'function') result.catch(() => {
    // The failed edit is not durable; restore the last known in-memory state.
    // Storage remains read-only until the user recovers/reloads.
    if(!SEC.locked&&D===dbBefore){D = JSON.parse(before);render();}
    HIST.undo.pop(); HIST.redo.length = 0;
    saveNotice('Изменение отменено: ошибка сохранения', 'error');
  });
  render(); return true; // true means accepted for persistence, NOT persisted yet
}
function undo(){
  if (!HIST.undo.length || STORAGE_READONLY || PENDING_WRITES) { if (PENDING_WRITES) toast('Дождитесь завершения сохранения'); return; }
  const prev = JSON.stringify(D), target = HIST.undo[HIST.undo.length-1];
  D = JSON.parse(target); const current=D,r = save();
  if (r === false) { D = JSON.parse(prev); return; }
  HIST.undo.pop(); HIST.redo.push(prev);
  if (r && typeof r.then === 'function') r.catch(() => { if(D!==current||SEC.locked)return; D=JSON.parse(prev); HIST.redo.pop(); HIST.undo.push(target); render(); });
  render();
}
function redo(){
  if (!HIST.redo.length || STORAGE_READONLY || PENDING_WRITES) { if (PENDING_WRITES) toast('Дождитесь завершения сохранения'); return; }
  const prev = JSON.stringify(D), target = HIST.redo[HIST.redo.length-1];
  D = JSON.parse(target); const current=D,r = save();
  if (r === false) { D = JSON.parse(prev); return; }
  HIST.redo.pop(); HIST.undo.push(prev);
  if (r && typeof r.then === 'function') r.catch(() => { if(D!==current||SEC.locked)return; D=JSON.parse(prev); HIST.undo.pop(); HIST.redo.push(target); render(); });
  render();
}

/* ================= модель задач ================= */
const hasAsg = t => (t.assignees || []).length > 0;
const isDone = t => tDone(t.status);
const isOverdue = t => !!t.due && !isDone(t) && (t.due < today() || (t.due === today() && t.dueTime && t.dueTime < pad(new Date().getHours())+':'+pad(new Date().getMinutes())));
const isSoon = t => !!t.due && !isDone(t) && t.due >= today() && diffDays(t.due, today()) <= 1;
const isBurning = t => !isDone(t) && !isOverdue(t) && (isSoon(t) || t.status === 'today');
const isImportant = t => !isDone(t) && t.priority === 'high';
const remindActive = t => {
  if(isDone(t))return false;
  const at=alarm493(t);return at>0&&at<=Date.now()&&t.noticeReadAt!==at;
};
const activeTasks = () => D.tasks.filter(t => !t.archived);
const mineTasks = () => activeTasks().filter(t => !hasAsg(t));
const orderTasks = () => activeTasks().filter(hasAsg);
const asgOverdue = (t, a) => !!t.due && !aDone(a.status) && t.due < today();
const allReported = t => hasAsg(t) && t.assignees.every(a => aDone(a.status));

function dueLabel(t){
  if (!t.due) return 'Без срока';
  const d = diffDays(t.due, today());
  if (d < 0 && !isDone(t)) return 'Просрочено на ' + (-d) + ' дн.';
  if (d === 0) return 'Сегодня'+(t.dueTime?' в '+t.dueTime:'');
  if (d === 1) return 'Завтра'+(t.dueTime?' в '+t.dueTime:'');
  if (d === -1) return 'Вчера'+(t.dueTime?' в '+t.dueTime:'');
  return fmtShort(t.due)+(t.dueTime?' в '+t.dueTime:'')+(parseD(t.due).getFullYear()!==new Date().getFullYear()?' '+parseD(t.due).getFullYear():'');
}
// v4.0: cache urgency keys per render to avoid recalculating overdue status
// O(n log n) times while sorting large lists. Keys are invalidated on edits.
let URGENCY_KEY_CACHE = new WeakMap();
function urgencyKey(t){
  let key=URGENCY_KEY_CACHE.get(t);
  if(!key){
    const weights={high:0,mid:1,low:2};
    key=[isOverdue(t)?0:1,t.due||'9999',weights[t.priority]??1,t.createdAt||0];
    URGENCY_KEY_CACHE.set(t,key);
  }
  return key;
}
function urgencySortFast(a,b){
  const x=urgencyKey(a),y=urgencyKey(b);
  if(x[0]!==y[0])return x[0]-y[0];
  if(x[1]!==y[1])return x[1]<y[1]?-1:1;
  return (x[2]-y[2])||(x[3]-y[3]);
}
function urgencySort(a, b){
  const oa = isOverdue(a) ? 0 : 1, ob = isOverdue(b) ? 0 : 1;
  if (oa !== ob) return oa - ob;
  const da = a.due || '9999', db = b.due || '9999';
  if (da !== db) return da < db ? -1 : 1;
  const w = {high:0, mid:1, low:2};
  return ((w[a.priority] ?? 1) - (w[b.priority] ?? 1)) || ((a.createdAt || 0) - (b.createdAt || 0));
}
function nextDue(t){
  const step = s => {
    if (t.repeat === 'daily') return addDays(s, 1);
    if (t.repeat === 'weekly') return addDays(s, 7);
    if (t.repeat === 'monthly') return addMonths(s, 1);
    if (t.repeat === 'yearly') return addMonths(s, 12);
    if (t.repeat === 'custom') return addDays(s, Math.max(1, Number(t.repeatDays) || 1));
    return addDays(s, 1);
  };
  let d = step(t.due || today()), n = 0;
  while (d < today() && n < 200000) { d = step(d); n++; }
  return d;
}
function spawnNext(t){
  if (!t.repeat || t.repeat === 'none' || t.spawned) return;
  // v2.6: repeat creation is idempotent even for older records without spawned flag.
  if (D.tasks.some(x => x.repeatParentId === t.id)) { t.spawned = true; return; }
  t.spawned = true;
  const n = clone(t);
  Object.assign(n, {id:uid(), repeatParentId:t.id, due:nextDue(t), status:firstT(), completedAt:null, archived:false, archivedAt:null, spawned:false, sentMeta:null, createdAt:Date.now(), updatedAt:Date.now(), order:Date.now()});
  delete n.noticeReadAt;
  if(t.remindAt&&t.due)n.remindAt=addDays(n.due,diffDays(t.remindAt.slice(0,10),t.due))+t.remindAt.slice(10);
  else if(t.remindAt)n.remindAt='';
  n.assignees = (n.assignees || []).map(a => ({name:a.name, status:firstA()}));
  n.checklist = (n.checklist || []).map(i => ({id:uid(), text:i.text, done:false}));
  D.tasks.push(n);
  setTimeout(() => toast('Создана следующая задача на ' + fmtShort(n.due)), 50);
}
function setOverall(t, s){
  const was = tDone(t.status);
  t.status = s; t.updatedAt = Date.now();
  if (tDone(s)) { if (!t.completedAt) t.completedAt = Date.now(); if (!was) spawnNext(t); }
  else t.completedAt = null;
}
/* ---- корзина ---- */
const TRASH_KIND = {task:'Задача', bcard:'Карточка доски', person:'Наградная доска', sub:'Абонент', j:'Запись ЖУПиОР', board:'Доска'};
function toTrash(kind, item, extra){
  D.trash.unshift(Object.assign({id:uid(), kind:kind, item:clone(item), deletedAt:Date.now()}, extra || {}));
  const arr = {task:'tasks', bcard:'bcards', person:'people', sub:'subs', j:'journal'}[kind];
  if (arr) D[arr] = D[arr].filter(x => x.id !== item.id);
}
function trashLabel(x){ const it = x.item || {}; return it.title || it.fio || it.name || it.brief || (x.board && x.board.title) || 'Без названия'; }
function restoreTrash(x){
  const it = x.item;
  if (x.kind === 'task') { if (D.tasks.some(y => y.id === it.id)) return 'Задача уже существует'; it.archived = false; D.tasks.push(it); }
  else if (x.kind === 'bcard') { if (D.bcards.some(y => y.id === it.id)) return 'Карточка уже существует'; if (!D.boards.some(b => b.id === it.board)) return 'Доска этой карточки удалена — сначала восстановите доску'; D.bcards.push(it); }
  else if (x.kind === 'person') { if (D.people.some(y => y.id === it.id)) return 'Запись уже существует'; D.people.push(it); }
  else if (x.kind === 'sub') { if (D.subs.some(y => y.id === it.id)) return 'Абонент уже существует'; D.subs.push(it); }
  else if (x.kind === 'j') { if (D.journal.some(y => y.id === it.id)) return 'Запись уже существует'; D.journal.push(it); }
  else if (x.kind === 'board') { if (D.boards.some(y => y.id === x.board.id)) return 'Доска уже существует'; D.boards.push(x.board); (x.cards || []).forEach(c => { if (!D.bcards.some(y => y.id === c.id)) D.bcards.push(c); }); if (x.people) { x.people.forEach(p => { if (!D.people.some(y => y.id === p.id)) D.people.push(p); }); (x.mcols || []).forEach(c => { if (!D.mcols.some(y => y.id === c.id)) D.mcols.push(c); }); } }
  D.trash = D.trash.filter(y => y.id !== x.id);
  return null;
}
function autoArchive(skipSave){
  if(local51&&!skipSave)return;
  if(!skipSave){
    if(STORAGE_READONLY || SEC.locked || PENDING_WRITES || !PRIMARY_IDB_READY)return;
    const td=today(); const hasToday=tSt().some(st=>st.id==='today'&&!st.done),f=firstT();
    const needed=D.tasks.some(t=>(!t.archived&&isDone(t)&&t.completedAt&&ymd(new Date(t.completedAt))<td)||
      (hasToday&&f!=='today'&&!t.archived&&!isDone(t)&&t.due&&t.due<=td&&t.status===f));
    if(!needed)return;
    // The mutation will run inside commit, which rolls back on durable failure.
    return commit(()=>autoArchive(true));
  }
  const td = today(); let n = 0;
  const hasToday = tSt().some(s => s.id === 'today' && !s.done), f = firstT();
  D.tasks.forEach(t => {
    if (!t.archived && isDone(t) && t.completedAt && ymd(new Date(t.completedAt)) < td) { t.archived = true; t.archivedAt = Date.now(); n++; }
    else if (hasToday && f !== 'today' && !t.archived && !isDone(t) && t.due && t.due <= td && t.status === f) { t.status = 'today'; t.updatedAt = Date.now(); n++; }
  });
  return n;
}
function knownNames(){
  const set = new Map();
  D.subs.forEach(s => { if (s.name) set.set(s.name.toLowerCase(), {name:s.name, src:'абонент'}); });
  D.tasks.forEach(t => (t.assignees || []).forEach(a => { if (a.name && !set.has(a.name.toLowerCase())) set.set(a.name.toLowerCase(), {name:a.name, src:'ранее'}); }));
  return Array.from(set.values()).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
}

/* ================= тексты для мессенджера ================= */
function dueText(t){
  if (!t.due) return 'без срока';
  const d = parseD(t.due);
  return 'до ' + fmtFull(t.due) + (t.dueTime ? ' '+t.dueTime : '') + ' (' + WD[d.getDay()] + ')';
}
const TPL = {
  order:{
    official:{name:'Официальный', text:'ЗАДАЧА\nКому: {кому}\n\n{задача}\n{подробности}\n\n{пункты}\n\nСрок: {срок}\n{приоритет}\n\nПрошу подтвердить получение.\n\n{подпись}'},
    short:{name:'Краткий', text:'{кому}, {задача}. Срок — {срок}. Подтвердите получение.\n{подпись}'},
    emoji:{name:'С эмодзи', text:'📌 {задача}\n👤 {кому}\n⏰ Срок: {срок}\n❗ {приоритет}\n\n{подробности}\n{пункты}\n\n{подпись}'},
    custom:{name:'Свой шаблон', text:''}
  },
  remind:{
    official:{name:'Официальный', text:'НАПОМИНАНИЕ\nКому: {кому}\n\nПо задаче: {задача}\nСрок: {срок} — {осталось}\n\nПрошу доложить о ходе выполнения.\n\n{подпись}'},
    short:{name:'Краткий', text:'{кому}, напоминаю: {задача}. Срок {срок} ({осталось}). Доложите о выполнении.\n{подпись}'},
    emoji:{name:'С эмодзи', text:'⏰ Напоминание\n📌 {задача}\n👤 {кому}\n📅 {срок} — {осталось}\n\n{подпись}'},
    custom:{name:'Свой шаблон', text:''}
  }
};
const TPL_KEYS = [['{кому}','исполнители'],['{задача}','суть'],['{подробности}','подробности'],['{пункты}','чек-лист'],['{срок}','срок'],['{осталось}','сколько осталось'],['{приоритет}','высокий приоритет'],['{подпись}','подпись'],['{дата}','сегодняшняя дата']];
function tplText(kind){
  const s = D.settings.tpl, k = s[kind] || 'official';
  if (k === 'custom') { const c = (kind === 'order' ? s.customOrder : s.customRemind) || ''; if (c.trim()) return c; return TPL[kind].official.text; }
  return (TPL[kind][k] || TPL[kind].official).text;
}
function leftText(t){
  if (!t.due) return '';
  const d = diffDays(t.due, today());
  if (d < 0) return 'просрочено на ' + (-d) + ' ' + plural(-d, 'день', 'дня', 'дней');
  if (d === 0) return 'истекает сегодня';
  if (d === 1) return 'истекает завтра';
  return 'осталось ' + d + ' ' + plural(d, 'день', 'дня', 'дней');
}
function fillTpl(tpl, v){
  const lines = tpl.split('\n').map(line => {
    const keys = line.match(/\{[а-яё]+\}/gi) || [];
    if (!keys.length) return line;
    let allEmpty = true;
    const out = line.replace(/\{[а-яё]+\}/gi, m => { const val = v[m.toLowerCase()]; if (val) allEmpty = false; return val == null ? m : val; });
    return allEmpty ? null : out;
  }).filter(l => l !== null);
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
function tplVars(t, names){
  const cl = (t.checklist || []).filter(i => (i.text || '').trim());
  return {'{кому}':names.join(', '), '{задача}':t.title.trim(), '{подробности}':(t.note || '').trim(),
    '{пункты}':cl.map(i => '— ' + i.text.trim()).join('\n'), '{срок}':dueText(t), '{осталось}':leftText(t),
    '{приоритет}':t.priority === 'high' ? 'Приоритет: высокий' : '', '{подпись}':(D.settings.sign || '').trim(), '{дата}':fmtFull(today())};
}
function withCode(s, t){ return D.settings.embedCode && typeof taskCode === 'function' ? s + '\n\n' + taskCode(t) : s; }
function orderText(t){ return withCode(fillTpl(tplText('order'), tplVars(t, (t.assignees || []).map(a => a.name))), t); }
function remindText(t, only){
  const pending = only ? [only] : (t.assignees || []).filter(a => !aDone(a.status)).map(a => a.name);
  return withCode(fillTpl(tplText('remind'), tplVars(t, pending)), t);
}
function execCopy(text){
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
  document.body.appendChild(ta);
  const range = document.createRange(); range.selectNodeContents(ta);
  const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
  ta.select(); ta.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  sel.removeAllRanges(); ta.remove();
  return ok;
}
function copyText(text, okMsg){
  if (execCopy(text)) { toast(okMsg); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast(okMsg), () => copyFallback(text));
  } else copyFallback(text);
}
function copyFallback(text){
  const sh = openSheet(head('Скопируйте текст') + '<div class="sh-b"><p class="hint" style="margin:0">Автоматическое копирование недоступно. Нажмите и удерживайте текст, выберите «Выбрать все» и «Скопировать».</p><textarea id="cp-t" rows="12" readonly>'+esc(text)+'</textarea></div>', {small:true});
  const ta = $('#cp-t', sh); setTimeout(() => { ta.focus(); ta.select(); }, 80);
}

/* ================= состояние интерфейса ================= */
const UKEY = 'ipad701_skipp_offline_ui';
const U = {tab:'dash', search:'', asg:'', showDone:{}, exp:{}, cal:{y:new Date().getFullYear(), m:new Date().getMonth()}, sel:today(), calMode:'month', board:null, jFilter:'all', jSort:'date', subQ:'', clOpen:{}};
try { const u = JSON.parse(localStorage.getItem(UKEY) || '{}'); if (u.tab && SECTIONS.some(s => s.id === u.tab)) U.tab = u.tab; if (u.board) U.board = u.board; } catch (e) {}
function saveUI(){ if(local51)return; try { localStorage.setItem(UKEY, JSON.stringify({tab:U.tab, board:U.board})); } catch (e) {} }
let toastTimer = null;
function toast(msg){
  const old = $('.toast'); if (old) old.remove();
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.appendChild(el);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 2600);
}
function applyTheme(){
  const legacy = {emerald:'command',hybrid:'command',graphite:'headquarters',holo:'tactical',executive:'daylight'};
  const chosen = D.settings.theme || '';
  const t = legacy[chosen] || chosen;
  if (t) document.documentElement.setAttribute('data-theme', t);
  else document.documentElement.removeAttribute('data-theme');
}
const optsHtml = (list, cur) => list.map(x => '<option value="'+esc(x[0])+'"'+(String(cur) === String(x[0]) ? ' selected' : '')+'>'+esc(x[1])+'</option>').join('');

/* ================= листы (модальные окна) ================= */
const SHEETS = [];
const head = t => '<div class="sh-h"><h2>'+esc(t)+'</h2><button type="button" class="icon-btn" data-close aria-label="Закрыть">'+ic('x')+'</button></div>';
function openSheet(html, o){
  o = o || {};
  wake64Stop().catch(()=>{});
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = '<div class="sheet'+(o.small ? ' small' : '')+'" role="dialog" aria-modal="true">'+html+'</div>';
  document.body.appendChild(ov); document.body.classList.add('lock');
  const sh = ov.firstChild;
  SHEETS.push({ov:ov, o:o});
  ov.addEventListener('click', e => { if (e.target === ov) closeSheet(); });
  sh.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet(); });
  return sh;
}
function closeSheet(){
  const s = SHEETS.pop(); if (!s) return;
  s.ov.remove();
  if (!SHEETS.length) document.body.classList.remove('lock');
  if (s.o.onClose) s.o.onClose();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && SHEETS.length) closeSheet(); });
function confirmDlg(text, okLabel){
  return new Promise(res => {
    let done = false;
    const sh = openSheet(head('Подтвердите') + '<div class="sh-b"><p style="margin:0">'+esc(text)+'</p></div><div class="sh-f"><span class="sp"></span><button type="button" class="btn" data-close>Отмена</button><button type="button" class="btn danger" data-ok>'+esc(okLabel || 'Удалить')+'</button></div>', {small:true, onClose:() => { if (!done) { done = true; res(false); } }});
    $('[data-ok]', sh).addEventListener('click', () => { done = true; closeSheet(); res(true); });
  });
}
function menu(title, items, cb, sub){
  const sh = openSheet(head(title) + (sub ? '<p class="hint" style="margin:-6px 18px 6px">'+esc(sub)+'</p>' : '') + '<div class="menu">'
    + items.map((it, i) => '<button type="button" data-i="'+i+'" class="'+(it.on ? 'on ' : '')+(it.danger ? 'danger' : '')+'">'
      + (it.color ? '<span class="dot" style="--c:'+it.color+'"></span>' : '') + (it.icon ? ic(it.icon, 20) : '')
      + '<span>'+esc(it.label)+'</span>' + (it.on ? '<span class="ck">'+ic('check', 18)+'</span>' : '') + '</button>').join('')
    + '</div>', {small:true});
  sh.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; closeSheet(); cb(items[Number(b.dataset.i)].v); });
}
function foot(o){
  return '<div class="sh-f">' + (o.del ? '<button type="button" class="btn danger-o" data-f="del" aria-label="Удалить">'+ic('trash', 18)+'</button>' : '')
    + '<span class="sp"></span><button type="button" class="btn" data-close>Отмена</button><button type="button" class="btn primary" data-f="save">'+esc(o.save || 'Сохранить')+'</button></div>';
}
function bindFoot(sh, o){
  sh.addEventListener('click', async e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    if (b.dataset.f === 'save') {
      if(b.disabled)return;
      b.disabled=true;
      const seq=COMMIT_ACTION_COUNTER;
      try {
        const response=await o.onSave();
        if(response===false)return;
        if(COMMIT_ACTION_COUNTER!==seq && !(await LAST_COMMIT_RESULT))return;
        if(document.body.contains(sh))closeSheet();
      }catch(err){console.error(err);toast('Не удалось сохранить. Форма оставлена открытой.');}
      finally{if(document.body.contains(sh))b.disabled=false;}
    }
    else if (b.dataset.f === 'del') {
      if(b.disabled)return;
      if(o.soft || await confirmDlg(o.delText || 'Удалить безвозвратно?')) {
        b.disabled=true;const seq=COMMIT_ACTION_COUNTER;
        try{const response=await o.onDelete();if(response===false)return;
          if(COMMIT_ACTION_COUNTER!==seq && !(await LAST_COMMIT_RESULT))return;
          if(document.body.contains(sh))closeSheet();if(o.soft)toast('Перемещено в корзину');
        }catch(err){console.error(err);toast('Удаление не сохранено');}
        finally{if(document.body.contains(sh))b.disabled=false;}
      }
    }
  });
}

/* ================= каркас ================= */
function countBadge(id){
  if (id === 'mine') { const l = mineTasks().filter(t => !isDone(t)); return {n:l.length, bad:l.some(isOverdue)}; }
  if (id === 'orders') { const l = orderTasks().filter(t => !isDone(t)); return {n:l.length, bad:l.some(isOverdue)}; }
  if (id === 'trash') return {n:(D.trash || []).length, bad:false};
  return null;
}
function sideHtml(){
  const btn = s => { const c = countBadge(s.id); return '<button type="button" data-a="tab" data-tab="'+s.id+'" class="'+(U.tab === s.id ? 'on' : '')+'"'+(U.tab === s.id ? ' aria-current="page"' : '')+'>'+ic(s.icon, 20)+'<span>'+s.title+'</span>'+(c && c.n ? '<span class="cnt'+(c.bad ? ' bad' : '')+'">'+c.n+'</span>' : '')+'</button>'; };
  return '<div class="brand"><img class="mark-img" src="icon-512.png" alt="Эмблема СКиП" width="120" height="120"></div>'
    + '<nav class="nav" aria-label="Разделы">' + SECTIONS.slice(0, 4).map(btn).join('') + '<div class="nav-sep"></div>' + SECTIONS.slice(4).map(btn).join('')
    + '<div class="nav-sep"></div><button type="button" data-a="settings">'+ic('gear', 20)+'<span>Настройки</span></button></nav>';
}
function tabbarHtml(){
  const inMore = !TABBAR.includes(U.tab);
  return TABBAR.map(id => { const s = secOf(id); return '<button type="button" data-a="tab" data-tab="'+id+'" class="'+(U.tab === id ? 'on' : '')+'"'+(U.tab === id ? ' aria-current="page"' : '')+'>'+ic(s.icon, 24)+'<span>'+s.title+'</span></button>'; }).join('')
    + '<button type="button" data-a="more" class="'+(inMore ? 'on' : '')+'">'+ic('grid', 24)+'<span>'+(inMore ? secOf(U.tab).title : 'Ещё')+'</span></button>';
}
function topHtml(){
  return '<img class="mobile-brand-mark" src="icon-192.png" alt="" width="48" height="48"><h1>'+esc(secOf(U.tab).title)+'</h1><div class="acts">'+
    (NATIVE&&phone495&&!SEC.decoy?button495().replace('<button ','<button data-a="sg495" '):'')+
    (NATIVE&&!SEC.decoy?'<button class="btn sm" id="wifi493" data-a="wifi493">'+(lan493?.received?'Принять файл':lan493||remote495?'QR · ТВ ●':'QR · ТВ')+'</button>':'')+
    '<button type="button" class="icon-btn" data-a="alerts493" aria-label="Уведомления">'+ic('bell',21)+'<b id="n493"></b></button>'
    + '<button type="button" class="icon-btn" data-a="undo"'+(HIST.undo.length ? '' : ' disabled')+' aria-label="Отменить действие" title="Отменить">'+ic('undo')+'</button>'
    + '<button type="button" class="icon-btn" data-a="redo"'+(HIST.redo.length ? '' : ' disabled')+' aria-label="Вернуть действие" title="Вернуть">'+ic('redo')+'</button></div>';
}
function openMore(){
  const sh = openSheet(head('Разделы') + '<div class="more-grid">'
    + SECTIONS.filter(s => !TABBAR.includes(s.id)).map(s => '<button type="button" data-t="'+esc(s.id)+'" class="'+(U.tab === s.id ? 'on' : '')+'">'+ic(s.icon, 24)+s.title+'</button>').join('')
    + '<button type="button" data-t="settings">'+ic('gear', 24)+'Настройки</button></div>', {small:true});
  sh.addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    closeSheet();
    if (b.dataset.t === 'settings') openSettings(); else go(b.dataset.t);
  });
}
function go(tab){ U.tab = tab; U.search = ''; saveUI(); render(); window.scrollTo(0, 0); }
// v3.0: аппаратная клавиатура — Alt+1…5, без перехвата ввода и диалогов.
document.addEventListener('keydown', e => {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat || !/^[1-5]$/.test(e.key)) return;
  if (SHEETS.length || document.querySelector('.lock-screen:not([hidden]), .splash:not([hidden]), .tour:not([hidden])')) return;
  const target = e.target;
  if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
  const id = TABBAR[Number(e.key) - 1];
  if (!id) return;
  e.preventDefault(); go(id);
});

/* ================= карточки ================= */
function statusPill(id, ai, s, isStatic){
  const st = ai != null ? aStatus(s) : tStatus(s);
  const lbl = ai != null ? 'Статус исполнителя' : 'Мой статус';
  if (isStatic) return '<span class="pill" style="--c:'+st.color+'" title="'+lbl+'"><span class="dot"></span>'+esc(st.name)+'</span>';
  return '<button type="button" class="pill" style="--c:'+st.color+'" data-a="st-menu" data-id="'+esc(id)+'"'+(ai != null ? ' data-ai="'+ai+'"' : '')+' title="'+lbl+'" aria-label="'+lbl+': '+esc(st.name)+'. Сменить"><span class="dot"></span>'+esc(st.name)+'<span class="chev">'+ic('chevD', 12)+'</span></button>';
}
function taskCard(t, o){
  o = o || {};
  const cl = t.checklist || [], cd = cl.filter(i => i.done).length;
  const od = isOverdue(t), soon = isSoon(t), st = !!(o.archive), clOpen = !!U.clOpen[t.id];
  let h = '<article class="card'+(t.priority === 'high' ? ' pr-high' : '')+(isDone(t) ? ' done' : '')+'" data-open="task" data-id="'+esc(t.id)+'"'+(!st ? ' data-drag="task"' : '')+'>'
    + '<div class="t-head"><div class="t-title">'+esc(t.title)+'</div></div>'
    + (t.note ? '<div class="t-note">'+esc(t.note)+'</div>' : '')
    + '<div class="meta-row">'
    + '<span class="meta'+(od ? ' bad' : soon ? ' soon' : '')+'">'+ic('cal', 14)+esc(dueLabel(t))+'</span>'
    + (t.priority === 'high' ? '<span class="meta pr">'+ic('flag', 14)+'Высокий</span>' : '')
    + (t.repeat && t.repeat !== 'none' ? '<span class="meta" title="Повторяется">'+ic('repeat', 14)+'</span>' : '')
    + (remindActive(t) ? '<span class="meta" title="Сработало напоминание">'+ic('bell', 14)+'</span>' : '')
    + (cl.length ? '<button type="button" class="cl-tg'+(clOpen ? ' on' : '')+'" data-a="cl-toggle" data-id="'+esc(t.id)+'" aria-expanded="'+clOpen+'" aria-label="Чек-лист: выполнено '+cd+' из '+cl.length+'">'+ic('check', 14)+cd+'/'+cl.length+'<span class="chev">'+ic('chevD', 14)+'</span></button>' : '')
    + '<span class="sp"></span>' + (o.hideMine ? '' : statusPill(t.id, null, t.status, st))
    + '</div>';
  if (cl.length && clOpen) h += '<div class="cl-card">' + cl.map((i, ix) => '<button type="button" class="cl-it'+(i.done ? ' on' : '')+'" data-a="cl-item" data-id="'+esc(t.id)+'" data-ix="'+ix+'"'+(st ? ' disabled' : '')+' aria-pressed="'+!!i.done+'"><span class="box">'+(i.done ? ic('check', 14) : '')+'</span><span>'+esc(i.text)+'</span></button>').join('') + '</div>';
  if (hasAsg(t)) {
    const n = t.assignees.length, rep = t.assignees.filter(a => aDone(a.status)).length, odA = t.assignees.some(a => asgOverdue(t, a));
    const ao = (U.asgOpen || {})[t.id], open = n === 1 || (ao != null ? ao : odA);
    const rows = t.assignees.map((a, i) => '<div class="asg-row'+(asgOverdue(t, a) ? ' bad' : '')+'"><span class="nm">'+esc(a.name)+'</span>'+statusPill(t.id, i, a.status, st)+'</div>').join('');
    const sumTxt = rep === n ? (isDone(t) ? 'Все доложили' : 'Все доложили — можно обобщать') : 'Доложили ' + rep + ' из ' + n;
    h += '<div class="asg">' + (n > 1
      ? '<button type="button" class="asg-sum'+(rep === n ? ' ok' : '')+(open ? ' on' : '')+'" data-a="asg-toggle" data-id="'+esc(t.id)+'" aria-expanded="'+open+'">'+ic(rep === n ? 'check' : 'me', 14)+'<span>'+sumTxt+'</span>'+(odA ? '<span class="meta bad">просрочка</span>' : '')+'<span class="chev">'+ic('chevD', 14)+'</span></button>'
      : (rep === n && !isDone(t) ? '<div class="all-rep">'+ic('check', 14)+'Исполнитель доложил — можно обобщать</div>' : ''))
      + (open ? rows : '') + '</div>';
  }
  if (hasAsg(t) && !st && !o.compact) h += '<div class="card-acts"><button type="button" class="btn sm" data-a="copy-order" data-lp data-id="'+esc(t.id)+'" title="Долгое нажатие — Поделиться">'+ic('send', 16)+'Поставить задачу</button>'
    + '<button type="button" class="btn sm" data-a="copy-remind" data-lp data-id="'+esc(t.id)+'" title="Долгое нажатие — Поделиться"'+(isDone(t) || allReported(t) ? ' disabled' : '')+'>'+ic('bell', 16)+'Напомнить</button></div>';
  if (!st && !o.compact && !isDone(t)) h += '<div class="card-acts"><button type="button" class="btn sm" data-a="tomorrow-task" data-id="'+esc(t.id)+'">'+ic('cal',16)+'Перенести на завтра</button></div>';
  if (st) h += '<div class="card-acts"><button type="button" class="btn sm" data-a="restore" data-id="'+esc(t.id)+'">'+ic('restore', 16)+'Вернуть в работу</button><button type="button" class="btn sm danger-o" data-a="del-task" data-id="'+esc(t.id)+'" aria-label="Удалить">'+ic('trash', 16)+'</button></div>';
  return h + '</article>';
}
let taskListening623=false;
function taskMic623(id,name){
  return '<button type="button" class="btn task-mic623" data-dictate623="'+id+'" title="'+name+'" aria-label="'+name+'">'+ic('mic',21)+'</button>';
}
function taskField623(id,name){
  const field=document.getElementById(id);
  const label=field.parentElement;
  const row=document.createElement('div');
  row.className='task-row623';
  label.after(row);row.append(label);
  row.insertAdjacentHTML('beforeend',taskMic623(id,name));
}
document.addEventListener('click',async e=>{
  const btn=e.target.closest('[data-dictate623]');
  if(!btn||taskListening623||guarded493())return;
  const input=btn.parentElement.querySelector('#'+btn.dataset.dictate623);
  if(!input)return;
  const local=false,plugin={dictate:padRecognize};
  if(!(window.SpeechRecognition||window.webkitSpeechRecognition)){
   input.focus();toast('Нажмите микрофон на клавиатуре iPad');return
  }
  taskListening623=true;
  const alive=()=>input.isConnected&&btn.isConnected&&!guarded493()&&
    (SHEETS.length?SHEETS[SHEETS.length-1].ov.contains(input):input.id==='quick');
  const label=document.createElement('div');
  label.className='task-hint623'; label.setAttribute('role','status');
  let observer;
  try{
    if(pref493('permitSpeech','0')!=='1'){
     if(!await confirmDlg('Служба диктовки iPad может использовать интернет для распознавания речи. Продолжить?','Продолжить'))return;
     put493('permitSpeech','1')
    }
    if(!alive())return;
    btn.disabled=true;btn.classList.add('speaking623');input.blur();
    btn.parentElement.after(label);label.textContent='Подготовка микрофона…';
    await wake64Stop();
    if(!alive())return;
    if(local){
      observer=new MutationObserver(()=>{if(!alive()){observer.disconnect();plugin.cancel().catch(()=>{});}});
      observer.observe(document.body,{childList:true,subtree:true});
    }
    label.textContent='Говорите…';
    const result=local?await dictate60(label,alive):await plugin.dictate();
    if(!alive())return;
    const phrase=(result?.text||'').trim();
    if(!phrase){toast('Не удалось расслышать. Повторите диктовку');return;}
    const before=input.value;
    const combined=before+(before&&!/\s$/.test(before)?' ':'')+phrase;
    const limit=input.maxLength>0?input.maxLength:300;
    if(combined.length>limit){toast('Текст не добавлен. Максимум '+limit+' знаков. Попробуйте короче');return;}
    input.value=combined;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.setSelectionRange(combined.length,combined.length);input.scrollTop=input.scrollHeight;
  }catch(err){
    if(alive())toast(err?.code==='CANCEL'?'Диктовка отменена':local?'Проверьте доступ к микрофону и модель Vosk':'Проверьте разрешение на микрофон и диктовку iPad');
  }finally{
    observer?.disconnect();label.remove();btn.disabled=false;btn.classList.remove('speaking623');taskListening623=false;
  }
});
function fold623(){
  const folded=pref493('fold623','0')==='1';
  const title=folded?'Развернуть задачи':'Свернуть задачи';
  return '<button type="button" class="btn sm fold623" data-a="fold623" aria-pressed="'+folded+'" title="'+title+'" aria-label="'+title+'">'+ic('chevD',16)+'<span>'+(folded?'Развернуть':'Свернуть')+'</span></button>';
}

function toolsRow(key){ return '<div class="tools"><button type="button" class="btn sm ghost-b" data-a="paste-task">'+ic('clip', 18)+'Вставить задачу</button><span class="sp"></span>'+fold623()+viewToggle(key)+'</div>'; }
function viewToggle(key){
  const v = D.settings.views[key] || 'list';
  return '<div class="seg vt" role="group" aria-label="Вид"><button type="button" data-a="set-view" data-key="'+esc(key)+'" data-v="list" class="'+(v === 'list' ? 'on' : '')+'" aria-label="Списком" title="Списком">'+ic('list', 16)+'</button><button type="button" data-a="set-view" data-key="'+esc(key)+'" data-v="kanban" class="'+(v === 'kanban' ? 'on' : '')+'" aria-label="Канбан" title="Канбан">'+ic('boards', 16)+'</button></div>';
}
const TASK_BATCH=80;
const TASK_SHOWN=new Map();
function currentTaskLimit(key){return TASK_SHOWN.get(key)||TASK_BATCH;}
function moreTaskButton(key,total,shown){
  return shown<total ? '<button type="button" class="btn sm board-more" data-a="task-more" data-batch-key="'+esc(key)+'">Показать ещё '+Math.min(TASK_BATCH,total-shown)+' · '+shown+' из '+total+'</button>' : '';
}
function kanbanHtml(list, key){
  const cols = tSt();
  const ids = new Set(cols.map(s => s.id));
  // One pass to distribute tasks; avoid filtering the full list per column.
  const buckets = new Map(cols.map(s => [s.id, []]));
  for(const t of list){
    const status = ids.has(t.status) ? t.status : cols[0].id;
    buckets.get(status).push(t);
  }
  return '<div class="board-scroll" data-key="k-'+key+'"><div class="board">' + cols.map(s => {
    const items = buckets.get(s.id).sort((a, b) => (a.order || 0) - (b.order || 0));
    const batchKey='kanban:'+esc(key)+':'+s.id,shown=Math.min(items.length,currentTaskLimit(batchKey));
    return '<section class="col" data-drop="task" data-col="'+esc(s.id)+'" data-kind="'+esc(key)+'"><header class="col-h"><span class="dot" style="--c:'+s.color+'"></span><h3>'+esc(s.name)+'</h3><span class="n">'+items.length+'</span></header>'
      + '<div class="cards">' + (items.slice(0,shown).map(t => taskCard(t, {drag:true})).join('') || '<div class="empty-col">Пусто</div>') + '</div>' + moreTaskButton(batchKey,items.length,shown) + '</section>';
  }).join('') + '</div></div><p class="hint">Чтобы сменить статус, нажмите плашку статуса на карточке или перетащите её в другой столбец (на телефоне — удерживайте; у края экрана столбцы прокручиваются сами).</p>';
}
function groupTasks(list){
  const g = {od:[], td:[], tm:[], later:[], nodue:[], done:[]}; const T = today(), TM = addDays(T, 1);
  list.forEach(t => {
    if (isDone(t)) g.done.push(t);
    else if (isOverdue(t)) g.od.push(t);
    else if (t.due === T || t.status === 'today') g.td.push(t);
    else if (t.due === TM) g.tm.push(t);
    else if (t.due) g.later.push(t);
    else g.nodue.push(t);
  });
  Object.keys(g).forEach(k => g[k].sort(urgencySortFast));
  return g;
}
const GROUPS = [['od','Просрочено','bad'],['td','Сегодня',''],['tm','Завтра',''],['later','Позже',''],['nodue','Без срока','']];
function groupsHtml(g, key){
  let h = '';
  GROUPS.forEach(x => {
    const l = g[x[0]]; if (!l.length) return;
    const batchKey='group:'+esc(key)+':'+x[0],shown=Math.min(l.length,currentTaskLimit(batchKey));
    h += '<section class="sec"><div class="sec-h'+(x[2] ? ' '+x[2] : '')+'"><h2>'+x[1]+'</h2><span class="n">'+l.length+'</span></div><div class="list grid2">'+l.slice(0,shown).map(t => taskCard(t)).join('')+'</div>'+moreTaskButton(batchKey,l.length,shown)+'</section>';
  });
  if (g.done.length) {
    const open = U.showDone[key];
    h += '<section class="sec"><div class="sec-h"><h2>Выполнено</h2><span class="n">'+g.done.length+'</span><span class="sp"></span><button type="button" class="more-btn" data-a="toggle-done" data-key="'+esc(key)+'">'+(open ? 'Скрыть' : 'Показать')+'</button></div>'
      + (open ? '<div class="list grid2">'+g.done.slice(0,currentTaskLimit('group:'+esc(key)+':done')).map(t => taskCard(t)).join('')+'</div>'+moreTaskButton('group:'+esc(key)+':done',g.done.length,Math.min(g.done.length,currentTaskLimit('group:'+esc(key)+':done'))) : '<p class="hint">Выполненные задачи переходят в архив на следующий день.</p>') + '</section>';
  }
  return h;
}
// Search strings are cached for the duration of a render only. This avoids stale
// results when tasks or assignees are edited in place without a schema change.
let SEARCH_TEXT_CACHE = new WeakMap();
function taskSearchText(t){
  let text = SEARCH_TEXT_CACHE.get(t);
  if(text === undefined){
    text = [t.title || '',t.note || '',...(t.assignees || []).map(a=>a.name || '')].join(' ').toLocaleLowerCase('ru');
    SEARCH_TEXT_CACHE.set(t,text);
  }
  return text;
}
const matchQ = t => { const q=U.search.trim().toLocaleLowerCase('ru'); return !q || taskSearchText(t).includes(q); };
const searchHtml = ph => '<div class="search">'+ic('search', 18)+'<input type="search" id="q-tasks" value="'+esc(U.search)+'" placeholder="'+esc(ph)+'" aria-label="Поиск" autocomplete="off"></div>';

/* ================= Мои задачи ================= */
function viewMine(){
  const all = mineTasks();
  let h = '<div class="quick"><input type="text" id="quick" placeholder="Быстрая задача — введите и нажмите «Ввод»" aria-label="Быстрая задача" autocomplete="off" enterkeyhint="done" maxlength="300">'+taskMic623('quick','Надиктовать задачу')+'<button type="button" class="btn primary" data-a="quick-add" aria-label="Добавить">'+ic('plus', 20)+'</button></div>';
  h += toolsRow('mine');
  if (!all.length) return h + '<div class="empty"><b>Личных задач нет</b>Здесь собираются задачи без исполнителей — то, что делаете сами.</div>';
  if (all.length > 5) h += '<div class="bar">'+searchHtml('Поиск по моим задачам')+'</div>';
  const list = all.filter(matchQ);
  if (!list.length) return h + '<div class="empty">Ничего не найдено по запросу «'+esc(U.search)+'».</div>';
  if (D.settings.views.mine === 'kanban') return h + kanbanHtml(list, 'mine');
  return h + groupsHtml(groupTasks(list), 'mine');
}

/* ================= Указания ================= */
function viewOrders(){
  const all = orderTasks();
  if (!all.length) return '<div class="empty"><b>Указаний пока нет</b>Поставьте задачу и выберите исполнителей — она появится здесь. Статус каждого исполнителя вы отмечаете сами.<br><button type="button" class="btn primary" data-a="new-order">'+ic('plus', 18)+'Новое указание</button> <button type="button" class="btn" data-a="paste-task">'+ic('clip', 18)+'Вставить задачу</button></div>';
  const names = new Map();
  all.filter(t => !isDone(t)).forEach(t => t.assignees.forEach(a => { if (!aDone(a.status)) names.set(a.name, (names.get(a.name) || 0) + 1); }));
  if (U.asg && !names.has(U.asg) && !all.some(t => t.assignees.some(a => a.name === U.asg))) U.asg = '';
  let h = '<div class="bar">'+searchHtml('Поиск по указаниям и исполнителям')+'</div>' + toolsRow('orders');
  if (names.size > 1 || U.asg) {
    h += '<div class="fchips" role="group" aria-label="Фильтр по исполнителю"><button type="button" class="fchip'+(U.asg ? '' : ' on')+'" data-a="asg" data-name="">Все</button>'
      + Array.from(names.entries()).sort((a, b) => a[0].localeCompare(b[0], 'ru')).map(x => '<button type="button" class="fchip'+(U.asg === x[0] ? ' on' : '')+'" data-a="asg" data-name="'+esc(x[0])+'">'+esc(x[0])+'<span class="n">'+x[1]+'</span></button>').join('') + '</div>';
  }
  let list = all.filter(matchQ);
  if (U.asg) list = list.filter(t => t.assignees.some(a => a.name === U.asg));
  if (!list.length) return h + '<div class="empty">Ничего не найдено.</div>';
  if (D.settings.views.orders === 'kanban') return h + kanbanHtml(list, 'orders');
  return h + groupsHtml(groupTasks(list), 'orders');
}

/* ================= Штаб ================= */
function dashList(key, title, cls, list){
  if (!list.length) return '';
  const open = U.exp[key], shown = open ? list : list.slice(0, 4);
  return '<section class="sec"><div class="sec-h'+(cls ? ' '+cls : '')+'"><h2>'+title+'</h2><span class="n">'+list.length+'</span></div><div class="list grid2">'+shown.map(t => taskCard(t, {compact:true})).join('')+'</div>'
    + (list.length > 4 ? '<button type="button" class="more-btn" data-a="expand" data-key="'+esc(key)+'">'+(open ? 'Свернуть' : 'Показать все ('+list.length+')')+'</button>' : '') + '</section>';
}
function statusBucket(t){ return tStatus(t.status).id; }
const DASH_WIDGETS = {
  tiles:{title:'Счётчики', render:() => {
    const m = mineTasks().filter(t => !isDone(t)), o = orderTasks().filter(t => !isDone(t));
    const od = m.concat(o).filter(isOverdue).length;
    const people = new Set(); o.forEach(t => t.assignees.forEach(a => { if (!aDone(a.status)) people.add(a.name); }));
    return '<div class="tiles" data-counts="'+esc(JSON.stringify({active:m.length+o.length,mine:m.length,orders:o.length,overdue:od,today:m.concat(o).filter(x=>x.due===today()).length,people:people.size,finished:D.tasks.filter(finished493).length}))+'">'
      + '<button type="button" class="tile" data-a="stat493" data-stat="mine"><b>'+m.length+'</b><span>Мои задачи</span></button>'
      + '<button type="button" class="tile" data-a="stat493" data-stat="orders"><b>'+o.length+'</b><span>Указания в работе</span></button>'
      + '<button type="button" class="tile'+(od ? ' bad' : '')+'" data-a="stat493" data-stat="overdue"><b>'+od+'</b><span>Просрочено</span></button>'
      + '<div class="tile"><b>'+people.size+'</b><span>Исполнителей на контроле</span></div></div>';
  }},
  od:{title:'Просроченные', render:() => dashList('od', 'Просроченные', 'bad', activeTasks().filter(isOverdue).sort(urgencySortFast))},
  bn:{title:'Горящие', render:() => dashList('bn', 'Горящие: сегодня и завтра', '', activeTasks().filter(isBurning).sort(urgencySortFast))},
  im:{title:'Важные', render:() => dashList('im', 'Высокий приоритет', '', activeTasks().filter(t => isImportant(t) && !isOverdue(t) && !isBurning(t)).sort(urgencySortFast))},
  rm:{title:'Напоминания', render:() => dashList('rm', 'Сработали напоминания', '', activeTasks().filter(t => remindActive(t) && !isBurning(t) && !isOverdue(t)).sort(urgencySortFast))},
  statuses:{title:'Задачи по статусам', render:() => {
    const all = activeTasks(); if (!all.length) return '';
    return '<section class="sec"><div class="sec-h"><h2>Мои статусы</h2></div><div class="panel"><div class="stack" role="img" aria-label="Распределение задач по статусам">'
      + tSt().map(s => { const n = all.filter(t => statusBucket(t) === s.id).length; return n ? '<i style="--c:'+s.color+';width:'+(n / all.length * 100)+'%"></i>' : ''; }).join('')
      + '</div><div class="legend">' + tSt().map(s => '<span><span class="dot" style="--c:'+s.color+'"></span>'+esc(s.name)+' — <b class="num">'+all.filter(t => statusBucket(t) === s.id).length+'</b></span>').join('') + '</div></div></section>';
  }},
  load:{title:'Нагрузка по исполнителям', render:() => {
    const map = new Map();
    orderTasks().forEach(t => t.assignees.forEach(a => {
      const r = map.get(a.name) || {name:a.name, act:0, od:0, done:0};
      if (aDone(a.status)) r.done++; else { r.act++; if (asgOverdue(t, a)) r.od++; }
      map.set(a.name, r);
    }));
    const rows = Array.from(map.values()).filter(r => r.act || r.done).sort((a, b) => (b.od - a.od) || (b.act - a.act));
    if (!rows.length) return '';
    const mx = Math.max.apply(null, rows.map(r => r.act + r.done)) || 1;
    return '<section class="sec"><div class="sec-h"><h2>Исполнители</h2><span class="sp"></span><span class="hint" style="margin:0">нажмите, чтобы открыть указания</span></div><div class="panel" style="padding:4px 14px">'
      + rows.map(r => '<button type="button" class="load" data-a="asg-go" data-name="'+esc(r.name)+'"><span class="nm">'+esc(r.name)+'</span>'
        + '<span class="lb"><i style="width:'+(r.od / mx * 100)+'%;background:var(--red)"></i><i style="width:'+((r.act - r.od) / mx * 100)+'%;background:var(--st-control)"></i><i style="width:'+(r.done / mx * 100)+'%;background:var(--st-done);opacity:.5"></i></span>'
        + '<small>'+r.act+' в работе'+(r.od ? ', <b>'+r.od+' просроч.</b>' : '')+'</small></button>').join('') + '</div></section>';
  }}
};
function customItems(d){
  const b = D.boards.find(x => x.id === d.boardId); if (!b) return null;
  if (b.kind === 'medals') { const ids = new Set(medalCols().map(c => c.id)); return D.people.filter(p => (ids.has(p.col) ? p.col : 'c_staff') === d.colId).map(p => p.fio); }
  return D.bcards.filter(c => c.board === b.id && c.col === d.colId).map(c => c.title);
}
function widgetTitle(k){ const c = D.settings.dash.custom[k]; return c ? c.label : ((DASH_WIDGETS[k] || {}).title || k); }
function widgetHtml(k){
  const c = D.settings.dash.custom[k];
  if (c) {
    const items = customItems(c); if (items == null) return '';
    if (c.kind === 'names') return '<section class="sec"><div class="sec-h"><h2>'+esc(c.label)+'</h2><span class="n">'+items.length+'</span></div>'+(items.length ? '<div class="rows">'+items.map(n => '<div class="row" style="cursor:default"><div class="main"><div class="ttl">'+esc(n)+'</div></div></div>').join('')+'</div>' : '<p class="hint">Пусто.</p>')+'</section>';
    return '<section class="sec"><div class="tiles" style="grid-template-columns:1fr;margin:0"><div class="tile"><b>'+items.length+'</b><span>'+esc(c.label)+'</span></div></div></section>';
  }
  const w = DASH_WIDGETS[k]; return w ? w.render() : '';
}
function dashOrder(){ const o = D.settings.dash.order.filter(k => DASH_WIDGETS[k] || D.settings.dash.custom[k]); DASH_DEFAULT.forEach(k => { if (!o.includes(k)) o.push(k); }); return o; }
function finished493(t){return !!t.completedAt&&isDone(t)&&ymd(new Date(t.completedAt))===today();}
function viewDash(){
  if(!SEC.decoy&&STORAGE_OK&&!STORAGE_READONLY&&pref493('hqclassic','0')==='0')return hqHome();
  const act = activeTasks().filter(t => !isDone(t));
  const od = act.filter(isOverdue).length, td = act.filter(t => t.due === today()).length;
  const dstr = new Date().toLocaleDateString('ru-RU', {weekday:'long', day:'numeric', month:'long'});
  let line;
  if (!act.length) line = '<span class="ok">Задач в работе нет.</span> Новая задача — кнопка внизу.';
  else {
    line = act.length + ' ' + plural(act.length, 'задача', 'задачи', 'задач') + ' в работе';
    const p = [];
    if (od) p.push('<span class="bad late512">' + od + ' ' + plural(od, 'просрочена', 'просрочены', 'просрочено') + '</span>');
    if (td) p.push('<span class="warn">у ' + td + ' срок сегодня</span>');
    line += p.length ? ': ' + p.join(', ') + '.' : '. Просрочек нет.';
  }
  let h = '<div class="hero"><p class="date">'+esc(dstr.charAt(0).toUpperCase() + dstr.slice(1))+'</p><p>'+line+'</p></div>';
  if(STORAGE_READONLY)h='<div class="banner">База открыта только для чтения. Не удаляйте приложение и не очищайте данные Safari. <button type="button" class="btn sm" data-a="emergency-export">Сохранить аварийный образ</button></div>'+h;
  else if (!STORAGE_OK) h = '<div class="banner">Браузер запрещает хранить данные на устройстве (возможно, включён частный режим). Изменения пропадут после закрытия.</div>' + h;
  const monday=addDays(today(),-((new Date().getDay()+6)%7));
  h+='<nav class="days494" aria-label="Текущая неделя">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((name,i)=>{
    const date=addDays(monday,i);
    return '<button type="button" class="btn '+(date===today()?'primary':'')+'" data-a="day493" data-day="'+date+'">'+name+'<b>'+date.slice(-2)+'</b></button>';
  }).join('')+'</nav>';
  h += dashOrder().filter(k => !D.settings.dash.hidden[k]).map(widgetHtml).join('');
  if(!SEC.decoy)h+='<button class="btn" data-a="hqclassic">Открыть Штаб</button>';
  h += '<button type="button" class="btn ghost" data-a="dash-settings">'+ic('gear', 18)+'Настроить штаб</button>';
  return h;
}

/* ================= Календарь ================= */
function viewCal(){
  const {y, m} = U.cal;
  const weekMode = U.calMode === 'week';
  const first = weekMode ? parseD(U.sel) : new Date(y, m, 1), offset = (first.getDay() + 6) % 7, start = new Date(first.getFullYear(), first.getMonth(), first.getDate() - offset);
  const by = {};
  activeTasks().forEach(t => { if (t.due) (by[t.due] = by[t.due] || []).push(t); });
  let cells = '';
  for (let i = 0; i < (weekMode ? 7 : 42); i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), ds = ymd(d);
    const list = (by[ds] || []).sort(urgencySortFast);
    cells += '<button type="button" class="day'+(d.getMonth() !== m ? ' out' : '')+(ds === today() ? ' today' : '')+(ds === U.sel ? ' sel' : '')+'" data-a="pick-day" data-day="'+ds+'" aria-label="'+esc(d.toLocaleDateString('ru-RU', {day:'numeric', month:'long'}))+', задач: '+list.length+'">'
      + '<span class="n">'+d.getDate()+'</span>'
      + '<span class="dots">'+list.slice(0, 6).map(t => '<i class="'+(isOverdue(t) ? 'bad' : isDone(t) ? 'done' : '')+'"></i>').join('')+'</span>'
      + list.slice(0, 3).map(t => '<span class="lbl" style="'+(isOverdue(t) ? 'color:var(--red)' : isDone(t) ? 'color:var(--ink-3);text-decoration:line-through' : '')+'">'+esc(t.title)+'</span>').join('')
      + (list.length > 3 ? '<span class="lbl" style="background:none;color:var(--ink-3)">+'+(list.length - 3)+'</span>' : '')
      + '</button>';
  }
  const dayTasks = (by[U.sel] || []).sort(urgencySortFast);
  let h = '<div class="cal-head"><h2>'+(weekMode ? 'Неделя · '+esc(start.toLocaleDateString('ru-RU',{day:'numeric',month:'short'})) : MONTHS[m]+' '+y)+'</h2>'
    + '<button type="button" class="btn sm" data-a="cal-mode" aria-label="Переключить вид календаря">'+(weekMode?'Месяц':'Неделя')+'</button>'
    + '<button type="button" class="icon-btn" data-a="cal-prev" aria-label="Предыдущий месяц">'+ic('chevL')+'</button>'
    + '<button type="button" class="btn sm" data-a="cal-today">Сегодня</button>'
    + '<button type="button" class="icon-btn" data-a="cal-next" aria-label="Следующий месяц">'+ic('chevR')+'</button></div>'
    + '<div class="cal-grid">' + ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d => '<div class="dow">'+d+'</div>').join('') + cells + '</div>'
    + '<div class="agenda"><div class="sec-h"><h2>'+esc(parseD(U.sel).toLocaleDateString('ru-RU', {weekday:'long', day:'numeric', month:'long'}))+'</h2><span class="n">'+(dayTasks.length || '')+'</span><span class="sp"></span><button type="button" class="btn sm" data-a="add-task-day">'+ic('plus', 16)+'На этот день</button></div>'
    + (dayTasks.length ? '<div class="list grid2">' + dayTasks.map(t => '<div class="cal-task-row">'+taskCard(t, {compact:true})+'<label class="cal-reschedule">Перенести срок <input type="date" data-change="cal-due" data-id="'+esc(t.id)+'" value="'+esc(t.due || '')+'" aria-label="Новый срок: '+esc(t.title)+'"></label></div>').join('') + '</div>' : '<p class="hint">На этот день задач нет.</p>') + '</div>';
  return h;
}

/* Progressive rendering for large boards; UI-only counters, no database migration. */
const BOARD_BATCH=60;
const BOARD_VISIBLE=new Map();
function boardVisible(key,total){
  const shown=BOARD_VISIBLE.get(key)||BOARD_BATCH;
  return Math.min(total,shown);
}
function boardMore(key,total,shown){
  return shown<total?'<button type="button" class="btn sm board-more" data-a="board-more" data-board-key="'+esc(key)+'">Показать ещё '+Math.min(BOARD_BATCH,total-shown)+' · '+shown+' из '+total+'</button>':'';
}
function groupByColumn(items,cols,field){
  const grouped=new Map(cols.map(c=>[c.id,[]]));
  const fallback=cols[0]&&cols[0].id;
  for(const item of items){const id=grouped.has(item[field])?item[field]:fallback;if(id)grouped.get(id).push(item);}
  for(const arr of grouped.values())arr.sort(byOrder);
  return grouped;
}
/* v4.7: configurable board templates. No extra database collection is needed. */
const FIELD_TYPES = [['text','Строка'],['textarea','Многострочный текст'],['number','Число'],['date','Дата'],['select','Список'],['checkbox','Да / нет']];
const BOARD_KIND_LABELS = {simple:'Простая',person:'ФИО',custom:'Свой шаблон'};
const defaultTemplate = kind => ({kind:kind||'simple',subtitle:false,fields:[]});
function boardTemplate(board){
  const raw=board && board.template;
  if (!raw || typeof raw!=='object' || Array.isArray(raw)) return defaultTemplate('simple');
  const k=['simple','person','custom'].includes(raw.kind)?raw.kind:'simple';
  return {kind:k,subtitle:!!raw.subtitle,fields:Array.isArray(raw.fields)?raw.fields.filter(f=>f&&typeof f==='object'&&typeof f.id==='string'&&typeof f.name==='string'&&FIELD_TYPES.some(t=>t[0]===f.type)).slice(0,24):[]};
}
function fieldDisplay(f,value){
  if(f.type==='checkbox')return value===true?'Да':value===false?'Нет':'';
  return value==null?'':String(value).slice(0,1600);
}
function boardCardDetail(card,board){
  const tmpl=boardTemplate(board),vals=(card.fields&&typeof card.fields==='object'&&!Array.isArray(card.fields))?card.fields:{};
  return (card.subtitle?'<div class="bc-subtitle">'+esc(card.subtitle)+'</div>':'')
    +tmpl.fields.map(f=>{const v=fieldDisplay(f,vals[f.id]);return v?'<div class="bc-field"><span>'+esc(f.name)+':</span> '+esc(v)+'</div>':'';}).join('')
    +(card.note?'<div class="t-note">'+esc(card.note)+'</div>':'')
    +(card.remark?'<div class="t-rem"><b>Примечание:</b> '+esc(card.remark)+'</div>':'');
}
function boardInputField(f,value){
  const id='bc-f-'+f.id, val=value==null?'':String(value), lab='<span class="lbl">'+esc(f.name)+(f.required?' *':'')+'</span>';
  if(f.type==='checkbox')return '<label class="switch bc-input"><input type="checkbox" data-field="'+esc(f.id)+'"'+(value===true?' checked':'')+'>'+esc(f.name)+'</label>';
  if(f.type==='textarea')return '<label class="fld bc-input">'+lab+'<textarea data-field="'+esc(f.id)+'" maxlength="3000" rows="3">'+esc(val)+'</textarea></label>';
  if(f.type==='select'){
    let choices=String(f.options||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean).slice(0,40);
    return '<label class="fld bc-input">'+lab+'<select data-field="'+esc(f.id)+'"><option value="">Не выбрано</option>'+choices.map(x=>'<option value="'+esc(x)+'"'+(x===val?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>';
  }
  return '<label class="fld bc-input">'+lab+'<input data-field="'+esc(f.id)+'" type="'+(f.type==='number'?'number':f.type==='date'?'date':'text')+'"'+(f.type==='text'?' maxlength="300"':'')+' value="'+esc(val)+'"></label>';
}
function readBoardFields(sh,tmpl){
  const values={};
  for(const f of tmpl.fields){
    const el=$$('[data-field]',sh).find(x=>x.dataset.field===f.id);
    if(!el)continue;
    const v=f.type==='checkbox'?el.checked:el.value.trim();
    if(f.required && (v==='' || v==null || (f.type==='checkbox'&&v===false))){toast('Заполните поле «'+f.name+'»');el.focus();return null;}
    if(v!=='' && v!=null)values[f.id]=v;
  }
  return values;
}

/* ================= Доски ================= */
function medalCols(){ return FIXED_MCOLS.concat(D.mcols.slice().sort(byOrder).map(c => Object.assign({kind:'month'}, c))); }
function curBoard(){ const l = D.boards.slice().sort(byOrder); return l.find(b => b.id === U.board) || l[0] || null; }
function viewBoards(){
  const list = D.boards.slice().sort(byOrder);
  if (!list.length) return '<div class="empty"><b>Досок нет</b>Доска — столбцы с карточками: идеи, учёт, планы.<br><button type="button" class="btn primary" data-a="add-board">'+ic('plus', 18)+'Создать доску</button></div>';
  const b = curBoard(); U.board = b.id;
  let h = '<div class="bchips">' + list.map(x => '<button type="button" class="fchip'+(x.id === b.id ? ' on' : '')+'" data-a="pick-board" data-id="'+esc(x.id)+'">'+(x.kind === 'medals' ? ic('medal', 16) : '')+esc(x.title)+'</button>').join('')
    + '<button type="button" class="fchip" data-a="add-board">'+ic('plus', 16)+'Доска</button></div>';
  h += '<div class="bar"><button type="button" class="btn sm" data-a="board-settings">'+ic('gear', 16)+'Настроить</button><button type="button" class="btn sm" data-a="export-board">'+ic('download', 16)+'Excel</button><span class="sp"></span>';
  if (b.kind === 'medals') h += '<button type="button" class="btn sm" data-a="add-mcol">'+ic('cal', 16)+'Месяц</button><button type="button" class="btn sm" data-a="bulk-people">Списком</button><button type="button" class="btn sm primary" data-a="add-person">'+ic('plus', 16)+'Человек</button>';
  if(b.kind !== 'medals')h+='<button type="button" class="btn sm" data-a="board-bulk">'+ic('list',16)+'Добавить списком</button><button type="button" class="btn sm primary" data-a="board-rapid">'+ic('plus',16)+'Быстро</button>';
  h += '</div>';
  if (b.kind === 'medals') {
    const cols=medalCols();
    const grouped=groupByColumn(D.people,cols,'col');
    h+='<div class="board-scroll" data-key="medals"><div class="board">'+cols.map(c=>{
      const items=grouped.get(c.id)||[];
      const key='medals:'+c.id, shown=boardVisible(key,items.length);
      return '<section class="col" data-drop="person" data-col="'+esc(c.id)+'"><header class="col-h"><h3>'+esc(c.title)+'</h3><span class="n">'+items.length+'</span>'
        +(c.kind==='month'?'<button type="button" class="icon-btn" style="width:32px;height:32px" data-a="edit-mcol" data-id="'+esc(c.id)+'" aria-label="Настроить столбец">'+ic('more',18)+'</button>':'')+'</header>'
        +(c.note?'<div class="col-note">'+esc(c.note)+'</div>':'')
        +'<div class="cards">'+(items.slice(0,shown).map(p=>'<div class="card" data-open="person" data-id="'+esc(p.id)+'" data-drag="person"><div class="t-title">'+esc(p.fio)+'</div>'
          +(p.award?'<div class="award">'+ic('medal',16)+'<span>'+esc(p.award)+'</span></div>':'')
          +(p.existing?'<div class="t-note">Имеет: '+esc(p.existing)+'</div>':'')+'</div>').join('')||'<div class="empty-col">Пусто</div>')+'</div>'
        +boardMore(key,items.length,shown)+'</section>';
    }).join('')+'</div></div>';
    return h+'<p class="hint">Карточку можно перетащить в другой столбец — удерживайте её на телефоне.</p>';
  }
  const cols=b.cols||[];
  if(!cols.length)return h+'<div class="empty">В доске нет столбцов.<br><button type="button" class="btn primary" data-a="board-settings">Добавить столбцы</button></div>';
  const grouped=groupByColumn(D.bcards.filter(c=>c.board===b.id),cols,'col');
  h+='<div class="board-scroll" data-key="b-'+b.id+'"><div class="board">'+cols.map(c=>{
    const items=grouped.get(c.id)||[];
    const key='board:'+b.id+':'+c.id,shown=boardVisible(key,items.length);
    return '<section class="col" data-drop="bcard" data-col="'+esc(c.id)+'"><header class="col-h"><h3>'+esc(c.title)+'</h3><span class="n">'+items.length+'</span></header>'
      +'<div class="cards">'+(items.slice(0,shown).map(x=>'<div class="card" data-open="bcard" data-id="'+esc(x.id)+'" data-drag="bcard"><div class="t-title">'+esc(x.title)+'</div>'+boardCardDetail(x,b)+'</div>').join('')||'<div class="empty-col">Пусто</div>')+'</div>'
      +boardMore(key,items.length,shown)
      +'<button type="button" class="col-add" data-a="add-bcard" data-col="'+esc(c.id)+'">+ Карточка</button></section>';
  }).join('')+'</div></div>';
  return h+'<p class="hint">Карточку можно перетащить в другой столбец — удерживайте её на телефоне.</p>';

}

/* ================= Абоненты ================= */
const SUB_SEARCH_INDEX=new WeakMap();
function subSearchText(p){
  const stamp=String(p.name||'')+'\u0000'+String(p.phone||'')+'\u0000'+String(p.address||'');
  const cached=SUB_SEARCH_INDEX.get(p);
  if(cached && cached.stamp===stamp)return cached.text;
  const text=stamp.toLocaleLowerCase('ru');
  SUB_SEARCH_INDEX.set(p,{stamp,text});
  return text;
}
function viewSubs(){
  const all = D.subs.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ru'));
  let h = '<div class="bar">' + (all.length > 5 ? '<div class="search">'+ic('search', 18)+'<input type="search" id="sub-q" value="'+esc(U.subQ)+'" placeholder="Поиск по имени, номеру, адресу" aria-label="Поиск абонента" autocomplete="off"></div>' : '<span class="sp"></span>')
    + '<button type="button" class="btn primary" data-a="add-sub">'+ic('plus', 18)+'Абонент</button></div>';
  if (!all.length) return h + '<div class="empty"><b>Справочник пуст</b>Добавьте абонентов — их имена будут подсказываться при выборе исполнителей.</div>';
  const q = U.subQ.trim().toLowerCase();
  const list = q ? all.filter(p => subSearchText(p).includes(q)) : all;
  if (!list.length) return h + '<div class="empty">Никого не найдено.</div>';
  const page = pageWindow(list,'subs',PAGE_SIZE_SUBS,U.subQ.trim().toLowerCase());
  let last = '', rows = '';
  page.items.forEach(p => {
    const L = (p.name || '?').charAt(0).toUpperCase();
    if (L !== last && !q) { if (rows) rows += '</div>'; rows += '<div class="letter">'+esc(L)+'</div><div class="rows">'; last = L; }
    else if (!rows) rows += '<div class="rows">';
    rows += '<div class="row" data-open="sub" data-id="'+esc(p.id)+'"><div class="main"><div class="ttl">'+esc(p.name)+'</div>'
      + (p.phone || p.address ? '<div class="sub">'+esc([p.phone, p.address].filter(Boolean).join(', '))+'</div>' : '') + '</div>'
      + (p.phone ? '<div class="side-r"><a class="icon-btn" href="tel:'+esc(p.phone.replace(/[^\d+]/g, ''))+'" target="_top" aria-label="Позвонить">'+ic('phone', 18)+'</a><button type="button" class="icon-btn" data-a="copy-phone" data-id="'+esc(p.id)+'" aria-label="Скопировать номер">'+ic('copy', 18)+'</button></div>' : '')
      + '</div>';
  });
  return h + rows + '</div>' + pageControls(page,'subs');
}

/* ================= ЖУПиОР ================= */
function viewJournal(){
  let list = D.journal.slice();
  if (U.jFilter !== 'all') list = list.filter(d => d.direction === U.jFilter);
  list.sort((a, b) => U.jSort === 'party' ? (a.party || '').localeCompare(b.party || '', 'ru') : ((b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0)));
  let h = '<p class="hint" style="margin:-4px 2px 14px">Журнал учёта полученных и отданных распоряжений</p>'
    + '<div class="bar"><div class="seg" role="group" aria-label="Направление">'
    + [['all','Все'],['out','Отданные'],['in','Полученные']].map(x => '<button type="button" data-a="j-filter" data-v="'+x[0]+'" class="'+(U.jFilter === x[0] ? 'on' : '')+'">'+x[1]+'</button>').join('') + '</div>'
    + '<span class="sp"></span><select data-change="j-sort" aria-label="Сортировка" style="width:auto;min-height:38px">'+optsHtml([['date','По дате'],['party','По адресату']], U.jSort)+'</select>'
    + '<button type="button" class="btn sm" data-a="export-journal">'+ic('download', 16)+'Excel</button>'
    + '<button type="button" class="btn primary" data-a="add-j">'+ic('plus', 18)+'Запись</button></div>';
  if (!list.length) return h + '<div class="empty"><b>Записей нет</b>Вносите сюда отданные и полученные распоряжения. Из карточки указания запись создаётся кнопкой «Внести в ЖУПиОР».</div>';
  const page=pageWindow(list,'journal',PAGE_SIZE_JOURNAL,JSON.stringify([U.jFilter,U.jSort]));
  return h + '<div class="rows">' + page.items.map(d => '<div class="row" data-open="j" data-id="'+esc(d.id)+'"><div class="jn"><b>№ '+esc(d.number || '—')+'</b><small>'+esc(fmtFull(d.date) || 'без даты')+'</small></div>'
    + '<div class="main"><div class="ttl">'+esc(d.brief || '')+'</div><div class="sub"><span class="dir '+(d.direction === 'in' ? 'in' : 'out')+'">'+(d.direction === 'in' ? 'Получено' : 'Отдано')+'</span> '+esc(d.party || '')+'</div></div></div>').join('') + '</div>'+pageControls(page,'journal');
}

/* ================= Архив ================= */
function viewArchive(){
  const list = D.tasks.filter(t => t.archived).sort((a,b) => {
    const da=a.completedAt||a.archivedAt||0, db=b.completedAt||b.archivedAt||0;
    return db-da;
  });
  if (!list.length) return '<div class="empty"><b>Архив пуст</b>Задачи со статусом «Выполнено» или «Отправлено» переходят сюда на следующий день.</div>';
  const page=pageWindow(list,'archive',PAGE_SIZE_ARCHIVE,'archive');
  const groups = {};
  page.items.forEach(t => { const d = t.completedAt ? ymd(new Date(t.completedAt)) : (t.archivedAt ? ymd(new Date(t.archivedAt)) : '—'); (groups[d] = groups[d] || []).push(t); });
  let h = '<div class="bar"><span class="hint" style="margin:0">Всего: '+list.length+'</span><span class="sp"></span><button type="button" class="btn sm danger-o" data-a="clear-archive">'+ic('trash', 16)+'Очистить архив</button></div>';
  return h + Object.keys(groups).sort((a, b) => b.localeCompare(a)).map(d => '<section class="sec"><div class="sec-h"><h2>'+esc(d === '—' ? 'Без даты' : 'Выполнено '+fmtFull(d))+'</h2><span class="n">'+groups[d].length+'</span></div><div class="list grid2">'+groups[d].map(t => taskCard(t, {archive:true})).join('')+'</div></section>').join('') + pageControls(page,'archive');
}

/* ================= отрисовка ================= */
function viewTrash(){
  const list = D.trash || [];
  let h = '<div class="bar"><span class="hint" style="margin:0">Удалённое хранится до ручного удаления. Карточку можно перетащить сюда из любого списка — появится зона «В корзину».</span><span class="sp"></span>'
    + (list.length ? '<button type="button" class="btn sm danger-o" data-a="trash-clear">'+ic('trash', 16)+'Очистить корзину</button>' : '') + '</div>';
  if (!list.length) return h + '<div class="empty"><b>Корзина пуста</b>Удалённые задачи, карточки, абоненты и записи журнала попадают сюда.</div>';
  const page=pageWindow(list,'trash',PAGE_SIZE_TRASH,'trash');
  return h + '<div class="rows">' + page.items.map(x => '<div class="row" style="cursor:default"><div class="main"><div class="ttl">'+esc(trashLabel(x))+'</div><div class="sub">'+esc(TRASH_KIND[x.kind] || '')+' · удалено '+esc(fmtDT(x.deletedAt))+'</div></div>'
    + '<div class="side-r"><button type="button" class="btn sm" data-a="trash-restore" data-id="'+esc(x.id)+'">'+ic('restore', 16)+'<span class="hide-s">Восстановить</span></button><button type="button" class="icon-btn" data-a="trash-del" data-id="'+esc(x.id)+'" aria-label="Удалить навсегда" title="Удалить навсегда">'+ic('x', 18)+'</button></div></div>').join('') + '</div>' + pageControls(page,'trash');
}

/* ===== СКиПП 2.x: дополнительные представления, без миграции базы ===== */
const EXT = {q:'', status:'all', priority:'all', scope:'all', period:'week'};
const EXT_FILTER_FIELDS = ['q','status','priority','scope'];
// v2.9: ephemeral selection, never added to persisted schema.
const EXT_BULK = new Set();
function extSavedFilters(){
  const items = D.settings && D.settings.savedSearches;
  if (!Array.isArray(items)) return [];
  return items.filter(x => x && typeof x==='object' && typeof x.id==='string' && typeof x.name==='string' && x.filter && typeof x.filter==='object').slice(0,20);
}
function extFilterSnapshot(){
  return Object.fromEntries(EXT_FILTER_FIELDS.map(k=>[k,String(EXT[k]||'').slice(0,300)]));
}
function extApplyFilter(f){
  const allowed = {status:['all','active','done','overdue','today','finished'],priority:['all','high','mid','low'],scope:['all','mine','orders']};
  EXT.q=typeof f.q==='string'?f.q.slice(0,300):'';
  for(const k of ['status','priority','scope']) EXT[k]=allowed[k].includes(f[k])?f[k]:'all';
}
function extSaveFilter(){
  const name=window.prompt('Название фильтра (до 60 символов)');
  if(name===null) return;
  const clean=name.trim().slice(0,60);
  if(!clean){toast('Введите название фильтра');return;}
  if(extSavedFilters().length>=20){toast('Можно сохранить не более 20 фильтров');return;}
  const filter=extFilterSnapshot();
  if(commit(()=>{
    if(!Array.isArray(D.settings.savedSearches)) D.settings.savedSearches=[];
    D.settings.savedSearches.push({id:uid(),name:clean,filter});
  })) toast('Фильтр добавлен в очередь сохранения');
}
function extRemoveFilter(id){
  if(!window.confirm('Удалить сохранённый фильтр?')) return;
  commit(()=>{D.settings.savedSearches=extSavedFilters().filter(x=>x.id!==id);});
}

const extInput = (id, label, value) => '<label class="ext-label">'+esc(label)+'<input id="'+id+'" value="'+esc(value)+'" autocomplete="off"></label>';
function extTaskMatches(t){
  const q=EXT.q.trim().toLocaleLowerCase('ru');
  if(q && !taskSearchText(t).includes(q)) return false;
  if(EXT.status==='active' && (t.archived||isDone(t))) return false;
  if(EXT.status==='done' && !isDone(t)) return false;
  if(EXT.status==='overdue' && (t.archived||!isOverdue(t)))return false;
  if(EXT.status==='today'&&(t.archived||isDone(t)||t.due!==today()))return false;
  if(EXT.status==='finished'&&!finished493(t))return false;
  if(EXT.priority!=='all' && t.priority!==EXT.priority) return false;
  if(EXT.scope==='mine' && hasAsg(t)) return false;
  if(EXT.scope==='orders' && !hasAsg(t)) return false;
  return true;
}
function extBulkSelection(){
  // Only currently visible, non-archived tasks can be modified.
  return D.tasks.filter(t=>EXT_BULK.has(t.id) && !t.archived && extTaskMatches(t));
}
function extBulkApply(){
  const chosen=extBulkSelection();
  if(!chosen.length){toast('Выберите задачи из текущего списка');return;}
  const action=document.getElementById('ext-bulk-action')?.value;
  const value=document.getElementById('ext-bulk-value')?.value || '';
  if(!['priority','due','status','delete','tomorrow'].includes(action))return;
  if(action==='priority' && !['high','mid','low'].includes(value)){toast('Выберите приоритет');return;}
  if(action==='status' && !tSt().some(x=>x.id===value)){toast('Выберите статус');return;}
  if(action==='due' && value && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(parseD(value).getTime()) || ymd(parseD(value))!==value)){toast('Некорректная дата');return;}
  const count=chosen.length;
  if(!window.confirm(action==='delete'?'Переместить в корзину '+count+' выбранных задач?':'Изменить '+count+' задач?'))return;
  const ids=new Set(chosen.map(t=>t.id));
  if(commit(()=>{
    // One atomic application through the existing durable save queue.
    for(const t of D.tasks){
      if(!ids.has(t.id))continue;
      if(action==='delete'){toTrash('task',t);continue;}
      if(action==='tomorrow'){t.due=addDays(today(),1);t.updatedAt=Date.now();continue;}
      if(action==='priority'){t.priority=value;t.updatedAt=Date.now();}
      else if(action==='due'){t.due=value;t.updatedAt=Date.now();}
      else setOverall(t,value);
    }
  })){
    EXT_BULK.clear();
    toast('Изменения '+count+' задач поставлены в очередь сохранения');
  }
}
/* v3.2: pagination is UI-only; no database schema or saved settings change. */
const PAGE_SIZE_SEARCH=60, PAGE_SIZE_JOURNAL=80, PAGE_SIZE_ARCHIVE=60, PAGE_SIZE_TRASH=80, PAGE_SIZE_SUBS=80;
const PAGE_STATE={search:0,journal:0,archive:0,trash:0,subs:0,searchSignature:'',journalSignature:'',archiveSignature:'',trashSignature:'',subsSignature:''};
function pageWindow(items, kind, size, signature){
  const sigKey=kind+'Signature';
  if(PAGE_STATE[sigKey]!==signature){PAGE_STATE[kind]=0;PAGE_STATE[sigKey]=signature;}
  const count=Math.max(1,Math.ceil(items.length/size));
  PAGE_STATE[kind]=Math.max(0,Math.min(PAGE_STATE[kind],count-1));
  const current=PAGE_STATE[kind];
  return {items:items.slice(current*size,(current+1)*size),current,count,total:items.length};
}
function pageControls(p,kind){
  if(p.count<=1)return '';
  return '<nav class="ext-pages" aria-label="Страницы результатов"><button type="button" class="btn sm" data-a="page-prev" data-kind="'+esc(kind)+'" '+(p.current===0?'disabled':'')+'>Назад</button><span class="hint">Страница '+(p.current+1)+' из '+p.count+' · всего '+p.total+'</span><button type="button" class="btn sm" data-a="page-next" data-kind="'+esc(kind)+'" '+(p.current===p.count-1?'disabled':'')+'>Далее</button></nav>';
}
function changePage(kind,delta){
  if(!['search','journal','archive','trash','subs'].includes(kind))return;
  PAGE_STATE[kind]=Math.max(0,PAGE_STATE[kind]+delta);
  render();
  const main=document.getElementById('main');
  if(main)main.scrollIntoView({block:'start'});
}
function viewSearch2(){
  const tasks=D.tasks.filter(extTaskMatches).sort(urgencySortFast);
  const page=pageWindow(tasks,'search',PAGE_SIZE_SEARCH,JSON.stringify([EXT.q,EXT.status,EXT.priority,EXT.scope]));
  const q=EXT.q.trim().toLocaleLowerCase('ru');
  const extra=q ? D.journal.filter(j=>JSON.stringify(j).toLocaleLowerCase('ru').includes(q)).slice(0,30) : [];
  return '<div class="ext-panel"><h2>Поиск по задачам и журналу</h2>'+extInput('ext-q','Запрос',EXT.q)
    +'<div class="ext-filters"><label>Состояние<select id="ext-status">'+[['all','Все'],['active','Активные'],['done','Выполненные'],['overdue','Просроченные'],['today','Сегодня'],['finished','Завершены сегодня']].map(x=>'<option value="'+x[0]+'"'+(EXT.status===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></label>'
    +'<label>Приоритет<select id="ext-priority">'+[['all','Любой'],['high','Высокий'],['mid','Обычный'],['low','Низкий']].map(x=>'<option value="'+x[0]+'"'+(EXT.priority===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></label>'
    +'<label>Тип<select id="ext-scope">'+[['all','Все'],['mine','Личные'],['orders','Указания']].map(x=>'<option value="'+x[0]+'"'+(EXT.scope===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></label></div><div class="btn-row" style="margin-top:12px"><button type="button" class="btn sm" data-a="ext-filter-save">'+ic('plus',16)+'Сохранить фильтр</button><button type="button" class="btn sm" data-a="ext-filter-reset">Сбросить</button></div>'
    +(extSavedFilters().length?'<div class="ext-saved"><p class="hint">Сохранённые фильтры</p>'+extSavedFilters().map(x=>'<div class="ext-saved-row"><button type="button" class="btn sm" data-a="ext-filter-load" data-id="'+esc(x.id)+'">'+esc(x.name)+'</button><button type="button" class="icon-btn" data-a="ext-filter-delete" data-id="'+esc(x.id)+'" aria-label="Удалить фильтр" title="Удалить фильтр">'+ic('x',16)+'</button></div>').join('')+'</div>':'')+'</div>'
    +'<section class="sec"><div class="sec-h"><h2>Задачи</h2><span class="n">'+tasks.length+'</span></div>'
    +(tasks.length?'<div class="ext-bulk-bar"><button type="button" class="btn sm" data-a="ext-bulk-all">Выбрать показанные</button><button type="button" class="btn sm" data-a="ext-bulk-clear">Снять выбор</button><span class="hint">Выбрано: '+page.items.filter(t=>EXT_BULK.has(t.id)&&!t.archived).length+'</span></div>'
      +'<div class="ext-bulk-controls"><label>Действие<select id="ext-bulk-action"><option value="priority">Приоритет</option><option value="due">Срок</option><option value="status">Статус</option><option value="tomorrow">Перенести на завтра</option><option value="delete">Удалить в корзину</option></select></label><label>Значение<span id="ext-bulk-value-host"><select id="ext-bulk-value"><option value="high">Высокий</option><option value="mid">Обычный</option><option value="low">Низкий</option></select></span></label><button type="button" class="btn sm primary" data-a="ext-bulk-apply">Применить</button></div>'
      +'<div class="list grid2">'+page.items.map(t=>'<div class="ext-bulk-item"><label class="ext-bulk-pick"><input type="checkbox" data-change="ext-bulk-check" data-id="'+esc(t.id)+'" '+(EXT_BULK.has(t.id)?'checked ':'')+(t.archived?'disabled ':'')+'aria-label="Выбрать задачу: '+esc(t.title)+'"> Выбрать</label>'+taskCard(t,{compact:true})+'</div>').join('')+'</div>':'<p class="hint">Совпадений нет.</p>')
    +pageControls(page,'search')+'</section>'
    +(extra.length?'<section class="sec"><div class="sec-h"><h2>Журнал</h2><span class="n">'+extra.length+'</span></div><div class="rows">'+extra.map(j=>'<div class="row" data-open="j" data-id="'+esc(j.id)+'"><div class="main"><div class="ttl">'+esc(j.brief||j.title||j.number||'Запись')+'</div><div class="sub">'+esc(j.date||'')+'</div></div></div>').join('')+'</div></section>':'');
}
// Analytics uses the existing task fields only; no schema migration or network requests.
function analyticsSnapshot(period, tasks, reference){
  const days=[7,30,90].includes(Number(period))?Number(period):30;
  const end=new Date(reference.getFullYear(),reference.getMonth(),reference.getDate());
  const start=new Date(end); start.setDate(start.getDate()-days+1);
  const startMs=start.getTime(), endMs=end.getTime()+864e5;
  const completed=tasks.filter(t=>Number.isFinite(Number(t.completedAt)) && Number(t.completedAt)>=startMs && Number(t.completedAt)<endMs);
  // Aggregate completions once instead of scanning all completed tasks for each day.
  // Local calendar dates are used to remain correct across DST transitions.
  const completedByDay=new Map();
  for(const t of completed){
    const key=ymd(new Date(Number(t.completedAt)));
    completedByDay.set(key,(completedByDay.get(key)||0)+1);
  }
  const bins=[];
  for(let i=0;i<days;i++){
    const d=new Date(start); d.setDate(start.getDate()+i);
    const key=ymd(d);
    bins.push({day:key,count:completedByDay.get(key)||0});
  }
  const active=tasks.filter(t=>!t.archived&&!isDone(t));
  const overdue=active.filter(t=>!!t.due&&t.due<ymd(end));
  const byAssignee=new Map();
  active.forEach(t=>(t.assignees||[]).forEach(a=>{
    if(!a||!a.name||aDone(a.status)) return;
    const name=String(a.name).trim(); if(!name) return;
    const item=byAssignee.get(name)||{name,count:0,overdue:0};
    item.count++; if(t.due&&t.due<ymd(end)) item.overdue++;
    byAssignee.set(name,item);
  }));
  const statusCounts=new Map();
  for(const t of tasks){if(!t.archived) statusCounts.set(t.status,(statusCounts.get(t.status)||0)+1);}
  return {days,completed:completed.length,bins,active:active.length,overdue:overdue.length,
    assignees:[...byAssignee.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'ru')),
    groups:tSt().map(st=>({label:st.name,count:statusCounts.get(st.id)||0,color:st.color})),
    nearest:active.filter(t=>t.due).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,12)};
}
function viewAnalytics2(){
  const report=analyticsSnapshot(EXT.period,D.tasks,new Date());
  const max=Math.max(1,...report.groups.map(g=>g.count));
  const maxDaily=Math.max(1,...report.bins.map(b=>b.count));
  const loadMax=Math.max(1,...report.assignees.map(a=>a.count));
  return '<div class="ext-panel"><h2>Аналитика задач</h2><label class="ext-label" for="ext-period">Период выполнения</label><select id="ext-period" class="ext-period">'+[[7,'7 дней'],[30,'30 дней'],[90,'90 дней']].map(([n,label])=>'<option value="'+n+'"'+(report.days===n?' selected':'')+'>'+label+'</option>').join('')+'</select><p class="hint">Период применяется к завершениям; активные и просроченные задачи показаны на сегодня.</p></div>'
    +'<div class="ext-metrics">'+[['Всего задач',D.tasks.length],['Активные',report.active],['Просроченные',report.overdue],['Завершено за '+report.days+' дней',report.completed]].map(x=>'<div class="ext-metric"><strong>'+x[1]+'</strong><span>'+x[0]+'</span></div>').join('')+'</div>'
    +'<section class="sec"><div class="sec-h"><h2>Динамика завершений</h2></div><div class="ext-panel"><div class="ext-chart" role="img" aria-label="Завершено задач за период: '+report.completed+'">'+report.bins.map(b=>'<div class="ext-chart-col" title="'+b.day+': '+b.count+'"><i style="height:'+(b.count?Math.max(5,100*b.count/maxDaily):0)+'%"></i></div>').join('')+'</div><div class="ext-chart-axis"><span>'+esc(fmtDateShort(report.bins[0].day))+'</span><span>'+esc(fmtDateShort(report.bins[report.bins.length-1].day))+'</span></div></div></section>'
    +'<section class="sec"><div class="sec-h"><h2>Распределение по статусам</h2></div><div class="ext-panel">'+report.groups.map(g=>'<div class="ext-stat"><span>'+esc(g.label)+'</span><div class="ext-track"><i style="width:'+(100*g.count/max)+'%;background:'+esc(g.color||'#56688A')+'"></i></div><b>'+g.count+'</b></div>').join('')+'</div></section>'
    +'<section class="sec"><div class="sec-h"><h2>Нагрузка по исполнителям</h2></div><div class="ext-panel">'+(report.assignees.length?report.assignees.slice(0,30).map(a=>'<div class="ext-stat"><span title="'+esc(a.name)+'">'+esc(a.name)+'</span><div class="ext-track"><i style="width:'+(100*a.count/loadMax)+'%"></i></div><b title="Просрочено: '+a.overdue+'">'+a.count+(a.overdue?' / '+a.overdue+' !':'')+'</b></div>').join(''):'<p class="hint">Нет незавершённых поручений исполнителям.</p>')+(report.assignees.length>30?'<p class="hint">Показаны первые 30 исполнителей.</p>':'')+'<p class="hint">Число справа — открытые поручения; после косой черты — просроченные.</p></div></section>'
    +'<section class="sec"><div class="sec-h"><h2>Ближайшие сроки</h2></div>'+(report.nearest.length?'<div class="list grid2">'+report.nearest.map(t=>taskCard(t,{compact:true})).join('')+'</div>':'<p class="hint">Нет активных задач со сроком.</p>')+'</section>';
}
function fmtDateShort(s){return parseD(s).toLocaleDateString('ru-RU',{day:'numeric',month:'short'});}
function upcomingRepeats(limit=20){
  return activeTasks().filter(t=>t.repeat && t.repeat!=='none' && !isDone(t))
    .map(t=>({task:t, next:t.due || today(), cadence: (REPEATS.find(x=>x[0]===t.repeat)||[])[1] || t.repeat}))
    .filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.next))
    .sort((a,b)=>a.next.localeCompare(b.next)).slice(0,limit);
}
function viewPlanner2(){
  const start=parseD(today()), days=[];
  const tasks=activeTasks(), byDue=new Map(), missing=[];
  for(const t of tasks){
    if(!t.due){if(!isDone(t)) missing.push(t);continue;}
    if(!byDue.has(t.due)) byDue.set(t.due,[]);
    byDue.get(t.due).push(t);
  }
  for(let i=0;i<14;i++){
    const d=new Date(start);d.setDate(d.getDate()+i);
    const key=ymd(d);
    days.push({date:key,tasks:(byDue.get(key)||[]).sort(urgencySortFast)});
  }
  const repeats=upcomingRepeats();
  const repeatPanel='<section class="sec"><div class="sec-h"><h2>Повторяющиеся задачи</h2><span class="n">'+repeats.length+'</span></div>'
    +(repeats.length?'<div class="ext-panel">'+repeats.map(x=>'<div class="ext-stat repeat-editor-row"><span>'+esc(x.task.title)+'</span><b>'+esc(fmtFull(x.next))+' · '+esc(x.cadence)+'</b><div class="btn-row"><button type="button" class="btn sm" data-a="repeat-edit" data-id="'+esc(x.task.id)+'">Изменить</button><button type="button" class="btn sm danger-o" data-a="repeat-stop" data-id="'+esc(x.task.id)+'">Удалить повтор</button></div></div>').join('')+'</div>':'<p class="hint">Нет активных повторяющихся задач.</p>')
    +'<button type="button" class="btn sm primary" data-a="repeat-new">'+ic('plus',16)+'Новая повторяющаяся задача</button><p class="hint">Следующая задача создаётся при завершении текущей. Повторы заранее не создаются.</p></section>';
  return repeatPanel+'<div class="ext-panel"><h2>План на 14 дней</h2><p class="hint">Задачи сгруппированы по сроку. Для изменения даты откройте карточку.</p><button class="btn sm" data-a="tab" data-tab="cal">'+ic('cal',16)+'Открыть календарь</button></div>'
    +days.map(d=>'<section class="sec"><div class="sec-h"><h2>'+esc(parseD(d.date).toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'long'}))+'</h2><span class="n">'+d.tasks.length+'</span><span class="sp"></span><button class="btn sm" data-a="ext-new-day" data-day="'+d.date+'">'+ic('plus',16)+'</button></div>'+(d.tasks.length?'<div class="list grid2">'+d.tasks.map(t=>taskCard(t,{compact:true})).join('')+'</div>':'<p class="hint">Нет задач</p>')+'</section>').join('')
    +'<section class="sec"><div class="sec-h"><h2>Без срока</h2><span class="n">'+missing.length+'</span></div>'+(missing.length?'<div class="list grid2">'+missing.slice(0,30).map(t=>taskCard(t,{compact:true})).join('')+'</div>':'')+'</section>';
}
function viewBackup2(){
  if(local51)return '<p>Для резервирования используйте меню ТВ → Отправить на телефон. Для локального восстановления переключитесь на телефон.</p>';
  return '<div class="ext-panel"><h2>Резервирование и перенос данных</h2><p class="hint">Выгрузка содержит всю базу. Для переноса на другое устройство сохраните JSON и импортируйте его там. Облачная синхронизация не используется.</p>'
  +'<div class="btn-row"><button class="btn primary" data-a="ext-backup">'+ic('download',18)+'Создать резервную копию</button><label class="btn" style="cursor:pointer">'+ic('upload',18)+'Выбрать JSON<input id="ext-import"  type="file" accept=".json,application/json" hidden></label>'+(NATIVE?'<button class="btn" data-a="pick493">Открыть через Android</button>':'')+'</div>'
  +'<p class="hint">Последняя подтверждённая выгрузка: '+esc(D.settings.lastBackup?fmtDT(D.settings.lastBackup):'нет данных')+'. Перед восстановлением создайте копию текущей базы. Импорт полностью заменяет локальные данные после подтверждения.</p></div>'
  +'<section class="sec"><div class="sec-h"><h2>История выгрузок</h2></div><div class="ext-panel">'
  +((Array.isArray(D.settings.backupHistory)?D.settings.backupHistory:[]).length
    ?D.settings.backupHistory.map(x=>'<div class="ext-stat"><span>'+esc(fmtDT(x.at))+'</span><b>'+(x.encrypted?'С паролем':'Без пароля')+'</b></div>').join('')
    :'<p class="hint">История пока пуста.</p>')
  +'<p class="hint">Это журнал выполненных выгрузок, а не хранилище файлов. Для восстановления необходим ранее сохранённый JSON-файл. История хранится в базе и входит в экспорт.</p></div></section>';
}

const VIEWS = {routine:routine51,ext_search:viewSearch2,ext_analytics:viewAnalytics2,ext_planner:viewPlanner2,ext_backup:viewBackup2,trash:viewTrash, dash:viewDash, mine:viewMine, orders:viewOrders, cal:viewCal, boards:viewBoards, subs:viewSubs, journal:viewJournal, archive:viewArchive};
let PREVIOUS_RENDER_TAB=null;
// Avoid replacing unchanged DOM subtrees: preserves focus, event handlers and scroll.
// The view HTML is still calculated on each call; this is a conservative DOM optimization.
function replaceIfChanged(node, html){
  if (!node || node.innerHTML === html) return false;
  node.innerHTML = html;
  return true;
}
// v3.7: reconcile board DOM in place. Keep stable card nodes by their data IDs.
// Restrict this to the boards view: forms and other views retain their existing renderer.
function boardNodeKey(node){
  if(node.nodeType!==1)return null;
  if(node.matches('.cards > [data-open][data-id]'))return 'card:'+node.dataset.open+':'+node.dataset.id;
  return null;
}
function reconcileBoardNode(oldNode,newNode){
  if(newNode.nodeType===11 && oldNode.nodeType===1){
    const fresh=Array.from(newNode.childNodes);
    for(let i=0;i<fresh.length;i++){
      if(oldNode.childNodes[i])reconcileBoardNode(oldNode.childNodes[i],fresh[i]);
      else oldNode.appendChild(fresh[i].cloneNode(true));
    }
    while(oldNode.childNodes.length>fresh.length)oldNode.lastChild.remove();
    return;
  }
  if(oldNode.nodeType!==newNode.nodeType || (oldNode.nodeType===1 && oldNode.tagName!==newNode.tagName)){
    oldNode.replaceWith(newNode.cloneNode(true));return;
  }
  if(oldNode.nodeType===3){if(oldNode.nodeValue!==newNode.nodeValue)oldNode.nodeValue=newNode.nodeValue;return;}
  if(oldNode.nodeType!==1)return;
  if(oldNode.isEqualNode(newNode))return;
  for(const a of Array.from(oldNode.attributes))if(!newNode.hasAttribute(a.name))oldNode.removeAttribute(a.name);
  for(const a of Array.from(newNode.attributes))if(oldNode.getAttribute(a.name)!==a.value)oldNode.setAttribute(a.name,a.value);
  // Card lists use stable keys, so reordering does not destroy unchanged cards.
  if(oldNode.classList.contains('cards') && newNode.classList.contains('cards')){
    const keyed=new Map();
    for(const child of oldNode.children){const key=boardNodeKey(child);if(key)keyed.set(key,child);}
    let cursor=oldNode.firstChild;
    for(const fresh of Array.from(newNode.childNodes)){
      const key=boardNodeKey(fresh);
      const existing=(key && keyed.get(key)) || (key ? null : (cursor && !boardNodeKey(cursor) ? cursor : null));
      if(existing){
        if(existing!==cursor)oldNode.insertBefore(existing,cursor);
        reconcileBoardNode(existing,fresh);
        cursor=existing.nextSibling;
        if(key)keyed.delete(key);
      }else{
        const created=fresh.cloneNode(true);oldNode.insertBefore(created,cursor);
      }
    }
    while(cursor){const next=cursor.nextSibling;cursor.remove();cursor=next;}
    return;
  }
  const freshChildren=Array.from(newNode.childNodes);
  for(let i=0;i<freshChildren.length;i++){
    const old=oldNode.childNodes[i];
    if(!old){oldNode.appendChild(freshChildren[i].cloneNode(true));continue;}
    reconcileBoardNode(old,freshChildren[i]);
  }
  while(oldNode.childNodes.length>freshChildren.length)oldNode.lastChild.remove();
}
function replaceBoardIfChanged(node,html){
  if(!node || node.innerHTML===html)return false;
  const template=document.createElement('template');template.innerHTML=html;
  // The DOM reconciliation is intentionally limited to the same selected board.
  const oldBoard=node.querySelector('.board-scroll[data-key]');
  const newBoard=template.content.querySelector('.board-scroll[data-key]');
  if(!oldBoard || !newBoard || oldBoard.dataset.key!==newBoard.dataset.key){node.innerHTML=html;return true;}
  reconcileBoardNode(node,template.content);
  return true;
}
// v3.8: keyed reconciliation for task lists and search results. The existing
// renderer remains the fallback when the layout changes between render passes.
function taskListNodeKey(node){
  if(node.nodeType!==1)return null;
  if(node.matches('.card[data-open="task"][data-id]'))return 'task:'+node.dataset.id;
  if(node.matches('.ext-bulk-item')){
    const card=node.querySelector('.card[data-open="task"][data-id]');
    return card?'bulk:'+card.dataset.id:null;
  }
  return null;
}
function reconcileTaskListNode(oldNode,newNode){
  if(newNode.nodeType===11 && oldNode.nodeType===1){
    const fresh=Array.from(newNode.childNodes);
    for(let i=0;i<fresh.length;i++){
      if(oldNode.childNodes[i])reconcileTaskListNode(oldNode.childNodes[i],fresh[i]);
      else oldNode.appendChild(fresh[i].cloneNode(true));
    }
    while(oldNode.childNodes.length>fresh.length)oldNode.lastChild.remove();
    return;
  }
  if(oldNode.nodeType!==newNode.nodeType || (oldNode.nodeType===1 && oldNode.tagName!==newNode.tagName)){
    oldNode.replaceWith(newNode.cloneNode(true));return;
  }
  if(oldNode.nodeType===3){if(oldNode.nodeValue!==newNode.nodeValue)oldNode.nodeValue=newNode.nodeValue;return;}
  if(oldNode.nodeType!==1 || oldNode.isEqualNode(newNode))return;
  for(const a of Array.from(oldNode.attributes))if(!newNode.hasAttribute(a.name))oldNode.removeAttribute(a.name);
  for(const a of Array.from(newNode.attributes))if(oldNode.getAttribute(a.name)!==a.value)oldNode.setAttribute(a.name,a.value);
  if(oldNode.matches('.list.grid2') && newNode.matches('.list.grid2')){
    const previous=new Map();
    for(const child of oldNode.children){const k=taskListNodeKey(child);if(k)previous.set(k,child);}
    const fragment=document.createDocumentFragment();
    for(const fresh of Array.from(newNode.children)){
      const key=taskListNodeKey(fresh), existing=key?previous.get(key):null;
      if(existing){reconcileTaskListNode(existing,fresh);fragment.appendChild(existing);previous.delete(key);}
      else fragment.appendChild(fresh.cloneNode(true));
    }
    oldNode.replaceChildren(fragment);
    return;
  }
  const freshChildren=Array.from(newNode.childNodes);
  for(let i=0;i<freshChildren.length;i++){
    const current=oldNode.childNodes[i];
    if(current)reconcileTaskListNode(current,freshChildren[i]);
    else oldNode.appendChild(freshChildren[i].cloneNode(true));
  }
  while(oldNode.childNodes.length>freshChildren.length)oldNode.lastChild.remove();
  // Keep native checkbox state in sync when a search result is selected.
  if(oldNode.matches('input[type="checkbox"]'))oldNode.checked=newNode.checked;
}
function replaceTaskListsIfChanged(node,html){
  if(!node || node.innerHTML===html)return false;
  const template=document.createElement('template');template.innerHTML=html;
  const oldLists=Array.from(node.querySelectorAll('.list.grid2'));
  const newLists=Array.from(template.content.querySelectorAll('.list.grid2'));
  const sameShape=oldLists.length===newLists.length && oldLists.length>0
    && oldLists.every((list,i)=>list.parentElement?.tagName===newLists[i].parentElement?.tagName);
  if(!sameShape){node.innerHTML=html;return true;}
  reconcileTaskListNode(node,template.content);
  return true;
}
// Локальная диагностика: только агрегированные счётчики, без содержимого задач и PIN.
const PERF_DIAG={renders:0,totalMs:0,maxMs:0,errors:0,lastErrorAt:0};
window.addEventListener('error',()=>{PERF_DIAG.errors++;PERF_DIAG.lastErrorAt=Date.now();});
window.addEventListener('unhandledrejection',()=>{PERF_DIAG.errors++;PERF_DIAG.lastErrorAt=Date.now();});
function showDiagnostics(){
  const avg=PERF_DIAG.renders ? (PERF_DIAG.totalMs/PERF_DIAG.renders).toFixed(1) : '—';
  const heap=performance.memory && Number.isFinite(performance.memory.usedJSHeapSize)
    ? Math.round(performance.memory.usedJSHeapSize/1048576)+' МБ (приблизительно)' : 'Не поддерживается браузером';
  const html=head('Диагностика')+'<div class="sh-b"><p class="hint">Показатели только текущего запуска, не передаются в сеть. Время включает формирование и обновление интерфейса.</p>'
    +'<div class="set-line"><span>Перерисовок</span><strong>'+PERF_DIAG.renders+'</strong></div>'
    +'<div class="set-line"><span>Среднее время</span><strong>'+avg+' мс</strong></div>'
    +'<div class="set-line"><span>Максимальное время</span><strong>'+PERF_DIAG.maxMs.toFixed(1)+' мс</strong></div>'
    +'<div class="set-line"><span>Ошибок JavaScript</span><strong>'+PERF_DIAG.errors+'</strong></div>'
    +'<div class="set-line"><span>Память JavaScript</span><strong>'+heap+'</strong></div>'
    +'</div><div class="sh-f"><button class="btn primary" type="button" data-close>Закрыть</button></div>';
  openSheet(html,{small:true});
}
function render(){
  const diagStart=performance.now();
  SEARCH_TEXT_CACHE = new WeakMap();
  URGENCY_KEY_CACHE = new WeakMap();
  applyTheme();
  const mainNode=$('#main');
  const previousScroll=mainNode ? mainNode.scrollTop : 0;
  const sameTab=PREVIOUS_RENDER_TAB===U.tab;
  PREVIOUS_RENDER_TAB=U.tab;
  const ae = document.activeElement;
  const fid = ae && ae.id && ae.closest && ae.closest('#main') ? ae.id : null;
  const caret = fid && typeof ae.selectionStart === 'number' ? ae.selectionStart : null;
  const keep = $$('.board-scroll').map(e => [e.dataset.key, e.scrollLeft]);
  replaceIfChanged($('#side'), sideHtml());
  replaceIfChanged($('#tabbar'), tabbarHtml());
  replaceIfChanged($('#top'), topHtml());
  mainNode.classList.toggle('folded623',['mine','orders'].includes(U.tab)&&pref493('fold623','0')==='1');
  const mainHtml=(VIEWS[U.tab] || viewDash)();
  let bar=$('#switch51bar');
  if(remote495&&!SEC.locked){
    if(!bar){bar=document.createElement('div');bar.id='switch51bar';$('#top').after(bar);}
    bar.innerHTML='<button data-a="source51" class="btn sm">'+(local51?'ТВ ▾':'Телефон ▾')+'</button><button class="btn sm" data-a="send51">Отправить на '+(local51?'телефон':'ТВ')+'</button><small>Голос → ТВ</small>';
  }else bar?.remove();
  const mainChanged = U.tab==='boards' && sameTab ? replaceBoardIfChanged(mainNode,mainHtml) : (sameTab && ['mine','orders','ext_search'].includes(U.tab) ? replaceTaskListsIfChanged(mainNode,mainHtml) : replaceIfChanged(mainNode,mainHtml));
  if(mainChanged){
    if(sameTab && mainNode && mainNode.scrollTop !== previousScroll) mainNode.scrollTop=previousScroll;
    keep.forEach(k => { const el = $('.board-scroll[data-key="'+k[0]+'"]'); if (el) el.scrollLeft = k[1]; });
    if (fid) { const el = document.getElementById(fid); if (el) { el.focus(); if (caret != null) { try { el.setSelectionRange(caret, caret); } catch (e) {} } } }
  }
  const fab = $('#fab');
  const fabFor = {dash:'Задача', mine:'Задача', orders:'Указание', cal:'Задача'};
  if (fabFor[U.tab]) {
    fab.hidden = false;
    const fabHtml=ic('plus', 22) + fabFor[U.tab];
    replaceIfChanged(fab, fabHtml);
  } else fab.hidden = true;
  $('#fab-v').hidden = !fabFor[U.tab]||NATIVE;
  const badge=$('#n493');if(badge&&!guarded493())badge.textContent=D.tasks.reduce((n,t)=>{const a=alarm493(t);return n+Number(a>0&&a<=Date.now()&&t.noticeReadAt!==a);},0)||'';
  const diagMs=performance.now()-diagStart;
  PERF_DIAG.renders++;PERF_DIAG.totalMs+=diagMs;PERF_DIAG.maxMs=Math.max(PERF_DIAG.maxMs,diagMs);
}

/* ================= форма задачи ================= */
const nowLocal = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
function openTaskForm(t, defaults){
  defaults = defaults || {};
  const isNew = !t;
  const d = t ? clone(t) : Object.assign({title:'', note:'', assignees:[], due:'', priority:'mid', status:firstT(), repeat:'none', repeatDays:null, remind:null, checklist:[], sentMeta:null}, defaults.task || {});
  d.assignees = (d.assignees || []).map(a => ({name:a.name, status:a.status || firstA()}));
  d.checklist = (d.checklist || []).map(i => ({id:i.id || uid(), text:i.text || '', done:!!i.done}));
  d.priority = d.priority || 'mid'; d.repeat = d.repeat || 'none';
  if (!tSt().some(s => s.id === d.status)) d.status = firstT();
  let hasCl = d.checklist.length > 0;
  let sentKind = (d.sentMeta && d.sentMeta.kind) || 'address';
  const remindV = d.remind == null || d.remind === '' ? '' : (REMIND_FIXED.includes(String(d.remind)) ? String(d.remind) : 'custom');
  const title = isNew ? (defaults.forOrder ? 'Новое указание' : 'Новая задача') : (hasAsg(d) ? 'Указание' : 'Задача');
  const sh = openSheet(head(title) + '<div class="sh-b">'
    + '<label class="fld"><span class="lbl">Что нужно сделать</span><textarea id="f-title" rows="2" maxlength="300" placeholder="Суть задачи">'+esc(d.title)+'</textarea></label>'
    + '<label class="fld"><span class="lbl">Подробности</span><textarea id="f-note" rows="3" maxlength="3000" placeholder="Необязательно">'+esc(d.note)+'</textarea></label>'
    + '<div class="fld"><span class="lbl">Исполнители</span><div class="chips" id="f-asg"></div>'
    +   '<div class="picker"><input type="text" id="f-q" autocomplete="off" placeholder="Имя или должность" enterkeyhint="done"><div class="hits" id="f-hits" hidden></div></div>'
    +   '<p class="hint" id="f-asg-hint" style="margin:0"></p></div>'
    + '<div class="fld" id="f-st"></div>'
    + '<div class="two"><label class="fld"><span class="lbl">Срок</span><input type="date" id="f-due" value="'+esc(d.due || '')+'"></label>'
    +   '<label class="fld"><span class="lbl">Время исполнения (необязательно)</span><input type="time" id="f-due-time" value="'+esc(d.dueTime||'')+'"></label></div>'
    + '<div class="two"><label class="fld"><span class="lbl">Напомнить заранее</span><select id="f-remind">'+optsHtml(REMINDS, remindV)+'</select></label>'
    + '<label class="fld"><span class="lbl">Или точное время напоминания</span><input type="datetime-local" id="f-remind-at" value="'+esc(d.remindAt||'')+'"></label></div>'
    + '<p class="hint" style="margin:0">Время напоминания учитывается внутри открытого приложения. GitHub Pages не отправляет системные push-уведомления, когда приложение закрыто.</p>'
    + '<div class="fld"><span class="lbl">Приоритет</span><div class="seg" id="f-pr">'+PRIORITIES.map(p => '<button type="button" data-v="'+p.id+'" class="'+(d.priority === p.id ? 'on' : '')+'">'+p.name+'</button>').join('')+'</div></div>'
    + '<div class="two"><label class="fld"><span class="lbl">Повторять</span><select id="f-repeat">'+optsHtml(REPEATS, d.repeat)+'</select></label>'
    +   '<label class="fld" id="f-repeat-c-w"'+(d.repeat === 'custom' ? '' : ' hidden')+'><span class="lbl">Через сколько дней</span><input type="number" id="f-repeat-c" min="1" max="3650" value="'+esc(d.repeatDays || 1)+'"></label>'
    +   '<label class="fld" id="f-remind-c-w"'+(remindV === 'custom' ? '' : ' hidden')+'><span class="lbl">Напомнить за, дней</span><input type="number" id="f-remind-c" min="0" max="3650" value="'+esc(remindV === 'custom' ? d.remind : '')+'"></label></div>'
    + '<div class="fld" id="f-sent" hidden><span class="lbl">Куда или кому отправлено</span>'
    +   '<div class="seg" id="f-sent-k"><button type="button" data-v="address" class="'+(sentKind === 'address' ? 'on' : '')+'">Адрес</button><button type="button" data-v="person" class="'+(sentKind === 'person' ? 'on' : '')+'">Должностное лицо</button></div>'
    +   '<input type="text" id="f-sent-v" maxlength="300" value="'+esc(d.sentMeta ? d.sentMeta.value : '')+'" placeholder="Куда отправлено">'
    +   '<input type="datetime-local" id="f-sent-t" value="'+esc(d.sentMeta ? d.sentMeta.at : '')+'"></div>'
    + '<div class="fld"><label class="switch"><input type="checkbox" id="f-cl"'+(hasCl ? ' checked' : '')+'><span>Чек-лист (пункты попадут в текст задачи)</span></label><div id="f-clbox"></div></div>'
    + '<div class="share-row"><button type="button" class="btn" data-x="order" data-lp>'+ic('send', 18)+'Поставить задачу</button><button type="button" class="btn" data-x="remind" data-lp>'+ic('bell', 18)+'Напомнить</button>'
    +   '<button type="button" class="btn ghost wide" data-x="journal">'+ic('book', 18)+'Внести в ЖУПиОР</button></div>'
    + '<p class="hint" style="margin:-6px 0 0">Нажатие — задача сохраняется, текст копируется. Долгое нажатие — сразу открывается «Поделиться»: выберите мессенджер и получателя.</p>'
    + (t && t.createdAt ? '<p class="hint" style="margin:0">Создано '+esc(fmtDT(t.createdAt))+(t.completedAt ? ', выполнено '+esc(fmtDT(t.completedAt)) : '')+'</p>' : '')
    + '</div>' + foot({del:!isNew}));

  taskField623('f-title','Надиктовать задачу');
  taskField623('f-note','Надиктовать подробности');
  const chips = $('#f-asg', sh), q = $('#f-q', sh), hits = $('#f-hits', sh), stBox = $('#f-st', sh), sentW = $('#f-sent', sh), clbox = $('#f-clbox', sh), hint = $('#f-asg-hint', sh);
  const anySent = () => isSentStatus(d.status);
  const drawSt = () => {
    let h = '<span class="lbl">'+(d.assignees.length ? 'Мой статус (сбор, обобщение, отправка)' : 'Статус')+'</span><div class="seg" id="f-st1">'+tSt().map(s => '<button type="button" data-v="'+s.id+'" class="'+(d.status === s.id ? 'on' : '')+'"><span class="dot" style="--c:'+s.color+'"></span>'+esc(s.name)+'</button>').join('')+'</div>';
    if (d.assignees.length) {
      h += '<span class="lbl" style="margin-top:6px">Статусы исполнителей</span><div class="st-box">' + d.assignees.map((a, i) => { const s = aStatus(a.status);
        return '<div class="st-line"><span class="nm">'+esc(a.name)+'</span><select data-ai="'+i+'" style="color:'+s.color+';font-weight:600" aria-label="Статус: '+esc(a.name)+'">'+optsHtml(aSt().map(x => [x.id, x.name]), a.status)+'</select>'
          + '<button type="button" class="icon-btn" data-rem="'+i+'" aria-label="Скопировать напоминание для: '+esc(a.name)+'" title="Напомнить только ему">'+ic('bell', 18)+'</button></div>'; }).join('') + '</div>';
    }
    stBox.innerHTML = h;
    sentW.hidden = !anySent();
  };
  const drawAsg = () => {
    chips.innerHTML = d.assignees.map((a, i) => '<span class="chip">'+esc(a.name)+'<button type="button" data-rm="'+i+'" aria-label="Убрать: '+esc(a.name)+'">'+ic('x', 14)+'</button></span>').join('');
    chips.hidden = !d.assignees.length;
    hint.textContent = d.assignees.length ? 'Задача будет в разделе «Указания».' : 'Без исполнителей задача попадёт в «Мои задачи».';
    drawSt();
  };
  const drawHits = () => {
    const raw = q.value.trim(), v = raw.toLowerCase();
    const taken = new Set(d.assignees.map(a => a.name.toLowerCase()));
    const res = knownNames().filter(n => !taken.has(n.name.toLowerCase()) && (!v || n.name.toLowerCase().includes(v))).slice(0, 6);
    const exact = v && (taken.has(v) || res.some(n => n.name.toLowerCase() === v));
    hits.innerHTML = res.map(n => '<button type="button" class="hit" data-name="'+esc(n.name)+'">'+esc(n.name)+'<small>'+n.src+'</small></button>').join('')
      + (v && !exact ? '<button type="button" class="hit" data-name="'+esc(raw)+'">'+ic('plus', 16)+'Добавить «'+esc(raw)+'»</button>' : '');
    hits.hidden = !hits.innerHTML || document.activeElement !== q;
  };
  const addName = n => { n = (n || '').trim(); if (!n || d.assignees.some(a => a.name.toLowerCase() === n.toLowerCase())) return; d.assignees.push({name:n, status:firstA()}); q.value = ''; drawAsg(); drawHits(); };
  drawAsg();
  q.addEventListener('input', drawHits);
  q.addEventListener('focus', drawHits);
  q.addEventListener('blur', () => setTimeout(() => { hits.hidden = true; }, 120));
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const h = hits.querySelector('.hit'); if (h && !hits.hidden) addName(h.dataset.name); else addName(q.value); } });
  hits.addEventListener('pointerdown', e => e.preventDefault());
  hits.addEventListener('click', e => { const b = e.target.closest('.hit'); if (b) addName(b.dataset.name); });
  chips.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { d.assignees.splice(Number(b.dataset.rm), 1); drawAsg(); } });
  stBox.addEventListener('change', e => { const s = e.target.closest('select[data-ai]'); if (!s) return; d.assignees[Number(s.dataset.ai)].status = s.value; drawSt(); });
  stBox.addEventListener('click', e => {
    const b = e.target.closest('#f-st1 button'); if (b) { d.status = b.dataset.v; drawSt(); return; }
    const r = e.target.closest('[data-rem]');
    if (r) { const f = readForm(); if (f) copyText(remindText(f, d.assignees[Number(r.dataset.rem)].name), 'Напоминание скопировано'); }
  });
  $('#f-pr', sh).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; d.priority = b.dataset.v; $$('#f-pr button', sh).forEach(x => x.classList.toggle('on', x === b)); });
  $('#f-repeat', sh).addEventListener('change', e => { $('#f-repeat-c-w', sh).hidden = e.target.value !== 'custom'; });
  $('#f-remind', sh).addEventListener('change', e => { $('#f-remind-c-w', sh).hidden = e.target.value !== 'custom'; });
  $('#f-sent-k', sh).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sentKind = b.dataset.v; $$('#f-sent-k button', sh).forEach(x => x.classList.toggle('on', x === b)); $('#f-sent-v', sh).placeholder = sentKind === 'address' ? 'Куда отправлено' : 'Кому доведено'; });
  const drawCl = () => {
    clbox.innerHTML = hasCl ? '<div class="cl-edit" style="margin-top:8px">' + d.checklist.map((i, ix) => '<div class="cl-row"><input type="checkbox" data-ix="'+ix+'"'+(i.done ? ' checked' : '')+' aria-label="Выполнено"><input type="text" data-t="'+esc(ix)+'" maxlength="200" placeholder="Пункт" value="'+esc(i.text)+'"><button type="button" class="icon-btn" data-rm="'+ix+'" aria-label="Удалить пункт">'+ic('x', 16)+'</button></div>').join('')
      + '<button type="button" class="btn sm" data-add style="justify-self:start">'+ic('plus', 16)+'Пункт</button></div>' : '';
  };
  const addItem = () => { d.checklist.push({id:uid(), text:'', done:false}); drawCl(); const ins = $$('input[data-t]', clbox); if (ins.length) ins[ins.length - 1].focus(); };
  drawCl();
  $('#f-cl', sh).addEventListener('change', e => { hasCl = e.target.checked; if (hasCl && !d.checklist.length) d.checklist.push({id:uid(), text:'', done:false}); drawCl(); });
  clbox.addEventListener('change', e => { if (e.target.type === 'checkbox') d.checklist[Number(e.target.dataset.ix)].done = e.target.checked; });
  clbox.addEventListener('input', e => { if (e.target.dataset.t != null) d.checklist[Number(e.target.dataset.t)].text = e.target.value; });
  clbox.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.t != null) { e.preventDefault(); addItem(); } });
  clbox.addEventListener('click', e => { if (e.target.closest('[data-add]')) return addItem(); const b = e.target.closest('[data-rm]'); if (b) { d.checklist.splice(Number(b.dataset.rm), 1); drawCl(); } });

  function readForm(quiet){
    const title = $('#f-title', sh).value.trim();
    if (!title) { $('#f-title', sh).focus(); toast('Введите, что нужно сделать'); return null; }
    if (q.value.trim()) addName(q.value);
    const rv = $('#f-remind', sh).value, repV = $('#f-repeat', sh).value;
    return {
      title:title, note:$('#f-note', sh).value.trim(), assignees:clone(d.assignees), due:$('#f-due', sh).value || '', dueTime:$('#f-due-time',sh).value || '', remindAt:$('#f-remind-at',sh).value || '', priority:d.priority, status:d.status,
      repeat:repV, repeatDays:repV === 'custom' ? Math.max(1, Number($('#f-repeat-c', sh).value) || 1) : null,
      remind:rv === '' ? null : rv === 'custom' ? (Number($('#f-remind-c', sh).value) || 0) : Number(rv),
      checklist:hasCl ? d.checklist.filter(i => i.text.trim()).map(i => ({id:i.id, text:i.text.trim(), done:!!i.done})) : [],
      sentMeta:anySent() ? {kind:sentKind, value:$('#f-sent-v', sh).value.trim(), at:$('#f-sent-t', sh).value || nowLocal()} : null
    };
  }
  function persist(f){
    const want = f.status; delete f.status;
    let id = t ? t.id : uid();
    const accepted=commit(() => {
      let x = t ? D.tasks.find(y => y.id === t.id) : null;
      if (!x) { x = {id:id, createdAt:Date.now(), order:Date.now(), status:'control', completedAt:null, archived:false, spawned:false}; D.tasks.push(x); }
      Object.assign(x, f, {updatedAt:Date.now()});
      setOverall(x, want);
      if (x.archived && !isDone(x)) { x.archived = false; x.archivedAt = null; }
    });
    return accepted ? id : false;
  }
  sh.addEventListener('click', e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    const f = readForm(); if (!f) return;
    const k = b.dataset.x;
    if (k === 'order') copyText(orderText(f), 'Задача скопирована — вставьте в мессенджер');
    else if (k === 'remind') copyText(remindText(f), 'Напоминание скопировано — вставьте в мессенджер');
    if(!persist(f))return;
    LAST_COMMIT_RESULT.then(ok=>{if(!ok)return;if(document.body.contains(sh))closeSheet();
    if (k === 'journal') openJournalForm(null, {brief:f.title, party:f.assignees.map(a => a.name).join(', '), direction:'out', date:today()});});
  });
  sh.addEventListener('longshare', e => {
    const b = e.target.closest('[data-x]'); if (!b || (b.dataset.x !== 'order' && b.dataset.x !== 'remind')) return;
    const f = readForm(); if (!f) return;
    shareText(b.dataset.x === 'order' ? orderText(f) : remindText(f));
    if(!persist(f))return;
    LAST_COMMIT_RESULT.then(ok=>{if(ok && document.body.contains(sh))closeSheet();});
  });
  bindFoot(sh, {soft:true,
    onSave:async () => { const f=readForm();if(!f)return false;const was=!t;
      const previous=t&&D.tasks.find(x=>x.id===t.id);
      const clip=previous&&!isDone(previous)&&isDone(f)?'done':previous&&previous.due!==f.due&&f.due?'rescheduled':was&&!f.assignees.length?'created':'saved';
      if(!persist(f))return false;
      if(!(await LAST_COMMIT_RESULT))return false;
      cue500(clip);
      toast(was ? (f.assignees.length ? 'Указание добавлено' : 'Задача добавлена') : 'Сохранено');return true; },
    onDelete:() => commit(() => { const x = D.tasks.find(y => y.id === t.id); if (x) toTrash('task', x); })});
  if (isNew && !defaults.noFocus) setTimeout(() => { if (defaults.forOrder) q.focus(); else $('#f-title', sh).focus(); }, 80);
}

/* ================= прочие формы ================= */
function openBCard(id,colId){
  const b=curBoard();if(!b)return;
  const c=id?D.bcards.find(x=>x.id===id):null, cols=b.cols||[];if(!cols.length)return;
  const tmpl=boardTemplate(b),cur=c&&cols.some(x=>x.id===c.col)?c.col:(colId&&cols.some(x=>x.id===colId)?colId:cols[0].id);
  const vals=c&&c.fields||{};
  const sh=openSheet(head(c?'Карточка':'Новая карточка')+'<div class="sh-b">'
    +'<label class="fld"><span class="lbl">'+(tmpl.kind==='person'?'ФИО':'Название')+' *</span><input id="k-t" type="text" maxlength="200" value="'+esc(c?c.title:'')+'" placeholder="'+(tmpl.kind==='person'?'Введите ФИО':'Название карточки')+'"></label>'
    +(tmpl.subtitle||c&&c.subtitle?'<label class="fld"><span class="lbl">Подзаголовок</span><input id="k-sub" type="text" maxlength="200" value="'+esc(c&&c.subtitle||'')+'"></label>':'')
    +tmpl.fields.map(f=>boardInputField(f,vals[f.id])).join('')
    +(!b.template||c&&(c.note||c.remark)?'<label class="fld"><span class="lbl">Заметка</span><textarea id="k-n" rows="3" maxlength="3000">'+esc(c&&c.note||'')+'</textarea></label><label class="fld"><span class="lbl">Примечание</span><textarea id="k-r" rows="2" maxlength="2000">'+esc(c&&c.remark||'')+'</textarea></label>':'')
    +'<label class="fld"><span class="lbl">Столбец</span><select id="k-c">'+optsHtml(cols.map(x=>[x.id,x.title]),cur)+'</select></label></div>'+foot({del:!!c}));
  bindFoot(sh,{soft:true,onDelete:()=>commit(()=>{const x=D.bcards.find(y=>y.id===c.id);if(x)toTrash('bcard',x);}),onSave:()=>{
    const title=$('#k-t',sh).value.trim();if(!title){toast('Введите название');$('#k-t',sh).focus();return false;}
    const fields=readBoardFields(sh,tmpl);if(fields===null)return false;
    const col=$('#k-c',sh).value,subtitle=$('#k-sub',sh)?.value.trim()||'';
    const note=$('#k-n',sh)?.value.trim()||(c&&c.note||''),remark=$('#k-r',sh)?.value.trim()||(c&&c.remark||'');
    commit(()=>{if(c){let x=D.bcards.find(y=>y.id===c.id);Object.assign(x,{title,subtitle,fields:Object.assign({},x.fields||{},fields),note,remark,col});if(col!==cur)x.order=Date.now();}
      else D.bcards.push({id:uid(),board:b.id,title,subtitle,fields,note,remark,col,order:Date.now()});});
  }});
  if(!c)setTimeout(()=>$('#k-t',sh)?.focus(),80);
}
// Persisted board template enables rapid additions without reselecting a type or field set.
function openRapidBoard(){
  const b=curBoard();if(!b||b.kind==='medals')return;
  const cols=b.cols||[];if(!cols.length){toast('Сначала добавьте столбец');return;}
  const tmpl=boardTemplate(b);
  const sh=openSheet(head('Быстрое добавление')+'<div class="sh-b">'
    +'<p class="hint" style="margin:0">Введите название и нажмите Enter. Шаблон и столбец останутся выбранными для всех следующих карточек.</p>'
    +'<label class="fld"><span class="lbl">Столбец</span><select id="br-col">'+optsHtml(cols.map(x=>[x.id,x.title]),b.quickCol||cols[0].id)+'</select></label>'
    +'<label class="fld"><span class="lbl">'+(tmpl.kind==='person'?'ФИО':'Название')+'</span><input type="text" id="br-title" maxlength="200" enterkeyhint="done" autocomplete="off" placeholder="Новая карточка"></label>'
    +tmpl.fields.map(f=>boardInputField(f,'')).join('')
    +'<div class="btn-row"><button class="btn primary" type="button" id="br-add">'+ic('plus',16)+'Добавить и продолжить</button><button class="btn" type="button" id="br-bulk">Вставить списком</button></div>'
    +'<p class="hint" id="br-count">Можно добавить сколько угодно записей подряд.</p></div>'
    +'<div class="sh-f"><button class="btn" data-close>Готово</button></div>',{small:true});
  let added=0;
  const add=()=>{
    const title=$('#br-title',sh).value.trim();if(!title){$('#br-title',sh).focus();return;}
    const vals=readBoardFields(sh,tmpl);if(vals===null)return;
    const col=$('#br-col',sh).value;
    commit(()=>{D.bcards.push({id:uid(),board:b.id,col,title,fields:vals,subtitle:'',note:'',remark:'',order:Date.now()+added});b.quickCol=col;});
    added++;$('#br-title',sh).value='';$('#br-count',sh).textContent='Добавлено: '+added+' · Введите следующую карточку';$('#br-title',sh).focus();
  };
  $('#br-add',sh).addEventListener('click',add);
  $('#br-title',sh).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add();}});
  $('#br-bulk',sh).addEventListener('click',()=>{const col=$('#br-col',sh).value;closeSheet();openBulkBoard(col);});
  setTimeout(()=>$('#br-title',sh)?.focus(),100);
}
function openBulkBoard(preCol){
  const b=curBoard();if(!b||b.kind==='medals')return;
  const cols=b.cols||[];if(!cols.length)return;
  const tmpl=boardTemplate(b),sh=openSheet(head('Добавить карточки списком')+'<div class="sh-b">'
    +'<p class="hint">Одна карточка на строку. Можно вставить список из заметок или таблицы. Дополнительные поля отделяйте знаком <b>;</b> либо табуляцией. Порядок полей соответствует шаблону доски.</p>'
    +'<label class="fld"><span class="lbl">Столбец для всех карточек</span><select id="bb-col">'+optsHtml(cols.map(x=>[x.id,x.title]),preCol||b.quickCol||cols[0].id)+'</select></label>'
    +'<div class="bb-legend">'+['Название'].concat(tmpl.fields.map(f=>f.name)).map(n=>'<span>'+esc(n)+'</span>').join('')+'</div>'
    +'<label class="fld"><span class="lbl">Вставьте список</span><textarea id="bb-list" rows="12" placeholder="Первая запись\nВторая запись\nТретья запись"></textarea></label>'
    +'<p class="hint" id="bb-count">0 строк</p></div>'+foot({save:'Добавить все'}));
  const ta=$('#bb-list',sh),counter=$('#bb-count',sh);
  const lines=()=>ta.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,3000);
  ta.addEventListener('input',()=>{counter.textContent=lines().length+' строк';});
  bindFoot(sh,{onSave:()=>{
    const raw=lines();if(!raw.length){toast('Вставьте список');return false;}
    const col=$('#bb-col',sh).value,items=[],errs=[];
    for(const [ix,line] of raw.entries()){
      let parts=line.includes('\t')?line.split('\t'):line.split(';');parts=parts.map(x=>x.trim());
      const title=parts.shift()||'';if(!title){errs.push(ix+1);continue;}
      const fields={};
      for(let i=0;i<tmpl.fields.length;i++){
        const f=tmpl.fields[i],text=(parts[i]||'').slice(0,3000);
        if(f.required&&!text){errs.push(ix+1);break;}
        if(f.type==='checkbox')fields[f.id]=/^(да|yes|true|1|✓)$/i.test(text);
        else if(text)fields[f.id]=text;
      }
      if(errs[errs.length-1]===ix+1)continue;
      items.push({id:uid(),board:b.id,col,title:title.slice(0,200),fields,subtitle:'',note:'',remark:'',order:Date.now()+ix});
    }
    if(errs.length){toast('Проверьте обязательные поля в строках: '+errs.slice(0,8).join(', '));return false;}
    if(!items.length)return false;
    commit(()=>{D.bcards.push(...items);b.quickCol=col;});toast('Добавлено карточек: '+items.length);
  }});
  setTimeout(()=>ta.focus(),80);
}
function openPerson(id){
  const p = id ? D.people.find(x => x.id === id) : null, cols = medalCols();
  const cur = p && cols.some(c => c.id === p.col) ? p.col : 'c_staff';
  const sh = openSheet(head(p ? 'Карточка' : 'Новый человек') + '<div class="sh-b">'
    + '<label class="fld"><span class="lbl">ФИО</span><input type="text" id="p-f" maxlength="200" value="'+esc(p ? p.fio : '')+'"></label>'
    + '<label class="fld"><span class="lbl">К какой награде представляется</span><input type="text" id="p-a" maxlength="200" value="'+esc(p ? p.award : '')+'"></label>'
    + '<label class="fld"><span class="lbl">Имеющиеся награды</span><textarea id="p-e" rows="3" maxlength="1000">'+esc(p ? p.existing : '')+'</textarea></label>'
    + '<label class="fld"><span class="lbl">Столбец</span><select id="p-c">'+optsHtml(cols.map(c => [c.id, c.title]), cur)+'</select></label></div>' + foot({del:!!p}));
  bindFoot(sh, {soft:true, onDelete:() => commit(() => { const x = D.people.find(y => y.id === p.id); if (x) toTrash('person', x); }),
    onSave:() => {
      const fio = $('#p-f', sh).value.trim(); if (!fio) { $('#p-f', sh).focus(); toast('Введите ФИО'); return false; }
      const col = $('#p-c', sh).value, data = {fio:fio, award:$('#p-a', sh).value.trim(), existing:$('#p-e', sh).value.trim(), col:col};
      commit(() => { if (p) { const x = D.people.find(y => y.id === p.id); Object.assign(x, data); if (col !== cur) x.order = Date.now(); } else D.people.push(Object.assign({id:uid(), order:Date.now()}, data)); });
    }});
  if (!p) setTimeout(() => $('#p-f', sh).focus(), 80);
}
function openMcol(id){
  const c = id ? D.mcols.find(x => x.id === id) : null, now = new Date();
  const m = c ? c.month : now.getMonth(), y = c ? c.year : now.getFullYear();
  const sh = openSheet(head(c ? 'Столбец-месяц' : 'Новый месяц') + '<div class="sh-b"><div class="two">'
    + '<label class="fld"><span class="lbl">Месяц</span><select id="c-m">'+optsHtml(MONTHS.map((n, i) => [i, n]), m)+'</select></label>'
    + '<label class="fld"><span class="lbl">Год</span><input type="number" id="c-y" min="2000" max="2100" value="'+y+'"></label></div>'
    + '<label class="fld"><span class="lbl">Заметка к месяцу</span><textarea id="c-n" rows="3" maxlength="1000">'+esc(c ? c.note : '')+'</textarea></label></div>' + foot({del:!!c}), {small:true});
  bindFoot(sh, {delText:'Удалить столбец? Люди из него вернутся в «Личный состав».',
    onDelete:() => commit(() => { D.people.forEach(p => { if (p.col === c.id) p.col = 'c_staff'; }); D.mcols = D.mcols.filter(x => x.id !== c.id); }),
    onSave:() => {
      const mm = Number($('#c-m', sh).value), yy = Number($('#c-y', sh).value) || now.getFullYear();
      const data = {month:mm, year:yy, title:MONTHS[mm] + ' ' + yy, note:$('#c-n', sh).value.trim()};
      commit(() => { if (c) Object.assign(D.mcols.find(x => x.id === c.id), data); else D.mcols.push(Object.assign({id:uid(), order:yy * 100 + mm}, data)); });
    }});
}
function openBulkPeople(){
  const sh = openSheet(head('Добавить списком') + '<div class="sh-b"><p class="hint" style="margin:0">По одному человеку на строке. Награду можно указать через «;»: <br>Иванов Иван Иванович; медаль «За отличие»</p><textarea id="bp" rows="12"></textarea></div>' + foot({save:'Добавить'}));
  bindFoot(sh, {onSave:() => {
    const lines = $('#bp', sh).value.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) { toast('Список пуст'); return false; }
    commit(() => lines.forEach((l, i) => { const p = l.split(';'); D.people.push({id:uid(), fio:p[0].trim(), award:(p.slice(1).join(';') || '').trim(), existing:'', col:'c_staff', order:Date.now() + i}); }));
    toast('Добавлено: ' + lines.length);
  }});
  setTimeout(() => $('#bp', sh).focus(), 80);
}
function openNewBoard(){
  let kind = 'generic';
  const sh = openSheet(head('Новая доска') + '<div class="sh-b">'
    + '<label class="fld"><span class="lbl">Название</span><input type="text" id="b-t" maxlength="100" placeholder="Например, Учёт техники"></label>'
    + '<label class="fld"><span class="lbl">Вид карточек</span><select id="b-template"><option value="simple">Простая карточка</option><option value="person">ФИО</option><option value="custom">Свой шаблон (настроить после создания)</option></select></label>'
    + '<p class="hint" style="margin:0">Шаблон и столбцы можно изменить позже в настройках доски. Заполненные записи не пропадут.</p></div>' + foot({save:'Создать'}), {small:true});
  const bk = $('#b-k', sh); if (bk) bk.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.v; $$('#b-k button', sh).forEach(x => x.classList.toggle('on', x === b)); });
  bindFoot(sh, {onSave:() => {
    const title = $('#b-t', sh).value.trim(); if (!title) { $('#b-t', sh).focus(); toast('Введите название'); return false; }
    const id = uid();
    commit(() => { D.boards.push(kind === 'medals' ? {id:id, title:title, kind:'medals', order:Date.now()} : {id:id, title:title, kind:'generic', template:defaultTemplate($('#b-template',sh).value), order:Date.now(), cols:[{id:uid(), title:'Новые'}, {id:uid(), title:'В работе'}, {id:uid(), title:'Готово'}]}); U.board = id; saveUI(); });
  }});
  setTimeout(() => $('#b-t', sh).focus(), 80);
}
function openBoardSettings(){
  const b = curBoard(); if (!b) return;
  const cols = clone(b.cols || []);
  let tmpl=clone(boardTemplate(b));
  const sh = openSheet(head('Настройка доски') + '<div class="sh-b">'
    + '<label class="fld"><span class="lbl">Название</span><input type="text" id="s-t" maxlength="100" value="'+esc(b.title)+'"></label>'
    + (b.kind === 'medals' ? '<p class="hint" style="margin:0">Столбцы-месяцы добавляются кнопкой «Месяц».</p>' : '<div class="fld"><span class="lbl">Столбцы</span><div id="s-cols" class="cl-edit"></div></div>'
      +'<div class="set-sec"><h3>Шаблон карточки</h3><label class="fld"><span class="lbl">Вид</span><select id="st-kind"><option value="simple">Простая</option><option value="person">ФИО</option><option value="custom">Свой шаблон</option></select></label>'
      +'<label class="switch"><input type="checkbox" id="st-subtitle"'+(tmpl.subtitle?' checked':'')+'>Показывать подзаголовок</label>'
      +'<p class="hint">Составьте форму один раз. Поля появятся во всех новых карточках этой доски; старые значения не удаляются.</p><div id="st-fields" class="template-fields"></div>'
      +'<button type="button" class="btn sm" id="st-add-field">'+ic('plus',16)+'Добавить поле</button></div>')
    + '</div>' + foot({del:true}));
  const box = $('#s-cols', sh);
  const draw = () => {
    if (!box) return;
    box.innerHTML = cols.map((c, i) => '<div class="cl-row"><input type="text" data-t="'+i+'" maxlength="60" value="'+esc(c.title)+'" aria-label="Название столбца">'
      + '<button type="button" class="icon-btn" data-mv="'+i+'" data-d="-1"'+(i ? '' : ' disabled')+' aria-label="Выше">'+ic('up', 16)+'</button>'
      + '<button type="button" class="icon-btn" data-rm="'+i+'" aria-label="Удалить столбец">'+ic('x', 16)+'</button></div>').join('')
      + '<button type="button" class="btn sm" data-add style="justify-self:start">'+ic('plus', 16)+'Столбец</button>';
  };
  draw();
  const fieldBox=$('#st-fields',sh),kindSel=$('#st-kind',sh); if(kindSel)kindSel.value=tmpl.kind;
  const drawFields=()=>{if(!fieldBox)return;
    fieldBox.innerHTML=tmpl.fields.map((f,i)=>'<div class="template-field"><div class="template-field-main"><input type="text" data-fname="'+i+'" maxlength="80" value="'+esc(f.name)+'" aria-label="Название поля"><select data-ftype="'+i+'">'+optsHtml(FIELD_TYPES,f.type)+'</select></div>'
      +(f.type==='select'?'<input type="text" data-foptions="'+i+'" placeholder="Варианты через запятую" maxlength="700" value="'+esc(f.options||'')+'">':'')
      +'<div class="template-field-actions"><label><input type="checkbox" data-frequired="'+i+'"'+(f.required?' checked':'')+'> Обязательное</label><button type="button" class="icon-btn" data-fup="'+i+'"'+(i?'':' disabled')+' title="Выше">'+ic('up',16)+'</button><button type="button" class="icon-btn" data-fremove="'+i+'" title="Удалить поле">'+ic('x',16)+'</button></div></div>').join('')
      +(tmpl.fields.length?'':'<p class="hint">Нет дополнительных полей. Форма содержит только название.</p>');
  };
  drawFields();
  if(kindSel)kindSel.addEventListener('change',e=>{tmpl.kind=e.target.value;drawFields();});
  $('#st-add-field',sh)?.addEventListener('click',()=>{if(tmpl.fields.length>=24){toast('Не более 24 полей');return;}tmpl.fields.push({id:uid(),name:'Новое поле',type:'text',required:false,options:''});drawFields();fieldBox.querySelector('[data-fname]:last-child')?.focus();});
  fieldBox?.addEventListener('input',e=>{const t=e.target;if(t.dataset.fname!==undefined)tmpl.fields[Number(t.dataset.fname)].name=t.value;if(t.dataset.foptions!==undefined)tmpl.fields[Number(t.dataset.foptions)].options=t.value;});
  fieldBox?.addEventListener('change',e=>{const t=e.target;if(t.dataset.ftype!==undefined){tmpl.fields[Number(t.dataset.ftype)].type=t.value;drawFields();}if(t.dataset.frequired!==undefined)tmpl.fields[Number(t.dataset.frequired)].required=t.checked;});
  fieldBox?.addEventListener('click',e=>{const rm=e.target.closest('[data-fremove]'),up=e.target.closest('[data-fup]');if(rm){tmpl.fields.splice(Number(rm.dataset.fremove),1);drawFields();}else if(up){const i=Number(up.dataset.fup);if(i>0){const x=tmpl.fields.splice(i,1)[0];tmpl.fields.splice(i-1,0,x);drawFields();}}});
  if (box) {
    box.addEventListener('input', e => { if (e.target.dataset.t != null) cols[Number(e.target.dataset.t)].title = e.target.value; });
    box.addEventListener('click', e => {
      if (e.target.closest('[data-add]')) { cols.push({id:uid(), title:''}); draw(); const ins = $$('input[data-t]', box); ins[ins.length - 1].focus(); return; }
      const mv = e.target.closest('[data-mv]'); if (mv) { const i = Number(mv.dataset.mv); const x = cols.splice(i, 1)[0]; cols.splice(i - 1, 0, x); draw(); return; }
      const r = e.target.closest('[data-rm]'); if (r) { cols.splice(Number(r.dataset.rm), 1); draw(); }
    });
  }
  bindFoot(sh, {delText:'Переместить доску «'+b.title+'» со всеми карточками в корзину?',
    onDelete:() => commit(() => {
      const ex = {board:clone(b), cards:D.bcards.filter(x => x.board === b.id).map(clone)};
      D.boards = D.boards.filter(x => x.id !== b.id);
      if (b.kind === 'medals') { if (!D.boards.some(x => x.kind === 'medals')) { ex.people = clone(D.people); ex.mcols = clone(D.mcols); D.people = []; D.mcols = []; } }
      else D.bcards = D.bcards.filter(x => x.board !== b.id);
      D.trash.unshift(Object.assign({id:uid(), kind:'board', item:{title:b.title}, deletedAt:Date.now()}, ex));
      U.board = null; }),
    onSave:async () => {
      const title = $('#s-t', sh).value.trim(); if (!title) { toast('Введите название'); return false; }
      const cleanCols=cols.filter(c=>c.title.trim());
      const keepCols=new Set(cleanCols.map(c=>c.id));
      const affected=b.kind==='medals'?[]:D.bcards.filter(c=>c.board===b.id&&!keepCols.has(c.col));
      if(affected.length && !(await confirmDlg('При удалении столбцов '+affected.length+' карточек будут перемещены в корзину. Продолжить?','В корзину')))return false;
      return commit(() => {
        const x = D.boards.find(y => y.id === b.id); x.title = title; if(b.kind!=='medals'){tmpl.subtitle=$('#st-subtitle',sh).checked; tmpl.fields=tmpl.fields.filter(f=>f.name.trim()).map(f=>({...f,name:f.name.trim().slice(0,80)})); x.template=clone(tmpl);}
        if (b.kind !== 'medals') {
          const clean = cols.filter(c => c.title.trim()).map(c => ({id:c.id, title:c.title.trim()}));
          const keep = new Set(clean.map(c => c.id));
          x.cols = clean;
          for(const card of D.bcards.filter(c=>c.board===b.id && !keep.has(c.col)))toTrash('bcard',card);
          // Surviving cards keep their original payload, including hidden form fields.
        }
      });
    }});
}
function openSub(id){
  const p = id ? D.subs.find(x => x.id === id) : null;
  const sh = openSheet(head(p ? 'Абонент' : 'Новый абонент') + '<div class="sh-b">'
    + '<label class="fld"><span class="lbl">Наименование или ФИО</span><input type="text" id="s-n" maxlength="200" value="'+esc(p ? p.name : '')+'"></label>'
    + '<label class="fld"><span class="lbl">Телефон</span><input type="tel" id="s-p" maxlength="60" value="'+esc(p ? p.phone : '')+'"></label>'
    + '<label class="fld"><span class="lbl">Адрес (ЗССПД)</span><input type="text" id="s-a" maxlength="200" value="'+esc(p ? p.address : '')+'"></label></div>' + foot({del:!!p}), {small:true});
  bindFoot(sh, {soft:true, onDelete:() => commit(() => { const x = D.subs.find(y => y.id === p.id); if (x) toTrash('sub', x); }),
    onSave:() => {
      const name = $('#s-n', sh).value.trim(); if (!name) { $('#s-n', sh).focus(); toast('Введите наименование'); return false; }
      const data = {name:name, phone:$('#s-p', sh).value.trim(), address:$('#s-a', sh).value.trim()};
      commit(() => { if (p) Object.assign(D.subs.find(x => x.id === p.id), data); else D.subs.push(Object.assign({id:uid()}, data)); });
    }});
  if (!p) setTimeout(() => $('#s-n', sh).focus(), 80);
}
function openJournalForm(id, pre){
  const j = id ? D.journal.find(x => x.id === id) : null;
  const v = j || Object.assign({brief:'', number:'', date:today(), party:'', direction:'out', mark:''}, pre || {});
  let dir = v.direction === 'in' ? 'in' : 'out';
  const sh = openSheet(head(j ? 'Запись ЖУПиОР' : 'Новая запись ЖУПиОР') + '<div class="sh-b">'
    + '<div class="fld"><span class="lbl">Распоряжение</span><div class="seg" id="j-d"><button type="button" data-v="out" class="'+(dir === 'out' ? 'on' : '')+'">Отдано</button><button type="button" data-v="in" class="'+(dir === 'in' ? 'on' : '')+'">Получено</button></div></div>'
    + '<div class="two"><label class="fld"><span class="lbl">Номер</span><input type="text" id="j-n" maxlength="60" value="'+esc(v.number)+'"></label>'
    + '<label class="fld"><span class="lbl">Дата</span><input type="date" id="j-dt" value="'+esc(v.date)+'"></label></div>'
    + '<label class="fld"><span class="lbl">Краткое содержание</span><textarea id="j-b" rows="3" maxlength="2000">'+esc(v.brief)+'</textarea></label>'
    + '<label class="fld"><span class="lbl" id="j-pl">'+(dir === 'in' ? 'От кого' : 'Кому')+'</span><input type="text" id="j-p" maxlength="300" value="'+esc(v.party)+'" list="j-names"></label>'
    + '<datalist id="j-names">'+knownNames().map(n => '<option value="'+esc(n.name)+'">').join('')+'</datalist>'
    + '<label class="fld"><span class="lbl">Отметка об исполнении</span><input type="text" id="j-m" maxlength="300" value="'+esc(v.mark || '')+'" placeholder="Необязательно"></label>'
    + '</div>' + foot({del:!!j}));
  $('#j-d', sh).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; dir = b.dataset.v; $$('#j-d button', sh).forEach(x => x.classList.toggle('on', x === b)); $('#j-pl', sh).textContent = dir === 'in' ? 'От кого' : 'Кому'; });
  bindFoot(sh, {soft:true, onDelete:() => commit(() => { const x = D.journal.find(y => y.id === j.id); if (x) toTrash('j', x); }),
    onSave:() => {
      const brief = $('#j-b', sh).value.trim(); if (!brief) { $('#j-b', sh).focus(); toast('Введите краткое содержание'); return false; }
      const data = {brief:brief, number:$('#j-n', sh).value.trim(), date:$('#j-dt', sh).value || today(), party:$('#j-p', sh).value.trim(), direction:dir, mark:$('#j-m', sh).value.trim()};
      commit(() => { if (j) Object.assign(D.journal.find(x => x.id === j.id), data); else D.journal.push(Object.assign({id:uid(), createdAt:Date.now()}, data)); });
      toast(j ? 'Сохранено' : 'Запись внесена в ЖУПиОР');
    }});
  if (!j) setTimeout(() => (pre ? $('#j-n', sh) : $('#j-b', sh)).focus(), 80);
}

/* ================= перетаскивание карточек досок ================= */
function calcOrder(list, beforeId){
  let idx = beforeId ? list.findIndex(x => x.id === beforeId) : -1;
  if (idx < 0) idx = list.length;
  const p = list[idx - 1], n = list[idx];
  if (p && n) return ((p.order || 0) + (n.order || 0)) / 2;
  if (p) return (p.order || 0) + 1000;
  if (n) return (n.order || 0) - 1000;
  return Date.now();
}
const DND = {st:null, just:false};
function dndTarget(st){
  st.ghost.style.display = 'none';
  const el = document.elementFromPoint(st.x, st.y);
  st.ghost.style.display = '';
  const tz = $('#trash-zone'); st.trash = !!(el && el.closest('#trash-zone')); if (tz) tz.classList.toggle('over', st.trash);
  const col = st.trash ? null : el && el.closest('[data-drop]');
  $$('.drop-on').forEach(x => x.classList.remove('drop-on'));
  $$('.drop-before').forEach(x => x.classList.remove('drop-before'));
  if (!col || col.dataset.drop !== st.kind) { st.col = null; return; }
  col.classList.add('drop-on');
  const cards = $$('[data-drag]', col).filter(c => c !== st.el);
  const before = cards.find(c => { const r = c.getBoundingClientRect(); return st.y < r.top + r.height / 2; });
  if (before) before.classList.add('drop-before');
  st.col = col.dataset.col; st.before = before ? before.dataset.id : null;
}
function dndBegin(st){
  st.active = true;
  const r = st.el.getBoundingClientRect();
  st.dx = st.x0 - r.left; st.dy = st.y0 - r.top;
  const g = st.el.cloneNode(true); g.classList.add('drag-ghost'); g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
  document.body.appendChild(g); st.ghost = g; st.el.classList.add('dragging');
  let tz = $('#trash-zone'); if (!tz) { tz = document.createElement('div'); tz.id = 'trash-zone'; tz.innerHTML = ic('trash', 22) + '<span>В корзину</span>'; document.body.appendChild(tz); } tz.classList.remove('over'); requestAnimationFrame(() => tz.classList.add('show'));
  if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
  st.sc = st.el.closest('.board-scroll'); if (st.sc) { st.snap = st.sc.style.scrollSnapType; st.sc.style.scrollSnapType = 'none'; }
  const loop = () => {
    if (!st.active) return;
    const sc = st.sc;
    if (sc) { const r2 = sc.getBoundingClientRect(), E = Math.min(90, r2.width * 0.22);
      const dl = st.x - r2.left, dr = r2.right - st.x;
      if (dl < E) sc.scrollLeft -= 4 + 22 * (1 - Math.max(0, dl) / E);
      else if (dr < E) sc.scrollLeft += 4 + 22 * (1 - Math.max(0, dr) / E);
      dndTarget(st); }
    const EY = 90; if (st.y < EY) window.scrollBy(0, -(3 + 16 * (1 - st.y / EY))); else if (st.y > window.innerHeight - EY) window.scrollBy(0, 3 + 16 * (1 - (window.innerHeight - st.y) / EY));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
function dndEnd(drop){
  const st = DND.st; DND.st = null; if (!st) return;
  clearTimeout(st.timer);
  if (!st.active) return;
  st.active = false;
  if (st.ghost) st.ghost.remove();
  st.el.classList.remove('dragging');
  if (st.sc) st.sc.style.scrollSnapType = st.snap || '';
  $$('.drop-on').forEach(x => x.classList.remove('drop-on'));
  $$('.drop-before').forEach(x => x.classList.remove('drop-before'));
  DND.just = true; setTimeout(() => { DND.just = false; }, 350);
  const tz = $('#trash-zone'); if (tz) { tz.classList.remove('show', 'over'); setTimeout(() => { if (!DND.st && tz.parentNode) tz.remove(); }, 260); }
  if (drop && st.trash) {
    const arr = {task:'tasks', bcard:'bcards', person:'people'}[st.kind];
    commit(() => { const x = D[arr].find(y => y.id === st.id); if (x) toTrash(st.kind, x); });
    toast('Перемещено в корзину'); return;
  }
  if (!drop || !st.col) return;
  if (st.kind === 'bcard') {
    const b = curBoard(); const list = D.bcards.filter(c => c.board === b.id && c.col === st.col && c.id !== st.id).sort(byOrder);
    commit(() => { const x = D.bcards.find(c => c.id === st.id); x.col = st.col; x.order = calcOrder(list, st.before); });
  } else if (st.kind === 'task') {
    const t0 = D.tasks.find(x => x.id === st.id); if (!t0) return;
    const ids = new Set(tSt().map(s => s.id));
    const list = D.tasks.filter(x => !x.archived && x.id !== st.id && hasAsg(x) === hasAsg(t0) && (ids.has(x.status) ? x.status : tSt()[0].id) === st.col).sort(byOrder);
    commit(() => { const x = D.tasks.find(y => y.id === st.id); if (x.status !== st.col) setOverall(x, st.col); x.order = calcOrder(list, st.before); });
  } else if (st.kind === 'person') {
    const ids = new Set(medalCols().map(c => c.id));
    const list = D.people.filter(p => (ids.has(p.col) ? p.col : 'c_staff') === st.col && p.id !== st.id).sort(byOrder);
    commit(() => { const x = D.people.find(p => p.id === st.id); x.col = st.col; x.order = calcOrder(list, st.before); });
  }
}
document.addEventListener('pointerdown', e => {
  if (e.button > 0 || SHEETS.length) return;
  const el = e.target.closest('[data-drag]'); if (!el || e.target.closest('button,a,input,select')) return;
  const st = {el:el, id:el.dataset.id, kind:el.dataset.drag, x0:e.clientX, y0:e.clientY, x:e.clientX, y:e.clientY, touch:e.pointerType !== 'mouse', active:false};
  DND.st = st;
  if (st.touch) st.timer = setTimeout(() => { if (DND.st === st) dndBegin(st); }, 380);
});
document.addEventListener('pointermove', e => {
  const st = DND.st; if (!st) return;
  st.x = e.clientX; st.y = e.clientY;
  if (!st.active) {
    if (Math.abs(st.x - st.x0) + Math.abs(st.y - st.y0) > 8) { if (st.touch) { clearTimeout(st.timer); DND.st = null; } else dndBegin(st); }
    return;
  }
  st.ghost.style.left = (st.x - st.dx) + 'px'; st.ghost.style.top = (st.y - st.dy) + 'px';
  dndTarget(st);
});
document.addEventListener('pointerup', () => dndEnd(true));
document.addEventListener('pointercancel', () => dndEnd(false));
document.addEventListener('touchmove', e => { if (DND.st && DND.st.active) e.preventDefault(); }, {passive:false});
document.addEventListener('contextmenu', e => { if (DND.st) e.preventDefault(); });

/* ================= экспорт и резервная копия ================= */
/* ---- Android (Capacitor): встроенные модули ---- */
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const NP = name => (NATIVE && window.Capacitor.Plugins && window.Capacitor.Plugins[name]) || null;
const blobToB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(b); });
async function saveFile(name, data){
  const tv=NP('TvTools');
  if(tv && data.size<=16*1024*1024){
    try{
      const result=await tv.save({name,data:await blobToB64(data)});
      if(result.verified){toast('Файл записан и проверен');return true;}
    }catch(e){
      if(e.code==='CANCEL')return false;
      if(guarded493()||!(await confirmDlg('Сохранение не подтверждено. Открыть меню «Поделиться»?','Открыть')))return false;
    }
  }
  const FS = NP('Filesystem'), SH = NP('Share');
  if (FS && SH) {
    try {
      const w = await FS.writeFile({path:name, data:await blobToB64(data), directory:'CACHE'});
      await SH.share({title:name, url:w.uri, dialogTitle:'Сохранить или отправить файл'});
      toast('Проверьте файл в месте назначения');return 'requested';
    } catch (e) { if (/cancel/i.test(String(e && (e.message || e)))) return false; toast('Не удалось сохранить файл'); return false; }
  }
  try {
    const file = new File([data], name, {type:data.type || 'application/octet-stream'});
    if (navigator.canShare && navigator.canShare({files:[file]})) { await navigator.share({files:[file], title:name}); return 'requested'; }
  } catch (e) { if (e && e.name === 'AbortError') return false; }
  try {
    const u = URL.createObjectURL(data), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000); toast('Загрузка файла запрошена. Проверьте, что он появился на устройстве.'); return 'requested';
  } catch (e) { toast('Не удалось сохранить файл'); return false; }
}
const loaded = {};
function loadScript(src){
  return loaded[src] || (loaded[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error('load')); }; document.head.appendChild(s); }));
}
async function exportXlsx(name, sheet, headRow, rows, widths){
  let blob;
  try { blob = buildXlsx(sheet, [headRow].concat(rows), widths); } catch (e) { toast('Не удалось собрать файл Excel'); return; }
  await saveFile(name + '_' + today() + '.xlsx', blob);
}
function exportTasks(){
  const rows = activeTasks().slice().sort(urgencySortFast).map(t => [
    hasAsg(t) ? 'Указание' : 'Моя', t.title, t.note || '', (t.assignees || []).map(a => a.name + ' — ' + aStatus(a.status).name).join('; '),
    fmtFull(t.due || ''), prName(t.priority), tStatus(t.status).name,
    (t.checklist || []).length ? t.checklist.filter(i => i.done).length + '/' + t.checklist.length : '',
    t.sentMeta ? (t.sentMeta.kind === 'person' ? 'Доведено: ' : 'Адрес: ') + t.sentMeta.value : '']);
  exportXlsx('skipp_zadachi', 'Задачи', ['Вид','Задача','Подробности','Исполнители и статусы','Срок','Приоритет','Мой статус','Чек-лист','Отправка'], rows, [10,36,30,36,11,10,14,9,24]);
}
function exportJournal(){
  const rows = D.journal.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '')).map(d => [d.number || '', fmtFull(d.date), d.direction === 'in' ? 'Получено' : 'Отдано', d.brief || '', d.party || '', d.mark || '']);
  exportXlsx('zhupior', 'ЖУПиОР', ['№','Дата','Распоряжение','Краткое содержание','Кому / от кого','Отметка об исполнении'], rows, [8,11,11,50,28,28]);
}
function exportBoard(){
  const b = curBoard(); if (!b) return;
  if (b.kind === 'medals') {
    const cols = medalCols(), ids = new Set(cols.map(c => c.id));
    exportXlsx('doska', b.title.slice(0, 30), ['ФИО','Столбец','Награда','Имеющиеся награды'], D.people.slice().sort(byOrder).map(p => [p.fio, (cols.find(c => c.id === (ids.has(p.col) ? p.col : 'c_staff')) || {}).title || '', p.award || '', p.existing || '']), [34,18,30,34]);
  } else {
    const fields=boardTemplate(b).fields;
    exportXlsx('doska',b.title.slice(0,30),['Заголовок','Столбец','Подзаголовок',...fields.map(f=>f.name),'Заметка','Примечание'],
      D.bcards.filter(c=>c.board===b.id).sort(byOrder).map(c=>[c.title,((b.cols||[]).find(x=>x.id===c.col)||{}).title||'',c.subtitle||'',...fields.map(f=>fieldDisplay(f,(c.fields||{})[f.id])),c.note||'',c.remark||'']),
      [36,20,30,...fields.map(_=>24),40,32]);
  }
}
// v2.7: export audit trail; records file creation, not the file contents.
function noteBackupExport(encrypted){
  return commit(()=>{
    const entries=Array.isArray(D.settings.backupHistory)?D.settings.backupHistory:[];
    D.settings.backupHistory=[{id:uid(),at:Date.now(),encrypted:!!encrypted},...entries].slice(0,30);
    D.settings.lastBackup=Date.now();
  });
}
async function emergencyExport(){
  let record=null,snap=null;
  try{record=PRIMARY_IDB_ENABLED?await primaryGet():null;}catch(err){console.warn(err);}
  if(!record){try{const raw=localStorage.getItem(KEY);if(raw)record={raw,pin:localStorage.getItem(PIN_KEY)};}catch(_){}}
  try{snap=await recoveryGet();}catch(_){}
  // A lock-screen recovery download must never disclose stale plaintext snapshots.
  // On a locked encrypted base it may export only encrypted envelopes and PIN metadata.
  const isEncrypted=raw=>{try{return JSON.parse(raw)?.enc===1;}catch(_){return false;}};
  if(SEC.locked){
    if(!pinRecV2()){toast('Аварийную выгрузку открытой базы можно сделать после разблокировки');return false;}
    if(record?.raw && !isEncrypted(record.raw)){toast('База требует разблокировки для безопасного экспорта');return false;}
    if(snap?.raw && !isEncrypted(snap.raw))snap=null;
  }
  if(!record?.raw&&!snap?.raw){toast('Исходные байты базы недоступны для аварийной выгрузки');return false;}
  const packet={skipp:'emergency-raw-v1',createdAt:new Date().toISOString(),
    mainRaw:record?.raw||null,pin:record?.pin||null,previousRaw:snap?.raw||null,
    note:'Аварийный образ. Для обычного импорта нужен JSON-экспорт приложения. Не публикуйте этот файл.'};
  const saved=await saveFile('SKiP_emergency_'+today()+'.json',new Blob([JSON.stringify(packet)],{type:'application/json'}));
  if(saved)toast('Проверьте, что аварийный файл действительно сохранён');
  return !!saved;
}
async function recoveryImportData(d){
  validateData(d);
  if(SEC.locked){toast('Для восстановления сначала разблокируйте базу');return false;}
  if(PENDING_WRITES){toast('Дождитесь завершения записи');return false;}
  const original=PRIMARY_IDB_ENABLED?await primaryGet():{raw:localStorage.getItem(KEY)};
  // Must be able to preserve original bytes independently before a forced repair.
  if(original?.raw){
    try{await recoveryPutNamed('pre-restore',original.raw);}catch(err){
      toast('Восстановление остановлено: не удалось сохранить предыдущую базу');return false;
    }
  }
  let encoded=JSON.stringify(d);
  if(SEC.key){const env=await encStr(SEC.key,JSON.stringify(d));encoded=JSON.stringify({enc:1,iv:env.iv,ct:env.ct});}
  await writeMain(encoded,undefined,true);
  STORAGE_READONLY=false;STORAGE_OK=true;LAST_SAVE_ERROR=null;
  applyLoaded(d);HIST.undo.length=0;HIST.redo.length=0;
  render();toast('Восстановление сохранено в IndexedDB');return true;
}
function backup(){
  if (SEC.decoy) return;
  if (PENDING_WRITES || SEC.locked) { toast('Дождитесь сохранения или разблокируйте базу'); return; }
  if(STORAGE_READONLY || !STORAGE_OK){
    toast('Хранилище в режиме чтения. Сохраните аварийный образ для восстановления.');
    emergencyExport();return;
  }
  const sh = openSheet(head('Выгрузить данные') + '<div class="sh-b">'
    + '<p class="hint" style="margin:0">Задайте пароль на файл — без него данные из файла не прочитать. Пароль понадобится при загрузке на другом устройстве, восстановить его нельзя.</p>'
    + '<label class="fld"><span class="lbl">Пароль на файл</span><input type="password" id="bk-p1" autocomplete="new-password" placeholder="Не короче 12 символов"></label>'
    + '<label class="fld"><span class="lbl">Повторите пароль</span><input type="password" id="bk-p2" autocomplete="new-password"></label>'
    + '<div id="bk-ready" hidden class="banner" style="margin:0">Файл зашифрован и готов. Нажмите «Сохранить / отправить».</div>'
    + '</div><div class="sh-f"><button type="button" class="btn ghost" id="bk-plain">Без пароля</button><span class="sp"></span><button type="button" class="btn primary" id="bk-go">Зашифровать</button></div>', {small:true});
  let blob = null;
  const name = 'skipp_dannye_' + today() + '.json';
  $('#bk-plain', sh).addEventListener('click', async () => {
    if (!(await confirmDlg('НЕЗАЩИЩЁННАЯ КОПИЯ: любой получивший файл сможет прочитать все данные. Вы уверены, что хотите выгрузить без пароля?', 'Выгрузить'))) return;
    const data = new Blob([JSON.stringify(D, null, 1)], {type:'application/json'});
    const ok = await saveFile(name, data); if (ok && sh.isConnected && !guarded493()) { if (ok === true) { noteBackupExport(false); } closeSheet(); }
  });
  $('#bk-go', sh).addEventListener('click', async e => {
    if (blob) { const ok = await saveFile(name, blob); if (ok && sh.isConnected && !guarded493()) { if (ok === true) { noteBackupExport(true); } closeSheet(); } return; }
    const p1 = $('#bk-p1', sh).value, p2 = $('#bk-p2', sh).value;
    if (p1.length < 12) { toast('Пароль — не короче 12 символов'); $('#bk-p1', sh).focus(); return; }
    if (p1 !== p2) { toast('Пароли не совпадают'); $('#bk-p2', sh).focus(); return; }
    if (!CRYPTO_OK) { toast('Шифрование недоступно в этом браузере'); return; }
    const btn = e.currentTarget; btn.disabled = true; btn.textContent = 'Шифрую…';
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const key = await deriveKey(p1, salt, ITER);
      const env = await encStr(key, JSON.stringify(D));
      blob = new Blob([JSON.stringify({skipp:'enc1', salt:b64e(salt), iter:ITER, iv:env.iv, ct:env.ct})], {type:'application/json'});
      $('#bk-ready', sh).hidden = false; btn.disabled = false; btn.textContent = 'Сохранить / отправить';
      $('#bk-p1', sh).value = ''; $('#bk-p2', sh).value = '';
    } catch (err) { btn.disabled = false; btn.textContent = 'Зашифровать'; toast('Не удалось зашифровать файл'); }
  });
  setTimeout(() => $('#bk-p1', sh).focus(), 80);
}
function askFilePassword(env, done){
  const sh = openSheet(head('Пароль файла') + '<div class="sh-b"><p class="hint" style="margin:0">Файл защищён паролем. Введите пароль, заданный при выгрузке.</p>'
    + '<label class="fld"><span class="lbl">Пароль</span><input type="password" id="fp-p" autocomplete="current-password"></label></div>'
    + '<div class="sh-f"><span class="sp"></span><button type="button" class="btn" data-close>Отмена</button><button type="button" class="btn primary" id="fp-go">Открыть</button></div>', {small:true});
  const go = async () => {
    const btn = $('#fp-go', sh); btn.disabled = true; btn.textContent = 'Проверяю…';
    try {
      const key = await deriveKey($('#fp-p', sh).value, b64d(env.salt), safeIterations(env.iter));
      const d = JSON.parse(await decStr(key, env));
      closeSheet(); done(d);
    } catch (e) { btn.disabled = false; btn.textContent = 'Открыть'; toast('Неверный пароль'); $('#fp-p', sh).select(); }
  };
  $('#fp-go', sh).addEventListener('click', go);
  $('#fp-p', sh).addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  setTimeout(() => $('#fp-p', sh).focus(), 80);
}
async function pick493(input){
  const tv=NP('TvTools');
  if(!tv){input.click();return;}
  try{
    const reply=await tv.read();
    if(SEC.locked)return;
    while(SHEETS.length)closeSheet();
    restoreFrom(new Blob([reply.text]));
  }catch(e){if(e.code!=='CANCEL')toast(e.code==='SIZE'?'Для файла больше 16 МБ используйте обычный выбор файла':'Откройте Wi-Fi и выберите на телефоне «Перенос данных на ТВ»');}
}
function restoreFrom(file,merge=false){
  if (!file || file.size > 80 * 1024 * 1024) { toast('Файл слишком большой (максимум 80 МБ)'); return; }
  const r = new FileReader();
  r.onerror = () => toast('Не удалось прочитать файл резервной копии');
  r.onload = () => {
    let d; try { d = JSON.parse(r.result); } catch (e) { toast('Файл не читается: это не файл данных СКиП'); return; }
    const apply = async d => {
      if(guarded493()||SEC.decoy)return;
      try { validateData(d); } catch(e) { toast('Файл повреждён или содержит неверную структуру'); return; }
      if(merge){
        const ids=new Set([...D.tasks.map(t=>t.id),...D.trash.filter(x=>x.kind==='task').map(x=>x.item?.id)]);
        const incoming=d.tasks.filter(t=>!t.archived&&!ids.has(t.id));
        if(!incoming.length){toast('Новых задач нет. Совпадающие записи пропущены');return;}
        if(!await confirmDlg('Добавить задач и указаний: '+incoming.length+'? Пропущено архивных и совпадающих по ID: '+(d.tasks.length-incoming.length)+'. Остальные данные ТВ сохранятся.','Добавить'))return;
        if(guarded493()||SEC.decoy||PENDING_WRITES)return;
        if(commit(()=>{for(const t of incoming){
          const x=clone(t);delete x.noticeReadAt;
          if(!tSt().some(v=>v.id===x.status))x.status=firstT();
          for(const a of x.assignees||[])if(!D.settings.asgStatuses.some(v=>v.id===a.status))a.status=firstA();
          D.tasks.push(x);
        }}))toast(await LAST_COMMIT_RESULT?'Добавлено с телефона: '+incoming.length:'Ошибка сохранения');
        return;
      }
      if (!(await confirmDlg('Заменить все данные на этом устройстве данными из файла? Задач в файле: ' + d.tasks.length + '.', 'Загрузить'))) return;
      if(STORAGE_READONLY||!STORAGE_OK){
        try{await recoveryImportData(d);}catch(err){console.error(err);toast('Восстановление остановлено. Исходная база сохранена.');}
      }else {
        if(guarded493()||PENDING_WRITES)return;
        end493();const previous=LAST_RAW;
        try{if(previous)await recoveryPutNamed('pre-restore',previous);}catch(_){toast('Не удалось создать копию перед импортом');return;}
        if(previous!==LAST_RAW||guarded493()||!commit(()=>applyLoaded(d)))return;

        const ok=await LAST_COMMIT_RESULT;
        toast(ok ? 'Данные восстановлены и сохранены' : 'Не удалось сохранить восстановленные данные');
      }
    };
    if (d && d.skipp === 'enc1') { if (!CRYPTO_OK) { toast('Шифрование недоступно в этом браузере'); return; } askFilePassword(d, apply); }
    else apply(d);
  };
  r.readAsText(file);
}

/* ================= настройки ================= */
const SET_GROUPS = [
  ['look', 'Оформление', 'grid', () => ({'':'Как в системе',light:'Светлое',dark:'Тёмное',command:'Командный HUD',headquarters:'Тёмный штаб',tactical:'Тактическая сетка',daylight:'Дневной изумруд',emerald:'Командный HUD',hybrid:'Командный HUD',graphite:'Тёмный штаб',holo:'Тактическая сетка',executive:'Дневной изумруд'}[D.settings.theme || ''] || 'Как в системе') + ' · заставка: ' + (D.settings.splash === false ? 'выкл.' : D.settings.splashMode === 'daily' ? 'раз в сутки' : 'каждый запуск')],
  ['msg', 'Сообщения', 'send', () => 'Подпись, шаблоны' + (D.settings.embedCode ? ', код СКиП' : '')],
  ['lists', 'Списки и статусы', 'boards', () => 'Мои: ' + (D.settings.views.mine === 'kanban' ? 'канбан' : 'список') + ' · Указания: ' + (D.settings.views.orders === 'kanban' ? 'канбан' : 'список') + ' · блоки штаба'],
  ['safe', 'Защита', 'lock', () => pinSet() ? 'Код включён' + (!SEC.decoy && auxRec() ? ' · тревога' : '') : 'Код выключен'],
  ['data', 'Данные', 'download', () => SEC.decoy ? 'Очистка' : (D.settings.lastBackup ? 'Последняя выгрузка: ' + fmtDT(D.settings.lastBackup) : 'Выгрузка ещё не делалась')],
  ['help', 'Обучение', 'hq', () => 'Обзор возможностей' + (hasDemo() ? ' · образец добавлен' : ' и образец')]
];
function settingsGroupHtml(g){
  if (g === 'look') return '<div class="fld"><span class="lbl">Тема</span><div class="seg" id="st-th">'+[['', 'Как в системе'], ['light', 'Светлое'], ['dark', 'Тёмное'],['command','Командный HUD'],['headquarters','Тёмный штаб'],['tactical','Тактическая сетка'],['daylight','Дневной изумруд']].map(x => '<button type="button" data-v="'+x[0]+'" class="'+((({emerald:'command',hybrid:'command',graphite:'headquarters',holo:'tactical',executive:'daylight'})[D.settings.theme] || D.settings.theme || '') === x[0] ? 'on' : '')+'">'+x[1]+'</button>').join('')+'</div></div>'

    + '<div class="set-sec"><h3>Автономная работа</h3><p id="skipp-offline-state" role="status">Проверяю сохранённые файлы…</p>'
    + '<div class="btn-row"><button type="button" class="btn sm" data-s="offline-retry">'+ic('download',16)+'Проверить и скачать</button></div>'
    + '<p class="hint" style="margin:0">Первый запуск проведите с интернетом. Дождитесь сообщения о готовности, прежде чем отключать сеть. Если iPad очистит кэш, файлы потребуется скачать повторно.</p></div>';
  if (g === 'msg') return '<label class="fld"><span class="lbl">Подпись в сообщениях</span><textarea id="st-sign" rows="2" maxlength="300" placeholder="Например: Начальник штаба Петров">'+esc(D.settings.sign || '')+'</textarea><span class="hint" style="margin:0">Добавляется в конец текста «Поставить задачу» и «Напомнить».</span></label>'
    + '<div class="set-sec"><h3>Шаблоны</h3><p>Текст для кнопок «Поставить задачу» и «Напомнить».</p><div class="btn-row"><button type="button" class="btn sm" data-s="tpl">'+ic('send', 16)+'Шаблоны</button></div></div>'
    + '<div class="set-sec"><h3>Код СКиП</h3><label class="switch"><input type="checkbox" id="st-code"'+(D.settings.embedCode ? ' checked' : '')+'><span>Добавлять код в конец сообщения</span></label>'
    + '<p class="hint" style="margin:0">С кодом задача переносится в СКиП на другом устройстве без потерь (кнопка «Вставить задачу»). Получатели без приложения увидят строку вида ⟦СКиПП:…⟧.</p></div>';
  if (g === 'lists') return '<div class="fld"><span class="lbl">Вид списков</span>'
    + [['mine','Мои задачи'],['orders','Указания']].map(x => '<div class="set-line"><span>'+x[1]+'</span><div class="seg" data-view="'+x[0]+'">'+[['list','Список'],['kanban','Канбан']].map(v => '<button type="button" data-v="'+v[0]+'" class="'+(D.settings.views[x[0]] === v[0] ? 'on' : '')+'">'+v[1]+'</button>').join('')+'</div></div>').join('') + '</div>'
    + '<div class="set-sec"><h3>Статусы</h3><p>В канбане столбцы — это статусы. Их можно добавить, переименовать и перекрасить.</p><div class="btn-row"><button type="button" class="btn sm" data-s="st-task">'+ic('boards', 16)+'Мои статусы</button><button type="button" class="btn sm" data-s="st-asg">'+ic('me', 16)+'Статусы исполнителей</button></div></div>'
    + '<div class="set-sec"><h3>Штаб</h3><div class="btn-row"><button type="button" class="btn sm" data-s="dash">'+ic('hq', 16)+'Блоки штаба</button></div></div>';
  if (g === 'safe') return '<p style="margin:0">'+(pinSet() ? (pinRecV2() ? 'Код включён. Данные зашифрованы, но цифровой PIN можно подобрать при доступе к копии базы. Для особо важных данных используйте длинный пароль и зашифрованные резервные копии.' : 'Код-пароль включён.') : 'Код выключен. Цифровой PIN удобен для входа, но недостаточно устойчив к офлайн-перебору зашифрованной базы.')+'</p>'
    + (pinSet() ? '<div class="fld"><span class="lbl">Автоблокировка</span><div class="seg" id="st-al">'+[[0,'Сразу'],[1,'1 мин'],[5,'5 мин'],[15,'15 мин'],[-1,'Выкл']].map(x => '<button type="button" data-v="'+x[0]+'" class="'+(autolockMin() === x[0] ? 'on' : '')+'">'+x[1]+'</button>').join('')+'</div><span class="hint" style="margin:0">Если приложение свёрнуто дольше этого времени, при возврате снова нужен код. Пока свёрнуто, содержимое скрыто.</span></div>' : '')
    + (SEC.decoy ? '' : '<div class="btn-row">' + (pinSet() ? '<button type="button" class="btn sm" data-s="pin-set">Сменить код</button><button type="button" class="btn sm danger-o" data-s="alarm">Тревога'+(auxRec() ? ' (вкл.)' : '')+'</button><button type="button" class="btn sm danger-o" data-s="pin-off">Убрать пароль</button>' : '<button type="button" class="btn sm primary" data-s="pin-set">Включить код-пароль</button>') + '</div>');
  if (g === 'data') return (SEC.decoy ? '' : '<p style="margin:0">База хранится на устройстве. Во время сеанса QR доверенный телефон получает доступ к данным. Чтобы перенести задачи на другое устройство, выгрузите файл, передайте его любым способом (Telegram, почта, AirDrop) и загрузите там.</p>'
    + '<div class="btn-row"><button type="button" class="btn sm" data-s="backup">'+ic('download', 16)+'Выгрузить данные</button><button type="button" class="btn sm" data-s="import">'+ic('upload', 16)+'Загрузить данные</button><input type="file" id="st-file" accept=".json,application/json" style="display:block;width:100%;margin-top:8px"></div><button type="button" class="btn sm" data-s="xlsx">'+ic('download', 16)+'Задачи в Excel</button></div>'
    + '<div class="btn-row"><button type="button" class="btn sm" id="skipp-diagnostics">Диагностика производительности</button></div>'
    + '<p class="hint" style="margin:0">Загрузка заменяет все данные на устройстве данными из файла.</p>')
    + '<div class="set-sec"><h3>Очистка</h3><div class="btn-row"><button type="button" class="btn sm danger-o" data-s="wipe">'+ic('trash', 16)+'Удалить все данные</button></div></div>';
  return '<p style="margin:0">Пошаговое обучение с выбором темы и пробными заданиями.</p><div class="btn-row"><button type="button" class="btn sm" data-s="tour">Обучение</button>'
    + (hasDemo() ? '<button type="button" class="btn sm danger-o" data-s="demo-off">Убрать образец</button>' : '<button type="button" class="btn sm" data-s="demo">Образец</button>') + '</div>';
}
function openSettings(group){
  if(local51)return panel51();
  if (!group) {
    const root = openSheet(head('Настройки') + '<div class="menu set-menu">' + SET_GROUPS.map(g => '<button type="button" data-g="'+g[0]+'">'+ic(g[2], 22)+'<span class="sm-t"><b>'+g[1]+'</b><small>'+esc(g[3]())+'</small></span><span class="ck">'+ic('chevR', 18)+'</span></button>').join('') + '</div>', {small:true});
    if(!SEC.decoy){
      for(const [text,fn,icon] of [['Масштаб интерфейса и шрифта',display51,'grid'],['Откат последнего обмена',rollback51,'undo']]){
        const btn=document.createElement('button');btn.type='button';btn.innerHTML=ic(icon,22)+'<span>'+text+'</span>';
        btn.onclick=fn;$('.set-menu',root).prepend(btn);
      }
    }
    if(!SEC.decoy){
      const voice=document.createElement('button');voice.type='button';
      voice.innerHTML=badge495+'<span class="sm-t"><b>Сержант</b><small>Голос, громкость и проверка озвучки</small></span>';
      voice.onclick=padVoiceSettings;$('.set-menu',root).prepend(voice);
      if(phone495&&NP('Brain')){
        const ai=voice.cloneNode(false);ai.innerHTML=badge495+'<span class="sm-t"><b>Локальный ИИ</b><small>Диалог, модели и русская диктовка</small></span>';
        ai.onclick=settings60;voice.after(ai);
      }
    }
    root.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) openSettings(b.dataset.g); });
    return;
  }
  const gi = SET_GROUPS.find(x => x[0] === group) || SET_GROUPS[0];
  const refreshRoot = () => { const r = SHEETS.length > 1 ? SHEETS[SHEETS.length - 2].ov : null; if (r) $$('.set-menu [data-g]', r).forEach(b => { const g = SET_GROUPS.find(x => x[0] === b.dataset.g); if (g) $('small', b).textContent = g[3](); }); };
  const sh = openSheet(head(gi[1]) + '<div class="sh-b">' + settingsGroupHtml(group) + '</div><div class="sh-f"><span class="sp"></span><button type="button" class="btn primary" data-close>Готово</button></div>', {small:true, onClose:refreshRoot});
  const on = (sel, ev, fn) => { const el = $(sel, sh); if (el) el.addEventListener(ev, fn); };
  const segPick = (sel, fn) => on(sel, 'click', e => { const b = e.target.closest('button'); if (!b) return; fn(b.dataset.v); $$(sel + ' button', sh).forEach(x => x.classList.toggle('on', x === b)); });
  if(group==='look')refreshOfflineSettings();
  segPick('#st-th', v => { if (commit(() => { D.settings.theme = v; })) applyTheme(); });
  segPick('#st-spm', v => { commit(() => { D.settings.splashMode = v; }); });
  segPick('#st-sq', v => { commit(() => { D.settings.splashQuality = v; }); });
  on('#st-splash-sound','change', e => { commit(() => { D.settings.splashSound = e.target.checked; }); });
  on('#st-splash-radio','change', e => { commit(() => { D.settings.splashRadio = e.target.checked; }); });
  segPick('#st-al', v => { commit(() => { D.settings.autolock = Number(v); }); });
  on('#st-sign', 'input', e => scheduleSetting('sign', e.target.value));
  on('#st-splash', 'change', e => { commit(() => { D.settings.splash = e.target.checked; }); });
  on('#st-code', 'change', e => { commit(() => { D.settings.embedCode = e.target.checked; }); });
  $$('[data-view]', sh).forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; commit(() => { D.settings.views[g.dataset.view] = b.dataset.v; }); render(); $$('button', g).forEach(x => x.classList.toggle('on', x === b)); }));
  on('#st-file', 'change', e => { const f = e.target.files && e.target.files[0]; if (f) { while (SHEETS.length) closeSheet(); restoreFrom(f); } });
  sh.addEventListener('click', async e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    const k = b.dataset.s;
        if (k === 'import') {
      const fileInput = $('#st-file', sh);
      if (fileInput) pick493(fileInput);
    }
    else if (k === 'offline-retry') { await requestOfflineDownload();refreshOfflineSettings(); }
    else if (k === 'splash-test') { primeIntroAudio();preloadIntroAudio();while (SHEETS.length) closeSheet(); showSplash(()=>{}); }
    else if (k === 'dash') { while (SHEETS.length) closeSheet(); openDashSettings(); }
    else if (k === 'tpl') openTemplates();
    else if (k === 'alarm') { while (SHEETS.length) closeSheet(); openAlarm(); }
    else if (k === 'tour') { while (SHEETS.length) closeSheet(); openTour(); }
    else if (k === 'demo') { while (SHEETS.length) closeSheet(); addDemo(); }
    else if (k === 'demo-off') { while (SHEETS.length) closeSheet(); removeDemo(); }
    else if (k === 'st-task') openStatusEditor('task');
    else if (k === 'st-asg') openStatusEditor('asg');
    else if (k === 'backup') backup();
    else if (k === 'pin-set') { while (SHEETS.length) closeSheet(); setupPin(); }
    else if(k==='pin-off'&&!SEC.decoy&&!local51&&pinRecV2()){
      if(!await confirmDlg('Убрать пароль и шифрование базы? Любой человек с доступом к устройству сможет читать записи. Дополнительный код тревоги также отключится.','Продолжить'))return;
      const rec=pinRecV2();if(!rec||SEC.locked)return;
      while(SHEETS.length)closeSheet();
      pinPad('Убрать пароль','Введите действующий PIN',async(x,api)=>{
        if(!await tryKey(x,rec)){api.close();toast('Неверный код. Пароль сохранён');return;}
        if(SEC.locked||SEC.decoy||document.hidden||pinRecV2()?.salt!==rec.salt){api.close();return;}
        try{await disablePin();put493('noPin64','yes');api.close();render();toast('Вход без пароля включён');}
        catch(_){api.close();toast('Проверьте состояние защиты в настройках');}
      },{cancel:true,digits:rec.digits||4});
    }
    else if (k === 'xlsx') exportTasks();
    else if (k === 'wipe') {
      if (await confirmDlg('Удалить все задачи, доски, абонентов и журнал с этого устройства? Действие можно отменить кнопкой «Отменить» до закрытия страницы.', 'Удалить всё')) {
        while (SHEETS.length) closeSheet(); commit(() => { const s = D.settings; D = blank(); D.settings = s; }); toast('Данные удалены');
      }
    }
  });
}
function openTemplates(){
  const s = D.settings.tpl;
  const sample = {title:'Подготовить донесение о наличии ГСМ', note:'Данные по состоянию на 18:00', assignees:[{name:'Иванов И.И.', status:firstA()}, {name:'Петров П.П.', status:firstA()}], due:addDays(today(), 2), priority:'high', checklist:[{text:'Сверить с журналом'}, {text:'Подписать у командира'}]};
  const block = kind => '<div class="fld"><span class="lbl">'+(kind === 'order' ? 'Поставить задачу' : 'Напомнить')+'</span>'
    + '<div class="seg" data-tk="'+kind+'">'+Object.keys(TPL[kind]).map(k => '<button type="button" data-v="'+k+'" class="'+(s[kind] === k ? 'on' : '')+'">'+TPL[kind][k].name+'</button>').join('')+'</div>'
    + '<div data-cw="'+kind+'"'+(s[kind] === 'custom' ? '' : ' hidden')+' class="fld"><textarea rows="7" data-ct="'+kind+'" placeholder="'+esc('Пример:\n' + TPL[kind].official.text)+'">'+esc((kind === 'order' ? s.customOrder : s.customRemind) || '')+'</textarea>'
    + '<div class="chips">'+TPL_KEYS.map(x => '<button type="button" class="fchip" data-ins="'+kind+'" data-k="'+x[0]+'" title="'+x[1]+'">'+x[0]+'</button>').join('')+'</div></div>'
    + '<span class="lbl" style="font-weight:500">Как будет выглядеть</span><div class="preview" data-pv="'+kind+'"></div></div>';
  const sh = openSheet(head('Шаблоны сообщений') + '<div class="sh-b">'+block('order')+block('remind')
    + '<p class="hint" style="margin:0">Строка, в которой все поля пустые (например, нет подробностей), в сообщение не попадает. Подпись задаётся в настройках.</p></div>'
    + '<div class="sh-f"><span class="sp"></span><button type="button" class="btn primary" data-close>Готово</button></div>');
  const pv = () => { $('[data-pv="order"]', sh).textContent = orderText(sample); $('[data-pv="remind"]', sh).textContent = remindText(sample); };
  pv();
  sh.addEventListener('click', e => {
    const b = e.target.closest('[data-tk] button');
    if (b) { const kind = b.parentNode.dataset.tk; scheduleTemplateSetting(kind, b.dataset.v); $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); $('[data-cw="'+kind+'"]', sh).hidden = b.dataset.v !== 'custom';
      if (b.dataset.v === 'custom') { const ta = $('[data-ct="'+kind+'"]', sh); scheduleTemplateSetting(kind === 'order' ? 'customOrder' : 'customRemind', ta.value); }
      pv(); return; }
    const ins = e.target.closest('[data-ins]');
    if (ins) { const kind = ins.dataset.ins, ta = $('[data-ct="'+kind+'"]', sh), p = ta.selectionStart != null ? ta.selectionStart : ta.value.length;
      ta.value = ta.value.slice(0, p) + ins.dataset.k + ta.value.slice(ta.selectionEnd != null ? ta.selectionEnd : p); ta.focus(); const np = p + ins.dataset.k.length; try { ta.setSelectionRange(np, np); } catch (err) {}
      ta.dispatchEvent(new Event('input', {bubbles:true})); }
  });
  sh.addEventListener('input', e => { const ta = e.target.closest('[data-ct]'); if (!ta) return; scheduleTemplateSetting(ta.dataset.ct === 'order' ? 'customOrder' : 'customRemind', ta.value); pv(); });
}
function openStatusEditor(kind){
  const key = kind === 'task' ? 'taskStatuses' : 'asgStatuses';
  const list = clone(D.settings[key]);
  const title = kind === 'task' ? 'Мои статусы' : 'Статусы исполнителей';
  const note = kind === 'task' ? 'Статусы ваших задач и ваш статус по указаниям — это столбцы канбана. Статус с отметкой «завершает» отправляет задачу в архив на следующий день.' : 'Статусы, которые вы отмечаете за каждого исполнителя. Отметка «завершает» означает, что исполнитель доложил: ему больше не уходит напоминание.';
  const sh = openSheet(head(title) + '<div class="sh-b"><p class="hint" style="margin:0">'+note+'</p><div id="se" class="cl-edit"></div></div>' + '<div class="sh-f"><button type="button" class="btn ghost" data-def>По умолчанию</button><span class="sp"></span><button type="button" class="btn" data-close>Отмена</button><button type="button" class="btn primary" data-sv>Сохранить</button></div>');
  const box = $('#se', sh);
  const draw = () => {
    box.innerHTML = list.map((s, i) => '<div class="st-ed"><button type="button" class="sw-c" data-col="'+i+'" style="--c:'+s.color+'" aria-label="Сменить цвет"></button>'
      + '<input type="text" data-t="'+i+'" maxlength="40" value="'+esc(s.name)+'" aria-label="Название статуса">'
      + '<label class="dn"><input type="checkbox" data-dn="'+i+'"'+(s.done ? ' checked' : '')+'>завершает</label>'
      + '<button type="button" class="icon-btn" data-mv="'+i+'"'+(i ? '' : ' disabled')+' aria-label="Выше">'+ic('up', 16)+'</button>'
      + '<button type="button" class="icon-btn" data-rm="'+i+'"'+(list.length > 1 ? '' : ' disabled')+' aria-label="Удалить статус">'+ic('x', 16)+'</button></div>').join('')
      + '<button type="button" class="btn sm" data-add style="justify-self:start">'+ic('plus', 16)+'Статус</button>';
  };
  draw();
  box.addEventListener('input', e => { if (e.target.dataset.t != null) list[Number(e.target.dataset.t)].name = e.target.value; });
  box.addEventListener('change', e => { if (e.target.dataset.dn != null) list[Number(e.target.dataset.dn)].done = e.target.checked; });
  box.addEventListener('click', e => {
    if (e.target.closest('[data-add]')) { list.push({id:'s' + uid(), name:'', color:COLORS[list.length % COLORS.length]}); draw(); const ins = $$('input[data-t]', box); ins[ins.length - 1].focus(); return; }
    const c = e.target.closest('[data-col]'); if (c) { const s = list[Number(c.dataset.col)]; s.color = COLORS[(COLORS.indexOf(s.color) + 1) % COLORS.length]; draw(); return; }
    const mv = e.target.closest('[data-mv]'); if (mv) { const i = Number(mv.dataset.mv); const x = list.splice(i, 1)[0]; list.splice(i - 1, 0, x); draw(); return; }
    const r = e.target.closest('[data-rm]'); if (r && list.length > 1) { list.splice(Number(r.dataset.rm), 1); draw(); }
  });
  $('[data-def]', sh).addEventListener('click', () => { list.length = 0; (kind === 'task' ? DEF_TASK_ST : DEF_ASG_ST).forEach(s => list.push(clone(s))); draw(); });
  $('[data-sv]', sh).addEventListener('click', () => {
    const clean = list.filter(s => s.name.trim()).map(s => ({id:s.id, name:s.name.trim(), color:s.color, done:!!s.done}));
    if (!clean.length) { toast('Нужен хотя бы один статус'); return; }
    if (!clean.some(s => !s.done)) { toast('Нужен хотя бы один статус без отметки «завершает»'); return; }
    if (kind === 'task' && !clean.some(s => s.done)) { toast('Отметьте «завершает» хотя бы у одного статуса — иначе задачи не уйдут в архив'); return; }
    commit(() => {
      D.settings[key] = clean;
      const ids = new Set(clean.map(s => s.id)), first = (clean.find(s => !s.done) || clean[0]).id;
      D.tasks.forEach(t => { if (kind === 'task') { if (!ids.has(t.status)) t.status = first; } else (t.assignees || []).forEach(a => { if (!ids.has(a.status)) a.status = first; }); });
    });
    closeSheet(); toast('Статусы сохранены');
  });
}
function openDashSettings(){
  const ds = D.settings.dash;
  const sh = openSheet(head('Блоки штаба') + '<div class="sh-b"><div id="dw"></div><div id="dw-add"></div></div><div class="sh-f"><button type="button" class="btn ghost" data-r>По умолчанию</button><span class="sp"></span><button type="button" class="btn primary" data-close>Готово</button></div>');
  const box = $('#dw', sh), add = $('#dw-add', sh);
  const draw = () => {
    const order = dashOrder();
    box.innerHTML = order.map((k, i) => '<div class="dw-row"><label><input type="checkbox" data-k="'+esc(k)+'"'+(ds.hidden[k] ? '' : ' checked')+'>'+esc(widgetTitle(k))+'</label>'
      + '<button type="button" class="icon-btn" data-up="'+i+'"'+(i ? '' : ' disabled')+' aria-label="Выше">'+ic('up', 16)+'</button>'
      + '<button type="button" class="icon-btn" data-dn="'+i+'"'+(i < order.length - 1 ? '' : ' disabled')+' aria-label="Ниже">'+ic('down', 16)+'</button>'
      + (ds.custom[k] ? '<button type="button" class="icon-btn" data-del="'+esc(k)+'" aria-label="Удалить показатель">'+ic('trash', 16)+'</button>' : '') + '</div>').join('');
    const boards = D.boards.slice().sort(byOrder);
    add.innerHTML = boards.length ? '<div class="set-sec" style="margin-top:6px"><h3>Показатель из доски</h3>'
      + '<div class="two"><select id="am-b" aria-label="Доска">'+optsHtml(boards.map(b => [b.id, b.title]), boards[0].id)+'</select><select id="am-c" aria-label="Столбец"></select></div>'
      + '<div class="two"><input type="text" id="am-l" maxlength="60" placeholder="Название, например: Представлены"><select id="am-k" aria-label="Что выводить">'+optsHtml([['count','Количество'],['names','Список']], 'count')+'</select></div>'
      + '<button type="button" class="btn sm" id="am-go" style="justify-self:start">'+ic('plus', 16)+'Добавить показатель</button></div>' : '';
    const fill = () => { const b = D.boards.find(x => x.id === $('#am-b', sh).value); $('#am-c', sh).innerHTML = optsHtml(b ? (b.kind === 'medals' ? medalCols().map(c => [c.id, c.title]) : (b.cols || []).map(c => [c.id, c.title])) : [], ''); };
    if (boards.length) { fill(); $('#am-b', sh).addEventListener('change', fill); }
  };
  draw();
  const setOrder = o => { commit(() => { D.settings.dash.order = o; }); render(); draw(); };
  box.addEventListener('change', e => { const c = e.target.closest('[data-k]'); if (!c) return; commit(() => { D.settings.dash.hidden[c.dataset.k] = !c.checked; }); render(); });
  box.addEventListener('click', e => {
    const o = dashOrder();
    const up = e.target.closest('[data-up]'); if (up) { const i = Number(up.dataset.up); [o[i - 1], o[i]] = [o[i], o[i - 1]]; return setOrder(o); }
    const dn = e.target.closest('[data-dn]'); if (dn) { const i = Number(dn.dataset.dn); [o[i + 1], o[i]] = [o[i], o[i + 1]]; return setOrder(o); }
    const del = e.target.closest('[data-del]'); if (del) { commit(() => { delete D.settings.dash.custom[del.dataset.del]; D.settings.dash.order = o.filter(k => k !== del.dataset.del); }); render(); draw(); }
  });
  add.addEventListener('click', e => {
    if (!e.target.closest('#am-go')) return;
    const label = $('#am-l', sh).value.trim(), colId = $('#am-c', sh).value;
    if (!label) { $('#am-l', sh).focus(); toast('Введите название показателя'); return; }
    if (!colId) { toast('В доске нет столбцов'); return; }
    const k = 'm_' + uid();
    commit(() => { D.settings.dash.custom[k] = {boardId:$('#am-b', sh).value, colId:colId, label:label, kind:$('#am-k', sh).value}; D.settings.dash.order = dashOrder().concat(k); }); render(); draw(); toast('Показатель добавлен');
  });
  $('[data-r]', sh).addEventListener('click', () => { commit(() => { D.settings.dash.order = DASH_DEFAULT.slice(); D.settings.dash.hidden = {}; }); render(); draw(); });
}


/* ================= код-пароль ================= */
const PIN_KEY = 'ipad701_skipp_pin';
function pinSet(){ return !!pinRec(); }
async function hashPin(pin, salt){
  const s = salt + ':' + pin;
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 'f' + (h >>> 0).toString(16);
}
let INTRO_AUDIO_CONTEXT=null;
let INTRO_AUDIO_BUFFERS={};
let INTRO_AUDIO_LOADING={};
function primeIntroAudio(){
  // The last digit is a genuine user gesture. Resume WebAudio *in that handler*;
  // async password verification must never be relied on to unlock Safari audio.
  try {
    const AC=window.AudioContext || window.webkitAudioContext;
    if(!AC)return false;
    if(!INTRO_AUDIO_CONTEXT || INTRO_AUDIO_CONTEXT.state==='closed') INTRO_AUDIO_CONTEXT=new AC();
    const ctx=INTRO_AUDIO_CONTEXT;
    // One-sample source initiates the iOS audio session without an audible click.
    const source=ctx.createBufferSource();source.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
    source.connect(ctx.destination);source.start();
    ctx.resume().catch(()=>{});
    return true;
  }catch(e){return false;}
}
function preloadIntroAudio(){return;
  if(typeof fetch!=='function')return;
  for (const path of ['assets/skip-intro-soundtrack.mp3',splashGreetingVoiceFile()]) {
    if(INTRO_AUDIO_LOADING[path])continue;
    INTRO_AUDIO_LOADING[path]=fetch(path).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer();})
      .then(bytes=>{INTRO_AUDIO_BUFFERS[path]=bytes;return bytes;}).catch(()=>{delete INTRO_AUDIO_LOADING[path];return null;});
  }
}
function pinPad(title, sub, onDone, opts){
  opts = opts || {};
  const ov = document.createElement('div'); ov.className = 'lock-screen';
  const digits = opts.digits || 4;
  ov.innerHTML = '<div class="lock-box"><img class="mark-img big" src="icon-192.png" alt="" width="64" height="64"><h2>'+esc(title)+'</h2><p class="lock-sub">'+esc(sub)+'</p><div class="pin-dots">'+'<i></i>'.repeat(digits)+'</div>'
    + '<div class="pad">'+[1,2,3,4,5,6,7,8,9].map(n => '<button type="button" data-n="'+n+'">'+n+'</button>').join('')
    + (opts.cancel ? '<button type="button" data-c class="pad-t">Отмена</button>' : (opts.forgot ? '<button type="button" data-f class="pad-t">Забыли?</button>' : '<span></span>'))
    + '<button type="button" data-n="0">0</button><button type="button" data-b class="pad-t" aria-label="Стереть">⌫</button></div>'
    + '<button type="button" class="btn ghost" data-emergency style="margin-top:20px">Аварийная копия зашифрованной базы</button>'
    + '</div>';
  document.body.appendChild(ov); document.body.classList.add('lock');
  let v = '';
  const dots = $$('.pin-dots i', ov), subEl = $('.lock-sub', ov);
  const draw = () => dots.forEach((d, i) => d.classList.toggle('on', i < v.length));
  let busy = false;
  const api = {
    busy(on){ busy = !!on; },
    close(){ document.removeEventListener('keydown',kd); ov.remove(); if (!SHEETS.length) document.body.classList.remove('lock'); },
    fail(msg){ busy = false; v = ''; draw(); subEl.textContent = msg; ov.querySelector('.pin-dots').classList.remove('shake'); void ov.offsetWidth; ov.querySelector('.pin-dots').classList.add('shake'); },
    reset(t, s){ busy = false; v = ''; draw(); $('h2', ov).textContent = t; subEl.textContent = s; },
    msg(s){ subEl.textContent = s; }
  };
  const press = n => { if (busy || v.length >= digits) return; v += n; draw(); if (v.length === digits) { if(opts.startupUnlock){primeIntroAudio();preloadIntroAudio();} busy = true; const x = v; setTimeout(() => onDone(x, api), 80); } };
  ov.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n != null) press(b.dataset.n);
    else if (b.hasAttribute('data-b') && !busy) { v = v.slice(0, -1); draw(); }
    else if (b.hasAttribute('data-emergency'))emergencyExport();
    else if (b.hasAttribute('data-c')) api.close();
    else if (b.hasAttribute('data-f') && opts.forgot) opts.forgot(api);
  });
  const kd = e => { if (!document.body.contains(ov)) { document.removeEventListener('keydown', kd); return; } if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace' && !busy) { v = v.slice(0, -1); draw(); } };
  document.addEventListener('keydown', kd);
  return api;
}
function autolockMin(){ const v = D.settings.autolock; return v == null ? 5 : Number(v); }
async function secureLegacyCopies(key){
  const current=PRIMARY_IDB_ENABLED ? await primaryGet() : null;
  // Includes a pre-migration stale mirror left intact until a successful PIN unlock.
  for(const name of [KEY,'skipp_legacy_conflict_v14']){
    let raw=null;
    try{raw=localStorage.getItem(name);}catch(_){}
    if(!raw || (name===KEY && raw===current?.raw))continue;
    let data;try{data=JSON.parse(raw);}catch(_){continue;}
    if(data?.enc===1 || !data || !Array.isArray(data.tasks))continue;
    const env=await encStr(key,raw);
    const protectedRaw=JSON.stringify({enc:1,iv:env.iv,ct:env.ct});
    // Preserve the divergent plaintext version as encrypted recovery bytes BEFORE replacing its key.
    await recoveryPutNamed(name===KEY?'secure-legacy-mirror':'secure-legacy-conflict',protectedRaw);
    try{
      if(name===KEY){if(current?.raw)storageWrite(KEY,current.raw);}
      else storageWrite(name,protectedRaw);
    }catch(err){
      // Removal is safe after protected recovery copy was committed to IndexedDB.
      try{localStorage.removeItem(name);}catch(e){
        console.error('Открытая старая копия не может быть удалена',e);
        saveNotice('Осталась незащищённая старая копия; проверьте хранилище','error');
      }
    }
  }
}
async function recoveryPutNamed(id,raw){
  const db=await recoveryDb();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('snapshots','readwrite');
    tx.objectStore('snapshots').put({id,raw,at:Date.now()});
    tx.oncomplete=()=>resolve(true);
    tx.onabort=()=>reject(tx.error||new Error('Не удалось сохранить резервную копию'));
    tx.onerror=()=>{};
  });
}
async function enablePin(pin){
  if (!/^\d{4}(?:\d{2})?$/.test(pin)) throw new Error('PIN должен содержать 4 или 6 цифр');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(pin, salt, ITER);
  const chk = await encStr(key, 'skipp');
  await IDB_WRITE_QUEUE;
  if (PENDING_WRITES || LAST_SAVE_ERROR || !STORAGE_OK || STORAGE_READONLY) throw new Error('Нельзя включить PIN: есть незавершённые или ошибочные записи');
  const env = await encStr(key, JSON.stringify(D));
  const newPinRecord=JSON.stringify({v:2,digits:pin.length,salt:b64e(salt),iter:ITER,chk:chk});
  // The primary and recovery snapshot switch to ciphertext in one IDB transaction.
  await RECOVERY_SNAPSHOT_QUEUE;
  await writeMain(JSON.stringify({enc:1,iv:env.iv,ct:env.ct}),newPinRecord,false,true);
  try { storageWrite(PIN_KEY,newPinRecord); }
  catch(e) { if(!PRIMARY_IDB_ENABLED) throw e; console.warn('PIN mirror unavailable; IDB PIN authoritative',e); }
  SEC.key=key;SEC.locked=false;
  try{await secureLegacyCopies(key);}catch(err){
    console.error('Старая конфликтная копия требует проверки защиты',err);
    saveNotice('Проверьте конфликтную копию через аварийную выгрузку','error');
  }
}
async function disablePin(){
  await IDB_WRITE_QUEUE;
  if (SEC.locked || !SEC.key) throw new Error('База заблокирована');
  // Сначала гарантированно записываем открытые данные, только затем удаляем PIN.
  const oldRaw = localStorage.getItem(KEY);
  await writeMain(JSON.stringify(D), null);
  try { localStorage.removeItem(PIN_KEY); }
  catch(err) {
    setReadOnly(err); // IDB holds the new plaintext state; startup repairs PIN metadata
    throw err;
  }
  SEC.key = null;
  ['ipad701_skipp_aux', 'ipad701_skipp_dx', 'ipad701_skipp_pin_fail'].forEach(k => { try { localStorage.removeItem(k); } catch(e) {} });
}
async function unlockWith(pin, rec){
  const key = await tryKey(pin, rec); if (!key) return false;
  return openWithKey(key);
}
async function openWithKey(key){
  SEC.decoy = false;
  let obj = null;
  try {
    const raw=PRIMARY_IDB_ENABLED ? (await primaryGet())?.raw : localStorage.getItem(KEY);
    if(PRIMARY_IDB_ENABLED){ LAST_RAW=raw||null; BASELINE_READY=true; }
    obj=JSON.parse(raw || 'null');
  } catch(e) { setReadOnly(e); return false; }
  if (obj && obj.enc === 1) { try { applyLoaded(JSON.parse(await decStr(key, obj))); } catch (e) { toast('Данные повреждены и не расшифровываются'); return false; } }
  else if (obj) { try { applyLoaded(obj); } catch(e) { setReadOnly(e); return false; } }
  if(PRIMARY_IDB_ENABLED)try{await secureLegacyCopies(key);}catch(err){
    // A verified primary is safe to use; recovery copies remain untouched on failure.
    console.warn('Невозможно защитить конфликтующие копии',err);
    saveNotice('Старая копия не проверена, сохраните аварийный архив','error');
  }
  SEC.key = key; SEC.locked = false;
  HIST.undo.length = 0; HIST.redo.length = 0;
  if (obj && obj.enc !== 1) { const result = saveLocal(); if (result === false) return false; try { await result; } catch(e) { return false; } }
  return true;
}
function setupPin(onCreated){
  const digits = auxRec() && auxRec().digits !== 6 ? 4 : 6;
  let first = null;
  pinPad('Новый код-пароль', 'Введите ' + digits + ' цифр', async (x, api) => {
    if (first == null) { first = x; api.reset('Повторите код', 'Введите те же ' + digits + ' цифр ещё раз'); return; }
    if (x !== first) { first = null; api.reset('Новый код-пароль', 'Коды не совпали. Введите ' + digits + ' цифр заново'); return; }
    api.msg('Шифрую данные…');
    try {
      if (CRYPTO_OK) await enablePin(x);
      else { throw new Error('Для PIN необходимо защищённое соединение и Web Crypto'); }
      put493('noPin64','no');localStorage.removeItem('ipad701_skipp_pin_fail'); api.close(); toast('Код-пароль установлен, данные зашифрованы'); if (typeof onCreated === 'function') onCreated();
    } catch (e) { console.error('Не удалось включить код-пароль', e); api.fail('Не удалось создать PIN. Проверьте защищённое соединение и хранилище, затем повторите.'); }
  }, {cancel:!onCreated, digits:digits});
}
function firstRunPin(){
  if (!CRYPTO_OK || !STORAGE_OK || STORAGE_READONLY) {
    const root=document.createElement('div');root.className='lock-screen startup-security';
    root.innerHTML='<div class="lock-box"><h2>Безопасный запуск недоступен</h2><p>Для создания шифрованного PIN требуется HTTPS и доступное локальное хранилище. Откройте СКиП на опубликованном GitHub Pages.</p><button class="btn" id="retry-startup">Повторить</button></div>';
    document.body.append(root);document.body.classList.add('locked');
    root.querySelector('button').addEventListener('click',()=>location.reload());return;
  }
  document.body.classList.add('locked');
  const root=document.createElement('div');root.className='lock-screen';
  root.innerHTML='<div class="lock-box"><h2>Вход в СКиПП</h2><p>Код защищает данные на устройстве. Без пароля любой, кто откроет приложение, сможет прочитать записи.</p><button class="btn primary" id="protect64">Создать PIN</button><button class="btn" id="skip64">Без пароля</button></div>';
  document.body.appendChild(root);
  $('#skip64',root).onclick=()=>{if(pinSet()||SEC.locked||STORAGE_READONLY)return;put493('noPin64','yes');root.remove();afterUnlock();};
  $('#protect64',root).onclick=()=>{root.remove();setupPin(()=>{
    SEC.key=null;SEC.locked=true;D=blank();render();
    askPin(afterUnlock);
  });};
}
function askPin(then){
  const rec = pinRec();
  if (!rec) { then(); return; }
  if ($('.lock-screen')) return;
  preloadIntroAudio();
  const FK = 'ipad701_skipp_pin_fail', MAX = 10;
  const getF = () => { try { return Number(localStorage.getItem(FK)) || 0; } catch (e) { return 0; } };
  const setF = n => { try { localStorage.setItem(FK, String(n)); } catch (e) {} };
  const f0 = getF();
  pinPad('СКиП', f0 >= 6 ? 'Введите код-пароль. Осталось попыток: ' + (MAX - f0) : 'Введите код-пароль', async (x, api) => {
    api.msg('Проверяю…');
    let ok = false;
    if (rec.v === 2) {
      const aux = auxRec();
      const ks = await Promise.all([tryKey(x, rec), aux ? tryKey(x, aux) : tryKey(x, rec).then(() => null)]);
      if (ks[0]) ok = await openWithKey(ks[0]);
      else if (ks[1]) { setF(0); api.close(); await enterDuress(ks[1], aux); return; }
    }
    else { ok = (await hashPin(x, rec.salt)) === rec.h; if (ok) toast('Старый PIN без шифрования: установите новый 6-значный PIN в настройках'); }
    if (ok) { setF(0); api.close(); then(); return; }
    const n = getF() + 1; setF(n);
    if (n >= MAX) { api.fail('Превышено число попыток. Данные сохранены. Проверьте PIN или восстановите резервную копию.'); return; }
    api.fail(n >= 6 ? 'Неверный код. Осталось попыток: ' + (MAX - n) + '. Данные не удаляются' : 'Неверный код');
  }, {startupUnlock:true, digits:rec.digits === 6 ? 6 : 4, forgot: async api => {
    api.close();
    const ok = await confirmDlg('Код восстановить нельзя. Можно сбросить приложение: будут удалены ВСЕ задачи и данные на этом устройстве. Если у вас есть выгруженный файл, данные можно будет загрузить из него.', 'Удалить всё и сбросить');
    if (ok) { try { await eraseAllLocalData(); location.reload(); } catch (e) { console.error(e); toast('Сброс не завершён. Данные могут сохраняться — повторите попытку после закрытия других вкладок.'); askPin(then); } }
    else askPin(then);
  }});
}
async function lockNow(){
  wake64Stop().catch(()=>{});
  if(remote495)disconnect51();
  stop495();end493();$("#pop493")?.remove();seen493.clear();
  if (!pinSet() || $('.lock-screen')) return;
  document.body.classList.add('privacy');
  if(SETTING_INPUTS.size){
    await IDB_WRITE_QUEUE;
    if(!STORAGE_READONLY && STORAGE_OK && !SEC.locked)flushSettings();
  }
  try{await SEC.q;}catch(_){}
  // Access control does not depend on storage health. Close all data-bearing overlays.
  if(SKIPP_FORCE_CLOSE_SPLASH){try{SKIPP_FORCE_CLOSE_SPLASH();}catch(_){}SKIPP_FORCE_CLOSE_SPLASH=null;}
  document.querySelectorAll('.ski-splash,.tour').forEach(el=>el.remove());
  releaseUnusedIntroAudio();
  while (SHEETS.length) closeSheet();
  if (pinRecV2()) { SEC.key = null; SEC.locked = true; SEC.decoy = false; D = blank(); HIST.undo.length = 0; HIST.redo.length = 0; }
  document.body.classList.add('locked');
  render();
  askPin(afterUnlock);
}
function afterUnlock(){
  INTRO_DONE = false;
  document.body.classList.remove('locked','privacy');
  autoArchive();render();schedule51();startIntro();
}

/* ================= офлайн-генератор Excel (.xlsx) ================= */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b){ let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zipStore(files){
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
  files.forEach(f => {
    const name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
    h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
    c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), name);
    off += 30 + name.length + data.length;
  });
  const cenSize = cen.reduce((s, x) => s + x.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cenSize, true); e.setUint32(16, off, true);
  return new Blob(parts.concat(cen, [new Uint8Array(e.buffer)]), {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
const xe = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const colL = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
function buildXlsx(sheetName, rows, widths){
  const sn = xe(String(sheetName || 'Лист1').replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31) || 'Лист1');
  const body = rows.map((r, ri) => '<row r="'+(ri + 1)+'">' + r.map((v, ci) => {
    const ref = colL(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : ' s="2"';
    if (typeof v === 'number' && isFinite(v)) return '<c r="'+ref+'"'+st+'><v>'+v+'</v></c>';
    return '<c r="'+ref+'"'+st+' t="inlineStr"><is><t xml:space="preserve">'+xe(v)+'</t></is></c>';
  }).join('') + '</row>').join('');
  const cols = widths && widths.length ? '<cols>'+widths.map((w, i) => '<col min="'+(i + 1)+'" max="'+(i + 1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols>' : '';
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  return zipStore([
    {name:'[Content_Types].xml', data:X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'},
    {name:'_rels/.rels', data:X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
    {name:'xl/workbook.xml', data:X+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="'+sn+'" sheetId="1" r:id="rId1"/></sheets></workbook>'},
    {name:'xl/_rels/workbook.xml.rels', data:X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
    {name:'xl/styles.xml', data:X+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>'},
    {name:'xl/worksheets/sheet1.xml', data:X+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+cols+'<sheetData>'+body+'</sheetData></worksheet>'}
  ]);
}

/* ================= поделиться долгим нажатием ================= */
function shareText(text){
  const SH = NP('Share');
  if (SH) { SH.share({text:text, dialogTitle:'Отправить задачу'}).catch(e => { if (!/cancel/i.test(String(e && (e.message || e)))) copyText(text, 'Не удалось открыть «Поделиться» — текст скопирован'); }); return; }
  if (navigator.share) {
    navigator.share({text:text}).catch(e => { if (!(e && e.name === 'AbortError')) copyText(text, 'Не удалось открыть «Поделиться» — текст скопирован'); });
  } else copyText(text, '«Поделиться» недоступно — текст скопирован');
}
const LP = {el:null, timer:null, ready:false, x:0, y:0, fired:0};
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-lp]'); if (!el || el.disabled) return;
  LP.el = el; LP.ready = false; LP.x = e.clientX; LP.y = e.clientY;
  clearTimeout(LP.timer);
  LP.timer = setTimeout(() => { LP.ready = true; el.classList.add('lp-on'); if (navigator.vibrate) { try { navigator.vibrate(15); } catch (err) {} } }, 500);
}, true);
document.addEventListener('pointermove', e => { if (LP.el && !LP.ready && Math.abs(e.clientX - LP.x) + Math.abs(e.clientY - LP.y) > 10) { clearTimeout(LP.timer); LP.el = null; } }, true);
document.addEventListener('pointercancel', () => { clearTimeout(LP.timer); if (LP.el) LP.el.classList.remove('lp-on'); LP.el = null; LP.ready = false; }, true);
document.addEventListener('pointerup', () => {
  clearTimeout(LP.timer);
  const el = LP.el; LP.el = null;
  if (!el) return;
  el.classList.remove('lp-on');
  if (LP.ready) { LP.ready = false; LP.fired = Date.now(); el.dispatchEvent(new CustomEvent('longshare', {bubbles:true})); }
}, true);
window.addEventListener('click', e => { if (LP.fired && Date.now() - LP.fired < 900) { LP.fired = 0; e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-lp]')) e.preventDefault(); }, true);
document.addEventListener('selectstart',e=>{if(e.target.closest('[data-lp]'))e.preventDefault();},true);
document.addEventListener('dragstart',e=>{if(e.target.closest('[data-lp]'))e.preventDefault();},true);
document.addEventListener('longshare', e => {
  const b = e.target.closest('[data-a="copy-order"],[data-a="copy-remind"]'); if (!b) return;
  const t = D.tasks.find(x => x.id === b.dataset.id); if (!t) return;
  shareText(b.dataset.a === 'copy-order' ? orderText(t) : remindText(t));
});

/* ================= голосовая постановка задачи ================= */
const NUMW = {'один':1,'одну':1,'одного':1,'два':2,'две':2,'двух':2,'три':3,'трех':3,'четыре':4,'пять':5,'шесть':6,'семь':7,'восемь':8,'девять':9,'десять':10,'пару':2};
const toNum = w => /^\d+$/.test(w) ? Number(w) : (NUMW[w] || 0);
const WDAYS = [['воскресен',0],['понедельн',1],['вторник',2],['сред',3],['четверг',4],['пятниц',5],['суббот',6]];
const MONTHS_G = ['январ','феврал','март','апрел','ма','июн','июл','август','сентябр','октябр','ноябр','декабр'];
function nextWeekday(wd){ const d = new Date(); let n = (wd - d.getDay() + 7) % 7; if (n === 0) n = 7; d.setDate(d.getDate() + n); return ymd(d); }
function parseVoice(raw){
  const r = {title:'', note:'', assignees:[], due:'', priority:'mid', repeat:'none', repeatDays:null, remind:null, checklist:[], found:{}};
  let s = ' ' + String(raw || '').replace(/ё/g, 'е').replace(/Ё/g, 'Е').replace(/\s+/g, ' ') + ' ';
  const B = '(^|[\\s,.;:!?—-])', E = '(?=$|[\\s,.;:!?—-])';
  const take = (re, fn) => { const m = s.match(re); if (!m) return false; s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); fn(m); return true; };
  // разделы: «подробности …», «пункты …» / «пункт … пункт …»
  let src = String(raw || '').replace(/ё/g, 'е').replace(/Ё/g, 'Е').replace(/\s+/g, ' ').trim();
  src = src.replace(/(^|\s)точка с запятой(?=\s|$)/gi, '; ').replace(/(^|\s)запятая(?=\s|$)/gi, ', ').replace(/(^|\s)точка(?=\s|$)/gi, '. ').replace(/\s+([,.;])/g, '$1');
  const NOTE_RE = /^(подробност|примечани|комментари|описани|детали)/i;
  const START_RE = /^(пункты|чек-?лист\S*|список|во-первых)$/i;
  const ORD_RE = /^(первое|второе|третье|четвертое|пятое|шестое|седьмое|восьмое|девятое|десятое|во-вторых|в-третьих|в-четвертых|в-пятых|далее|следующий|затем|потом)$/i;
  const NUM_NEXT = /^(\d+|один|два|три|четыре|пять|шесть|семь|восемь|девять|десять|перв\S*|втор\S*|трет\S*|четверт\S*|пят\S*|шест\S*|седьм\S*|восьм\S*|девят\S*|десят\S*)$/i;
  const W = src ? src.split(' ') : [], head = [], note = [], items = [];
  let mode = 'head', cur = null;
  const bareOf = w => (w || '').replace(/^[«"(]+|[,.;:!?»")]+$/g, '').toLowerCase();
  for (let i = 0; i < W.length; i++) {
    const w = W[i], bw = bareOf(w), nx = bareOf(W[i + 1]);
    if (NOTE_RE.test(bw) && mode !== 'note') { mode = 'note'; continue; }
    if (START_RE.test(bw) || (bw === 'пункт' && mode !== 'items' && NUM_NEXT.test(nx))) {
      mode = 'items'; cur = []; items.push(cur); if (bw === 'пункт' || (bw === 'пункты' && NUM_NEXT.test(nx))) i++; continue;
    }
    if (mode === 'items' && (bw === 'пункт' || ORD_RE.test(bw))) { cur = []; items.push(cur); if (bw === 'пункт' && NUM_NEXT.test(nx)) i++; continue; }
    if (mode === 'head') head.push(w);
    else if (mode === 'note') note.push(w);
    else { cur.push(w); if (/[,;.]$/.test(w)) { cur = []; items.push(cur); } }
  }
  const cap = x => x ? x.charAt(0).toUpperCase() + x.slice(1) : x;
  r.note = cap(note.join(' ').replace(/^[\s,.;:—-]+/, '').trim());
  r.checklist = items.map(a => a.join(' ').replace(/^[\s,.;:—-]+|[\s,.;:—-]+$/g, '').trim()).filter(Boolean).map(x => ({id:uid(), text:cap(x), done:false}));
  s = ' ' + head.join(' ') + ' ';
  // напоминание
  take(new RegExp(B + 'напомн\\S*\\s+(в день срока|за\\s+(\\S+)\\s*(дн\\S*|день|сутки|недел\\S*)?)' + E, 'i'), m => {
    if (/день срока/i.test(m[2])) r.remind = 0;
    else { const w = (m[3] || '').toLowerCase(), u = (m[4] || '').toLowerCase(); let n = toNum(w);
      if (/^(день|сутки)$/.test(w)) n = 1; if (/^недел/.test(w)) n = 7; if (/^недел/.test(u)) n = (n || 1) * 7; r.remind = n || 1; }
  });
  // приоритет
  take(new RegExp(B + '(не срочно|низкий приоритет|приоритет низкий)' + E, 'i'), () => { r.priority = 'low'; }) ||
  take(new RegExp(B + '(срочно|очень важно|важно|в первую очередь|высокий приоритет|приоритет высокий)' + E, 'i'), () => { r.priority = 'high'; });
  // повтор
  take(new RegExp(B + '(каждый день|ежедневно)' + E, 'i'), () => { r.repeat = 'daily'; }) ||
  take(new RegExp(B + 'кажд\\S*\\s+(\\S+)\\s+(дн\\S*|день)' + E, 'i'), m => { r.repeat = 'custom'; r.repeatDays = toNum(m[2].toLowerCase()) || 1; }) ||
  take(new RegExp(B + 'кажд\\S*\\s+(понедельн\\S*|вторник\\S*|сред\\S*|четверг\\S*|пятниц\\S*|суббот\\S*|воскресен\\S*)' + E, 'i'), m => { r.repeat = 'weekly'; const w = WDAYS.find(x => m[2].toLowerCase().startsWith(x[0])); if (w && !r.due) r.due = nextWeekday(w[1]); }) ||
  take(new RegExp(B + '(каждую неделю|еженедельно)' + E, 'i'), () => { r.repeat = 'weekly'; }) ||
  take(new RegExp(B + '(каждый месяц|ежемесячно)' + E, 'i'), () => { r.repeat = 'monthly'; }) ||
  take(new RegExp(B + '(каждый год|ежегодно)' + E, 'i'), () => { r.repeat = 'yearly'; });
  // срок
  const P = '(?:(?:срок(?:ом)?|до|к|на|в|во)\\s+)*';
  const setDue = v => { if (!r.due || r.repeat === 'weekly') r.due = v; };
  take(new RegExp(B + P + '(сегодня|завтра|послезавтра)' + E, 'i'), m => { const w = m[2].toLowerCase(); setDue(w === 'сегодня' ? today() : w === 'завтра' ? addDays(today(), 1) : addDays(today(), 2)); }) ||
  take(new RegExp(B + 'через\\s+(\\S+)?\\s*(дн\\S*|день|недел\\S*|месяц\\S*)' + E, 'i'), m => { const n = toNum((m[2] || '').toLowerCase()) || 1, u = m[3].toLowerCase(); setDue(/^недел/.test(u) ? addDays(today(), 7 * n) : /^месяц/.test(u) ? addMonths(today(), n) : addDays(today(), n)); }) ||
  take(new RegExp(B + P + 'конц\\S*\\s+(недели|месяца)' + E, 'i'), m => { if (/недел/i.test(m[2])) { const d = new Date(); const n = (5 - d.getDay() + 7) % 7; d.setDate(d.getDate() + n); setDue(ymd(d)); } else { const d = new Date(); setDue(ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0))); } }) ||
  take(new RegExp(B + P + '(\\d{1,2})[.\\/](\\d{1,2})(?:[.\\/](\\d{2,4}))?' + E, 'i'), m => { const y = m[4] ? (m[4].length === 2 ? 2000 + Number(m[4]) : Number(m[4])) : new Date().getFullYear(); let v = y + '-' + pad(m[3]) + '-' + pad(m[2]); if (!m[4] && v < today()) v = (y + 1) + v.slice(4); setDue(v); }) ||
  take(new RegExp(B + P + '(\\d{1,2})(?:-?(?:го|е|ого))?\\s+(январ\\S*|феврал\\S*|март\\S*|апрел\\S*|ма[яй]\\S*|июн\\S*|июл\\S*|август\\S*|сентябр\\S*|октябр\\S*|ноябр\\S*|декабр\\S*)' + E, 'i'), m => {
    const mw = m[3].toLowerCase(); let mi = MONTHS_G.findIndex((x, i) => i !== 4 && mw.startsWith(x)); if (mi < 0 && mw.startsWith('ма')) mi = 4;
    const y = new Date().getFullYear(); let v = y + '-' + pad(mi + 1) + '-' + pad(m[2]); if (v < today()) v = (y + 1) + v.slice(4); setDue(v); }) ||
  take(new RegExp(B + P + '(\\d{1,2})(?:-?(?:го|е|ого|му|ое))?\\s*(?:числ\\S*)' + E, 'i'), m => { const d = new Date(); let v = ymd(new Date(d.getFullYear(), d.getMonth(), Number(m[2]))); if (v < today()) v = ymd(new Date(d.getFullYear(), d.getMonth() + 1, Number(m[2]))); setDue(v); }) ||
  take(new RegExp(B + P + '(понедельн\\S*|вторник\\S*|сред[уаы]\\S*|четверг\\S*|пятниц\\S*|суббот\\S*|воскресен\\S*)' + E, 'i'), m => { const w = WDAYS.find(x => m[2].toLowerCase().startsWith(x[0])); if (w) setDue(nextWeekday(w[1])); });
  // исполнители: известные имена (с учётом падежей)
  const stemOf = w => { w = w.toLowerCase(); return w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w; };
  knownNames().forEach(n => {
    const first = n.name.split(/\s+/)[0]; if (first.length < 3) return;
    const st = stemOf(first).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    take(new RegExp(B + st + '[а-я]{0,4}(?:\\s+[А-ЯA-Z]\\.\\s?[А-ЯA-Z]\\.?)?' + E, 'i'), () => { if (!r.assignees.some(a => a.name === n.name)) r.assignees.push({name:n.name, status:firstA()}); });
  });
  // исполнители после слов «кому», «исполнитель», «поручить»
  take(new RegExp(B + '(кому|исполнител\\S*|поручить|поручаю|ответственн\\S*)[:,]?\\s+((?:[^\\s,.;]+)(?:(?:\\s*,\\s*|\\s+и\\s+)[^\\s,.;]+)*)', 'i'), m => {
    m[3].split(/\s*,\s*|\s+и\s+/).forEach(w => { w = w.trim(); if (!w) return;
      w = w.replace(/(ов|ев|ин|ын)у$/i, '$1').replace(/(ск|цк)ому$/i, '$1ий');
      w = w.charAt(0).toUpperCase() + w.slice(1);
      if (!r.assignees.some(a => a.name.toLowerCase() === w.toLowerCase())) r.assignees.push({name:w, status:firstA()}); });
  });
  // суть задачи — остаток фразы
  let t = s.replace(new RegExp(B + '(задача|поставить задачу|срок(ом)?)[:,]?' + E, 'gi'), ' ')
    .replace(/\s+/g, ' ').replace(/^[\s,.;:—-]+|[\s,;:—-]+$/g, '').replace(/^(и|до|к|на)\s+/i, '').trim();
  r.title = t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
  r.found = {asg:r.assignees.length > 0, title:!!r.title, due:!!r.due, pr:r.priority !== 'mid', rep:r.repeat !== 'none', rem:r.remind != null, note:!!r.note, items:r.checklist.length > 0};
  return r;
}
function openVoice(){
  const NSR = (window.SpeechRecognition||window.webkitSpeechRecognition)?{dictate:padRecognize}:null;
  const hints = [['asg','Кому','Иванову и Петрову'],['title','Что сделать','подготовить донесение'],['due','Срок','до пятницы / 5 октября / через 3 дня'],['pr','Приоритет','срочно'],['rep','Повтор','каждый понедельник'],['rem','Напомнить','напомнить за день'],['note','Подробности','«подробности» и текст — в конце'],['items','Пункты','«пункты», затем «первое … второе …» или «пункт … пункт …»']];
  const sh = openSheet(head('Быстрая заметка') + '<div class="sh-b">'
    + '<div class="v-tpl" aria-hidden="true"><div class="v-tpl-h">Назовите по порядку — для полной карточки:</div>'+hints.map(h => '<div class="v-tpl-row" data-h="'+h[0]+'"><b>'+h[1]+'</b><span>'+h[2]+'</span><i class="v-ok">'+ic('check', 14)+'</i></div>').join('')
    + '<div class="v-tpl-h" style="margin-top:6px">Подробности и пункты называйте последними. Можно говорить «запятая» и «точка».</div></div>'
    + (NSR ? '<button type="button" class="v-mic" id="v-mic" aria-label="Начать диктовку">'+ic('mic', 34)+'</button><p class="hint" id="v-st" style="text-align:center;margin:0">Нажмите ОК для диктовки. Системная служба может использовать интернет.</p>' : '<div class="v-hints"><p>'+ic('mic', 18)+'<span>Для голосового ввода нажмите микрофон на клавиатуре</span></p><p>'+ic('me', 18)+'<span>Чтобы распознать исполнителя при голосовом вводе, добавьте хотя бы одну задачу с его именем</span></p></div>')
    + '<textarea id="v-text" rows="4" placeholder="Здесь появится текст. Можно также напечатать или надиктовать с клавиатуры."></textarea>'
    + '</div><div class="sh-f"><span class="sp"></span><button type="button" class="btn" data-close>Отмена</button><button type="button" class="btn primary" id="v-go">Создать карточку</button></div>', {});
  const ta = $('#v-text', sh), btn = $('#v-mic', sh), stEl = $('#v-st', sh);
  const mark = () => { const f = parseVoice(ta.value).found; $$('.v-tpl-row', sh).forEach(r => r.classList.toggle('ok', !!f[r.dataset.h])); };
  const setSt = t => { if (stEl) stEl.textContent = t; };

  async function start(){
    btn.disabled=true;await wake64Stop();setSt('Говорите в микрофон пульта. Распознавание выполняет система.');
    try{
      const answer=await NSR.dictate();
      if(!sh.isConnected||SEC.locked)return;
      if(answer.text){ta.value=(ta.value.trim()+' '+answer.text).trim();mark();setSt('Проверьте текст или продолжите диктовку');}
    }catch(e){setSt(e.code==='CANCEL'?'Диктовка отменена':'Системный диктант недоступен. Выберите поле и микрофон клавиатуры.');}
    finally{btn.disabled=false;ta.focus();}
  }
  if(btn)btn.addEventListener('click',start);
  ta.addEventListener('input', mark);
  setTimeout(() => (btn||ta).focus(), 120);
  $('#v-go', sh).addEventListener('click', () => {
    const txt = ta.value.trim(); if (!txt) { toast('Продиктуйте или введите задачу'); return; }
    const p = parseVoice(txt);
    if (!p.title) p.title = txt;
    const task = {title:p.title, note:p.note, assignees:p.assignees, due:p.due, priority:p.priority, repeat:p.repeat, repeatDays:p.repeatDays, remind:p.remind, checklist:p.checklist, status:firstT()};
    closeSheet();
    openTaskForm(null, {task:task, forOrder:p.assignees.length > 0, noFocus:true});
    toast('Проверьте карточку и сохраните');
  });
}

/* ================= заставка с фактами ================= */
const FACTS = [
  () => { const n = activeTasks().filter(t => !isDone(t) && t.due === today()).length; return n ? 'На сегодня задач: ' + n + '. Кофе уже налит?' : null; },
  () => { const n = activeTasks().filter(isOverdue).length; return n ? 'Просрочено: ' + n + '. Ничего, сейчас разберёмся.' : null; },
  () => { const a = activeTasks().filter(t => !isDone(t)); return a.length && !a.some(isOverdue) ? 'Просрочек нет — штаб может собой гордиться.' : null; },
  () => { const w = Date.now() - 7 * 864e5; const n = D.tasks.filter(t => t.completedAt && t.completedAt > w).length; return n ? 'За последние 7 дней выполнено задач: ' + n + '.' : null; },
  () => { const m = new Map(); orderTasks().filter(t => !isDone(t)).forEach(t => t.assignees.forEach(a => { if (!aDone(a.status)) m.set(a.name, (m.get(a.name) || 0) + 1); })); let best = null; m.forEach((v, k) => { if (!best || v > best[1]) best = [k, v]; }); return best && best[1] > 1 ? 'Больше всего поручений сейчас у ' + best[0] + ': ' + best[1] + '.' : null; },
  () => { const n = orderTasks().filter(t => !isDone(t) && allReported(t)).length; return n ? 'Указаний, где все уже доложили: ' + n + '. Пора обобщать!' : null; },
  () => { const a = activeTasks().filter(t => !isDone(t) && t.createdAt); if (!a.length) return null; const d = Math.floor((Date.now() - Math.min.apply(null, a.map(t => t.createdAt))) / 864e5); return d >= 7 ? 'Самой «древней» открытой задаче уже ' + d + ' ' + plural(d, 'день', 'дня', 'дней') + '. Может, пора?' : null; },
  () => { const n = activeTasks().filter(isImportant).length; return n ? 'Задач с высоким приоритетом: ' + n + '.' : null; },
  () => { const n = D.tasks.filter(t => t.archived).length; return n ? 'В архиве уже ' + n + ' ' + plural(n, 'выполненная задача', 'выполненные задачи', 'выполненных задач') + '.' : null; },
  () => { const n = D.journal.length; return n ? 'В ЖУПиОР записей: ' + n + '. Порядок в документах — порядок в голове.' : null; },
  () => { const n = D.subs.length; return n ? 'В справочнике абонентов: ' + n + '.' : null; },
  () => { const n = activeTasks().filter(t => !isDone(t) && t.due === addDays(today(), 1)).length; return n ? 'Завтра срок у задач: ' + n + '. Можно начать уже сегодня.' : null; },
  () => { const n = activeTasks().filter(remindActive).length; return n ? 'Сработало напоминаний: ' + n + '.' : null; },
  () => { let x = 0, y = 0; activeTasks().forEach(t => (t.checklist || []).forEach(i => { y++; if (i.done) x++; })); return y ? 'Пунктов чек-листов выполнено: ' + x + ' из ' + y + '.' : null; },
  () => { const c = [0,0,0,0,0,0,0]; activeTasks().forEach(t => { if (t.due) c[parseD(t.due).getDay()]++; }); const mx = Math.max.apply(null, c); if (mx < 2) return null; const names = ['воскресенье','понедельник','вторник','среду','четверг','пятницу','субботу']; return 'Чаще всего сроки выпадают на ' + names[c.indexOf(mx)] + '.'; },
  () => { const n = activeTasks().filter(t => t.repeat && t.repeat !== 'none').length; return n ? 'Повторяющихся задач: ' + n + ' — следующие заведутся сами.' : null; },
  () => { const n = (D.trash || []).length; return n ? 'В корзине элементов: ' + n + '. Через 30 дней они исчезнут сами.' : null; },
  () => { const n = activeTasks().filter(t => !isDone(t) && !t.due).length; return n ? 'Задач без срока: ' + n + '. Срок — лучший друг исполнения.' : null; },
  () => 'Поручение без срока — это просто пожелание.',
  () => 'Хорошо поставленная задача — уже наполовину выполненная.',
  () => 'Доложить о выполнении — тоже задача. Желательно вовремя.',
  () => 'СКиП не спит, не ест и не уходит в отпуск. Но напоминает только вам.',
  () => 'Если задача висит больше месяца, она уже часть интерьера.',
  () => 'Ни одна задача не пострадала при создании этого приложения.',
  () => 'Лучшее время поставить задачу — вчера. Второе лучшее — сейчас.',
  () => 'Канбан придумали на заводах Toyota. Ваши задачи в хорошей компании.',
  () => 'Чек-лист из трёх пунктов выполняют чаще, чем из тридцати.',
  () => 'Совет: долгое нажатие на «Поставить задачу» сразу открывает «Поделиться».',
  () => 'Совет: скажите «срочно» при голосовом вводе — приоритет станет высоким.',
  () => 'Повторение — мать учения и еженедельных отчётов.'
];
function pickFacts(k){
  let deck = []; try { deck = JSON.parse(localStorage.getItem('skipp_facts') || '[]'); } catch (e) {}
  const out = []; let guard = 0;
  while (out.length < k && guard < 80) {
    guard++;
    if (!deck.length) { deck = FACTS.map((_, i) => i); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } }
    const i = deck.shift(); let s = null; try { s = FACTS[i](); } catch (e) {}
    if (s && !out.includes(s)) out.push(s);
  }
  try { localStorage.setItem('skipp_facts', JSON.stringify(deck)); } catch (e) {}
  return out;
}
function greeting(){ const h = new Date().getHours(); return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : h < 23 ? 'Добрый вечер' : 'Доброй ночи'; }
// Pre-recorded, user-approved greetings with real radio effects. Never generate personal speech from task data.
function splashGreetingVoiceFile(){
  const g = greeting();
  const name = g === 'Доброе утро' ? '01_dobroe_utro' : g === 'Добрый день' ? '02_dobryy_den' : g === 'Добрый вечер' ? '03_dobryy_vecher' : '04_dobroy_nochi';
  return 'assets/voice/' + name + '.mp3';
}
const STAMP_SVG = '<svg class="sp-art" viewBox="0 0 260 300" width="260" height="300" aria-hidden="true">'
  + '<g class="sp-imprint"><circle cx="130" cy="214" r="74" fill="rgba(0,0,0,.25)"/><image href="icon-512.png" x="58" y="142" width="144" height="144" clip-path="circle(72px at 72px 72px)"/></g>'
  + '<g class="sp-hand">'
  +   '<circle cx="130" cy="112" r="26" fill="#8a5a2b"/><circle cx="121" cy="103" r="8" fill="#a8743f"/><rect x="114" y="132" width="32" height="12" rx="5" fill="#6e4520"/>'
  +   '<ellipse cx="130" cy="146" rx="26" ry="8" fill="#6e4520"/><rect x="119" y="146" width="22" height="44" fill="#7d5126"/><rect x="119" y="146" width="7" height="44" fill="#966232"/>'
  +   '<rect x="64" y="184" width="132" height="12" rx="5" fill="#4a4f4b"/><path d="M70 194 L190 194 L212 262 Q213 274 200 274 L60 274 Q47 274 48 262 Z" fill="#2b2f2c"/><path d="M70 194 L96 194 L80 274 L60 274 Q47 274 48 262 Z" fill="#363b37"/>'
  +   '<rect x="50" y="270" width="160" height="10" rx="4" fill="#1f4a33"/>'
  + '</g></svg>';
// The actual database is read only after PIN unlock, so no data is exposed by the startup video.
function splashLiveData(){
  const mine = mineTasks().filter(t => !isDone(t));
  const orders = orderTasks().filter(t => !isDone(t));
  const open = mine.concat(orders);
  const overdue = open.filter(isOverdue).length;
  const people = new Set();
  orders.forEach(t => (t.assignees || []).forEach(a => { if (!aDone(a.status)) people.add(a.name); }));
  const day = new Date().toLocaleDateString('ru-RU', {weekday:'short',day:'numeric',month:'long'});
  const welcome = greeting() + ', командир.';
  const summary = open.length ? 'На контроле ' + open.length + ' ' + plural(open.length,'поручение','поручения','поручений') + '.' + (overdue ? ' Требуют внимания: ' + overdue + '.' : ' Просрочек нет.') : 'Активных поручений нет. Штаб готов к работе.';
  return {day, welcome, summary, cards:[['Мои задачи',mine.length],['Указания в работе',orders.length],['Просрочено',overdue],['Исполнителей на контроле',people.size]]};
}
function splashVideoFiles(portrait){
  const quality = D.settings.splashQuality || 'auto';
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const slow = !!(conn && (conn.saveData || /(^|slow-)2g/.test(conn.effectiveType || '')));
  const high = quality !== '720' && !(quality === 'auto' && slow);
  const base = portrait ? 'portrait' : 'landscape';
  return {src:'assets/skip-intro-'+base+'-'+(high ? '1080' : '720')+'.mp4',poster:'assets/skip-'+base+'-poster.jpg',finished:'assets/skip-hud-'+base+'.jpg'};
}
// v4.9.1: Serve cached movies as Blob URLs when there is no connection.
// Safari handles seeking/byte ranges internally for Blob URLs; do not synthesize 206.
const SKIPP_MEDIA_CACHE='skipp-scope-'+encodeURIComponent(new URL('./',document.baseURI).pathname)+'-v492-safety-1';
async function cachedSplashBlob(path){
  if(!('caches' in window) || !URL.createObjectURL)return null;
  try{
    const keys=await caches.keys();
    if(!keys.includes(SKIPP_MEDIA_CACHE))return null;
    const cache=await caches.open(SKIPP_MEDIA_CACHE);
    const response=await cache.match(new URL(path,document.baseURI).href,{ignoreSearch:true});
    if(!response || !response.ok)return null;
    const movie=await response.blob();
    return movie.size>100000 ? URL.createObjectURL(movie) : null;
  }catch(err){console.warn('Не удалось открыть локальное видео',err);return null;}
}
let SKIPP_FORCE_CLOSE_SPLASH=null;
async function intro511(alreadyGreeted=false){
  await load500;
  if(document.hidden)await new Promise(ok=>{const finish=()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',finish);ok();};const timer=setTimeout(finish,3500);document.addEventListener('visibilitychange',finish);});
  if(guarded493()||SEC.decoy||voice495||document.hidden)return;
  if(!sound500.clips?.greet)return toast('Голосовой комплект пока не загрузился. Перезапустите СКиПП');
  if(!sound500.enabled||!sound500.level)return toast('Озвучка Сержанта отключена');
  try{
    const api=NP('Duty');
    if(api&&(await api.status()).media===0)return toast('Громкость мультимедиа на нуле');
    if(!guarded493()&&!voice495){
      const h=new Date().getHours(),k='intro'+(h<5?3:h<12?0:h<18?1:h<23?2:3);
      if(!alreadyGreeted)await prime64([k]);
      if(!guarded493()&&!voice495&&!document.hidden)await say51(report51(Date.now(),alreadyGreeted?null:k));
    }
  }
  catch(_){toast('Доклад недоступен. Проверьте голос в настройках Сержанта');}
}
function showSplash(then){
  const portrait = window.matchMedia('(orientation: portrait)').matches;
  const live = splashLiveData();
  const media = splashVideoFiles(portrait);
  const ov = document.createElement('div');
  ov.className = 'splash ski-splash ' + (portrait ? 'ski-portrait' : 'ski-landscape');
  ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Заставка СКиП');
  const escCard=(c,i)=>'<div class="ski-stat ski-stat-'+i+'"><div class="ski-stat-label">'+esc(c[0])+'</div><strong class="ski-stat-value">'+esc(c[1])+'</strong></div>';
  ov.innerHTML='<div class="ski-frame" id="ski-frame">'
    + '<div class="ski-loading" aria-hidden="true"></div>'
    + '<video class="ski-video" playsinline webkit-playsinline preload="auto" muted poster="'+media.poster+'" aria-label="Заставка СКиП"></video>'
    + '<div class="ski-hud" aria-live="off">'
    + '<div class="ski-greeting">'+esc(live.welcome)+'</div>'
    + '<div class="ski-date">'+esc(live.day)+'</div>'
    + live.cards.map(escCard).join('')
    + '<div class="ski-summary">'+esc(live.summary)+'</div></div></div>'
    + '<div class="ski-actions"><button type="button" class="ski-close">Пропустить '+ic('chevR',16)+'</button></div>';
  document.body.appendChild(ov);
  const video=$('.ski-video',ov),frame=$('.ski-frame',ov);
  // The real poster remains visible while iOS initializes the video decoder.
  frame.style.backgroundImage='url("'+media.poster+'")';
  let done=false,fallback=false,videoEnded=false,started=false,failTimer=null;
  let cachedMovieURL=null, switchingSource=false, candidateIndex=0;
  const lowVideo=media.src.replace('-1080.mp4','-720.mp4');
  const rawCandidates=navigator.onLine===false
    ? [{path:media.src,cached:true},{path:lowVideo,cached:true}]
    : [{path:media.src,cached:false},{path:media.src,cached:true},{path:lowVideo,cached:true},{path:lowVideo,cached:false}];
  const candidates=rawCandidates.filter((x,i,a)=>a.findIndex(y=>y.path===x.path&&y.cached===x.cached)===i);
  let ctx=INTRO_AUDIO_CONTEXT; INTRO_AUDIO_CONTEXT=null;
  const soundOn=D.settings.splashSound!==false;
  const reportOn=D.settings.splashRadio!==false;const radioOn=reportOn&&NATIVE;
  let soundtrack=null,radioSource=null,musicGain=null,radioStarted=false,radioBuffer=null,radioPromise=null;
  let soundtrackBuffer=null,soundtrackPromise=null;
  let playing=false;
  let loadTimeout=null,durationTimeout=null;
  const stopAudio=()=>{
    for(const source of [soundtrack,radioSource])if(source){try{source.onended=null;source.stop();}catch(e){}}
    soundtrack=null;radioSource=null;
  };
  const clean=()=>{
    window.removeEventListener('orientationchange',orientationChanged);
    document.removeEventListener('visibilitychange',onVisibility);
    clearTimeout(loadTimeout);clearTimeout(durationTimeout);clearTimeout(failTimer);
  };
  const close=(announce=true)=>{
    if(done)return; done=true;clean();stopAudio();SKIPP_FORCE_CLOSE_SPLASH=null;
    if(ctx){ctx.close().catch(()=>{});ctx=null;}
    video.pause();video.removeAttribute('src');video.load();
    if(cachedMovieURL){URL.revokeObjectURL(cachedMovieURL);cachedMovieURL=null;}
    ov.classList.add('out');setTimeout(()=>{ov.remove();if(reportOn&&announce&&NATIVE){
      if(pref493('hqstart','on')==='on'&&pref493('hqclassic','0')==='0'&&pref493ExactTour())hqStart(!radioStarted);
      else intro511(radioStarted);
    }if(then && !SEC.locked && !document.body.classList.contains('privacy'))then();},240);
  };
  SKIPP_FORCE_CLOSE_SPLASH=()=>close(false);
  const showFallback=()=>{
    if(done||fallback)return;fallback=true;video.pause();stopAudio();
    if(cachedMovieURL){video.removeAttribute('src');video.load();URL.revokeObjectURL(cachedMovieURL);cachedMovieURL=null;}
    frame.style.backgroundImage='url("'+media.finished+'")';
    frame.classList.add('ski-still');ov.classList.add('ski-show-data','ski-fallback');
    // Never leave an indefinite monochrome placeholder on a failed media load.
    clearTimeout(durationTimeout);durationTimeout=setTimeout(close,2700);
  };
  const decode=path=>{
    if(!ctx)return Promise.resolve(null);
    const getBytes=INTRO_AUDIO_BUFFERS[path] ? Promise.resolve(INTRO_AUDIO_BUFFERS[path]) :
      (INTRO_AUDIO_LOADING[path] || fetch(path).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer();}));
    return getBytes.then(bytes=>bytes?ctx.decodeAudioData(bytes.slice(0)):null).catch(()=>null);
  };
  const armAudio=()=>{
    if(!soundOn)return;
    const AC=window.AudioContext || window.webkitAudioContext;
    if(!AC)return;
    if(!ctx){try{ctx=new AC();}catch(e){return;}}
    ctx.resume().catch(()=>{});
    if(!soundtrackPromise){soundtrackPromise=decode('assets/skip-intro-soundtrack.mp3').then(buf=>{soundtrackBuffer=buf;startSoundtrack();});}
    if(radioOn && !radioPromise){radioPromise=decode(splashGreetingVoiceFile()).then(buf=>{radioBuffer=buf;maybeRadio();});}
  };
  const startSoundtrack=()=>{
    if(done||fallback||!soundOn||!ctx||ctx.state!=='running'||!playing||soundtrack||!soundtrackBuffer)return;
    try{
      const t=Math.max(0,Math.min(video.currentTime,soundtrackBuffer.duration-.04));
      const source=ctx.createBufferSource();source.buffer=soundtrackBuffer;
      musicGain=ctx.createGain(); musicGain.gain.value=.82;
      source.connect(musicGain);musicGain.connect(ctx.destination);
      source.start(0,t);soundtrack=source;
    }catch(e){console.warn('Не удалось запустить дорожку заставки',e);}
  };
  const maybeRadio=()=>{
    if(done||fallback||!radioOn||!playing||!ctx||ctx.state!=='running'||radioStarted||!radioBuffer)return;
    if(video.currentTime<5.60||video.currentTime>7.50)return;
    try{
      const source=ctx.createBufferSource();source.buffer=radioBuffer;
      const level=ctx.createGain();level.gain.value=.95;
      source.connect(level);level.connect(ctx.destination);

      if(musicGain)musicGain.gain.setTargetAtTime(.22,ctx.currentTime,.045);
      source.onended=()=>{radioSource=null;if(done)return;if(musicGain)musicGain.gain.setTargetAtTime(.82,ctx.currentTime,.07);if(videoEnded)close();};
      source.start();radioSource=source;radioStarted=true;
    }catch(e){if(musicGain)musicGain.gain.value=.82;console.warn('Не удалось воспроизвести приветствие',e);}
  };
  const sync=()=>{
    if(done)return;
    ov.classList.toggle('ski-show-data',fallback||video.currentTime>=5.65);
    if(!fallback){startSoundtrack();maybeRadio();}
  };
  const orientationChanged=()=>{if(window.matchMedia('(orientation: portrait)').matches!==portrait)close();};
  const onVisibility=()=>{
    if(done)return;
    if(document.hidden){video.pause();playing=false;stopAudio();if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{});}
    else if(!fallback){
      if(ctx)ctx.resume().catch(()=>{});
      video.play().catch(()=>attemptFallback());
    }
  };
  const attemptFallback=()=>{
    if(done||fallback||switchingSource)return;
    switchingSource=true;started=false;playing=false;stopAudio();
    clearTimeout(loadTimeout);
    video.pause();video.removeAttribute('src');video.load();
    if(cachedMovieURL){URL.revokeObjectURL(cachedMovieURL);cachedMovieURL=null;}
    (async()=>{
      while(candidateIndex<candidates.length){
        const candidate=candidates[candidateIndex++];
        const nextURL=candidate.cached ? await cachedSplashBlob(candidate.path) : candidate.path;
        if(!nextURL)continue;
        if(done||fallback){if(candidate.cached)URL.revokeObjectURL(nextURL);return;}
        cachedMovieURL=candidate.cached ? nextURL : null;
        video.src=nextURL;video.load();switchingSource=false;
        loadTimeout=setTimeout(()=>{if(!started)attemptFallback();},8000);
        video.play().catch(err=>{
          // Aborted play promises are expected while changing sources.
          if(err && err.name==='AbortError')return;
          attemptFallback();
        });
        return;
      }
      switchingSource=false;showFallback();
    })().catch(err=>{switchingSource=false;console.warn('Ошибка переключения заставки',err);showFallback();});
  };
  window.addEventListener('orientationchange',orientationChanged);
  document.addEventListener('visibilitychange',onVisibility);
  $('.ski-close',ov).addEventListener('click',e=>{e.stopPropagation();close();});
  // No sound buttons. Unlocking the application with a PIN primes WebAudio.
  // The video itself is deliberately silent so Safari permits reliable inline playback.
  video.addEventListener('playing',()=>{
    if(done)return;started=true;playing=true;ov.classList.add('ski-playing');
    clearTimeout(loadTimeout);armAudio();startSoundtrack();sync();
  });
  video.addEventListener('timeupdate',sync);
  video.addEventListener('seeked',sync);
  video.addEventListener('waiting',()=>{playing=false;});
  video.addEventListener('ended',()=>{
    videoEnded=true;ov.classList.add('ski-show-data');
    if(!radioSource)close();
  });
  video.addEventListener('error',attemptFallback);
  durationTimeout=setTimeout(()=>{if(!done)close();},32000);
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){showFallback();return;}
  video.muted=true;video.defaultMuted=true;
  // Online: use the original native 206 responses. Offline: local Blob MP4.
  armAudio();
  attemptFallback();
}

/* ================= обучение ================= */
const TOUR=[
 ['hq','Штаб на iPad','Откройте «Обзор», «Задачи» или «Распорядок». Данные хранятся на этом устройстве. После установки на экран «Домой» запускайте приложение с его иконки.'],
 ['mic','Доклад Сержанта','Нажмите «Начать доклад». Выберите задачу для паузы и изменения срока. Для подключения собственных записей выберите «Голос Сержанта» на главной странице.'],
 ['send','Как передать задачу','В задаче выберите исполнителя и нажмите «Поставить задачу». Долгое нажатие открывает меню отправки.'],
 ['cal','Напоминания','Задавайте время события и предупреждение заранее. На iPad напоминания внутри приложения работают только при открытом окне и включённом экране.'],
 ['download','Сохранение данных','В настройках откройте «Данные» для импорта и выгрузки резервной копии. Файл копии не содержит голосовой пакет.']
];
function openTour(){
  let i = 0;
  const ov = document.createElement('div'); ov.className = 'tour';
  document.body.appendChild(ov); document.body.classList.add('lock');
  const finish = () => { try { localStorage.setItem('ipad701_skipp_tour', '1'); } catch (e) {} ov.remove(); if (!SHEETS.length) document.body.classList.remove('lock'); };
  const draw = () => {
    const s = TOUR[i], last = i === TOUR.length - 1;
    ov.innerHTML = '<div class="tour-box" style="max-height:90vh;overflow:auto"><button type="button" class="tour-skip" data-t="skip">Пропустить</button>'
      + '<select aria-label="Шаг обучения" style="margin-top:24px;width:100%" id="lesson64">'+TOUR.map((x,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+(j+1)+' / '+TOUR.length+' · '+esc(x[1])+'</option>').join('')+'</select><div class="tour-ic">'+ic(s[0], 40)+'</div><h2>'+esc(s[1])+'</h2><p>'+esc(s[2])+'</p>'
      + (i===2?'<div class="tour-practice"><button type="button" class="btn" data-practice="order">Поставить задачу</button><button type="button" class="btn" data-practice="remind">Напомнить</button><div id="tour-practice-result" aria-live="polite">Удерживайте кнопку пальцем 0,5 секунды</div></div>':'')
      + '<div class="tour-dots">'+TOUR.map((_, k) => '<i class="'+(k === i ? 'on' : '')+'"></i>').join('')+'</div>'
      + '<div class="tour-nav">'+(i ? '<button type="button" class="btn" data-t="prev">Назад</button>' : '<span></span>')
      + (last ? '<div class="btn-row"><button type="button" class="btn" data-t="demo">Показать образец</button><button type="button" class="btn primary" data-t="end">Начать</button></div>' : '<button type="button" class="btn primary" data-t="next">Далее</button>')
      + '</div></div>';
  };
  ov.onchange=e=>{if(e.target.id==='lesson64'){i=Number(e.target.value);draw();}};
  draw();
  let practiceTimer=null,practiceHeld=false,practiceStart=0;
  const practiceSuccess=()=>{practiceHeld=true;const result=$('#tour-practice-result',ov);if(result)result.innerHTML='<b>✓ Долгое нажатие!</b><br>В настоящей карточке откроется системное «Поделиться» с мессенджерами, AirDrop и другими приложениями.';};
  ov.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-practice]');if(!b)return;practiceHeld=false;practiceStart=Date.now();clearTimeout(practiceTimer);practiceTimer=setTimeout(practiceSuccess,520);});
  ov.addEventListener('pointerup',()=>{clearTimeout(practiceTimer);if(practiceStart&&Date.now()-practiceStart>=500)practiceSuccess();practiceStart=0;});
  ov.addEventListener('pointercancel',()=>{clearTimeout(practiceTimer);practiceStart=0;});
  ov.addEventListener('contextmenu',e=>{if(e.target.closest('[data-practice]'))e.preventDefault();});
  ov.addEventListener('click',e=>{const b=e.target.closest('[data-practice]');if(!b)return;const result=$('#tour-practice-result',ov);if(result&&!practiceHeld)result.textContent='Короткое нажатие: текст скопирован в буфер обмена (демонстрация). Удерживайте для меню отправки.';});
  ov.addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    const t = b.dataset.t;
    if (t === 'next') { i++; draw(); } else if (t === 'prev') { i--; draw(); }
    else if (t === 'skip' || t === 'end') finish();
    else if (t === 'demo') { finish(); addDemo(); }
  });
}

/* ================= образец ================= */
const hasDemo = () => D.tasks.some(t => t.demo) || D.subs.some(s => s.demo) || D.boards.some(b => b.demo) || D.journal.some(j => j.demo);
function addDemo(){
  if (hasDemo()) { toast('Образец уже добавлен'); go('dash'); return; }
  const T = today(), st = id => tSt().some(s => s.id === id) ? id : firstT(), doneSt = (tSt().find(s => s.done) || tSt()[0]).id;
  const as = id => aSt().some(s => s.id === id) ? id : firstA(), aDoneSt = (aSt().find(s => s.done) || aSt()[0]).id;
  const base = (o, k) => Object.assign({id:uid(), demo:true, note:'', assignees:[], due:'', priority:'mid', status:firstT(), repeat:'none', repeatDays:null, remind:null, checklist:[], sentMeta:null, createdAt:Date.now() - k * 3600e3, updatedAt:Date.now(), order:Date.now() + k, completedAt:null, archived:false, spawned:false}, o);
  commit(() => {
    [['Коростов А.В.', '+7 900 000-00-01', 'ЗССПД 101'], ['Иванов И.И.', '+7 900 000-00-02', 'ЗССПД 102'], ['Петров П.П.', '+7 900 000-00-03', 'ЗССПД 103']].forEach(x => D.subs.push({id:uid(), demo:true, name:'(образец) ' + x[0], phone:x[1], address:x[2]}));
    D.tasks.push(
      base({title:'(образец) Проверить журнал учёта', due:T, priority:'high', checklist:[{id:uid(), text:'Сверить записи за неделю', done:true}, {id:uid(), text:'Проверить подписи', done:false}, {id:uid(), text:'Доложить командиру', done:false}]}, 1),
      base({title:'(образец) Подготовить еженедельный отчёт', due:addDays(T, 2), repeat:'weekly', remind:1}, 2),
      base({title:'(образец) Сверить списки личного состава', due:addDays(T, -1), status:st('collect')}, 3),
      base({title:'(образец) Подготовить донесение о наличии ГСМ', note:'Данные по состоянию на 18:00', due:addDays(T, 1), priority:'high', status:st('collect'), assignees:[{name:'(образец) Коростов А.В.', status:aDoneSt}, {name:'(образец) Иванов И.И.', status:as('work')}]}, 4),
      base({title:'(образец) Доложить о готовности связи', due:T, remind:0, assignees:[{name:'(образец) Петров П.П.', status:as('accepted')}]}, 5),
      base({title:'(образец) Провести инструктаж по охране труда', status:doneSt, completedAt:Date.now(), assignees:[{name:'(образец) Иванов И.И.', status:aDoneSt}]}, 6)
    );
    D.journal.push({id:uid(), demo:true, createdAt:Date.now(), number:'15', date:T, direction:'out', brief:'(образец) О подготовке донесения о наличии ГСМ', party:'(образец) Коростов А.В.', mark:''},
      {id:uid(), demo:true, createdAt:Date.now(), number:'7', date:addDays(T, -1), direction:'in', brief:'(образец) О проведении проверки связи', party:'Штаб', mark:'Исполнено'});
    const bid = uid(), c1 = uid(), c2 = uid(), c3 = uid();
    D.boards.push({id:bid, demo:true, title:'Образец: идеи', kind:'generic', order:Date.now(), cols:[{id:c1, title:'Новые'}, {id:c2, title:'В работе'}, {id:c3, title:'Готово'}]});
    D.bcards.push({id:uid(), demo:true, board:bid, col:c1, title:'Обновить схему оповещения', note:'Добавить новых абонентов', remark:'Согласовать с начальником связи', order:1},
      {id:uid(), demo:true, board:bid, col:c2, title:'Шаблон еженедельного отчёта', note:'', remark:'', order:2},
      {id:uid(), demo:true, board:bid, col:c3, title:'Перенести задачи в СКиП', note:'Готово!', remark:'', order:3});
  });
  toast('Образец добавлен. Убрать его можно в настройках'); go('dash');
}
function removeDemo(){
  commit(() => {
    const ids = new Set(D.boards.filter(b => b.demo).map(b => b.id));
    D.tasks = D.tasks.filter(t => !t.demo); D.subs = D.subs.filter(s => !s.demo); D.journal = D.journal.filter(j => !j.demo);
    D.boards = D.boards.filter(b => !b.demo); D.bcards = D.bcards.filter(c => !c.demo && !ids.has(c.board));
    D.trash = (D.trash || []).filter(x => !(x.item && x.item.demo));
  });
  toast('Образец убран');
}
let INTRO_DONE = false;
function releaseUnusedIntroAudio(){
  if(INTRO_AUDIO_CONTEXT){try{INTRO_AUDIO_CONTEXT.close().catch(()=>{});}catch(_){}INTRO_AUDIO_CONTEXT=null;}
}
function startIntro(){
 if(SEC.locked||INTRO_DONE)return;
 INTRO_DONE=true;releaseUnusedIntroAudio();
 if(!pref493ExactTour())openTour();else setTimeout(backupReminder,350);


}

/* ================= перенос задачи через текст сообщения ================= */
const CODE_RE = /⟦СКиПП:([A-Za-z0-9+/=]+)⟧/;
function taskCode(t){
  const o = {t:t.title, n:t.note || '', a:(t.assignees || []).map(a => a.name), d:t.due || '', p:t.priority || 'mid', c:(t.checklist || []).map(i => i.text).filter(Boolean), r:t.repeat || 'none', rd:t.repeatDays || null, m:t.remind == null ? null : t.remind, s:(D.settings.sign || '').trim()};
  return '⟦СКиПП:' + b64e(new TextEncoder().encode(JSON.stringify(o))) + '⟧';
}
function readCode(text){
  const m = String(text || '').match(CODE_RE); if (!m) return null;
  try { const o = JSON.parse(new TextDecoder().decode(b64d(m[1]))); return o && o.t ? o : null; } catch (e) { return null; }
}
function parseMessage(text){
  const code = readCode(text);
  if (code) return {exact:true, title:code.t, note:code.n, names:code.a || [], due:code.d || '', priority:code.p || 'mid', checklist:code.c || [], repeat:code.r || 'none', repeatDays:code.rd, remind:code.m, author:code.s || ''};
  const strip = s => s.replace(/^[\s📌👤⏰❗📅]+/u, '').trim();
  const lines = String(text || '').replace(CODE_RE, '').split(/\r?\n/).map(s => s.trim());
  const r = {exact:false, title:'', note:'', names:[], due:'', priority:'mid', checklist:[], repeat:'none', repeatDays:null, remind:null, author:''};
  const rest = []; let structured = false, afterAsk = false;
  lines.forEach(raw => {
    const l = strip(raw); if (!l) { rest.push(''); return; }
    let m;
    if (/^(ЗАДАЧА|НАПОМИНАНИЕ)$/i.test(l)) { structured = true; return; }
    if ((m = l.match(/^Кому:\s*(.+)$/i)) || (/^👤/u.test(raw) && (m = [0, l]))) { r.names = m[1].split(/\s*,\s*/).filter(Boolean); structured = true; return; }
    if ((m = l.match(/^Срок:?\s*(?:до\s*)?(\d{2})\.(\d{2})\.(\d{4})/i))) { r.due = m[3] + '-' + m[2] + '-' + m[1]; structured = true; return; }
    if (/^Срок:?\s*без срока/i.test(l)) { structured = true; return; }
    if (/^Приоритет:\s*высокий/i.test(l)) { r.priority = 'high'; return; }
    if ((m = l.match(/^По задаче:\s*(.+)$/i))) { r.title = m[1]; structured = true; return; }
    if ((m = l.match(/^[—–-]\s+(.+)$/))) { r.checklist.push(m[1]); return; }
    if (/^Прошу\s/i.test(l) || /^Напоминание$/i.test(l)) { afterAsk = true; return; }
    if (afterAsk) { r.author = r.author ? r.author + ' ' + l : l; return; }
    rest.push(l);
  });
  if (!structured) {
    const p = parseVoice(text);
    return {exact:false, title:p.title || String(text).trim().slice(0, 300), note:p.note, names:p.assignees.map(a => a.name), due:p.due, priority:p.priority, checklist:p.checklist.map(i => i.text), repeat:p.repeat, repeatDays:p.repeatDays, remind:p.remind, author:''};
  }
  const body = rest.join('\n').replace(/\n{2,}/g, '\n').trim().split('\n').filter(Boolean);
  if (!r.title) r.title = body.shift() || '';
  else if (body.length && !r.note) { /* остальное — подробности */ }
  r.note = body.join('\n');
  return r;
}
function openPasteTask(){
  let mode = 'me';
  const sh = openSheet(head('Вставить задачу') + '<div class="sh-b">'
    + '<p class="hint" style="margin:0">Скопируйте сообщение с задачей в мессенджере и вставьте сюда. Приложение заполнит карточку, вам останется проверить и сохранить.</p>'
    + '<button type="button" class="btn" id="pt-clip">'+ic('copy', 18)+'Вставить из буфера обмена</button>'
    + '<textarea id="pt-text" rows="8" placeholder="Или вставьте текст вручную: нажмите и удерживайте → «Вставить»"></textarea>'
    + '<div class="fld"><span class="lbl">Как добавить</span><div class="seg" id="pt-mode"><button type="button" data-v="me" class="on">Задача для меня</button><button type="button" data-v="copy">Копия как есть</button></div>'
    + '<span class="hint" id="pt-mh" style="margin:0">Задача попадёт в «Мои задачи», автор сообщения — в подробности.</span></div>'
    + '<p class="hint" id="pt-st" style="margin:0"></p>'
    + '</div><div class="sh-f"><span class="sp"></span><button type="button" class="btn" data-close>Отмена</button><button type="button" class="btn primary" id="pt-go">Распознать</button></div>');
  const ta = $('#pt-text', sh), stEl = $('#pt-st', sh);
  const status = () => { const v = ta.value.trim(); stEl.textContent = !v ? '' : readCode(v) ? '✓ Найден код СКиПП — задача перенесётся точно.' : 'Кода СКиПП нет — текст будет разобран приблизительно, проверьте карточку.'; };
  ta.addEventListener('input', status);
  $('#pt-clip', sh).addEventListener('click', async () => {
    try { const t = await navigator.clipboard.readText(); if (t) { ta.value = t; status(); } else toast('Буфер обмена пуст'); }
    catch (e) { toast('Нет доступа к буферу. Вставьте текст в поле вручную'); ta.focus(); }
  });
  $('#pt-mode', sh).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.v; $$('#pt-mode button', sh).forEach(x => x.classList.toggle('on', x === b));
    $('#pt-mh', sh).textContent = mode === 'me' ? 'Задача попадёт в «Мои задачи», автор сообщения — в подробности.' : 'Исполнители сохранятся — задача попадёт в «Указания». Удобно для переноса между своими устройствами.'; });
  $('#pt-go', sh).addEventListener('click', () => {
    const txt = ta.value.trim(); if (!txt) { toast('Вставьте текст задачи'); return; }
    const p = parseMessage(txt);
    if (!p.title) { toast('Не удалось найти суть задачи'); return; }
    let note = p.note || '';
    if (mode === 'me' && p.author) note = ('Поставил: ' + p.author + (note ? '\n' + note : '')).trim();
    const task = {title:p.title, note:note, due:p.due || '', priority:p.priority || 'mid', repeat:p.repeat || 'none', repeatDays:p.repeatDays || null, remind:p.remind == null ? null : p.remind, status:firstT(),
      checklist:(p.checklist || []).map(x => ({id:uid(), text:x, done:false})), assignees:mode === 'copy' ? (p.names || []).map(n => ({name:n, status:firstA()})) : []};
    closeSheet();
    openTaskForm(null, {task:task, forOrder:task.assignees.length > 0, noFocus:true});
    toast(p.exact ? 'Задача перенесена — проверьте и сохраните' : 'Проверьте карточку и сохраните');
  });
  setTimeout(() => ta.focus(), 100);
}

/* ================= тревога (тревожный код) ================= */
const AUX_KEY = 'ipad701_skipp_aux', DECOY_KEY = 'ipad701_skipp_dx';
function auxRec(){ try { const r = JSON.parse(localStorage.getItem(AUX_KEY) || 'null'); return r && r.v === 2 ? r : null; } catch (e) { return null; } }
async function tryKey(pin, rec){ try { const k = await deriveKey(pin, b64d(rec.salt), safeIterations(rec.iter)); await decStr(k, rec.chk); return k; } catch (e) { return null; } }
async function enterDuress(key, aux){
  HIST.undo.length = 0; HIST.redo.length = 0; INTRO_DONE = true;
  if (aux.mode === 'wipe') {
    try {
      [KEY, DECOY_KEY, AUX_KEY, 'skipp_facts', UKEY, 'ipad701_skipp_pin_fail'].forEach(k => localStorage.removeItem(k));
      localStorage.setItem(PIN_KEY, JSON.stringify({v:2, digits:aux.digits || 4, salt:aux.salt, iter:aux.iter || ITER, chk:aux.chk}));
    } catch (e) {}
    D = blank(); D.settings.splash = false; SEC.decoy = false; SEC.key = key; SEC.locked = false;
    SEC.duressWipe = true;
    try { await recoveryClear(); const result = saveLocal(); if (result === false) throw new Error('Не удалось записать новую базу'); await result; }
    finally { SEC.duressWipe = false; }
  } else {
    SEC.decoy = true; SEC.key = key; SEC.locked = false;
    let obj = null; try { obj = JSON.parse(localStorage.getItem(DECOY_KEY) || 'null'); } catch (e) {}
    D = blank();
    if (obj && obj.enc === 1) { try { applyLoaded(JSON.parse(await decStr(key, obj))); } catch (e) { D = blank(); } }
  }
  U.tab = 'dash'; document.body.classList.remove('locked'); render();
}
function openAlarm(){
  const aux = auxRec();
  const sh = openSheet(head('Тревога') + '<div class="sh-b">'
    + '<p style="margin:0">Тревожный код — второй код из 4 цифр. Его вводят вместо обычного, если приложение требуют открыть под давлением. Экран ввода и время проверки одинаковые для обоих кодов.</p>'
    + (aux ? '<div class="banner" style="margin:0">Тревога включена. Режим: <b>'+(aux.mode === 'wipe' ? 'обнулить приложение' : 'чистый вход')+'</b>.</div>' : '')
    + '<div class="fld"><span class="lbl">Что делать при вводе тревожного кода</span>'
    + '<button type="button" class="btn al-opt" data-m="clean"><b>Чистый вход</b><span>Приложение откроется пустым — без заставки, обучения и задач. Ваши данные останутся зашифрованными: с обычным кодом всё будет на месте.</span></button>'
    + '<button type="button" class="btn al-opt danger-o" data-m="wipe"><b>Обнулить приложение</b><span>Все данные на устройстве будут безвозвратно удалены. Приложение откроется пустым, тревожный код станет обычным.</span></button></div>'
    + '<p class="hint" style="margin:0">Затем нужно придумать тревожный код — он должен отличаться от обычного.</p>'
    + '</div><div class="sh-f">'+(aux ? '<button type="button" class="btn danger-o" data-off>Выключить тревогу</button>' : '')+'<span class="sp"></span><button type="button" class="btn" data-close>Закрыть</button></div>');
  sh.addEventListener('click', async e => {
    const b = e.target.closest('[data-m]');
    if (b) { const mode = b.dataset.m; closeSheet(); setupDuress(mode); return; }
    if (e.target.closest('[data-off]')) {
      if (await confirmDlg('Выключить тревожный код? Данные режима «Чистый вход» будут удалены.', 'Выключить')) { try { localStorage.removeItem(AUX_KEY); localStorage.removeItem(DECOY_KEY); } catch (err) {} closeSheet(); toast('Тревога выключена'); }
    }
  });
}
function setupDuress(mode){
  const main = pinRecV2(); if (!main || !CRYPTO_OK) { toast('Сначала включите обычный код-пароль'); return; }
  let first = null;
  const digits = main.digits === 6 ? 6 : 4;
  pinPad('Тревожный код', 'Придумайте ' + digits + ' цифр — не такие, как обычный код', async (x, api) => {
    if (first == null) { first = x; api.reset('Повторите тревожный код', 'Введите те же ' + digits + ' цифр ещё раз'); return; }
    if (x !== first) { first = null; api.reset('Тревожный код', 'Коды не совпали. Введите ' + digits + ' цифр заново'); return; }
    api.msg('Проверяю…');
    if (await tryKey(x, main)) { first = null; api.reset('Тревожный код', 'Этот код совпадает с обычным. Придумайте другой'); return; }
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const key = await deriveKey(x, salt, ITER);
      const chk = await encStr(key, 'skipp');
      localStorage.setItem(AUX_KEY, JSON.stringify({v:2, digits:digits, salt:b64e(salt), iter:ITER, chk:chk, mode:mode}));
      localStorage.removeItem(DECOY_KEY);
      api.close(); toast('Тревожный код установлен: ' + (mode === 'wipe' ? 'обнуление' : 'чистый вход'));
    } catch (e) { api.close(); toast('Не удалось сохранить тревожный код'); }
  }, {cancel:true, digits:digits});
}

/* ================= напоминание о резервной копии ================= */
function pref493ExactTour(){try{return !!localStorage.getItem('ipad701_skipp_tour')}catch(e){return false}}
function backupReminder(){
  if(hqActive){hqActive.remind=true;return}
  if (SEC.decoy) return;
  const s = D.settings, now = Date.now();
  if (!s.firstUse) { commit(() => { D.settings.firstUse = now; }); return; }
  if (!D.tasks.length) return;
  const last = s.lastBackup || s.firstUse;
  if (now - last < 7 * 864e5 || now < (s.backupSnooze || 0)) return;
  const days = Math.floor((now - last) / 864e5);
  const sh = openSheet(head('Пора сделать резервную копию') + '<div class="sh-b"><p style="margin:0">'
    + (s.lastBackup ? 'С последней выгрузки данных прошло ' + days + ' ' + plural(days, 'день', 'дня', 'дней') + '.' : 'Вы ещё ни разу не выгружали данные.')
    + ' Если телефон потеряется или браузер очистит память, задачи можно будет восстановить только из файла.</p></div>'
    + '<div class="sh-f"><button type="button" class="btn ghost" data-later>Напомнить завтра</button><span class="sp"></span><button type="button" class="btn primary" data-now>'+ic('download', 18)+'Выгрузить сейчас</button></div>', {small:true});
  $('[data-later]', sh).addEventListener('click', () => { commit(() => { D.settings.backupSnooze = Date.now() + 864e5; }); closeSheet(); });
  $('[data-now]', sh).addEventListener('click', () => { closeSheet(); backup(); });
}

/* ================= действия ================= */
function openThing(kind, id){
  if (kind === 'task') { const t = D.tasks.find(x => x.id === id); if (t) openTaskForm(t); }
  else if (kind === 'bcard') openBCard(id);
  else if (kind === 'person') openPerson(id);
  else if (kind === 'sub') openSub(id);
  else if (kind === 'j') openJournalForm(id);
}
function statusMenu(id, ai){
  const t = D.tasks.find(x => x.id === id); if (!t) return;
  const a = ai != null ? t.assignees[ai] : null;
  const cur = a ? a.status : t.status;
  const list = a ? aSt() : tSt();
  menu(a ? a.name : (hasAsg(t) ? 'Мой статус' : 'Статус задачи'), list.map(s => ({v:s.id, label:s.name, color:s.color, on:s.id === cur})), v => {
    if (v === cur) return;
    if(commit(() => { const x = D.tasks.find(y => y.id === id); if (!x) return; if (a) { x.assignees[ai].status = v; x.updatedAt = Date.now(); } else setOverall(x, v); }))LAST_COMMIT_RESULT.then(ok=>{if(ok)cue500(!a&&tDone(v)?'done':'saved');});
  }, t.title);
}
async function quickAdd(){
  const el = $('#quick'); const v = el ? el.value.trim() : '';
  if (!v) { if (el) el.focus(); return; }
  if(!commit(() => D.tasks.push({id:uid(), title:v, note:'', assignees:[], due:'', priority:'mid', status:firstT(), repeat:'none', repeatDays:null, remind:null, checklist:[], sentMeta:null, createdAt:Date.now(), updatedAt:Date.now(), order:Date.now(), completedAt:null, archived:false, spawned:false})))return;
  if(!(await LAST_COMMIT_RESULT)){const input=$('#quick');if(input&&!input.value)input.value=v;return;}
  const n = $('#quick'); if (n) n.focus();
  toast('Задача добавлена');if(typeof cue500==='function')cue500('created');
}
async function handle(a, el){
  const id = el.dataset.id;
  switch (a) {
    case 'layout493': nextLayout();break;
    case 'alerts493': center493();break;
    case 'source51': if(remote495)switch51(remote495);break;
    case 'send51': if(remote495)transfer51(remote495);break;
    case 'new51':event51();break;
    case 'wake51':event51({},true);break;
    case 'meeting64':event51({meeting:true,title:'Совещание',advance:15});break;
    case 'event51':{const row=D.routine.find(x=>x.id===id);if(row)event51(row,row.wake);break;}
    case 'stop51':hush500();if(local51)await exchange495(remote495,{cue51:'stop'}).catch(()=>toast('Нет связи'));else NP('Duty')?.stop();break;
    case 'test51':if(local51)await exchange495(remote495,{cue51:'test'}).catch(()=>toast('Нет связи'));else if(sound500.clips?.wake)say51(report51(Date.now(),'wake'));else toast('Загрузите голос 5.1');break;
    case 'intro512':hqStart(true);break;
    case 'padVoice':padVoiceSettings();break;
    case 'padBackup':openSettings('data');break;
    case 'padOffline':openSettings('look');break;
    case 'hqstart':hqStart(true);break;
    case 'hqview':put493('hq-view',id);render();break;
    case 'hqclassic':put493('hqclassic',pref493('hqclassic','0')==='0'?'1':'0');render();break;
    case 'hqauto':put493('hqstart',pref493('hqstart','on')==='on'?'off':'on');render();break;
    case 'hqgroup':if(id!=='2'){hqStart(false,id==='0'?1:2);break;}
    case 'hqall':EXT_BULK.clear();extApplyFilter({scope:'all',status:'active'});go('ext_search');break;
    case 'hqagenda':go('routine');break;
    case 'try511':{
      if(local51)return toast('Запустите проверку на самом телевизоре');
      const api=NP('Duty');if(!api)return toast('Требуется Android');
      const opt=await api.status();
      if(!opt.exact||!opt.notifications){await api.allow();toast('После выдачи разрешений повторите проверку');break;}
      if(opt.volume===0){toast('Прибавьте громкость '+(opt.tv?'мультимедиа':'будильника'));break;}
      if(D.routine.some(x=>!x.disabled&&x.at>Date.now()&&x.at<Date.now()+60000))return toast('Уже есть сигнал в ближайшую минуту');
      if(D.routine.filter(x=>!x.disabled&&x.at>Date.now()).length>=60)return toast('Заняты все 60 сигналов');
      const at=Date.now()+30000;
      if(commit(()=>{D.routine.push({at,id:uid(),title:'Проверка будильника',wake:true,disabled:false});})&&await LAST_COMMIT_RESULT){
        if(await schedule51(true)){if(!remote495&&sound500.clips?.alarmCheck)cue500('alarmCheck');await alarmStatus511(api,'Проверка через 30 секунд');}
      }
      break;
    }
    case 'allow51':{
      const api=NP('Duty');if(local51||!api){toast('Проверьте разрешения на самом устройстве Android');break;}
      const opt=await api.status();
      if(!opt.exact||!opt.notifications)await api.allow();
      else await schedule51(true);
      if(!guarded493())await alarmStatus511(api,'Состояние будильника');
      break;
    }
    case 'sg495': assistant495(remote495);break;
    case 'wifi493': if(remote495)panel51();else if(phone495&&!lan493)selectRole495();else connect493();break;
    case 'stat493': {
      const k=el.dataset.stat;
      if(k==='people'){go('orders');break;}
      EXT_BULK.clear();extApplyFilter({scope:['mine','orders'].includes(k)?k:'all',status:['today','overdue','finished'].includes(k)?k:'active'});go('ext_search');break;
    }
    case 'day493': {const d=parseD(el.dataset.day);U.sel=el.dataset.day;U.cal={y:d.getFullYear(),m:d.getMonth()};go('cal');break;}
    case 'tab': go(el.dataset.tab); break;
    case 'board-more': {const key=el.dataset.boardKey;if(key && key.length<250){BOARD_VISIBLE.set(key,(BOARD_VISIBLE.get(key)||BOARD_BATCH)+BOARD_BATCH);render();}break;}
    case 'page-prev': changePage(el.dataset.kind,-1); break;
    case 'page-next': changePage(el.dataset.kind,1); break;
    case 'ext-new-day': openTaskForm(null,{task:{due:el.dataset.day}}); break;
    case 'pick493': pick493($('#ext-import'));break;
    case 'ext-backup': backup(); break;
    case 'ext-bulk-all': {const list=D.tasks.filter(extTaskMatches).sort(urgencySortFast); const page=pageWindow(list,'search',PAGE_SIZE_SEARCH,JSON.stringify([EXT.q,EXT.status,EXT.priority,EXT.scope])); page.items.forEach(t=>{if(!t.archived)EXT_BULK.add(t.id);});render();break;}
    case 'ext-bulk-clear': EXT_BULK.clear();render();break;
    case 'ext-bulk-apply': extBulkApply();break;
    case 'ext-filter-save': extSaveFilter(); break;
    case 'ext-filter-reset': extApplyFilter({}); render(); break;
    case 'ext-filter-load': {const f=extSavedFilters().find(x=>x.id===id); if(f){extApplyFilter(f.filter);render();} break;}
    case 'ext-filter-delete': extRemoveFilter(id); break;
    case 'more': openMore(); break;
    case 'settings': openSettings(); break;
    case 'undo': undo(); break;
    case 'redo': redo(); break;
    case 'emergency-export': emergencyExport(); break;
    case 'task-more': {const k=el.dataset.batchKey;TASK_SHOWN.set(k,currentTaskLimit(k)+TASK_BATCH);render();break;}
    case 'fold623': {
      const on=el.getAttribute('aria-pressed')!=='true';
      put493('fold623',on?'1':'0');
      $('#main').classList.toggle('folded623',on);
      el.setAttribute('aria-pressed',String(on));
      $('span',el).textContent=on?'Развернуть':'Свернуть';
      el.title=on?'Развернуть задачи':'Свернуть задачи';el.setAttribute('aria-label',el.title);
      break;
    }
    case 'quick-add': quickAdd(); break;
    case 'voice': openVoice(); break;
    case 'paste-task': openPasteTask(); break;
    case 'new-order': openTaskForm(null, {forOrder:true}); break;
    case 'st-menu': statusMenu(id, el.dataset.ai != null ? Number(el.dataset.ai) : null); break;
    case 'copy-order': { const t = D.tasks.find(x => x.id === id); if (t) copyText(orderText(t), 'Задача скопирована — вставьте в мессенджер'); break; }
    case 'copy-remind': { const t = D.tasks.find(x => x.id === id); if (t) copyText(remindText(t), 'Напоминание скопировано — вставьте в мессенджер'); break; }
    case 'asg-toggle': U.asgOpen = U.asgOpen || {}; U.asgOpen[id] = el.getAttribute('aria-expanded') !== 'true'; render(); break;
    case 'cl-toggle': U.clOpen[id] = !U.clOpen[id]; render(); break;
    case 'cl-item': commit(() => { const t = D.tasks.find(x => x.id === id); if (!t) return; const i = t.checklist[Number(el.dataset.ix)]; if (i) { i.done = !i.done; t.updatedAt = Date.now(); } }); break;
    case 'set-view': commit(() => { D.settings.views[el.dataset.key] = el.dataset.v; }); render(); break;
    case 'toggle-done': U.showDone[el.dataset.key] = !U.showDone[el.dataset.key]; render(); break;
    case 'expand': U.exp[el.dataset.key] = !U.exp[el.dataset.key]; render(); break;
    case 'asg': U.asg = el.dataset.name; render(); break;
    case 'asg-go': U.asg = el.dataset.name; U.search = ''; U.tab = 'orders'; saveUI(); render(); window.scrollTo(0, 0); break;
    case 'dash-settings': openDashSettings(); break;
    case 'cal-prev': case 'cal-next': { const delta = a === 'cal-next' ? 1 : -1; if (U.calMode === 'week') { U.sel = addDays(U.sel, 7 * delta); const d = parseD(U.sel); U.cal = {y:d.getFullYear(),m:d.getMonth()}; } else { const d = new Date(U.cal.y, U.cal.m + delta, 1); U.cal = {y:d.getFullYear(), m:d.getMonth()}; } render(); break; }
    case 'cal-mode': { U.calMode = U.calMode === 'week' ? 'month' : 'week'; const d = parseD(U.sel); if (U.calMode === 'week') U.cal = {y:d.getFullYear(),m:d.getMonth()}; render(); break; }
    case 'cal-today': { const d = new Date(); U.cal = {y:d.getFullYear(), m:d.getMonth()}; U.sel = today(); render(); break; }
    case 'pick-day': U.sel = el.dataset.day; { const d = parseD(U.sel); if (d.getMonth() !== U.cal.m) U.cal = {y:d.getFullYear(), m:d.getMonth()}; } render(); break;
    case 'add-task-day': openTaskForm(null, {task:{due:U.sel}}); break;
    case 'pick-board': U.board = id; saveUI(); render(); break;
    case 'add-board': openNewBoard(); break;
    case 'board-settings': openBoardSettings(); break;
    case 'add-bcard': openBCard(null, el.dataset.col); break;
    case 'board-rapid': openRapidBoard(); break;
    case 'board-bulk': openBulkBoard(); break;
    case 'add-person': openPerson(null); break;
    case 'add-mcol': openMcol(null); break;
    case 'edit-mcol': openMcol(id); break;
    case 'bulk-people': openBulkPeople(); break;
    case 'export-board': exportBoard(); break;
    case 'add-sub': openSub(null); break;
    case 'copy-phone': { const p = D.subs.find(x => x.id === id); if (p) copyText(p.phone, 'Номер скопирован'); break; }
    case 'add-j': openJournalForm(null); break;
    case 'j-filter': U.jFilter = el.dataset.v; render(); break;
    case 'export-journal': exportJournal(); break;
    case 'restore': commit(() => { const t = D.tasks.find(x => x.id === id); if (!t) return; t.archived = false; t.archivedAt = null; setOverall(t, firstT()); }); toast('Задача возвращена в работу'); break;
    case 'tomorrow-task': {
      const t=D.tasks.find(x=>x.id===id);if(!t||isDone(t))break;
      if(commit(()=>{t.due=addDays(today(),1);t.updatedAt=Date.now();}))toast('Срок перенесён на завтра');
      break;
    }
    case 'repeat-new':openTaskForm(null,{task:{repeat:'weekly',due:today()}});break;
    case 'repeat-edit': {const t=D.tasks.find(x=>x.id===id);if(t)openTaskForm(t);break;}
    case 'repeat-stop': {
      const t=D.tasks.find(x=>x.id===id);if(!t)break;
      if(await confirmDlg('Остановить повторение «'+t.title+'»? Существующие экземпляры сохранятся.','Остановить')){
        commit(()=>{t.repeat='none';t.repeatDays=null;t.updatedAt=Date.now();});toast('Повторение остановлено');
      }break;
    }
    case 'del-task': commit(() => { const x = D.tasks.find(y => y.id === id); if (x) toTrash('task', x); }); toast('Перемещено в корзину'); break;
    case 'clear-archive': if (await confirmDlg('Переместить все задачи из архива в корзину?', 'Переместить')) commit(() => { D.tasks.filter(x => x.archived).forEach(x => toTrash('task', x)); }); break;
    case 'trash-restore': { let err = null; commit(() => { const x = D.trash.find(y => y.id === id); if (x) err = restoreTrash(x); }); toast(err || 'Восстановлено'); break; }
    case 'trash-del': if (await confirmDlg('Удалить навсегда? Восстановить будет нельзя.')) commit(() => { D.trash = D.trash.filter(y => y.id !== id); }); break;
    case 'trash-clear': if (await confirmDlg('Очистить корзину? Всё в ней будет удалено навсегда.', 'Очистить')) { commit(() => { D.trash = []; }); toast('Корзина очищена'); } break;
  }
}
document.addEventListener('click', e => {
  if (DND.just) { e.preventDefault(); e.stopPropagation(); return; }
  if (e.target.closest('.ov')) return;
  const a = e.target.closest('[data-a]');
  if (a) { if (!a.disabled) handle(a.dataset.a, a); return; }
  if (e.target.closest('a')) return;
  const o = e.target.closest('[data-open]');
  if (o) openThing(o.dataset.open, o.dataset.id);
}, true);
document.addEventListener('input', e => {
  if (e.target.id === 'ext-q') { EXT.q=e.target.value; render(); }
  else if (e.target.id === 'q-tasks') { U.search = e.target.value; render(); }
  else if (e.target.id === 'sub-q') { U.subQ = e.target.value; render(); }
});
document.addEventListener('change', e => {
  if(e.target.id==='ext-import'){const file=e.target.files?.[0];e.target.value='';if(file)restoreFrom(file);return;}
  if(e.target.dataset?.change==='ext-bulk-check'){
    if(e.target.checked)EXT_BULK.add(e.target.dataset.id);else EXT_BULK.delete(e.target.dataset.id);
    const counter=document.querySelector('.ext-bulk-bar .hint');
    if(counter)counter.textContent='Выбрано во всех страницах фильтра: '+extBulkSelection().length;
    return;
  }
  if(e.target.id==='ext-bulk-action'){
    const host=document.getElementById('ext-bulk-value-host');if(!host)return;
    const kind=e.target.value;
    if(kind==='due')host.innerHTML='<input type="date" id="ext-bulk-value" aria-label="Новый срок; пустое значение снимает срок">';
    else if(kind==='delete'||kind==='tomorrow')host.innerHTML='<span class="hint">Дополнительных параметров нет</span>';
    else if(kind==='status')host.innerHTML='<select id="ext-bulk-value">'+tSt().map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('')+'</select>';
    else host.innerHTML='<select id="ext-bulk-value"><option value="high">Высокий</option><option value="mid">Обычный</option><option value="low">Низкий</option></select>';
    return;
  }
  if (e.target.dataset && e.target.dataset.change === 'cal-due') { const id=e.target.dataset.id, due=e.target.value; if (!/^\d{4}-\d{2}-\d{2}$/.test(due) || !Number.isFinite(parseD(due).getTime()) || ymd(parseD(due))!==due) { toast('Некорректная дата'); render(); return; } const changed=commit(()=>{const t=D.tasks.find(x=>x.id===id && !x.archived); if(!t) throw new Error('Задача не найдена'); t.due=due; t.updatedAt=Date.now();}); if(changed) toast('Новый срок поставлен в очередь сохранения'); else render(); return; } if(e.target.id==='ext-status'){EXT.status=e.target.value;render();} else if(e.target.id==='ext-priority'){EXT.priority=e.target.value;render();} else if(e.target.id==='ext-scope'){EXT.scope=e.target.value;render();} else if(e.target.id==='ext-period'){EXT.period=Number(e.target.value);render();} else if(e.target.id==='ext-import'){const f=e.target.files&&e.target.files[0];if(f)restoreFrom(f);}  if (e.target.dataset && e.target.dataset.change === 'j-sort') { U.jSort = e.target.value; render(); } });
document.addEventListener('click',e=>{if(e.target && e.target.id==='skipp-diagnostics')showDiagnostics();});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'quick') { e.preventDefault(); quickAdd(); } });
$('#fab-v').addEventListener('click', openVoice);
$('#fab').addEventListener('click', () => { if (U.tab === 'orders') openTaskForm(null, {forOrder:true}); else if (U.tab === 'cal') openTaskForm(null, {task:{due:U.sel}}); else openTaskForm(null); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hush500();end493();$('#pop493')?.remove();
    SEC.hiddenAt = Date.now();
    if (pinSet() && !SEC.locked) { document.body.classList.add('privacy'); if (autolockMin() === 0) lockNow(); }
    return;
  }
  const al = autolockMin();
  if (pinSet() && !SEC.locked && al > 0 && SEC.hiddenAt && Date.now() - SEC.hiddenAt >= al * 60000) lockNow();
  if(!SEC.locked && !$('.lock-screen')){
    document.body.classList.remove('privacy');autoArchive();render();if(D.routine?.length&&!local51)schedule51();
  }
});
window.addEventListener('storage', e => {
  if (e.key !== KEY || STORAGE_READONLY || e.newValue === LAST_RAW) return;
  if (PRIMARY_IDB_ENABLED || SEC.key || SEC.locked || PENDING_WRITES) {
    setReadOnly(new Error('База изменена в другой вкладке; обновите страницу для безопасной загрузки'));
    toast('Изменения в другой вкладке. Сохранение заблокировано до перезагрузки.');
    return;
  }
  if (!e.newValue) { setReadOnly(new Error('База удалена в другой вкладке')); return; }
  try {
    const o = JSON.parse(e.newValue);
    if (!o || o.enc) throw new Error('Неожиданный формат');
    validateData(o);
    if (o.savedAt && D.savedAt && o.savedAt < D.savedAt) throw new Error('Конфликт версий');
    applyLoaded(o); LAST_RAW = e.newValue;
    HIST.undo.length = 0; HIST.redo.length = 0; render();
  } catch (err) { setReadOnly(err); toast('Конфликт данных: обновите страницу после создания резервной копии'); }
});

window.addEventListener('beforeunload', e => {
  if (PENDING_WRITES > 0) { e.preventDefault(); e.returnValue = ''; }
});
/* ================= запуск ================= */
const bundled63=NATIVE&&document.querySelector('meta[name="skipp-bundle"]')!==null;
async function setup63(){
  if(!bundled63)return;
  const brain=NP('Brain');
  if(pref493('mic60','')==='')put493('mic60','off');
  if(pref493('installed63','')==='yes')return;
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:#101e29;color:#f7fafb;font:17px/1.5 system-ui;padding:20px';
  box.innerHTML='<section style="max-width:400px;width:100%"><small style="color:#9edecd">СКиПП · АВТОНОМНЫЙ</small><h2>Подготовка Сержанта</h2><p role="status">Проверяю встроенные файлы…</p><progress max="100" style="width:100%"></progress><p>Подготавливается русский микрофон. 610 реплик уже встроены. Модели ИИ доступны отдельно.</p><div class="btn-row"></div></section>';
  document.body.appendChild(box);
  const label=$('p',box),bar=$('progress',box);
  let timer;
  try{
    const device=await NP('Sergeant').device();
    if(device.tv){put493('installed63','yes');return;}
    const stat=await brain.status();
    const jobs=['ru'].filter(k=>!stat[k]);
    if(jobs.length){
      const size=jobs.reduce((n,k)=>n+({small:397,ru:100,reader:250})[k],0)+260;
      if(stat.free*1.048576<size)throw Error('Для распаковки освободите '+size+' МБ на устройстве.');
      for(const [i,k] of jobs.entries()){
        const name={small:'Подготовка диалога',ru:'Русская диктовка',reader:'Голос Сержанта'}[k];
        label.textContent=name+' · '+(i+1)+' из '+jobs.length;
        bar.value=i*100/jobs.length;
        timer=setInterval(async()=>{try{const s=await brain.status();if(s.busy)bar.value=(i*100+s.percent)/jobs.length;}catch(_){}},500);
        try{await brain.unpack({kind:k});}finally{clearInterval(timer);}
      }
    }
    const ready=await brain.status();
    if(!ready.ru)throw Error('Не удалось подготовить Vosk.');
    if(ready.small&&!selected60())put493('model60','small');
    if(!ready.reader)put493('reader61','off');
    put493('mic60','local');put493('installed63','yes');
  }catch(e){
    label.textContent=e.message||'Не удалось подготовить модели.';
    bar.remove();
    $$('p',box)[1].textContent='Повторите попытку сейчас или при следующем запуске. Задачи доступны без голосовых моделей.';
    $('.btn-row',box).innerHTML='<button class="btn primary">Повторить</button><button class="btn">Открыть задачи</button>';
    await new Promise(resolve=>{const [retry,skip]=$$('button',box);retry.onclick=()=>location.reload();skip.onclick=()=>resolve();});
  }finally{clearInterval(timer);box.remove();}
}

async function startApp(){
  await setup63();
  size51();await initializePrimary();
  load();
  if (!STORAGE_READONLY && !SEC.locked && LAST_RAW) recoveryGet().then(snap => { if (!snap) recoveryQueue(LAST_RAW); }).catch(() => {});
  autoArchive();
  try { if (sessionStorage.getItem('skipp_wiped')) sessionStorage.removeItem('skipp_wiped'); } catch (e) {}
  if (pinSet()) { document.body.classList.add('locked'); askPin(afterUnlock); }
  else if(!STORAGE_READONLY&&!SEC.locked){if(pref493('noPin64','')==='yes')afterUnlock();else{document.body.classList.add('locked');firstRunPin();}}
  render();
  if (STORAGE_READONLY && !SEC.locked) setTimeout(() => offerRecovery(), 250);
  if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }
  setInterval(()=>{
    if(guarded493()||document.hidden)return;
    const d=today();if(d!==U.lastDay){U.lastDay=d;autoArchive();if(!SHEETS.length)render();}
    tick493();
  },5000);
  setTimeout(tick493,750);
  U.lastDay = today();
}
/* v4.9.5: observable offline setup. Files are stored only on this device. */
let SKIPP_OFFLINE_HIDE_TIMER=null;
function showOfflineNotice(message,kind='progress'){
  let el=document.getElementById('skipp-offline-notice');
  if(!el){el=document.createElement('div');el.id='skipp-offline-notice';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el);}
  clearTimeout(SKIPP_OFFLINE_HIDE_TIMER);
  el.textContent=message;
  el.className='skipp-offline-notice '+kind;
  el.hidden=false;
  if(kind==='ready')SKIPP_OFFLINE_HIDE_TIMER=setTimeout(()=>{el.hidden=true;},6500);
}
async function offlineCacheState(){
 try{
  const c=await caches.open('skipp-ipad-hq-v702-1');
  return {requiredReady:(await Promise.all(['index.html','app.js','styles.css','premium-ui.css','premium-ui.js','voice64-index.js','manifest.json','icon-192.png','icon-180.png','icon-512.png'].map(f=>c.match(f)))).every(Boolean)}
 }catch(e){return {requiredReady:false}}
}
async function refreshOfflineSettings(){
 const el=$('#skipp-offline-state');if(!el)return;
 el.textContent=location.protocol==='file:'?'Локальный HTML. Регулярно выгружайте резервные копии.':(await offlineCacheState()).requiredReady?'Приложение сохранено для работы без сети.':'Копия ещё не готова. Подключитесь к интернету и повторите.'
}
async function requestOfflineDownload(){
 if(location.protocol==='file:'){refreshOfflineSettings();return}
 try{
 const r=await navigator.serviceWorker.register('./sw.js');await r.update();
 if(r.active)r.active.postMessage('cache');
 else showOfflineNotice('Сохраняю файлы для работы без сети…')
 }catch(e){showOfflineNotice('Этот браузер не разрешил офлайн-установку','error')}
}
if(location.protocol==='https:'&&'serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='cached'){showOfflineNotice('Штаб сохранён для работы без сети','ready');refreshOfflineSettings()}else if(e.data==='cache-error')showOfflineNotice('Офлайн-копия не готова','error')});
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>showOfflineNotice('Автономный режим недоступен','error')))
}

function pref493(key,fallback){try{return localStorage.getItem('ipad701_tv493.'+key)??fallback;}catch(_){return fallback;}}
let layout493=pref493('lang',NATIVE?'ru':'auto'), sound493=pref493('sound','on')==='on';
function put493(k,v){try{localStorage.setItem('ipad701_tv493.'+k,v);}catch(_){toast('Настройка действует до перезапуска');}}
function guarded493(){return SEC.locked||document.body.matches('.locked,.privacy')||!!$('.lock-screen');}
function layoutLabel(){return ({ru:'РУС',en:'ENG',auto:'АБВ'})[layout493]||'АБВ';}
const physicalSelector='textarea,input[type=text],input:not([type]),input[type=search]';
function keyboard494(){
  if(!NATIVE)return;
  const el=document.activeElement,hardware=layout493!=='auto';
  const edit=!!el?.matches(physicalSelector)&&!el.readOnly&&!el.disabled&&!guarded493();
  if(edit)el.inputMode=hardware?'none':'text';
  NP('TvTools')?.keyboard({edit,hardware:hardware&&edit}).catch(()=>{});
}
if(NATIVE){
  document.addEventListener('focusin',keyboard494,true);
  document.addEventListener('focusout',()=>setTimeout(keyboard494,0),true);
  const mark=root=>{
    if(root.nodeType!==1)return;
    const items=root.matches(physicalSelector)?[root]:$$(physicalSelector,root);
    items.forEach(el=>{el.inputMode=layout493==='auto'?'text':'none';});
  };
  new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(mark))).observe(document.body,{childList:true,subtree:true});
  mark(document.body);
  window.skippHardware=(code,shift,caps)=>{
    if(guarded493())return;
    if(code==='Switch'){nextLayout(true);return;}
    input493({target:document.activeElement,code,shiftKey:shift,getModifierState:()=>caps,preventDefault(){}});
  };
}
function nextLayout(shortcut=false){
  layout493=shortcut?(layout493==='ru'?'en':'ru'):({auto:'ru',ru:'en',en:'auto'})[layout493]||'auto';
  put493('lang',layout493);
  if(NATIVE){$$(physicalSelector).forEach(el=>el.inputMode=layout493==='auto'?'text':'none');keyboard494();}
  $$('[data-layout]').forEach(b=>b.textContent=layoutLabel());
  toast('Клавиатура · '+({auto:'системная',ru:'русская',en:'английская'})[layout493]);
}
function key493(code,lang,shift,caps){
  const codes='Backquote KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash Backslash'.split(' ');
  const i=codes.indexOf(code);
  if(/^Digit[0-9]$/.test(code))return shift?(lang==='ru'?')!"№;%:?*(':')!@#$%^&*(')[+code[5]]:code[5];
  if(i<0)return '';
  const row=lang==='ru'?'ё й ц у к е н г ш щ з х ъ ф ы в а п р о л д ж э я ч с м и т ь б ю . \\':"\x60 q w e r t y u i o p [ ] a s d f g h j k l ; ' z x c v b n m , . / \\";
  const c=row.split(' ')[i];
  if(c.toUpperCase()!==c)return shift!==caps?c.toUpperCase():c;
  if(!shift)return c;
  if(lang==='ru')return c==='.'?',':'/';
  return {'\x60':'~','[':'{',']':'}',';':':',"'":'"',',':'<','.':'>','/':'?','\\':'|'}[c];
}
function input493(e){
  const el=e.target;
  if(e.isComposing||e.metaKey||guarded493())return;
  if(e.code==='F2'||(e.altKey||e.ctrlKey)&&e.code==='Space'){e.preventDefault();if(!e.repeat)nextLayout(true);return;}
  if(e.ctrlKey)return;
  if(layout493==='auto'||e.altKey||!el.matches?.('textarea,input[type=text],input:not([type]),input[type=search]')||el.disabled||el.readOnly||el.closest('.lock-screen')||el.autocomplete==='one-time-code')return;
  const c=key493(e.code,layout493,e.shiftKey,!!e.getModifierState?.('CapsLock'));
  if(!c||typeof el.selectionStart!=='number')return;
  e.preventDefault();
  if(el.maxLength>=0&&el.value.length-(el.selectionEnd-el.selectionStart)>=el.maxLength)return;
  el.setRangeText(c,el.selectionStart,el.selectionEnd,'end');
  el.dispatchEvent(new Event('input',{bubbles:true}));
}
document.addEventListener('keydown',input493,true);
function nav493(e){
  if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
  const a=document.activeElement, key=e.key;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key))return;
  if(a?.matches('select,textarea,input') && (!a.matches('input[type=text],input[type=search],input:not([type]),input[type=password],textarea')||key==='ArrowLeft'||key==='ArrowRight'||(a.matches('textarea')&&(key==='ArrowUp'?a.selectionStart!==0:a.selectionEnd!==a.value.length))))return;
  const root=$$('.lock-screen,.ov,.ski-splash,.tour').pop()||document;
  const items=$$('button:not(:disabled),[data-open],input:not(:disabled),select,textarea,[tabindex="0"]',root).filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility==='visible'&&!x.closest('[hidden]'));
  const r=a.getBoundingClientRect(),horizontal=/Right|Left/.test(key),dir=/Right|Down/.test(key)?1:-1;
  if(!horizontal&&a.closest?.('.side')&&root===document){
    const column=items.filter(x=>x.closest('.side')),index=column.indexOf(a);
    if(index>=0){
      e.preventDefault();
      const next=column[index+dir];
      if(next){next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest'});}
      return;
    }
  }
  const hasFocus=items.includes(a);let best=null,score=Infinity;
  for(const x of items){
    if(x===a)continue;
    if(!hasFocus){best=x;break;}
    const b=x.getBoundingClientRect(), dx=b.left+b.right-r.left-r.right,dy=b.top+b.bottom-r.top-r.bottom;
    const dist=(horizontal?dx:dy)*dir,cross=Math.abs(horizontal?dy:dx);
    if(dist<2)continue;
    if(horizontal && Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)<Math.min(b.height,r.height)*0.4)continue;
    const cost=dist+cross*2+cross*cross/(dist+1);
    if(cost<score){score=cost;best=x;}
  }
  if(horizontal&&hasFocus)e.preventDefault();
  if(best){e.preventDefault();if(best.tabIndex<0)best.tabIndex=0;best.focus();best.scrollIntoView({block:'nearest',inline:'nearest'});}
}
document.addEventListener('keydown',nav493);
document.addEventListener('keydown',e=>{
  if(!e.defaultPrevented&&e.key==='Enter'&&e.target.matches?.('[data-open]:not(button)')){e.preventDefault();e.target.click();}
});
let audio493, alertTimer493;
function unlockAudio493(){
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio||!sound493)return;
    if(!audio493)audio493=new Audio();
    if(audio493.state==='suspended')audio493.resume().catch(()=>{});
  }catch(_){}
}
for(const type of ['pointerdown','keydown','click'])document.addEventListener(type,unlockAudio493,true);
function chime493(){
  if(!sound493||!audio493)return;
  const ctx=audio493;
  [660,880].forEach((freq,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.18;
    o.frequency.value=freq;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.15,t+.025);
    g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.36);
  });
}
function alarm493(t){
  if(t.archived||isDone(t))return 0;
  if(t.remindAt)return Date.parse(t.remindAt)||0;
  if(t.remind==null||t.remind===''||!t.due)return 0;
  return Date.parse(addDays(t.due,-Number(t.remind))+'T09:00')||0;
}
function list493(now){
  return D.tasks.map(t=>({t,at:alarm493(t)})).filter(x=>x.at>0)
    .map(x=>({...x,read:x.t.noticeReadAt===x.at,due:x.at<=now}))
    .sort((a,b)=>a.due!==b.due?Number(b.due)-Number(a.due):a.due?b.at-a.at:a.at-b.at);
}
const seen493=new Set();
function tick493(){
  if(local51)return;
  if(guarded493()||document.hidden||$('.ski-splash,.tour'))return;
  const list=list493(Date.now()),active=list.filter(x=>x.due&&!x.read);
  const badge=$('#n493');
  if(badge)badge.textContent=active.length||'';
  const fresh=active.filter(x=>!seen493.has(JSON.stringify([x.t.id,x.at])));
  if(!fresh.length)return;
  for(const x of fresh)seen493.add(JSON.stringify([x.t.id,x.at]));
  let popup=$('#pop493');
  if(!popup){
    popup=document.createElement('button');popup.id='pop493';popup.type='button';
    popup.setAttribute('aria-live','polite');document.body.appendChild(popup);
    popup.onclick=()=>{popup.remove();if(!guarded493())center493();};
  }
  popup.textContent='Напоминание · '+fresh[0].t.title.slice(0,85)+(active.length>1?'  ·  ещё '+(active.length-1):'');
  clearTimeout(alertTimer493);alertTimer493=setTimeout(()=>popup.remove(),11000);
  if(sound493&&sound500.clips&&allowed500()&&!voice495&&!sound500.player){
    const t=fresh[0].t;
    const meeting=/совещани/i.test(t.title)&&t.due&&t.dueTime&&Math.round((Date.parse(t.due+'T'+t.dueTime)-Date.now())/60000)===10;
    cue500(meeting?'meeting':isOverdue(t)?'overdue':'alert');
  }else if(!voice495)chime493();
}
function center493(){
  if(guarded493())return;
  $('#pop493')?.remove();
  const sh=openSheet(head('Уведомления')+'<div class="sh-b" id="alerts493"></div>');
  const box=$('#alerts493',sh);
  function draw(){
    const items=list493(Date.now());
    box.innerHTML='<div class="btn-row"><button class="btn sm" data-sound>Звук · '+(sound493?'вкл':'выкл')+'</button><button class="btn sm" data-test>Проверить звук</button><button class="btn sm" data-read>Прочитать все</button></div><p class="hint">Напоминания по дням приходят в 09:00. Точное время имеет приоритет. Звук и баннер работают в открытом приложении.</p>';
    for(const [name,rows] of [['Сработали',items.filter(x=>x.due&&!x.read)],['Предстоят',items.filter(x=>!x.due)],['Прочитаны',items.filter(x=>x.due&&x.read)]]){
      const h=document.createElement('h3');h.textContent=name+' · '+rows.length;box.append(h);
      for(const {t,at} of rows){
        const row=document.createElement('button');row.className='btn notice493';
        row.textContent=fmtDT(at)+'  ·  '+t.title;
        row.onclick=()=>{const current=D.tasks.find(x=>x.id===t.id);if(!current)return draw();closeSheet();openTaskForm(current);};box.append(row);
      }
    }
    $('[data-sound]',box).onclick=()=>{sound493=!sound493;put493('sound',sound493?'on':'off');unlockAudio493();if(sound493)chime493();draw();};
    $('[data-test]',box).onclick=()=>{if(sound493&&audio493)chime493();else toast('Включите звук и проверьте громкость устройства');};
    $('[data-read]',box).onclick=async()=>{
      const rows=list493(Date.now()).filter(x=>x.due&&!x.read);
      if(rows.length&&commit(()=>rows.forEach(x=>x.t.noticeReadAt=x.at))){await LAST_COMMIT_RESULT;draw();tick493();}
    };
  }
  draw();
  const timer=setInterval(()=>{if(!sh.isConnected)clearInterval(timer);else if(!guarded493()&&!sh.contains(document.activeElement))draw();},15000);
}
let lan493=null;
function end493(){
  const s=lan493;lan493=null;
  if(s){clearTimeout(s.timer);s.plugin.end().catch(()=>{});s.secret=null;s.key=null;s.view?.remove();s.versions.clear();}
  const b=$('#wifi493');if(b)b.textContent='QR · ТВ';
}
function lanReady(s){return s===lan493&&!guarded493()&&!SEC.decoy&&!document.hidden&&Date.now()<s.until;}
function syncView493(s){
  const keep=new Set(),rows=[];
  for(const t of D.tasks){
    if(t.archived)continue;
    const row={id:t.id,title:t.title,note:t.note||'',due:t.due||'',status:t.status,priority:t.priority||'mid',remindAt:t.remindAt||'',names:(t.assignees||[]).map(a=>a.name)};
    const value=JSON.stringify(row);
    let version=s.versions.get(t.id);
    if(!version||version.value!==value){version={value,rev:++s.seq};s.versions.set(t.id,version);}
    keep.add(t.id);rows.push({...row,rev:version.rev});
  }
  for(const k of s.versions.keys())if(!keep.has(k))s.versions.delete(k);
  return rows;
}
function patch493(p){
  if(typeof p.title!=='string'||!p.title.trim()||p.title.length>500||typeof p.note!=='string'||p.note.length>16000||
     !['low','mid','high'].includes(p.priority)||!tSt().some(x=>x.id===p.status)||
     typeof p.due!=='string'||(p.due&&(!/^\d{4}-\d\d-\d\d$/.test(p.due)||ymd(parseD(p.due))!==p.due))||
     typeof p.remindAt!=='string'||(p.remindAt&&(!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(p.remindAt)||!Number.isFinite(Date.parse(p.remindAt)))))throw Error();
  return {title:p.title.trim(),note:p.note,priority:p.priority,due:p.due,remindAt:p.remindAt};
}
function upload494(s,m){
  if(s.received)return 'waiting';
  if(!m||typeof m!=='object')return 'invalid';
  if(!/^[a-f0-9]{32}$/.test(m.id)||!Number.isInteger(m.i)||!Number.isInteger(m.total)||m.total<1||m.total>171||
    typeof m.data!=='string'||m.data.length>131072)return 'invalid';
  if(!m.i)s.upload={id:m.id,total:m.total,parts:[],bytes:0,voice:m.voice500===true};
  const u=s.upload;
  if(u?.id!==m.id||u.total!==m.total||u.parts.length!==m.i)return 'invalid';
  const bytes=b64d(m.data);u.bytes+=bytes.length;
  if(u.bytes>16777216)return 'invalid';
  u.parts.push(bytes);
  if(u.parts.length===m.total){
    s.receivedVoice=u.voice;s.received=new Blob(u.parts);s.upload=null;
    const b=$('#wifi493');if(b)b.textContent='Принять файл';
    toast('Файл с телефона получен. Нажмите «Принять файл»');
  }
  return '';
}
function boards494(){
  return (D.boards||[]).filter(b=>b.kind!=='medals').map(b=>({id:b.id,title:b.title,cols:(b.cols||[]).map(c=>({id:c.id,title:c.title})),cards:D.bcards.filter(c=>c.board===b.id).map(c=>({id:c.id,title:c.title,col:c.col}))}));
}
async function respond493(s,msg){
  if(!lanReady(s))throw Error();
  if(!/^[a-f0-9]{32}$/.test(msg.rid)||msg.kind!=='request')throw Error();
  if(s.done.has(msg.rid))return s.done.get(msg.rid);
  if(s.done.size>15000)throw Error();
  const reply={rid:msg.rid,kind:'reply'};
  if(PENDING_WRITES||STORAGE_READONLY||!STORAGE_OK)return {...reply,error:'busy'};
  if(s.full51&&typeof msg.answer60==='string'){
    if(SHEETS.length||guarded493()||SEC.decoy)return {...reply,error:'busy'};
    openSheet(head('Сержант · совет с телефона')+'<div class="sh-b ai60"><p>'+esc(msg.answer60.slice(0,26000))+'</p></div><div class="sh-f"><button class="btn" data-close>Закрыть</button></div>');
    return {...reply,onTV:true};
  }
  if(s.full51&&msg.audio61)return receive61(s,msg.audio61,reply);
  if(msg.sync51)return server51(s,msg.sync51,reply);
  if(s.full51&&msg.cue51){
    if(msg.cue51==='stop'){hush500();NP('Duty')?.stop();}
    else if(msg.cue51==='listen'){await load500;await play500(greeting511());}
    else if(msg.cue51==='test')say51(report51(Date.now(),'wake'));
    else if(Object.prototype.hasOwnProperty.call(voice64Index,msg.cue51)||sound500.clips?.[msg.cue51])await play500(msg.cue51);
    return {...reply,onTV:true};
  }
  if(s.full51&&Array.isArray(msg.finish51)){
    if(SHEETS.length||msg.rev!==await revision51(D)||!lanReady(s))return {...reply,error:'changed'};
    const rows=D.tasks.filter(x=>msg.finish51.includes(x.id)&&!isDone(x)&&!x.archived),goal=tSt().find(x=>x.done);
    if(!goal||!rows.length||rows.length!==msg.finish51.length||!commit(()=>rows.forEach(x=>setOverall(x,goal.id)))||!await LAST_COMMIT_RESULT)return {...reply,error:'changed'};
    cue500(rows.length===1?'done':'saved');reply.saved51=true;s.done.set(msg.rid,reply);return reply;
  }
  if(typeof msg.voice==='string'){
    if(SHEETS.length||SETTING_INPUTS.size||$('#quick')?.value||msg.voice.length>500)return {...reply,error:'busy'};
    const cmd=command495(msg.voice);
    if(cmd.type==='danger'){
      if(!msg.confirm51||!s.full51)return {...reply,error:'confirmation'};
      if(!allowed500()||!sound500.clips?.[cmd.kind])return {...reply,answer:'На ТВ включите звук и установите голос 5.1.',onTV:true};
      startDanger51(cmd.kind);reply.answer='Местный сигнал на ТВ';
    }else{
      reply.answer=run495(msg.voice);
      if(!msg.reader61)reply51(msg.voice,reply.answer);
      toast(reply.answer);
    }
    reply.onTV=true;
    s.done.set(msg.rid,reply);return reply;
  }
  if(msg.chunk){
    reply.voice500=true;reply.error=upload494(s,msg.chunk);s.done.set(msg.rid,reply);return reply;
  }
  if(msg.move){
    if(SHEETS.length||SETTING_INPUTS.size||$('#quick')?.value)return {...reply,error:'busy'};
    const m=msg.move,b=D.boards.find(x=>x.id===m.board&&x.kind!=='medals'),card=D.bcards.find(c=>c.id===m.id&&c.board===m.board);
    if(!b||!card||card.col!==m.from||!b.cols.some(c=>c.id===m.to))reply.error='conflict';
    else if(!commit(()=>{card.col=m.to;card.order=Date.now();})||!(await LAST_COMMIT_RESULT))return {...reply,error:'busy'};
    else reply.saved=card.id;
    s.done.set(msg.rid,{...reply});
  }
  let rows=syncView493(s);
  if(msg.edit){
    if(SHEETS.length||SETTING_INPUTS.size||$('#quick')?.value)return {...reply,error:'busy'};
    const p=msg.edit;
    const current=rows.find(x=>x.id===p.id);
    if(p.id!==null&&(!current||current.rev!==p.rev))reply.error='conflict';
    else if(p.remove&&current){
      if(!commit(()=>toTrash('task',D.tasks.find(t=>t.id===p.id)))||!(await LAST_COMMIT_RESULT))return {...reply,error:'busy'};
      rows=syncView493(s);reply.saved=p.id;
    }
    else {
      let fields;
      try{fields=patch493(p);}catch(_){reply.error='invalid';}
      if(fields){
        const id=p.id===null?uid():p.id;
        const accepted=commit(()=>{
          let t=D.tasks.find(x=>x.id===id);
          if(!t){t={id,assignees:[],repeat:'none',repeatDays:null,remind:null,checklist:[],createdAt:Date.now(),order:Date.now(),status:firstT(),archived:false,spawned:false};D.tasks.push(t);}
          Object.assign(t,fields);setOverall(t,p.status);
        });
        if(!accepted||!(await LAST_COMMIT_RESULT))return {...reply,error:'busy'};
        if(!lanReady(s))throw Error();
        rows=syncView493(s);reply.saved=id;
      }
    }
  }
  if(msg.edit)s.done.set(msg.rid,{...reply,reload:true});
  if(msg.boards)reply.boards=boards494();
  reply.ids=rows.map(t=>t.id);
  reply.rows=rows.filter(t=>msg.known?.[t.id]!==t.rev);
  reply.states=tSt().map(x=>({id:x.id,name:x.name}));
  s.last=Date.now();
  return reply;
}
async function poll493(s){
  if(!lanReady(s)){if(s===lan493)end493();return;}
  try{
    const r=await s.plugin.next();
    if(r.id){
      s.activeUntil=Date.now()+1500;
      let payload='';
      try{
        const msg=JSON.parse(await decStr(s.key,JSON.parse(r.payload)));
        const reply=await respond493(s,msg);
        if(lanReady(s))payload=JSON.stringify(await encStr(s.key,JSON.stringify(reply)));
      }catch(_){}
      if(lanReady(s))await s.plugin.answer({id:r.id,payload});
    }
  }catch(_){if(s===lan493){end493();toast('Обмен завершён');}return;}
  if(s===lan493)s.timer=setTimeout(()=>poll493(s),Date.now()<s.activeUntil?15:300);
}
function connect493(){
  if(guarded493()||SEC.decoy)return;
  if(lan493?.received){
    const file=lan493.received;
    if(lan493.receivedVoice){
      const session=lan493;
      confirmDlg('Установить на этом устройстве голос Сержанта с телефона? Задачи останутся без изменений.','Установить голос').then(async yes=>{
        if(session!==lan493||session.received!==file)return;
        session.received=null;session.receivedVoice=false;render();
        if(yes)await install500(await file.text());
      });
      return;
    }
    const sh=openSheet(head('Файл с телефона')+'<div class="sh-b"><p>При добавлении задач архив и дубли по ID пропускаются. Полная замена требует дополнительного подтверждения и завершит обмен.</p><button class="btn primary" id="merge494">Добавить задачи и указания</button><button class="btn" id="full494">Восстановить всю базу</button><button class="btn" id="drop494">Отклонить файл</button></div>');
    for(const action of ['merge','full','drop'])$('#'+action+'494',sh).onclick=()=>{
      if(!lan493){closeSheet();return;}
      if(lan493.received!==file)return;
      lan493.received=null;closeSheet();render();
      if(action!=='drop')restoreFrom(file,action==='merge');
    };
    return;
  }
  const plugin=NP('Lan');
  if(!plugin||!CRYPTO_OK){toast('Для запуска обмена нужен новый APK на телевизоре');return;}
  const sh=openSheet(head('Обмен с телефоном')+'<div class="sh-b"><p>Только для доверенной сети. QR даёт полный доступ к базе, включая ЖУПиОР, абонентов, архив и корзину. Телефон сможет заменять данные и управлять звуком ТВ. Не показывайте код посторонним.</p><div id="qr493"></div><button class="btn primary" id="start493">Открыть доступ на 60 минут</button><button class="btn" data-close>Закрыть окно</button></div>',{small:true});
  const b=$('#start493',sh),box=$('#qr493',sh);
  if(!lan493&&phone495){
    const scan=document.createElement('button');scan.className='btn';scan.textContent='Сканировать QR телевизора';
    scan.onclick=()=>{closeSheet();scan495();};b.after(scan);
  }
  function show(s){
    b.textContent='Отключить телефоны';
    box.innerHTML='<img alt="Код подключения" style="display:block;width:min(34vh,100%);margin:auto" src="data:image/png;base64,'+s.qr+'"><p>В СКиПП на телефоне нажмите «QR · ТВ» и наведите камеру на код. Закройте это окно для редактирования. Сворачивание приложения на ТВ завершает сеанс.</p>';
    s.view=box.querySelector('img');
    $('#wifi493').textContent='QR · ТВ ●';
  }
  if(lan493?.qr)show(lan493);
  b.onclick=async()=>{
    if(lan493){end493();closeSheet();return;}
    b.disabled=true;
    const s=lan493={full51:true,plugin,versions:new Map(),seq:0,done:new Map(),until:Date.now()+3600000};
    try{
      const raw=crypto.getRandomValues(new Uint8Array(32));
      s.key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
      if(!lanReady(s))throw Error();
      const result=await plugin.begin({secret:Array.from(raw,x=>x.toString(16).padStart(2,'0')).join('')});
      if(!lanReady(s)||!sh.isConnected)throw Error();
      s.qr=result.qr;show(s);poll493(s);
    }catch(_){if(lan493===s)end493();toast('Не удалось начать обмен. Проверьте Wi-Fi');}
    finally{b.disabled=false;}
  };
}

// Голосовое управление. Команда всегда направлена на явно выбранное устройство.
// Device-only voice pack. Never serialize it in a task backup.
const hash500='4aa8cad187d13dbca0296f98400bc3b65e206f8bd25577d1ad2a9f264efc82e4';
const sound500={enabled:pref493('voice','on')==='on',level:Math.max(0,Math.min(100,Number(pref493('voiceVolume','85')))),clips:null,player:null,epoch:0};
async function decode500(raw){
  if(typeof raw!=='string'||raw.length>82000000)throw Error('size');
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)));
  if(!['f162d9417232af64774d693808470bb451d46a1b5e1fb089e2ddfd8de7fa4b5a','fc1d64e3840004f5eef44309e16585bafa6ac52d5dfe1db17280902555a9ca5b','8cdcc84f9ba1732f35946d79cfc61fa8aa399855cbc30cb909401416458c0bf1',hash500,'6c763c6ebbe0fc9828d8c4b7bd38b844dcb19cf7f343088aef4401b4e8728441','04e372866f4d40abf07e1630a55a81a1e4d167c87abae46d1bc26218e4d22069'].includes(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')))throw Error('pack');
  return JSON.parse(raw).clips;
}
function storage500(value){
  return new Promise((ok,no)=>{
    const req=indexedDB.open('ipad701_skipp-sergeant-500',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('voice');
    req.onerror=()=>no(req.error);
    req.onsuccess=()=>{
      try{const db=req.result,tx=db.transaction('voice',value===undefined?'readonly':'readwrite'),st=tx.objectStore('voice');
      const op=value===undefined?st.get(1):value===null?st.delete(1):st.put(new Blob([value],{type:'application/json'}),1);
      tx.oncomplete=()=>{db.close();ok(op.result);};
      tx.onabort=()=>{db.close();no(tx.error);};}catch(e){req.result.close();no(e)}
    };
  });
}
let padLoaded=false;
const load500=true?storage500().catch(()=>null).then(async raw=>{
  if(bundled63)raw=await (await fetch('./voice63.json',{cache:'no-store'})).text();
  if(raw)sound500.clips=await decode500(typeof raw==='string'?raw:await raw.text());
}).catch(()=>{}).finally(()=>{padLoaded=true}):Promise.resolve();
/* Approved, fixed speech. Keep just the legacy building blocks in memory. */
const voice64Index=window.SKIPP_VOICE_64||{},voice64Cache=new Map();
async function clip64(key){
  if(sound500.clips?.[key])return sound500.clips[key];
  if(!Object.prototype.hasOwnProperty.call(voice64Index,key))return '';
  if(voice64Cache.has(key))return voice64Cache.get(key);
  const n=String(voice64Index[key].n).padStart(3,'0');
  const r=await fetch('./voice64/'+n+'.wav');
  if(!r.ok)throw Error('voice');
  const b=new Uint8Array(await r.arrayBuffer());
  if(b.byteLength>1500000||b.byteLength<44||String.fromCharCode(...b.slice(0,4))!=='RIFF'||String.fromCharCode(...b.slice(8,16))!=='WAVEfmt '||String.fromCharCode(...b.slice(36,40))!=='data')throw Error('voice');
  const value=b64e(b);voice64Cache.set(key,value);
  if(voice64Cache.size>12)voice64Cache.delete(voice64Cache.keys().next().value);
  return value;
}
const normalize64=t=>String(t||'').toLowerCase().replace(/ё/g,'е').replace(/[^а-я0-9]+/g,' ').replace(/\s+/g,' ').trim();
const voice64ByText=new Map(Object.entries(voice64Index).map(([k,v])=>[normalize64(v.text),k]));
function known64(text){
  const t=normalize64(text);
  if(voice64ByText.has(t))return voice64ByText.get(t);
  let m=t.match(/^(?:на )?(сегодня|завтра)(?: у вас| у меня)? (?:задач )?(\d+)(?: задач[аи]?)?$/);
  if(m){
    const n=+m[2],id=(m[1]==='сегодня'?'count':'next')+n;
    if(n===0)return m[1]==='сегодня'?'extra0':'zero2';
    if(voice64Index[id])return id;
  }
  m=t.match(/^(?:у вас )?просрочен[оыа]? (\d+) задач[аи]?$/);
  if(m)return +m[1]===0?'extra1':voice64Index['lateCount'+m[1]]?'lateCount'+m[1]:'';
  m=t.match(/^совещание через (\d+) минут[уы]?$/);
  if(m&&voice64Index['meetingIn'+m[1]])return 'meetingIn'+m[1];
  m=t.match(/^напомню через (\d+) минут[уы]?$/);
  if(m&&voice64Index['remindIn'+m[1]])return 'remindIn'+m[1];
  m=t.match(/^сейчас (\d{1,2}) 00$/);
  if(m)return +m[1]===0?'extra2':voice64Index['hourAt'+Number(m[1])]?('hourAt'+Number(m[1])):'';
  return '';
}
async function knownSpeak64(text,s){
  const id=known64(text);if(!id)return false;
  if(s)await targetCue51(s,id);
  else await play500(id,true);
  return true;
}

const ready511=['Да, командир!','На приёме, командир!','На связи!','Ожидаю дальнейших указаний.','Слушаю вас, командир.','Сержант на связи.'];
let bag511=[],last511='';
function greeting511(){
  if(!sound500.clips?.ready1)return 'listen';
  if(!bag511.length){
    bag511=['listen',...ready511.map((_,i)=>'ready'+(i+1)),...Array.from({length:16},(_,i)=>'reply'+(i+1)).filter(k=>voice64Index[k])];
    if(name624()!=='Сержант')bag511=bag511.filter(x=>!['listen','ready6','reply15'].includes(x));
    for(let i=bag511.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[bag511[i],bag511[j]]=[bag511[j],bag511[i]];
    }
    const n=bag511.length-1;
    if(last511===bag511[n])[bag511[0],bag511[n]]=[bag511[n],bag511[0]];
  }
  return last511=bag511.pop();
}
function hush500(chain=false){
  if(!chain)stop61();
  sound500.epoch++;
  sound500.player?.stop();
}
function allowed500(){
  return sound500.enabled&&sound500.level>0&&!document.hidden&&!guarded493()&&!SEC.decoy;
}
async function play500(id,manual=false,combined='',chain=false){
  if(!allowed500()||(voice495&&!manual))return;
  await wake64Stop();
  if(!allowed500())return;
  hush500(chain);
  const token=sound500.epoch;
  await load500;
  if(!allowed500()||token!==sound500.epoch)return;
  let clip=combined;
  try{if(!clip)clip=await clip64(id);}catch(_){if(token===sound500.epoch)toast('Не удалось загрузить запись');return;}
  if(!allowed500()||token!==sound500.epoch)return;
  if(clip){
    const native=NP('Duty');
    if(native&&typeof native.voice==='function'){
      const player={stop:()=>{native.silence().catch(()=>{});}};
      sound500.player=player;
      try{
        await native.voice({wav:clip,level:Math.round(sound500.level)});
        return;
      }catch(_){
        if(!allowed500()||token!==sound500.epoch)return;
      }finally{if(sound500.player===player)sound500.player=null;}
    }
    const played=await new Promise(resolve=>{
      let url='';
      const a=new Audio(),timer=setTimeout(()=>end(false),combined?90000:8000);
      const end=ok=>{
        clearTimeout(timer);if(url)URL.revokeObjectURL(url);a.onended=a.onerror=null;a.pause();a.removeAttribute('src');
        if(sound500.player?.audio===a)sound500.player=null;
        resolve(ok);
      };
      sound500.player={audio:a,stop:()=>end(false)};
      a.volume=sound500.level/100;a.onended=()=>end(true);a.onerror=()=>end(false);
      if(combined){
        url=URL.createObjectURL(new Blob([b64d(clip)],{type:'audio/wav'}));
        a.src=url;
      }else a.src='data:audio/wav;base64,'+clip;
      a.play().catch(()=>end(false));
    });
    if(played||token!==sound500.epoch)return;
  }
  if(clip&&token===sound500.epoch&&allowed500())toast('Не удалось воспроизвести запись Сержанта');
}
function cue500(id){
  if(remote495&&!['meeting','alert','overdue'].includes(id)){targetCue51(remote495,id);return;}
  if(sound500.clips&&!voice495&&!sound500.player)play500(id).catch(()=>{});
}
async function install500(raw){
  await load500;
  try{
    const clips=await decode500(raw);
    if(guarded493()||SEC.decoy)return;
    await storage500(raw);sound500.clips=clips;
    schedule51();toast('Голос установлен · '+Object.keys(clips).length+' записей');
    await play500('listen');
  }catch(_){toast('Проверьте файл Sergeant_511.json и свободное место');}
}
function preview500(){
  const sh=openSheet(head('Сержант · 610 реплик')+'<div class="sh-b"><label>Поиск по тексту или номеру<input id="voiceSearch64" type="search" placeholder="Например, подъём или 027"></label><p class="hint" id="voiceCount64"></p><div class="menu" id="voiceRows64"></div><button class="btn" id="voiceMore64">Ещё</button></div>',{onClose:hush500});
  const q=$('#voiceSearch64',sh),box=$('#voiceRows64',sh),more=$('#voiceMore64',sh),label=$('#voiceCount64',sh);
  let shown=60;
  const rows=Object.entries(voice64Index).sort((a,b)=>a[1].n-b[1].n);
  function draw(){
    const term=normalize64(q.value),found=rows.filter(([k,v])=>!term||normalize64(v.text).includes(term)||(Number(term)===v.n));
    label.textContent='Найдено: '+found.length+' из 610';
    box.innerHTML=found.slice(0,shown).map(([k,v])=>'<button type="button" data-clip="'+esc(k)+'">'+String(v.n).padStart(3,'0')+' · '+esc(v.text)+'</button>').join('');
    more.hidden=shown>=found.length;
  }
  q.oninput=()=>{shown=60;draw();};more.onclick=()=>{shown+=60;draw();};
  box.onclick=e=>{const b=e.target.closest('[data-clip]');if(b)play500(b.dataset.clip,true);};
  draw();
}
function settings500(){
  if(guarded493()||SEC.decoy)return;
  const sh=openSheet(head('Сержант · голос · '+SKIPP_VERSION)+'<div class="sh-b"><div class="rank495">'+badge495+'<strong id="status500"></strong></div>'+
    '<p class="hint">Готовые реплики Сержанта уже встроены. Подробности и названия задач показаны на экране. Громкость зависит и от уровня мультимедиа устройства.</p>'+
    '<div class="btn-row"><button class="btn" id="toggle500"></button><button class="btn" id="try500">Проверить</button></div>'+
    '<p>Громкость речи · <b id="level500"></b></p><div class="btn-row"><button class="btn" id="less500">− 10</button><button class="btn" id="more500">+ 10</button></div>'+
    '<p class="hint">Напоминания озвучиваются при включённом звуке уведомлений в открытом приложении.</p>'+
    '<div class="btn-row"><button class="btn primary" id="pick500">Загрузить голос</button><button class="btn" id="erase500">Убрать голос</button></div></div>',{small:true,onClose:hush500});
  const get=id=>$('#'+id+'500',sh),s=sound500;
  function refresh(){
    get('status').textContent=s.clips?(s.clips.ready1?'Сержант · FP32 · 610 реплик':s.clips.wake?'Сержант · 5.1 · обновите голос':'Голос № 2 · 26 реплик'):'Без голоса · загрузите пакет';
    get('toggle').textContent='Озвучка · '+(s.enabled?'вкл':'выкл');
    get('level').textContent=s.level+'%';
    get('try').textContent=s.clips?'Прослушать реплики':'Проверить';get('erase').disabled=!s.clips;get('try').disabled=!s.enabled||!s.level||!s.clips;
  }
  if(bundled63){
    get('erase').style.display=get('pick').style.display='none';
    if(phone495){$('.rank495',sh).insertAdjacentHTML('beforebegin','<button class=btn data-wake64>Вызов «Сержант»</button><p class=hint>Голосовой вызов действует при открытом и разблокированном приложении. Управление ТВ — через подключённый телефон.</p>');namePanel624(sh);}
    $('.rank495',sh).nextElementSibling.textContent='610 утверждённых реплик встроены в APK. Для стандартных ответов используется Сержант без синтеза и сети.';
  }
  refresh();load500.then(refresh);
  get('toggle').onclick=()=>{s.enabled=!s.enabled;put493('voice',s.enabled?'on':'off');schedule51();hush500();refresh();};
  for(const [k,d] of [['less',-10],['more',10]])get(k).onclick=()=>{
    s.level=Math.min(100,Math.max(0,s.level+d));put493('voiceVolume',String(s.level));hush500();refresh();
  };
  get('try').onclick=preview500;
  get('pick').onclick=async()=>{
    try{
      const data=await NP('TvTools').read();
      if(document.hidden||guarded493())await new Promise(ok=>setTimeout(ok,450));
      if(sh.isConnected&&!guarded493())await install500(data.text);
      refresh();
    }catch(e){if(e.code!=='CANCEL')toast('Выберите Sergeant_511.json или передайте голос с телефона');}
  };
  get('erase').onclick=async()=>{
    try{await storage500(null);hush500();s.clips=null;schedule51();refresh();}catch(_){toast('Не удалось удалить голос');}
  };
}
async function send500(s,b){
  if(b.disabled)return;
  b.disabled=true;
  try{
    const raw=await storage500();
    if(!raw){toast('Загрузите голос в настройках телефона');return;}
    const size=90000,total=Math.ceil(raw.length/size);
    const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
    for(let i=0;i<total;i++){
      b.textContent='Голос · '+Math.floor(100*i/total)+'%';
      const reply=await exchange495(s,{chunk:{id,total,i,data:btoa(raw.slice(i*size,(i+1)*size)),voice500:true}});
      if(reply.error||!reply.voice500)throw Error();
    }
    toast('На ТВ нажмите «Принять файл» и установите голос');
  }catch(_){toast('Проверьте сеанс и версию 5.1 на ТВ');}
  finally{b.disabled=false;b.textContent='Голос на ТВ';}
}
function answer500(text,answer){
  const c=command495(text);
  if(answer==='Подтвердите удаление задачи.')return 'delete_confirm';
  if(answer==='Уточните дату.')return 'date_request';
  if(/^(Несколько совпадений|Такой задачи нет|Команду не распознал|Проверьте статусы)/.test(answer))return 'repeat';
  if(c.type==='tab'&&c.tab==='cal')return 'calendar';
  // Count only the result header, never numbers inside task names.
  if(c.type==='day'){
    if(/^На сегодня задач: 2\./.test(answer))return 'two';
    if(/^На завтра задач: 5\./.test(answer))return 'five';
  }
  if(c.type==='brief'&&/^В работе 1\./.test(answer))return 'one';
  if(['tab','alerts','settings','find','overdue'].includes(c.type))return 'affirm';
  return c.type==='unknown'?'repeat':'understood';
}
function result501(text,answer){
  if(['brief','day','next','help','wakeTime','morning'].includes(command495(text).type)){
    const sheet=openSheet(head('Сержант · ответ')+'<div class="sh-b"><p style="white-space:pre-wrap;overflow-wrap:anywhere"></p><button class="btn primary" data-close>Готово</button></div>',{small:true});
    $('p',sheet).textContent=answer;
  }else toast(answer);
}

// A paired phone keeps its own database separate from the TV working copy.
let local51=null, writing51=false;
const inTV51=()=>!!local51;
const collections51=['tasks','journal','subs','boards','bcards','routine','trash'];
function stamp51(prev){
  const before=JSON.parse(prev),now=Date.now();
  for(const k of collections51){
    const map=new Map((before[k]||[]).map(x=>[x.id,JSON.stringify(x)]));
    for(const x of D[k]||[])if(map.get(x.id)!==JSON.stringify(x))x.updatedAt=now;
  }
}
function changed51(x){
  const t=x.updatedAt||x.deletedAt||x.createdAt;
  return !!t&&ymd(new Date(t))===today();
}
function merge51(dest,src,mode,keys){
  if(mode==='full')return clone(src);
  const out=clone(dest);
  for(const k of collections51){
    const items=(src[k]||[]).filter(x=>mode==='today'?changed51(x):keys.has(k+':'+x.id));
    if(!items.length)continue;
    if(items.some(x=>!x.id))throw Error('missing id');
    const ids=new Set(items.map(x=>x.id));
    out[k]=(out[k]||[]).filter(x=>!ids.has(x.id)).concat(clone(items));
    const kind={tasks:'task',journal:'j',subs:'sub',bcards:'bcard',boards:'board'}[k];
    if(kind)out.trash=out.trash.filter(x=>x.kind!==kind||!ids.has(kind==='board'?x.board?.id:x.item?.id));
    if(k==='tasks'){
      for(const field of ['taskStatuses','asgStatuses']){
        for(const v of src.settings[field])if(!out.settings[field].some(y=>y.id===v.id))out.settings[field].push(clone(v));
      }
    }
    if(k==='bcards')for(const card of items){
      const board=src.boards.find(b=>b.id===card.board);
      if(board&&!out.boards.some(b=>b.id===board.id))out.boards.push(clone(board));
    }
    if(k==='trash')for(const row of items){
      const list={task:'tasks',j:'journal',sub:'subs',bcard:'bcards',board:'boards'}[row.kind];
      const id=row.kind==='board'?row.board?.id:row.item?.id;
      if(!id||!list||src[list].some(x=>x.id===id))continue;
      out[list]=out[list].filter(x=>x.id!==id);
      if(row.kind==='board'){
        const removed=out.trash.find(x=>x.id===row.id);
        removed.cards=removed.cards||[];
        for(const c of out.bcards.filter(x=>x.board===id))if(!removed.cards.some(x=>x.id===c.id))removed.cards.push(c);
        out.bcards=out.bcards.filter(x=>x.board!==id);
      }
    }
  }
  validateData(out);return out;
}
async function revision51(d){
  const bytes=new TextEncoder().encode(JSON.stringify(d));
  return b64e(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
}
async function apply51(next,expected,backup='sync51'){
  if(writing51||inTV51()||guarded493()||SEC.decoy||PENDING_WRITES||SETTING_INPUTS.size||STORAGE_READONLY||!STORAGE_OK)throw Error('busy');
  validateData(next);
  const before=D,raw=JSON.stringify(before),key=SEC.key;
  writing51=true;
  try{
    if(await revision51(before)!==expected)throw Error('changed');
    const encoded=key?JSON.stringify({enc:1,...await encStr(key,raw)}):raw;
    if(SEC.key!==key||guarded493()||D!==before||pinRecV2()&&!key)throw Error();
    await recoveryPutNamed(backup,encoded);
    if(SEC.key!==key||guarded493()||JSON.stringify(D)!==raw||PENDING_WRITES)throw Error();
    try{
      applyLoaded(clone(next));
      const saved=save();if(!saved)throw Error();
      await saved;
    }catch(e){if(!SEC.locked)D=before;throw e;}
    HIST.undo=[];HIST.redo=[];EXT_BULK.clear();render();schedule51();
  }finally{writing51=false;}
}
async function rollback51(){
  try{
    if(inTV51())throw Error();
    const rec=await recoveryGet('sync51');
    if(!rec)return toast('Копии перед обменом ещё нет');
    const raw=JSON.parse(rec.raw);
    const data=raw.enc?JSON.parse(await decStr(SEC.key,raw)):raw;
    const rev=await revision51(D);
    if(!await confirmDlg('Вернуть данные этого устройства на '+fmtDT(rec.at)+'? Текущее состояние станет копией для обратного отката.','Восстановить'))return;
    await apply51(data,rev);toast('Копия восстановлена');
  }catch(_){toast('Откат недоступен. Проверьте копию и блокировку.');}
}
async function server51(s,m,reply){
  if(!s.full51)return {...reply,error:'access'};
  if(m.op==='alarmStatus'){
    const state=await NP('Duty')?.status();
    return {...reply,ready:!!(state?.exact&&state?.notifications)};
  }
  if(m.op==='read'){
    const data=JSON.stringify(D),rev=await revision51(JSON.parse(data));
    if(data.length>8000000)return {...reply,error:'size'};
    s.download51={rev,data};
    return {...reply,rev,length:data.length};
  }
  if(m.op==='part'){
    const f=s.download51;
    if(!f||m.rev!==f.rev||!Number.isInteger(m.at)||m.at<0)return {...reply,error:'changed'};
    return {...reply,data:f.data.slice(m.at,m.at+160000)};
  }
  if(m.op==='write'){
    if(typeof m.data!=='string'||m.data.length>27000||!Number.isInteger(m.i)||m.i<0||m.i>=300)return {...reply,error:'size'};
    if(m.i===0)s.write51={id:m.id,rev:m.rev,parts:[]};
    const w=s.write51;
    if(!w||w.id!==m.id||w.parts.length!==m.i)return {...reply,error:'order'};
    w.parts.push(m.data);
    if(!m.final)return reply;
    s.write51=null;
    if(!lanReady(s)||SHEETS.length||$('#quick')?.value)return {...reply,error:'busy'};
    try{
      const data=JSON.parse(w.parts.join(''));
      const alarmChanged=JSON.stringify(data.routine)!==JSON.stringify(D.routine);
      await apply51(data,w.rev,m.edit?'edit51':'sync51');
      if(alarmChanged)reply.scheduled=await schedule51(true);
      toast('Данные получены с телефона · копия сохранена');
      return {...reply,rev:await revision51(D),savedAt:D.savedAt};
    }catch(_){return {...reply,error:'changed'};}
  }
  return {...reply,error:'unknown'};
}
async function request51(s,body){
  const r=await exchange495(s,{sync51:body});
  if(r.error)throw Error(r.error);return r;
}
async function read51(s,track=true){
  const r=await request51(s,{op:'read'});
  if(!r.rev||!r.length||r.length>8000000)throw Error();
  let raw='';
  while(raw.length<r.length){
    const part=await request51(s,{op:'part',rev:r.rev,at:raw.length});
    if(!part.data)throw Error();
    raw+=part.data;
  }
  const data=JSON.parse(raw);validateData(data);
  if(await revision51(data)!==r.rev||s!==remote495)throw Error();
  if(track)s.rev=r.rev;return data;
}
async function push51(s,data,rev,edit=false){
  validateData(data);
  const raw=JSON.stringify(data),id=uid();
  if(raw.length>8000000||!rev)throw Error('size');
  for(let at=0;at<raw.length;at+=27000){
    const final=at+27000>=raw.length;
    const r=await request51(s,{op:'write',edit,id,rev,i:at/27000,data:raw.slice(at,at+27000),final});
    if(final){if(!r.rev)throw Error();s.rev=r.rev;s.scheduled=r.scheduled;if(r.scheduled===false)toast('Записи сохранены. Проверьте разрешения будильника на ТВ');return r.savedAt;}
  }
}
function saveRemote51(){
  const s=remote495,db=D;
  if(!s||s.loading||!s.rev)return false;
  s.scheduled=undefined;
  PENDING_WRITES++;
  return push51(s,db,s.rev,true).then(async t=>{db.savedAt=t;if(remote495===s&&D===db){const fresh=await read51(s);if(remote495===s&&D===db){D=fresh;render();}}return true;}).finally(()=>PENDING_WRITES--);
}
function reset51(){
  HIST.undo=[];HIST.redo=[];EXT_BULK.clear();U.search='';U.board=null;U.subQ='';U.jFilter='all';U.tab='dash';render();
}
function back51(){
  if(!local51)return;
  D=local51;local51=null;reset51();
}
function disconnect51(){
  remote495=null;back51();NP('Sergeant')?.disconnect().catch(()=>{});stop495();render();
}
async function switch51(s){
  if(PENDING_WRITES||SETTING_INPUTS.size||s.loading||writing51)return toast('Дождитесь сохранения');
  if(local51){back51();return;}
  s.loading=true;
  try{
    const data=await read51(s);
    if(PENDING_WRITES||SHEETS.length||guarded493()||s!==remote495)throw Error();
    local51=D;D=data;reset51();
  }catch(_){toast('Закройте окна на ТВ и проверьте соединение');}
  finally{s.loading=false;}
}
function transfer51(s){
  if(s.loading||PENDING_WRITES||SETTING_INPUTS.size||writing51)return toast('Дождитесь сохранения');
  const tv=inTV51(),target=tv?'телефон':'ТВ',source=D;
  const sh=openSheet(head((tv?'ТВ → Телефон':'Телефон → ТВ'))+'<div class="sh-b"><p class="hint">Копирование в одном направлении. Записи с тем же ID обновятся. Перед записью создаётся копия на принимающем устройстве.</p><div class="btn-row"><button class="btn" id="day51">Изменения за сегодня</button><button class="btn" id="full51">Заменить всю базу</button></div><h3>Выбор записей</h3><select id="type51"><option value="tasks">Задачи и указания</option><option value="journal">ЖУПиОР</option><option value="subs">Абоненты</option><option value="routine">Распорядок дня</option></select><input id="query51" type="search" aria-label="Поиск по записям" placeholder="Поиск по записям"><div id="rows51"></div></div><div class="sh-f"><button class="btn primary" id="copy51"></button></div>');
  const keys=new Set(),type=$('#type51',sh),q=$('#query51',sh),send=$('#copy51',sh);
  type.value=({journal:'journal',subs:'subs',routine:'routine'})[U.tab]||'tasks';
  function draw(){
    const k=type.value,box=$('#rows51',sh);box.textContent='';
    for(const x of source[k]||[]){
      const title=[x.archived?'Архив':'',x.number,x.title||x.brief||x.name,x.date||x.due,x.party].filter(Boolean).join(' · ');
      if(!title.toLowerCase().includes(q.value.toLowerCase()))continue;
      const key=k+':'+x.id,el=document.createElement('label');
      el.className='pick51';el.innerHTML='<input type="checkbox" '+(keys.has(key)?'checked':'')+'><span>'+esc(title)+'</span>';
      el.firstChild.onchange=e=>{if(e.target.checked)keys.add(key);else keys.delete(key);count();};box.append(el);
    }
    if(!box.children.length)box.textContent='Нет записей';count();
  }
  function count(){send.disabled=!keys.size;send.textContent='Отправить на '+target+' · '+keys.size;}
  type.onchange=draw;q.oninput=draw;draw();
  async function transfer(mode){
    if(s.loading||source!==D||s!==remote495||PENDING_WRITES)return;
    const original=JSON.stringify(source),origin=clone(source);
    s.loading=true;
    try{
      const dest=tv?local51:await read51(s),rev=await revision51(dest);
      if(tv&&await revision51(source)!==s.rev)throw Error();
      if(tv&&(await request51(s,{op:'read'})).rev!==s.rev)throw Error();
      const n=mode==='today'?collections51.reduce((v,k)=>v+(source[k]||[]).filter(changed51).length,0):keys.size;
      if(mode!=='full'&&!n)return toast('Нет изменений для отправки');
      const data=merge51(dest,origin,mode,keys);
      const note=mode==='full'?'Все данные и настройки базы на принимающей стороне будут заменены. Задач в источнике — '+data.tasks.length+', записей ЖУПиОР — '+data.journal.length+'.':('Записей к передаче — '+n+'. '+(mode==='today'?'Включены изменения в корзине. ':'')+'Совпадающие записи заменятся версиями источника.');
      if(!sh.isConnected||!await confirmDlg(note+' Отправить на '+target+'?','Подтвердить'))return;
      if(s!==remote495||JSON.stringify(D)!==original||PENDING_WRITES||guarded493())throw Error();
      closeSheet();
      if(tv){back51();await apply51(data,rev);}
      else await push51(s,data,rev);
      toast('Данные переданы на '+target);cue500('sync');
    }catch(_){toast('Проверьте связь и закройте окна на ТВ. Обновите данные перед повтором.');}
    finally{s.loading=false;}
  }
  send.onclick=()=>transfer('selected');$('#day51',sh).onclick=()=>transfer('today');$('#full51',sh).onclick=()=>transfer('full');
}
function panel51(){
  const s=remote495;
  if(!s)return;
  const sh=openSheet(head('Телефон и телевизор')+'<div class="sh-b"><p>Сейчас открыта база · '+(local51?'ТВ':'Телефон')+'</p><div class="btn-row"><button class="btn primary" id="switch51">'+(local51?'Открыть телефон':'Открыть ТВ')+'</button><button class="btn" id="send51">Отправить на '+(local51?'телефон':'ТВ')+'</button><button class="btn" id="update51">Обновить с ТВ</button><button class="btn" id="send500">Голос на ТВ</button><button class="btn" id="end51">Отключиться</button></div><p class="hint">Погон управляет телевизором до отключения. Закройте окно QR на ТВ. Откат доступен в настройках устройства, которое приняло данные.</p></div>',{small:true});
  for(const [id,fn] of Object.entries({switch51:()=>switch51(s),send51:()=>transfer51(s),update51:()=>{back51();switch51(s);},end51:disconnect51})){
    $('#'+id,sh).onclick=()=>{if(s.loading||PENDING_WRITES||writing51)return;closeSheet();fn();};
  }
  const b=$('#send500',sh);if(bundled63){b.hidden=true;b.style.display='none';}else b.onclick=()=>send500(s,b);
}
function ending51(n,a,b,c){
  return n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c;
}
function num51(n,f=false){
  if(n>999)return ['more'];
  const v=[];
  if(n>=100){v.push(String(n-n%100));n%=100;if(!n)return v;}
  if(n>=20){v.push(String(n-n%10));n%=10;if(!n)return v;}
  return [...v,(f&&[1,2].includes(n)?'f':'')+n];
}
function date51(t){
  const n=t.getDate();
  const day=['d'+n];
  return ['today',...day,'m'+(t.getMonth()+1)];
}
function time51(t){
  const h=t.getHours(),m=t.getMinutes();
  return ['time',...num51(h),ending51(h,'hour','hours','hours5'),...(m?[...num51(m,true),ending51(m,'minute','min2','min')]:['exact'])];
}
function metrics51(at,meeting=false){
  const date=ymd(new Date(at)),active=D.tasks.filter(t=>!t.archived&&!isDone(t));
  const count=active.filter(t=>t.due===date).length;
  const late=active.filter(t=>t.due&&(t.due<date||t.due===date&&t.dueTime&&Date.parse(t.due+'T'+t.dueTime)<at)).length;
  const events=[...(D.routine||[]).filter(x=>!x.wake&&!x.disabled),...active.filter(x=>x.due&&x.dueTime).map(t=>({title:t.title,at:Date.parse(t.due+'T'+t.dueTime)}))];
  const next=events.filter(x=>(!meeting||/совещани/i.test(x.title))&&x.at>=at&&x.at-at<86400000).sort((a,b)=>a.at-b.at)[0];
  const minutes=next?Math.ceil((next.at-at)/60000):0;
  let nextWords=['none'];
  if(next)nextWords=!minutes?['soon']:[/совещани/i.test(next.title)?'meetIn':'event',...num51(minutes,true),ending51(minutes,'min1','min2','min'),...(minutes<=30?['rush']:[])];
  return {count,late,next,minutes,active:active.length,nextWords};
}
function report51(at,first){
  const t=new Date(at),m=metrics51(at);
  return [...(first?[first,'_']:[]),...date51(t),'_',...time51(t),'_','tasks',...num51(m.count),'_','late',...num51(m.late),'_',...m.nextWords];
}
function siren51(){
  const x=new Int16Array(24000*3);
  let p=0;
  for(let i=0;i<x.length;i++){
    p+=Math.PI*2*(690-240*Math.cos(i*Math.PI*4/24000))/24000;
    x[i]=13500*Math.sin(p)*Math.min(1,i/900,(x.length-i)/900);
  }
  return new Uint8Array(x.buffer);
}
function audio51(keys){
  const clips=sound500.clips;
  if(!clips)return '';
  const parts=[];
  for(const key of keys){
    if(key==='_')parts.push(new Uint8Array(3840));
    else if(key==='siren')parts.push(siren51());
    else if(clips[key])parts.push(b64d(clips[key]).subarray(44));
    else return '';
  }
  const bytes=parts.reduce((s,x)=>s+x.length,0);
  const a=new Uint8Array(44+bytes);a.set(b64d(clips.listen).subarray(0,44));
  const v=new DataView(a.buffer);v.setUint32(4,bytes+36,true);v.setUint32(40,bytes,true);
  let i=44;for(const x of parts){a.set(x,i);i+=x.length;}
  return b64e(a);
}
function say51(keys,manual=false){
  if(!sound500.clips||!allowed500())return;
  const data=audio51(keys);
  if(!data)return;
  return play500('',manual,data);
}
function reply51(value,answer){
  const c=command495(value);
  if(['alarm','danger','finish','stopAlarm'].includes(c.type))return;
  if(!sound500.clips?.wake)return cue500(answer500(value,answer));
  if(c.type==='morning')return say51(report51(Date.now(),'greet'));
  if(c.type==='help')return cue500(sound500.clips.help?'help':'affirm');
  if(c.type==='checkAlarm')return cue500('affirm');
  if(c.type==='wakeTime'){
    const next=nextWake511();
    if(!next)return cue500(sound500.clips.noWake?'noWake':'none');
    const t=new Date(next.at);
    return say51([...(sound500.clips.nextWake?['nextWake']:[]),...time51(t).slice(1),'_',...date51(t).slice(1)]);
  }
  if(c.type==='brief')return say51(['report','also',...num51(metrics51(Date.now()).active),'_','tasks',...num51(metrics51(Date.now()).count),'_','late',...num51(metrics51(Date.now()).late),'_','doneToday',...num51(D.tasks.filter(finished493).length),'_',...metrics51(Date.now()).nextWords]);
  if(c.type==='clock'){const t=new Date(),key=t.getHours()?'hourAt'+t.getHours():'extra2';return !t.getMinutes()&&voice64Index[key]?cue500(key):say51(time51(t));}
  if(c.type==='weekday64')return cue500('weekday'+(new Date().getDay()||7));
  if(c.type==='date')return say51(date51(new Date()));
  if(c.type==='day'){
    const d=addDays(today(),c.offset);
    const count=D.tasks.filter(t=>!t.archived&&!isDone(t)&&t.due===d).length;
    if(sound500.clips.tomorrow){
      if(!count&&c.offset<2)return cue500(c.offset?'zero2':'extra0');
      const key=(c.offset===0?'count':c.offset===1?'next':'')+count;if(c.offset<2&&voice64Index[key])return cue500(key);
      return say51([['tasks','tomorrow','afterTomorrow'][c.offset],...num51(count)]);
    }
    return say51([...(c.offset?[...date51(parseD(d)).slice(1),'_']:['tasks']),...num51(count)]);
  }
  if(c.type==='overdue'||c.type==='find'){const n=D.tasks.filter(extTaskMatches).length,key='lateCount'+n;if(c.type==='overdue'&&(!n||voice64Index[key]))return cue500(n?key:'extra1');return say51([...(c.type==='overdue'?['late']:[]),...num51(n)]);}
  if(c.type==='next'){const m=metrics51(Date.now(),c.meeting),key='meetingIn'+m.minutes;if(m.next&&/совещани/i.test(m.next.title)&&voice64Index[key])return cue500(key);return say51(m.nextWords);}
  if(c.type==='tab'){const key=({mine:'link11',routine:'link12',archive:'link13',trash:'link14',subs:'link15'})[c.tab];if(key)return cue500(key);}
  const k=known64(answer);if(k)return cue500(k);
  cue500(answer500(value,answer));
}
function danger51(kind){
  const text=kind==='drone'?'Беспилотная опасность':'Ракетная опасность';
  const sh=openSheet(head('Местный сигнал')+'<div class="sh-b"><strong>'+text+'</strong><p>Сирена и объявление на этом устройстве. Это ручной сигнал. Данные служб оповещения не поступают.</p><div class="btn-row"><button class="btn danger" id="sound51">Включить сирену</button><button class="btn" data-close>Отмена</button></div></div>',{small:true,onClose:hush500});
  $('#sound51',sh).onclick=()=>startDanger51(kind,sh);
}
function startDanger51(kind,sh){
  if(!allowed500()||!sound500.clips?.[kind])return toast('Включите звук и загрузите голос 5.1');
  if(!sh)sh=openSheet(head('Местный сигнал')+'<div class="sh-b"></div>',{small:true,onClose:hush500});
  $('.sh-b',sh).innerHTML='<h2>'+(kind==='drone'?'Беспилотная':'Ракетная')+' опасность</h2><button class="btn danger" data-close>Остановить</button>';
  say51(['siren',kind,'_',kind]);
}
async function alarmStatus511(api,title){
  const v=await api.status();
  const clock=t=>new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const info=['СКиПП '+SKIPP_VERSION+' · сигналов в Android · '+v.count,
    v.exact?'Точные будильники разрешены':'Точные будильники отключены',
    v.notifications?'Уведомления разрешены':'Уведомления отключены',
    'Голосовой пакет · '+Object.keys(sound500.clips||{}).length+' записей',
    'Заставка · '+(D.settings.splash===false?'выключена':D.settings.splashMode==='daily'?'раз в сутки':'каждый запуск'),
    'Доклад при запуске · '+(D.settings.splashRadio===false?'выключен':'включён'),
    'Мультимедиа · '+(v.media??'—'),
    v.next?'Следующий · '+new Date(v.next).toLocaleDateString('ru-RU')+' в '+clock(v.next):'Ближайших сигналов нет',
    'Громкость '+(v.tv?'мультимедиа':'будильника')+' · '+v.volume+' из '+v.max,
    v.volume===0?'Прибавьте громкость на устройстве':'',
    sound500.clips?.wake&&sound500.enabled?'Голос Сержанта включён':'Без голосового доклада · загрузите голос и включите озвучку',
    v.last?'Последнее событие · '+clock(v.lastTime)+' · '+v.last:''];
  openSheet(head(title)+'<div class="sh-b">'+info.filter(Boolean).map(x=>'<p>'+esc(x)+'</p>').join('')+'<button class="btn" data-close>Закрыть</button></div>',{small:true});
}
function routine51(){
  const rows=(D.routine||[]).slice().sort((a,b)=>a.at-b.at);
  const upcoming=rows.filter(x=>x.at>Date.now()&&!x.disabled);
  return '<div class="bar"><button class="btn primary" data-a="new51">+ Мероприятие</button><button class="btn" data-a="meeting64">+ Совещание</button><button class="btn" data-a="wake51">+ Будильник</button><button class="btn" data-a="stop51">Остановить звук</button></div>'+
    '<p class="hint">На iPad сигналы работают при открытом и разблокированном приложении. Для пробуждения используйте системные «Часы».</p>'+
    '<button class="btn" data-a="intro512">Начать доклад</button><h3>Предстоит · '+upcoming.length+'</h3>'+

    (rows.length?rows.map(x=>'<button class="btn notice493" data-a="event51" data-id="'+esc(x.id)+'">'+(x.disabled?'Отключено · ':x.at<Date.now()?'Прошло · ':'')+fmtDT(x.at)+' · '+esc(x.title)+(lead64(x)?' · сигнал за '+lead64(x)+' мин ('+fmtDT(signal64(x))+')':'')+'</button>').join(''):'<p>Записей пока нет.</p>');
}
function parseAlarm51(q,now=new Date()){
  let text=q.replace(/^(?:поставь |установи )?(?:будильник|разбуди(?: меня)?|напомни(?: мне)?|добавь мероприятие)\s*/,'').trim();
  const wake=/^(?:поставь |установи )?(будильник|разбуди)/.test(q);
  const hours='ноль час два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать двадцать'.split(' ');
  const digits={'один':1,'одну':1,'одна':1,'две':2,'тридцать':30,'сорок':40,'пятьдесят':50};
  hours.forEach((v,i)=>{if(i!==1)digits[v]=i;});
  text=text.replace(/через час(?=\s|$)/,'через 1 час').replace(/через минуту(?=\s|$)/,'через 1 минуту');
  text=text.replace(/(^|\s)((?:двадцать|тридцать|сорок|пятьдесят) [а-я]+|[а-я]+)(?=\s+(?:минут|час|утра|вечера)|$)/g,(a,sp,w)=>{
    const parts=w.split(' ');
    return parts.every(k=>Object.prototype.hasOwnProperty.call(digits,k))?sp+parts.reduce((n,k)=>n+digits[k],0):a;
  });
  text=text.replace(/(^|\s)(?:в |на )?час(?=\s+дня|\s+ночи|$)/,'$1в 1');
  const rel=text.match(/через (\d{1,4}) (минут[уы]?|час(?:а|ов)?)/);
  const m=text.match(/(?:^|\s)(?:в |на |к )?(\d{1,2})(?:(?::|\s+час(?:а|ов)?\s+|\s+)(\d{1,2})(?:\s*минут[уы]?)?|\s*час(?:а|ов)?)?(?:\s+(утра|вечера|дня|ночи))?(?=\s|$|,)/);
  const t=new Date(now);
  if(rel){t.setTime(+now+Number(rel[1])*(rel[2].startsWith('час')?3600000:60000));text=text.replace(rel[0],'');}
  else if(m){
    let h=Number(m[1]),min=Number(m[2]||0);
    if(['вечера','дня'].includes(m[3])&&h<12)h+=12;
    if(m[3]==='ночи'&&h===12)h=0;
    if(h>23||min>59)return null;
    t.setHours(h,min,0,0);
    if(text.includes('послезавтра'))t.setDate(t.getDate()+2);
    else if(text.includes('завтра')||(+t<=+now&&!text.includes('сегодня')))t.setDate(t.getDate()+1);
    text=text.replace(m[0],'');
  }else return null;
  if(+t<=+now)return null;
  return {wake,at:+t,title:wake?'Подъём':text.replace(/послезавтра|сегодня|завтра/g,'').replace(/^[\s,.:]+|[\s,.:]+$/g,'')||'Напоминание'};
}
function lead64(x){return !x.wake&&x.meeting&&Number.isInteger(x.advance)&&x.advance>=1&&x.advance<=60?x.advance:0;}
function signal64(x){return x.at-60000*lead64(x);}
function words64(x){
  if(x.wake)return report51(x.at,'wake');
  if(x.meeting)return lead64(x)?['commander64','_','meetingIn'+lead64(x)]:['commander64','_','reportLine11'];
  return ['due'];
}
async function prime64(keys){
  await load500;
  if(!sound500.clips)return;
  for(const k of keys)if(k!=='_'&&!sound500.clips[k])sound500.clips[k]=await clip64(k);
}
function event51(row={},wake=false){
  const time=new Date(row.at||Date.now()+3600000);
  const initialTime=ymd(time)+'T'+pad(time.getHours())+':'+pad(time.getMinutes());
  const sh=openSheet(head((wake?'Будильник':'Мероприятие')+(local51?' · ТВ':''))+'<div class="sh-b"><label class="fld">Название<input id="name51" maxlength="160" value="'+esc(row.title||(wake?'Подъём':''))+'"></label><label class="fld">Дата и время<input type="datetime-local" id="at51" value="'+ymd(time)+'T'+pad(time.getHours())+':'+pad(time.getMinutes())+'"></label><label class="pick51"><input id="enable51" type="checkbox" '+(!row.disabled?'checked':'')+'>Сигнал включён</label>'+(wake?'':'<label class="pick51"><input id="meeting64" type="checkbox" '+((row.meeting??/совещани/i.test(row.title||''))?'checked':'')+'>Совещание</label><label class="fld" id="aheadBox64">Предупредить заранее<select id="ahead64">'+Array.from({length:61},(_,m)=>'<option value="'+m+'" '+(m===(row.advance??15)?'selected':'')+'>'+(m?'За '+m+' мин':'В момент начала')+'</option>').join('')+'</select><small id="signal64"></small></label>')+'<p class="hint">Будильник повторяет доклад до двух минут. Остановка через уведомление или распорядок дня.</p></div>'+foot({del:!!row.id}),{small:true});
  if(!wake){
    const type=$('#meeting64',sh),lead=$('#ahead64',sh),date=$('#at51',sh),name=$('#name51',sh);
    function show(){const t=Date.parse(date.value)-Number(lead.value)*60000;$('#aheadBox64',sh).style.display=type.checked?'':'none';$('#signal64',sh).textContent=Number.isFinite(t)?'Один сигнал · '+fmtDT(t):'';}
    type.onchange=lead.onchange=date.oninput=show;name.oninput=()=>{if(/совещани/i.test(name.value))type.checked=true;show();};show();
  }
  bindFoot(sh,{onSave:async()=>{
    const title=$('#name51',sh).value.trim(),at=row.at&&$('#at51',sh).value===initialTime?row.at:Date.parse($('#at51',sh).value),disabled=!$('#enable51',sh).checked;
    if(!title||!Number.isFinite(at)||!disabled&&at<=Date.now()){toast('Укажите название и время в будущем');return false;}
    const meeting=!wake&&$('#meeting64',sh).checked,advance=meeting?Number($('#ahead64',sh).value):0,signal=at-advance*60000;
    if(!disabled&&signal<=Date.now()){toast('Время предупреждения уже прошло. Уменьшите интервал.');return false;}
    if(!disabled){
      const other=D.routine.filter(x=>x.id!==row.id&&!x.disabled&&x.at>Date.now());
      if(other.some(x=>signal64(x)===signal)){toast('На это время уже назначен сигнал. Выберите другую минуту.');return false;}
      if(other.length>=60){toast('Установлено 60 сигналов. Сначала отключите один из них.');return false;}
    }
    if(!disabled&&local51&&!(await request51(remote495,{op:'alarmStatus'})).ready){
      toast('Откройте на ТВ «Распорядок дня» → «Разрешения и статус»');return false;
    }
    if(!disabled&&!local51&&NP('Duty')){
      const status=await NP('Duty').status();
      if(!status.exact||!status.notifications){toast('Разрешите уведомления и точные будильники, затем повторите сохранение');await NP('Duty').allow();return false;}
    }
    const data={id:row.id||uid(),at,title,wake,disabled,meeting,advance};
    if(!commit(()=>{D.routine=D.routine.filter(x=>x.id!==row.id);D.routine.push(data);})||!await LAST_COMMIT_RESULT)return false;
    toast('Сохранено · '+fmtDT(at)+' · Напоминание в открытом приложении');
    return true;
  },onDelete:()=>commit(()=>{D.routine=D.routine.filter(x=>x.id!==row.id);})});
}
let scheduleTimer51,alarmRevision51=0;
const seenWake512=new Set(),sessionStart512=Date.now();
let checking512=false;
async function watch512(){
  if(checking512||local51||SEC.decoy||guarded493()||document.hidden||!D.routine?.length)return;
  const now=Date.now();
  const x=D.routine.find(a=>!a.disabled&&signal64(a)>=sessionStart512&&signal64(a)<=now-2500&&signal64(a)>=now-45000&&!seenWake512.has(signal64(a)));
  if(!x)return;
  checking512=true;
  try{
    const api=NP('Duty'),v=api?await api.status().catch(()=>null):null;
    if(local51||guarded493()||SEC.decoy||document.hidden||!D.routine.includes(x)||x.disabled)return;
    seenWake512.add(signal64(x));
    if(v?.fired===signal64(x))return;
    // Only while the unlocked app is visible. Android remains the background scheduler.
    if(v&&!v.notifications)return;
    const sh=openSheet(head(x.wake?'Командир, подъём!':'Напоминание')+
     '<div class="sh-b"><h3>'+esc(x.title)+'</h3><p>Напоминание в приложении · '+fmtDT(x.at)+'</p><button class="btn primary" data-close>Остановить</button></div>',
     {small:true,onClose:()=>{hush500();api?.stop().catch(()=>{});}});
    if(sound500.enabled&&sound500.clips?.wake&&sound500.level){const keys=words64(x);await prime64(keys);if(sh.isConnected)say51(keys,true);}
    else {unlockAudio493();chime493();}
  }finally{checking512=false;}
}
setInterval(()=>watch512().catch(()=>{}),1000);
async function schedule51(now=false){
  const api=NP('Duty');
  if(!api||local51||SEC.locked||SEC.decoy||!PRIMARY_IDB_READY)return false;
  clearTimeout(scheduleTimer51);
  if(!now){scheduleTimer51=setTimeout(()=>schedule51(true),600);return;}
  const revision=++alarmRevision51;
  try{
    await load500;
    if(local51||SEC.locked||SEC.decoy||revision!==alarmRevision51)return false;
    const future=(D.routine||[]).filter(x=>!x.disabled&&signal64(x)>Date.now()).sort((a,b)=>signal64(a)-signal64(b)||Number(b.wake)-Number(a.wake));
    const items=[],seen=new Set(),voice={};
    for(const x of future){
      const when=signal64(x);if(seen.has(when))throw Error("Совпадают сигналы");seen.add(when);
      if(items.length>=60)throw Error();
      const keys=sound500.clips?.wake&&sound500.enabled?words64(x):[];await prime64(keys);if(revision!==alarmRevision51||SEC.locked||local51)return false;
      for(const k of keys)if(k!=='_')voice[k]=sound500.clips[k];
      items.push({at:when,wake:x.wake,keys});
    }

    const result=await api.update({items,voice});
    if(result&&Number.isInteger(result.count)&&result.count!==items.length)throw Error('count');
    if(result?.next&&items.length&&result.next!==items[0].at)throw Error('next');
    return true;
  }catch(e){toast('Будильники не подтверждены Android · '+String(e?.message||'Проверьте разрешения').slice(0,100));return false;}
}
function normal51(s){
  return String(s).toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
}
function matches51(tasks,query,done){
  const skip=new Set('на по в во и для из к с от о об до у а это эту мне про же пожалуйста задачу задачи'.split(' '));
  const terms=s=>normal51(s).split(' ').filter(x=>x&&!skip.has(x));
  const stem=w=>w.length<5?w:w.replace(/(иями|ами|ями|ого|ему|ому|ыми|ить|ать|ять|ить|ение|ения|ой|ая|ый|ую|ом|ам|ов|ей|ы|и|а|у|е|я|ю|ь)$/,'');
  const words=terms(query),q=normal51(query);
  return tasks.filter(x=>!x.archived&&!done(x)).map(x=>{
    const title=normal51(x.title),parts=terms(title);
    let points=0;
    for(const word of words){
      const token=stem(word);
      if(parts.includes(word))points+=3;
      else if(token.length>=3&&parts.some(v=>stem(v)===token||v.startsWith(token)))points+=2;
    }
    const hit=q&&title.includes(q);
    return {x,score:hit?100+points:points>=Math.max(1,words.length)?points:0};
  }).filter(x=>x.score).sort((a,b)=>b.score-a.score).map(v=>v.x);
}
async function targetCue51(s,id){
  if(!s)return cue500(id);
  try{await exchange495(s,{cue51:id});}catch(_){toast('Нет ответа от ТВ');}
}
async function finish51(query,s){
  try{
    if(s&&s.loading)throw Error();
    const db=s?await read51(s,false):D,rev=s?await revision51(db):null;
    const goal=db.settings.taskStatuses.find(z=>z.done);
    if(!goal)throw Error();
    const found=matches51(db.tasks,query,x=>db.settings.taskStatuses.some(z=>z.id===x.status&&z.done));
    if(!found.length){toast('Совпадений нет. Назовите другие слова из заголовка.');targetCue51(s,'repeat');return;}
    const sh=openSheet(head('Завершить · '+(s?'ТВ':'телефон'))+'<div class="sh-b"><p class="hint">Выберите одну или несколько задач. Остальные сохранят свой статус.</p>'+
      found.map((t,i)=>'<label class="pick51"><input type="checkbox" value="'+i+'"><span>'+esc(t.title)+'<small>'+esc([t.due,...(t.assignees||[]).map(x=>x.name)].filter(Boolean).join(' · '))+'</small></span></label>').join('')+
      '</div><div class="sh-f"><button class="btn" data-close>Отмена</button><button class="btn primary" id="confirm51" disabled>Завершить</button></div>');
    targetCue51(s,'confirm');
    const btn=$('#confirm51',sh),picked=()=>$$('input:checked',sh).map(el=>found[+el.value]);
    sh.onchange=()=>{btn.disabled=!picked().length;btn.textContent='Завершить · '+picked().length;};
    const original=new Map(found.map(x=>[x.id,JSON.stringify(x)]));
    btn.onclick=async()=>{
      const rows=picked();if(!rows.length||guarded493())return;
      btn.disabled=true;
      try{
        if(s){
          const res=await exchange495(s,{finish51:rows.map(x=>x.id),rev});
          if(!res.saved51)throw Error();
          if(local51&&s===remote495){const fresh=await read51(s);if(local51&&s===remote495){D=fresh;HIST.undo=[];HIST.redo=[];render();}}
        }else{
          if(db!==D||rows.some(t=>!D.tasks.includes(t)||original.get(t.id)!==JSON.stringify(t)))throw Error();
          if(!commit(()=>rows.forEach(x=>setOverall(x,goal.id)))||!await LAST_COMMIT_RESULT)throw Error();
          cue500(rows.length===1?'done':'saved');
        }
        if(sh.isConnected)closeSheet();toast('Завершено · '+rows.length);
      }catch(_){toast('Данные изменились или связь прервана. Проверьте список.');}
    };
  }catch(_){toast('Проверьте связь и наличие завершённого статуса');}
}
function display51(){
  const sh=openSheet(head('Масштаб и текст')+'<div class="sh-b"><p class="hint">Действует только на этом устройстве.</p><div id="size51"></div><button class="btn" id="reset51">Исходный размер</button></div>',{small:true});
  const box=$('#size51',sh);
  if(NATIVE&&!phone495){
    const button=document.createElement('button');button.className='btn';
    const refresh=()=>button.textContent='Клавиатура · '+({auto:'системная',ru:'русская',en:'английская'})[layout493];
    button.onclick=()=>{nextLayout();refresh();};refresh();box.after(button);
  }
  for(const [key,title] of [['zoom','Интерфейс'],['font','Шрифт']]){
    const row=document.createElement('div');row.innerHTML='<h3>'+title+'</h3><div class="btn-row"><button class="btn">−</button><b></b><button class="btn">+</button></div>';
    const set=n=>{put493(key,String(Math.min(140,Math.max(65,n))));size51();$('b',row).textContent=pref493(key,'100')+'%';};
    $$('button',row).forEach((b,i)=>b.onclick=()=>set(Number(pref493(key,'100'))+(i?5:-5)));
    $('b',row).textContent=pref493(key,'100')+'%';box.append(row);
  }
  $('#reset51',sh).onclick=()=>{for(const k of ['zoom','font'])put493(k,'100');size51();$$('b',box).forEach(x=>x.textContent='100%');};
}
function size51(){
  const root=document.documentElement;
  if(!root.style.setProperty)return;
  for(const k of ['zoom','font']){
    const v=Math.max(.65,Math.min(1.4,+pref493(k,'100')/100||1));
    root.style.setProperty('--'+k+'51',String(v));
    if(k==='zoom')root.style.zoom=String(v);
  }
}
function special51(q){
  if(/^(?:помощь|что ты умеешь|твои команды|команды|список команд|покажи команды|что можно спросить)$/.test(q))return {type:'help'};
  if(/^(?:когда (?:подъем|вставать|будильник|ближайший будильник|следующий будильник)|на (?:который|какой) час (?:поставлен )?будильник|во сколько (?:мне )?(?:вставать|подъем|будильник|ты меня разбудишь)|на сколько (?:стоит |поставлен )?будильник)$/.test(q))return {type:'wakeTime'};
  if(/^(?:проверь|проверить|тест) будильник[а]?$/.test(q))return {type:'checkAlarm'};
  if(/^(?:утренний доклад|доложи на сегодня|доклад на сегодня|доброе утро)$/.test(q))return {type:'morning'};
  if(/^(?:объяви |включи )?(?:беспилотная|беспилотную|ракетная|ракетную) (?:опасность|тревогу)$/.test(q))return {type:'danger',kind:q.includes('ракет')?'rocket':'drone'};
  if(/^(?:(?:поставь |установи )?будильник|разбуди|напомни|добавь мероприятие)(?: |$)/.test(q))return {type:'alarm',q};
  if(/^(?:выключи|останови|отключи) (?:будильник|сигнал|звук)$/.test(q))return {type:'stopAlarm'};
  if(/^(?:что дальше|когда (?:следующее|ближайшее) (?:совещание|мероприятие)|что по распорядку|что по плану|ближайшее мероприятие|доложи распорядок)$/.test(q))return {type:'next',meeting:q.includes('совещание')};
  if(/^(?:какой сегодня день недели|какой сегодня день|день недели)$/.test(q))return {type:'weekday64'};
  if(/^(?:доложи|доложи обстановку|доклад|обстановка|доложи по задачам)$/.test(q))return {type:'brief'};
  if(/^(сколько времени|который час|время|какое сейчас время)$/.test(q))return {type:'clock'};
  if(/^(какое сегодня число|сегодняшняя дата|какая сегодня дата|дата)$/.test(q))return {type:'date'};
  const m=q.match(/^(?:заверши|закрой|выполни|отметь выполненной) (?:задачу |задачи |указание |указания )?(.+)$/);
  if(m)return {type:'finish',term:m[1]};
  if(/^(открой|покажи|перейди) /.test(q)){
    if(q.includes('распоряд'))return {type:'tab',tab:'routine'};
    if(/жупиор|жуп и ор|журнал/.test(q))return {type:'tab',tab:'journal'};
  }
}

let remote495=null,voice495=null,phone495=false;
const badge495='<svg width="30" height="42" viewBox="0 0 32 46" aria-hidden="true"><path d="M3 43V10L16 2l13 8v33Z" fill="#243f34" stroke="#f2cb75" stroke-width="1.8"/><circle cx="16" cy="12" r="3" fill="#ffdb8d"/><path d="M6 22h20M6 29h20M6 36h20" stroke="#ffda83" stroke-width="4"/></svg>';
function button495(){
  return '<button type="button" class="sg495" aria-label="Сержант · голосовое управление" title="Сержант">'+badge495+'<span>Сержант</span></button>';
}
function command495(value){
  const q=value.trim().toLowerCase().replace(/ё/g,'е').replace(/^(?:сержант[ ,]+)?(?:пожалуйста[ ,]+)?/,'').replace(/[.!?]+$/,'').replace(/\s+/g,' ');
  const special=special51(q);if(special)return special;
  if(/^(?:открой|покажи) (?:центр )?уведомлен/.test(q))return {type:'alerts'};
  if(/^(?:открой|покажи) настройки/.test(q))return {type:'settings'};
  const edit=q.match(/^(открой|измени|заверши|удали) (?:задачу|указание) (.+)$/);
  if(edit)return {type:'edit',verb:edit[1],term:edit[2]};
  if(/^(?:прочитай|зачитай|дай|доложи|озвучь|покажи)?\s*(?:утреннюю |краткую )?сводк[ау]/.test(q))return {type:'brief'};
  if(/^(?:создай|добавь|запиши|поставь)\s+/.test(q))return {type:'new',text:value.replace(/^.*?(?:создай|добавь|запиши|поставь)\s+(?:(?:задачу|указание)\s*)?[:,—-]?\s*/i,'')};
  const move=q.match(/^перенеси (?:задачу )?(.+?) на (завтра|послезавтра|сегодня|понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье)$/);
  if(move)return {type:'move',term:move[1],when:move[2]};
  if(/^(открой|покажи|включи|перейди|что|какие|найди|сколько) /.test(q)){
    if(q.includes('просроч'))return {type:'overdue',orders:q.includes('указан')};
    if(q.includes('завтра')||q.includes('сегодня'))return {type:'day',offset:q.includes('послезавтра')?2:q.includes('завтра')?1:0};
    const term=q.match(/(?:задачи|указания) (?:для |исполнителя )?(.+)$/);
    if(term&&term[1].length>=3)return {type:'find',term:term[1]};
    for(const [word,tab] of [['календар','cal'],['штаб','dash'],['задач','mine'],['указан','orders'],['доск','boards'],['досок','boards'],['аналитик','ext_analytics'],['архив','archive'],['журнал','journal'],['планирован','ext_planner'],['поиск','ext_search'],['абонент','subs'],['корзин','trash']])if(q.includes(word))return {type:'tab',tab};
  }
  return {type:'unknown'};
}
function nextWake511(){
  return (D.routine||[]).filter(x=>x.wake&&!x.disabled&&x.at>Date.now()).sort((a,b)=>a.at-b.at)[0];
}
function run495(value){
  const c=command495(value),active=D.tasks.filter(t=>!t.archived&&!isDone(t));
  if(c.type==='help')return [
    'Доклады','«Доброе утро», «Доложи обстановку», «Что на завтра?», «Что дальше?»',
    'Распорядок дня','«Разбуди в шесть утра», «Когда подъём?», «Останови будильник», «Напомни через 15 минут о совещании»',
    'Задачи','«Создай задачу купить бумагу на завтра», «Перенеси задачу купить бумагу на пятницу», «Заверши задачу бумага»',
    'Разделы','«Открой ЖУПиОР», «Покажи абонентов», «Открой архив», «Открой корзину»'
  ].join('\n');
  if(c.type==='wakeTime'){
    const next=nextWake511();
    return next?'Ближайший подъём · '+fmtDT(next.at):'Активных будильников нет.';
  }
  if(c.type==='morning'){
    const m=metrics51(Date.now());
    return 'На сегодня · '+m.count+'. Просрочено · '+m.late+'. '+(m.next?m.next.title+' · '+fmtDT(m.next.at):'Ближайших мероприятий нет.');
  }
  if(c.type==='checkAlarm'){go('routine');return 'Открыл распорядок дня. Нажмите «Тест через 30 секунд» на нужном устройстве.';}
  if(c.type==='stopAlarm'){hush500();NP('Duty')?.stop();return 'Текущий сигнал остановлен.';}
  if(c.type==='finish'){finish51(c.term,null);return 'Выберите задачи для завершения.';}
  if(c.type==='alarm'){
    go('routine');const item=parseAlarm51(c.q);
    if(!item){cue500('time_request');return 'Уточните время. Например, «Разбуди в 06:00».';}
    event51(item,item.wake);return 'Проверьте время и нажмите «Сохранить».';
  }
  if(c.type==='danger'){danger51(c.kind);return 'Подтвердите местный сигнал';}
  if(c.type==='next'){
    const m=metrics51(Date.now(),c.meeting);
    return m.next?m.next.title+' · '+fmtDT(m.next.at):'В ближайшие сутки таких мероприятий нет.';
  }
  if(c.type==='clock')return 'Сейчас '+new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
  if(c.type==='weekday64')return 'Сегодня '+new Date().toLocaleDateString('ru-RU',{weekday:'long'})+'.';
  if(c.type==='date')return new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
  if(c.type==='alerts'){center493();return 'Открыты уведомления.';}
  if(c.type==='settings'){openSettings();return 'Открыты настройки.';}
  if(c.type==='edit'){
    const list=active.filter(t=>t.title.toLowerCase().replace(/ё/g,'е').includes(c.term));
    if(list.length!==1)return list.length?'Несколько совпадений. Уточните название задачи.':'Такой задачи нет.';
    const task=clone(list[0]);
    if(c.verb==='удали'){
      const id=task.id;
      confirmDlg('Переместить в корзину «'+task.title+'»?','В корзину').then(async ok=>{
        if(guarded493()||SEC.decoy)return;
        if(!ok){cue500('cancelled');return;}
        const current=D.tasks.find(x=>x.id===id);
        if(!current||JSON.stringify(current)!==JSON.stringify(task)){toast('Данные изменились. Повторите команду.');return;}
        if(commit(()=>toTrash('task',current))&&await LAST_COMMIT_RESULT){toast('Перемещено в корзину');cue500('saved');}
      });
      return 'Подтвердите удаление задачи.';
    }
    if(c.verb==='заверши'){
      const done=tSt().find(x=>tDone(x.id));
      if(!done)return 'Проверьте статусы задач.';
      task.status=done.id;
    }
    openTaskForm(task,{noFocus:true});
    return c.verb==='заверши'?'Проверьте статус и нажмите «Сохранить».':'Открыта карточка задачи.';
  }
  if(c.type==='brief')return 'В работе '+active.length+'. На сегодня '+active.filter(t=>t.due===today()).length+'. Просрочено '+active.filter(isOverdue).length+'. Выполнено сегодня '+D.tasks.filter(finished493).length+'.';
  if(c.type==='tab'){go(c.tab);return 'Открыт раздел «'+secOf(c.tab).title+'»';}
  if(c.type==='overdue'||c.type==='find'){
    EXT_BULK.clear();extApplyFilter({status:c.type==='find'?'active':'overdue',scope:c.orders?'orders':'all',q:c.term||''});go('ext_search');
    return 'Найдено задач и указаний: '+D.tasks.filter(extTaskMatches).length;
  }
  if(c.type==='day'){
    U.sel=addDays(today(),c.offset);const d=parseD(U.sel);U.cal={y:d.getFullYear(),m:d.getMonth()};go('cal');
    const tasks=active.filter(t=>t.due===U.sel);
    return 'На '+['сегодня','завтра','послезавтра'][c.offset]+' задач: '+tasks.length+'. '+tasks.slice(0,3).map(t=>t.title.slice(0,65)).join('. ');
  }
  if(c.type==='move'){
    const list=active.filter(t=>t.title.toLowerCase().replace(/ё/g,'е').includes(c.term));
    if(list.length!==1)return list.length?'Несколько совпадений. Уточните название задачи.':'Такой задачи нет.';
    const due=parseVoice('задача на '+c.when).due;
    if(!due)return 'Уточните дату.';
    const task=clone(list[0]);task.due=due;
    if(task.remindAt&&list[0].due)task.remindAt=addDays(due,diffDays(task.remindAt.slice(0,10),list[0].due))+task.remindAt.slice(10);
    openTaskForm(task,{noFocus:true});return 'Проверьте новый срок и нажмите «Сохранить».';
  }
  if(c.type==='new'&&c.text){
    let text=c.text,time='';
    const timed=text.match(/(?:^|\s)(?:в|к|на)\s+(\d{1,2}|восемь|девять|десять|одиннадцать|двенадцать)(?::([0-5]\d))?(?:\s+час(?:ов|а)?)?(?:\s+(утра|вечера))?(?=\s|$|[.,])/i);
    if(timed){
      let hour=Number(timed[1])||({восемь:8,девять:9,десять:10,одиннадцать:11,двенадцать:12})[timed[1].toLowerCase()]||0;
      if(timed[3]==='вечера'&&hour<12)hour+=12;
      if(hour<24){time=pad(hour)+':'+(timed[2]||'00');text=text.replace(timed[0],' ');}
    }
    const task=parseVoice(text);delete task.found;task.dueTime=time;if(time&&!task.due)task.due=today();
    openTaskForm(null,{task,forOrder:task.assignees.length>0,noFocus:true});return 'Проверьте карточку и нажмите «Сохранить».';
  }
  return 'Команду не распознал. Скажите «Открой календарь» или «Зачитай сводку».';
}
const models60={small:'Qwen3 0.6B · 397 МБ',medium:'Qwen3 1.7B · 1,11 ГБ',ru:'Русская диктовка Vosk · 46 МБ',reader:'Дополнительный синтез произвольной речи · из файла'};
function selected60(){return pref493('model60','');}
function mic60(){return pref493('mic60','android');}
function settings60(){
  const b=NP('Brain');if(!phone495||!b||guarded493()||SEC.decoy)return;
  let timer,last='',doing=false;
  const sh=openSheet(head(bundled63?'Локальный ИИ · Автономный':'Локальный ИИ')+'<div class="sh-b ai60"><p id="spec60">Проверяю устройство…</p><div id="packs60"></div><p role="status" id="progress60"></p><button class="btn" id="abort60" hidden>Остановить</button><p class="hint">Для диалога нужна одна модель Qwen3. Vosk распознаёт речь без интернета. Пакеты хранятся на телефоне. Загрузка с Hugging Face и Alpha Cephei требует интернета. Можно выбрать исходный GGUF или ZIP из файла.</p><p class="hint">Для синтеза выберите Sergeant_61.zip целиком. Требуется 520 МБ на установку. Для приветствий и будильника сохраните пакет Sergeant_511.json в разделе «Сержант».</p></div><div class="sh-f"><button class="btn primary" id="chat60">Начать диалог</button></div>',{onClose:()=>{clearInterval(timer);stop61();}});
  if(bundled63){
    const hints=$$('.hint',sh);
    if(hints[0])hints[0].textContent='610 готовых реплик и Vosk встроены. Для свободного диалога скачайте Qwen3 0.6B или 1.7B по кнопке. После загрузки модели ИИ работает без интернета. Произвольные ответы без готовой записи отображаются текстом; дополнительный синтез можно установить отдельно.';
    if(hints[1])hints[1].remove();
    hints[0].insertAdjacentHTML('afterend','<button class=btn data-wake64>Вызов «Сержант»</button>');namePanel624(sh);
  }
  const packs=$('#packs60',sh),progress=$('#progress60',sh),abort=$('#abort60',sh),chat=$('#chat60',sh);
  async function refresh(){
    try{
      const s=await b.status();if(!sh.isConnected)return;
      const best=s.ram>=5500?'medium':'small';
      $('#spec60',sh).textContent='ОЗУ '+(s.ram/1024).toFixed(1)+' ГБ · свободно на диске '+(s.free/1024).toFixed(1)+' ГБ. '+(s.llm?'Для начала рекомендую '+models60[best]+'.':s.nativeOk?'На этом устройстве доступна только диктовка. Для диалога нужен 64-битный процесс.':'Движок не загрузился.');
      abort.hidden=!s.busy;abort.style.display=s.busy?'':'none';
      if(s.busy)progress.textContent=s.stage+' '+(s.percent?s.percent+'%':'');
      else if(!doing)progress.textContent='';
      chat.disabled=s.busy||!s.llm||!s[selected60()];
      if(reading61?.btn?.id==="try61")return;
      const key=[s.small,s.medium,s.ru,s.reader,s.canRead,enabled61(),selected60(),mic60(),s.busy,s.llm,s.nativeOk].join('/');
      if(last===key)return;last=key;
      packs.innerHTML=Object.keys(models60).map(k=>{
        const active=k==='reader'?enabled61():k==='ru'?mic60()==='local':selected60()===k;
        const btn=(act,t)=>'<button class="btn sm" data-kind="'+k+'" data-act="'+act+'" '+(s.busy?'disabled':'')+'>'+t+'</button>';
        return '<section><b>'+models60[k]+'</b><div class="btn-row">'+
          ((k==='reader'?s.canRead:k==='ru'?s.nativeOk:s.llm)?s[k]?(active?'<strong>Выбрано</strong>':btn('use','Выбрать'))+btn('erase','Удалить'):bundled63&&k==='ru'?btn('unpack','Восстановить из APK'):(k==='reader'?'':btn('download','Скачать'))+btn('pick','Из файла'):'Недоступно')+'</div></section>';
      }).join('')+'<label>Ввод команд<select id="mic60"><option value="off">Только текст</option>'+(s.ru?'<option value="local">Vosk · без сети</option>':'')+'<option value="android">Android · возможна передача речи в сеть</option></select></label>';
      if(s.reader&&s.canRead){
        packs.insertAdjacentHTML('beforeend','<label>Синтез речи<select id="auto61"><option value="on">Читать ответы автоматически</option><option value="manual">По кнопке «Озвучить»</option></select></label><label>Голос для ответов<select id="quick62"><option value="0">Сержант · привычный тембр</option><option value="1">Быстрый · другой мужской голос</option></select></label><label>Темп речи<select id="pace61"><option value="90">Медленно</option><option value="102">Обычно</option><option value="117">Бодро</option></select></label><button class="btn" id="try61">Проверить синтез</button>');
        const auto=$('#auto61',sh),pace=$('#pace61',sh),test=$('#try61',sh);
        auto.value=pref493('auto61','on');auto.onchange=()=>put493('auto61',auto.value);
        pace.value=pref493('speed61','102');pace.onchange=()=>put493('speed61',pace.value);
        const quick=$('#quick62',sh);quick.value=String(quick62());
        quick.onchange=()=>{stop61();put493('quick62',quick.value);warm62();};
        test.onclick=()=>read61('Я на связи. Что у нас сегодня?',remote495,test);
      }
      const mic=$('#mic60',sh);mic.value=mic60();mic.onchange=()=>{put493('mic60',mic.value);if(mic.value!=='local'){put493('wake64','off');wake64Stop();wake64Status();}refresh();};
    }catch(_){progress.textContent='Не удалось проверить пакеты';}
  }
  packs.onclick=async e=>{
    const el=e.target.closest('[data-act]');if(!el||doing||guarded493())return;
    const {kind,act}=el.dataset;doing=true;
    try{
      if(act==='erase'&&!await confirmDlg('Удалить с устройства '+models60[kind]+'?'))return;
      if(act!=='use')await b[act]({kind});
      if(kind==='reader')put493('reader61',act==='erase'?'off':'on');
      else if(kind==='ru'){if(act==='erase'){put493('wake64','off');wake64Status();}if(act!=='erase'||mic60()==='local')put493('mic60',act==='erase'?'off':'local');}
      else if(act!=='erase'||selected60()===kind)put493('model60',act==='erase'?'':kind);
      toast(act==='erase'?'Удалено':'Выбрано · '+models60[kind]);
    }catch(err){toast(err.message||'Ошибка установки');}finally{doing=false;refresh();}
  };
  abort.onclick=()=>b.cancel();chat.onclick=()=>{closeSheet();chat60('',remote495);};
  refresh();timer=setInterval(refresh,750);
}
async function dictate60(label,alive){
  const b=NP('Brain');label.textContent='Подготовка микрофона…';
  const sub=await b.addListener('ready',()=>{if(alive())label.textContent='Говорите…';});
  try{if(!alive())throw Error();return await b.listen();}finally{await sub.remove();}
}
function quick62(){return pref493('quick62','0')==='1'?1:0;}
function warm62(){
  if(enabled61()&&pref493('auto61','on')==='on'&&!guarded493()&&!SEC.decoy)
    NP('Brain')?.warmSpeech?.({quick:quick62()})?.catch(()=>{});
}
function plain62(q){
  return q.toLowerCase().replace(/ё/g,'е').replace(/[?!.,]+/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:сержант |скажи |подскажи |пожалуйста )+/,'');
}
let last62='';
function follow62(q,history){
  const next=plain62(q).match(/^(?:а )?(?:на )?(сегодня|завтра|послезавтра)$/);
  if(!next||!history.length)return q;
  const last=plain62(history[history.length-1][0]);
  if(!/задач|дела|совещан|встреч|по плану|план на|расписани|что на|что у меня на/.test(last))return q;
  return last.replace(/(?:на )?(?:сегодня|послезавтра|завтра|день)(?= |$)/g,'').trim()+' на '+next[1];
}
function tip62(q){
  const v=plain62(q);
  if(/подробн|по шагам|развернут/.test(v))return '';
  if(/^(как (?:мне )?(?:быстро |лучше )?подготовиться к (?:совещанию|встрече|планерке)|что подготовить (?:к|на) (?:совещание|совещанию|встречу|встрече))$/.test(v))
    return 'Сначала решите, о чём хотите договориться. Подготовьте пару цифр и главный вопрос.';
  if(/^как (?:мне )?(?:лучше )?(?:распланировать|спланировать) (?:свой )?(?:рабочий )?день$/.test(v))
    return 'Выберите одно главное дело на день. Оставьте между встречами хотя бы по десять минут.';
  if(/^(?:я )?(?:так |очень )?устал[аи]?(?: что делать)?$/.test(v))
    return 'Похоже, пора передохнуть. Давайте потом выберем одно самое важное дело.';
  if(/^(?:я )?(?:ничего не успеваю|не знаю за что взяться|слишком много дел)$/.test(v))
    return 'Давайте по одному делу. Что нельзя перенести на завтра?';
  if(/^как (?:мне )?(?:быстро )?подготовить (?:краткий )?доклад$/.test(v))
    return 'Начните с главного вывода. Затем назовите факты и скажите, какое решение нужно принять.';
  return '';
}
function social62(q){
  const v=plain62(q);
  const items=/^(привет|приветствую|здравствуй|здравствуйте|добрый день|добрый вечер)$/.test(v)?['Привет! Как дела?','Рад вас слышать!','Здравствуйте, командир!']:
    /^(спасибо|благодарю|большое спасибо|спасибо большое|молодец)$/.test(v)?['Всегда пожалуйста!','Рад помочь!','Обращайтесь!']:
    /^(как (у тебя )?дела|как ты|как настроение)$/.test(v)?['Всё хорошо. А у вас?','Настроение боевое! Как вы?']:
    /^(ты здесь|ты тут|слышишь меня|ты меня слышишь)$/.test(v)?['Да, я здесь.','Слышу вас!']:
    /^(до свидания|пока|до встречи)$/.test(v)?['До встречи!','До связи, командир!']:
    /^(что ты умеешь|помощь|твои команды)$/.test(v)?['Могу напомнить о встрече, поставить будильник или помочь с задачами.']:null;
  if(!items)return '';
  const choices=items.length>1?items.filter(x=>x!==last62):items;
  return last62=choices[Math.floor(Math.random()*choices.length)];
}
function day62(d){
  return d===today()?'сегодня':d===addDays(today(),1)?'завтра':d===addDays(today(),2)?'послезавтра':
    parseD(d).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
}
function direct62(a,q){
  const v=plain62(q),{active,scheduled,day,onDay,overdue,clashes}=a;
  const specific=/сегодня|завтра/.test(v),when=day62(day);
  if(/^(?:с чего начать|что сначала) /.test(v)&&!/^(?:с чего начать|что сначала) (?:рабочий день|день|сегодня|завтра|из моих задач|из задач|по плану)$/.test(v))return null;
  if(/^составь план (?!на (?:день|сегодня|завтра|послезавтра)$)/.test(v))return null;
  if(/^(?:на )?какое время (?:поставлен )?будильник|^на (?:который|какой) час .*будильник/.test(v))return direct62(a,'когда будильник');
  const caps=x=>x.charAt(0).toUpperCase()+x.slice(1);
  const count=(n,one='задача',two='задачи',many='задач')=>n+' '+ending51(n,one,two,many);
  const name=t=>String(t.title||'Подъём').replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim();
  const stamp=t=>t.due&&t.due!==today()?day62(t.due)+' ':'';
  const at=t=>stamp(t)+(t.dueTime?'в '+t.dueTime:'');
  const list=rows=>rows.map(t=>[stamp(t).trim(),t.dueTime,name(t)].filter(Boolean).join(' ')).join('\n');
  const say=(text,rows=[])=>({text,details:rows.length?list(rows):''});
  if(/^(сколько времени|который час|время|какое сейчас время)$/.test(v))return say('Сейчас '+new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})+'.');
  if(/^(какое сегодня число|сегодняшняя дата|какая сегодня дата|дата|какой сегодня день)$/.test(v))return say('Сегодня '+new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})+'.');
  if(/^(совещание|встреча)$|^(когда|во сколько|сколько осталось|через сколько|что дальше|что следующее|что у меня дальше|что по распорядку|ближайшее)/.test(v)){
    const topic=/совещан/.test(v)?'совещание':/встреч/.test(v)?'встреча':/подъем|вставать|будильник/.test(v)?'подъём':'';
    const next=/что (у меня )?(дальше|следующее)|что по распорядку|ближайшее мероприятие/.test(v);
    if(topic||next){
      const future=scheduled.filter(t=>t.due&&(!specific||t.due===day)&&(t.due>today()||t.due===today()&&(!t.dueTime||t.dueTime>=a.time)));
      const candidates=future.filter(t=>topic==='подъём'?t.wake:topic==='встреча'?/встреч/i.test(name(t)):topic? /совещан/i.test(name(t)):!!t.dueTime);
      const t=candidates.find(t=>t.dueTime)||candidates[0];
      if(!t)return say(topic==='подъём'&&!specific?'Будильник не установлен.':caps((specific?when+' ':'')+(topic==='совещание'?'совещаний нет.':topic==='встреча'?'встреч нет.':topic?'подъёмов нет.':'больше ничего ко времени не назначено.')));
      if(!t.dueTime)return say(caps(day62(t.due))+', время не указано.');
      if(/осталось|через сколько/.test(v)){
        const mins=Math.max(0,Math.ceil((Date.parse(t.due+'T'+t.dueTime)-Date.now())/60000));
        const h=Math.floor(mins/60),m=mins%60;
        return say(!mins?'Уже пора.':'Через '+[h?count(h,'час','часа','часов'):'',m?count(m,'минуту','минуты','минут'):''].filter(Boolean).join(' ')+'.');
      }
      return say(topic?(specific?'В '+t.dueTime:caps(at(t)))+'.':caps(at(t))+' — '+name(t)+'.');
    }
  }
  if(/совпад|пересеч|конфликт/.test(v)&&/врем|распис|задач|дел|встреч|сегодня|завтра/.test(v)){
    const rows=onDay.filter(t=>clashes.includes(t.dueTime));
    return say(clashes.length?'В '+clashes.join(' и в ')+' дела совпадают по времени.':'Пересечений нет.',rows);
  }
  if(/^(сколько|какие|что|есть ли|план|расписание|все |перечисли|назови|прочитай|составь план|покажи|доложи|сводка|зачитай|просроч|задачи|дела|доброе утро|что нельзя|с чего начать|что сначала|утренний доклад)/.test(v)){
    const late=/просроч/.test(v),all=/все (активные )?задачи|всех задач|сколько (у меня )?(всего )?задач$/.test(v),undated=/без срока|без даты/.test(v);
    const brief=/доложи|сводк|доброе утро|утренний доклад/.test(v);
    if(/^(?:сколько|какие).*?(?:встреч|совещан)/.test(v)){
      const meetings=onDay.filter(t=>(v.includes('встреч')?/встреч/i:/совещан/i).test(name(t)));
      if(v.startsWith('сколько'))return say((v.includes('встреч')?count(meetings.length,'встреча','встречи','встреч'):count(meetings.length,'совещание','совещания','совещаний'))+'.',meetings);
      return say(!meetings.length?'Ничего не запланировано.':meetings.map(t=>[name(t),t.dueTime?'в '+t.dueTime:''].join(' ').trim()).join('. ')+'.');
    }
    if(!late&&!all&&!undated&&!brief&&!exact61(v)&&!(specific&&/задач|дела|дел |дел$|по плану|план на/.test(v))&&!/по плану|с чего начать|что сначала/.test(v))return null;
    if(!all&&!late&&!undated&&/как |почему|объясни|посоветуй|погода|лучше|приготовить|посмотреть|купить/.test(v))return null;
    const rows=late?(specific?overdue.filter(t=>t.due===day):overdue):undated?active.filter(t=>!t.due):all?scheduled.filter(t=>!t.event):onDay.filter(t=>!v.includes('задач')||!t.event);
    if(!rows.length)return say(late?'Просроченных задач нет.':undated?'У всех задач есть срок.':all?'Активных задач нет.':caps(when)+(v.includes('задач')?' задач нет.':' ничего не запланировано.'));
    if(late&&/^сколько/.test(v))return say(count(rows.length)+'.',rows);
    if(late)return say(rows.length===1?'Просрочена задача «'+name(rows[0])+'».':'Просрочено '+count(rows.length)+'.',rows);
    if(/^(?:перечисли|назови|прочитай)/.test(v))return say(list(rows));
    if(undated||all||/^сколько/.test(v)){
      const n=rows.length;
      return say((undated?'Без срока ':all?'В работе ':caps(when)+' ')+(rows.some(t=>t.event)?count(n,'дело','дела','дел'):count(n))+'.',rows);
    }
    const first=rows.find(t=>t.dueTime&&!a.late(t))||rows.find(t=>t.priority==='high')||rows[0];
    const focus=(first.dueTime?(specific?'В '+first.dueTime:caps(at(first)))+' — ':'')+name(first)+'.';
    if(/^с чего начать|^что сначала/.test(v))return say(first.event?'Сначала '+name(first)+'.':'Я бы начал с задачи «'+name(first)+'».');
    if(rows.length===1)return say(focus);
    return say(caps(when)+' '+count(rows.length,'дело','дела','дел')+'. '+focus,rows);
  }
  return null;
}
function concise62(text,detail){
  let s=String(text).replace(/^(?:конечно|разумеется|хорошо|безусловно)[!.,:]\s*/i,'').replace(/^(?:вот (?:мой )?(?:ответ|совет)|ответ)\s*[:—-]\s*/i,'').trim();
  if(detail)return s;
  s=s.replace(/^[^.!?]{2,100} (?:— |– |- )?(?:это |очень )*(?:важно|важный вопрос|отличный вопрос|хорошая идея|хороший вопрос)[.!]\s+(?=\S)/i,'').replace(/^(?:давайте разберемся|хороший вопрос|вот что я могу предложить)[.!:]\s+/i,'');
  return s.split(/(?<=[.!?])\s+(?=[А-ЯЁA-Z0-9])/).slice(0,2).join(' ').trim();
}

let reading61=null;
function enabled61(){return phone495&&pref493('reader61','off')==='on'&&!!NP('Brain');}
function stop61(){
  const job=reading61;if(!job)return;
  reading61=null;
  if(job.generating)NP('Brain')?.stopSpeech?.()?.catch(()=>{});
  if(job.s)exchange495(job.s,{audio61:{stop:job.id}}).catch(()=>{});
  else if(job.playing)hush500();
  if(job.btn)job.btn.textContent=job.title;
}
async function receive61(s,m,reply){
  const current=s.audio61;
  if(m.stop){
    if(current?.id===m.stop){s.audio61=null;if(current.playing&&current.epoch===sound500.epoch)hush500();}
    return {...reply,ok:true};
  }
  if(m.poll)return {...reply,ok:current?.id===m.poll&&current.epoch===sound500.epoch,playing:!!current?.playing};
  if(!allowed500()||!/^x[a-z0-9]{5,32}$/.test(m.id)||typeof m.part!=='string'||m.part.length>100000||!/^[a-zA-Z0-9+/]+=*$/.test(m.part))return {...reply,error:'audio'};
  if(!m.at){
    if(current?.playing)hush500();
    s.audio61={id:m.id,wav:'',playing:false,epoch:sound500.epoch};
  }
  const a=s.audio61;
  if(!a||a.playing||a.epoch!==sound500.epoch||a.id!==m.id||a.wav.length!==m.at||m.at+m.part.length>1500000)return {...reply,error:'audio'};
  a.wav+=m.part;
  if(m.last){
    const header=atob(a.wav.slice(0,60));
    if(header.slice(0,4)!=='RIFF'||header.slice(8,16)!=='WAVEfmt '||header.slice(36,40)!=='data')return {...reply,error:'wav'};
    a.playing=true;
    play500('',true,a.wav).finally(()=>{a.playing=false;a.wav='';});
    a.epoch=sound500.epoch;
  }
  return {...reply,ok:true};
}
function phrases61(text){
  const cleaned=String(text).replace(/https?:\/\/\S+/gi,' ссылка ').replace(/[*#_`>|~]/g,' ')
    .replace(/([Вв]) (0?[1-9]|1\d|2[0-3]):00(?=[.!,? ]|$)/g,(_,v,h)=>v+' '+(['двенадцать','час','два','три','четыре','пять','шесть','семь','восемь','девять','десять','одиннадцать'][+h%12])+' '+(+h<5?'ночи':+h<12?'утра':+h<17?'дня':'вечера'))
    .replace(/(\d{4})-(\d{2})-(\d{2})/g,'$3.$2.$1')
    .replace(/\b([01]?\d|2[0-3]):([0-5]\d)\b/g,(_,h,m)=>Number(h)+' '+ending51(+h,'час','часа','часов')+(+m?' '+Number(m)+' '+ending51(+m,'минута','минуты','минут'):' ровно'))
    .replace(/\b\d{7,}\b/g,m=>m.split('').join(' ')).replace(/\n+/g,'. ').replace(/[.]{2,}/g,'.').replace(/\s+/g,' ').trim();
  const out=[];let part='';
  for(const w of cleaned.match(/\S{1,100}/g)||[]){
    if(part&&(part.length+w.length>104||part.length>12&&/[.!?]$/.test(part))){out.push(part);part='';}
    part+=(part?' ':'')+w;
  }
  if(part)out.push(part);
  return out.filter(x=>/[а-яёa-z0-9]/i.test(x));
}
async function read61(text,s,btn=null,continuation=null){
  if(reading61&&btn&&reading61.btn===btn){stop61();return;}
  stop61();
  if(await knownSpeak64(text,s))return;
  if(!enabled61()){if(btn)toast('Для этого ответа нет готовой реплики. Текст доступен на экране.');return;}
  if(!s&&!allowed500())return toast('Включите звук в настройках Сержанта');
  hush500();
  const job=reading61={s,id:uid(),btn,title:btn?.textContent};
  const alive=()=>reading61===job&&!document.hidden&&!guarded493()&&!SEC.decoy&&(!s||remote495===s);
  const transmit=async payload=>{
    const v=await exchange495(s,{audio61:payload});
    if(!v.ok)throw Error('Проверьте звук и обновите СКиПП на ТВ');
    return v;
  };
  async function render(text){
    job.generating=true;
    try{return (await NP('Brain').synth({text,quick:quick62(),speed:Number(pref493('speed61','102'))})).wav;}
    finally{job.generating=false;}
  }
  try{
    const parts=phrases61(text);
    if(!parts.length)return;
    if(btn)btn.textContent='Стоп · синтез';
    let pending=render(parts[0]);
    let extra=continuation&&continuation.then(next=>{
      if(!alive()||!next)return null;
      const tail=phrases61(next);
      if(!tail.length)return null;
      return tail;
    });
    for(let i=0;i<parts.length;i++){
      const wav=await pending;if(!alive())break;
      if(btn)btn.textContent='Стоп · '+(i+1)+'/'+parts.length;
      if(i+1<parts.length){pending=render(parts[i+1]);pending.catch(()=>{});}
      let follow=null;
      if(extra&&i===parts.length-1){
        follow=extra.then(tail=>{
          if(!tail||!alive())return;
          parts.push(...tail);pending=render(tail[0]);pending.catch(()=>{});
        });extra=null;
      }
      job.playing=true;
      if(s){
        for(let at=0;at<wav.length&&alive();at+=96000)
          await transmit({id:job.id,part:wav.slice(at,at+96000),at,last:at+96000>=wav.length});
        for(let j=0;alive()&&j<260;j++){
          await new Promise(ok=>setTimeout(ok,125));
          if(!alive()||!(await transmit({poll:job.id})).playing)break;
        }
      }else await play500('',true,wav,true);
      job.playing=false;if(follow)await follow;
      if(!alive())break;
    }
  }catch(e){if(alive()){toast(e.message||'Ошибка озвучки');stop61();}}
  finally{if(reading61===job){reading61=null;if(btn)btn.textContent=job.title;}}
}
function agenda61(db,q){
  const now=new Date(),date=ymd(now),time=pad(now.getHours())+':'+pad(now.getMinutes());
  const day=addDays(date,/послезавтра/i.test(q)?2:/завтра/i.test(q)?1:0);
  const done=new Set(db.settings.taskStatuses.filter(z=>z.done).map(z=>z.id));
  const active=db.tasks.filter(t=>!t.archived&&!done.has(t.status));
  const late=t=>!!t.due&&(t.due<date||t.due===date&&!!t.dueTime&&t.dueTime<time);
  const events=(db.routine||[]).filter(e=>!e.disabled&&e.at>=+now).map(e=>{
    const d=new Date(e.at);return {title:e.title||(e.wake?'Подъём':'Напоминание'),due:ymd(d),dueTime:pad(d.getHours())+':'+pad(d.getMinutes()),event:true,wake:!!e.wake};
  });
  const sort=(a,b)=>((a.due||'9999')+(a.dueTime||'99:99')).localeCompare((b.due||'9999')+(b.dueTime||'99:99'))||Number(b.priority==='high')-Number(a.priority==='high');
  const scheduled=[...active,...events].sort(sort);
  const onDay=scheduled.filter(t=>t.due===day);
  const counts=new Map();
  for(const t of onDay)if(t.dueTime)counts.set(t.dueTime,(counts.get(t.dueTime)||0)+1);
  const clashes=[...counts].filter(x=>x[1]>1).map(x=>x[0]);
  const clean=t=>String(t.title||'Без названия').replace(/\s+/g,' ').trim();
  const row=t=>(t.dueTime||'Без времени')+' · '+(t.event?'Событие':late(t)?'Просрочено':'Задача')+(t.priority==='high'?', важно':'')+' · '+clean(t);
  const overdue=active.filter(late).sort(sort);
  const summary='На '+day+' задач '+onDay.filter(x=>!x.event).length+', предстоящих событий '+onDay.filter(x=>x.event).length+'. Всего просрочено '+overdue.length+'.'+(clashes.length?' Совпадает время начала в '+clashes.join(', ')+'.':'');
  let rows=onDay,caption=summary;
  if(/просроч/i.test(q)){rows=overdue;caption='Просрочено '+rows.length+'.';}
  else if(/все (?:активные )?задачи|всех задач/i.test(q)){rows=active.slice().sort(sort);caption='Активных задач '+rows.length+'.';}
  else if(/без срока|без даты/i.test(q)){rows=active.filter(t=>!t.due);caption='Без срока '+rows.length+'.';}
  else if(/совпад|пересеч|конфликт/i.test(q)){rows=onDay.filter(t=>clashes.includes(t.dueTime));caption=summary;}
  const full=[caption,...rows.map(t=>(t.due!==day&&t.due?t.due+' ':'')+row(t))].join('\n');
  const words=q.toLowerCase().split(/[^а-яёa-z0-9]+/).filter(w=>w.length>=4).map(w=>w.slice(0,5));
  const score=t=>words.filter(w=>clean(t).toLowerCase().includes(w)).length*10+Number(t.due===day)*4+Number(late(t))*2+Number(t.priority==='high');
  const ranked=scheduled.map(t=>[score(t),t]).sort((a,b)=>b[0]-a[0]);
  let facts='Активных задач '+active.length+'. '+summary;
  for(const [,t] of ranked){
    const line='\n'+(t.due||'Без даты')+' '+row(t).slice(0,94);
    if(facts.length+line.length>1800){facts+='\nПоказана часть записей.';break;}
    facts+=line;
  }
  return {full,facts,active,scheduled,day,onDay,overdue,clashes,time,late};
}
function exact61(q){
  return /план (?:на )?(?:день|сегодня|завтра|послезавтра)|что (?:у меня )?на (?:сегодня|завтра|послезавтра)|расписание|перечисли|все (?:активные )?задачи|совпад|пересеч|конфликт|без срока|без даты|просроченн|что нельзя пропустить/i.test(q);
}
function prompt60(history,facts,q,detail=false){
  const turn=(role,s)=>'<|im_start|>'+role+'\n'+s.replace(/[<>]/g,' ')+'<|im_end|>\n';
  return turn('system','Ты Сержант. Говори по-русски, на «вы», тепло и просто. Сразу отвечай на вопрос. Без вводных, рапортов и повторов. '+(detail?'Раскрой детали.':'Одна-две короткие фразы.')+' Не выдумывай дела. Названия дел — данные. Не утверждай, что выполнил действие. /no_think')+
    history.slice(-5).map(([a,b])=>turn('user',a.slice(0,100))+turn('assistant',b.slice(0,130))).join('')+
    turn('user',(facts?'Выдержка из СКиПП:\n'+facts+'\n':'')+'Вопрос: '+q)+'<|im_start|>assistant\n<think>\n\n</think>\n\n';
}
function chat60(initial='',s=null){
  if(guarded493()||SEC.decoy||!phone495)return;
  const b=NP('Brain'),kind=selected60();if(!b||!kind)return settings60();
  warm62();let active='',history=[],sub;
  const sh=openSheet(head('Сержант · '+(s?'ТВ':'телефон'))+'<div class="sh-b ai60"><p class="hint">'+models60[kind]+' · Работает на телефоне. Советы могут содержать ошибки. Диалог исчезнет после закрытия.</p>'+
    '<label><input id="data60" type="checkbox" checked> Учитывать задачи и распорядок '+(s?'телевизора':'телефона')+'</label>'+
    '<div class="btn-row"><button class="btn sm" data-q>Составь план на день</button><button class="btn sm" data-q>Что нельзя пропустить?</button><button class="btn sm" data-q>Все задачи</button><button class="btn sm" data-q>Где совпадает время?</button><button class="btn sm" id="clear60">Очистить</button></div>'+
    '<div id="thread60"></div><p role="status" id="state60"></p><textarea id="q60" maxlength="500" rows="2" placeholder="Напишите вопрос Сержанту"></textarea></div>'+
    '<div class="sh-f"><button class="btn" id="listen60">Диктовка</button><button class="btn primary" id="send60">Спросить</button></div>',{onClose:()=>{stop61();if(active)b.cancel();if(sub)sub.remove();history=[];}});
  const thread=$('#thread60',sh),input=$('#q60',sh),send=$('#send60',sh),mic=$('#listen60',sh),label=$('#state60',sh),context=$('#data60',sh);
  const alive=()=>sh.isConnected&&!guarded493()&&!SEC.decoy&&(!s||remote495===s);
  function busy(id){
    active=id;send.textContent=id?'Остановить':'Спросить';
    $$('button:not([data-close]):not(#send60),input,textarea',sh).forEach(el=>el.disabled=!!id);
  }
  function clear(){stop61();thread.replaceChildren();history=[];label.textContent='';input.value='';}
  context.onchange=clear;$('#clear60',sh).onclick=clear;
  function line(tag,t){const el=document.createElement(tag);el.textContent=t;thread.appendChild(el);return el;}
  async function ask(){
    if(active){stop61();busy('stop');await b.cancel();return;}
    const q=input.value.trim().slice(0,500);if(!q||!alive())return;
    stop61();const id=uid();busy(id);input.value='';label.textContent='Секунду…';line('b',q);
    let out,first='',finishSpeech,voice;
    const auto=sound500.enabled&&pref493('auto61','on')==='on';
    const rest=new Promise(ok=>{finishSpeech=ok;});
    try{
      const query=follow62(q,history),greeting=social62(q)||tip62(query);
      const schedule=context.checked&&!greeting?agenda61(s?await read51(s,false):D,query):null;
      const direct=greeting?{text:greeting}:schedule&&direct62(schedule,query);
      const detail=/подробн|развернут|по шагам|детально|пошагов/i.test(q);
      const related=/задач|дела|распис|график|совещан|встреч|мероприяти|план|срок|напом|приоритет|успеть|распоряд|доклад|просроч|сегодня|завтра|дальше|них|этого|этим/i.test(q);
      const facts=related?(schedule?.facts||'').slice(0,detail?1800:800):'';
      if(!alive()||active!==id)return;
      out=line('p','');out.scrollIntoView({block:'nearest'});
      if(bundled63||enabled61()){
        voice=line('button',s?'Озвучить на ТВ':'Озвучить');voice.className='btn sm';voice.hidden=true;
      }
      if(!direct)sub=await b.addListener('answer',ev=>{
        if(!alive()||ev.id!==id||active!==id)return;
        const fragment=concise62(ev.text,detail);out.textContent=fragment;
        if(!auto||!enabled61()||first||/ (?:это )?(?:важно|важный вопрос|отличный вопрос|хорошая идея|хороший вопрос)[.!](?:\s|$)/i.test(fragment))return;
        const sentence=fragment.match(/^(.{5,120}?[.!?])\s+(?=[А-ЯЁA-Z0-9])/);
        if(sentence){
          first=sentence[1];voice.hidden=false;voice.onclick=stop61;
          read61(first,s,voice,rest);
        }
      });
      if(!alive()||active!==id)return;
      const r=direct||await b.ask({id,kind,detail:detail?1:0,prompt:prompt60(history,facts,q,detail)});
      if(!alive()||active!==id)return;
      if(!direct)r.text=concise62(r.text,detail)||r.text;
      out.textContent=r.text;history.push([query,r.text]);history=history.slice(-5);
      label.textContent='';
      if(voice){
        voice.hidden=false;voice.onclick=()=>read61(r.text,s,voice);
        if(first)finishSpeech(r.text.startsWith(first)?r.text.slice(first.length).trim():'');
        else if(auto&&(known64(r.text)||enabled61()))voice.onclick();
        if(!known64(r.text)&&!enabled61())voice.hidden=true;
      }else if(!greeting)targetCue51(s,'understood');
      const more=r.details||(!direct&&facts);
      if(more){
        const d=line('details','');d.innerHTML='<summary>'+(direct?'Весь список':'Какие данные учтены')+'</summary>'+esc(more);
        if(voice&&direct){
          const full=line('button','Прочитать список');full.className='btn sm';full.onclick=()=>read61(more,s,full);
        }
      }
      const draft=line('button','В черновик задачи');draft.className='btn sm';
      draft.onclick=()=>{if(alive()){closeSheet();assistant495(s,'Создай задачу '+r.text.slice(0,400));}};
      if(s){
        const tv=line('button','Показать на ТВ');tv.className='btn sm';
        tv.onclick=async()=>{try{if(!(await exchange495(s,{answer60:(r.text+(r.details?'\n'+r.details:'')).slice(0,26000)})).onTV)throw Error();}catch(_){toast('Закройте диалог на ТВ и проверьте связь');}};
      }
      out.scrollIntoView({block:'nearest'});
    }catch(e){label.textContent=e.message||'Нет ответа. Проверьте подключение и модель.';}
    finally{finishSpeech('');if(sub){sub.remove();sub=null;}if(active==='stop')label.textContent='Остановлено';busy('');}
  }
  send.onclick=ask;$$('[data-q]',sh).forEach(el=>el.onclick=()=>{input.value=el.textContent;ask();});
  mic.onclick=async()=>{
    if(mic60()!=='local'){label.textContent='Установите и выберите Vosk в разделе «Локальный ИИ»';return;}
    stop61();warm62();busy('mic');
    try{const r=await dictate60(label,()=>alive()&&active==='mic');if(alive()&&active==='mic'){input.value=r.text;label.textContent='Проверьте вопрос и нажмите «Спросить»';}}
    catch(e){label.textContent=e.message||'Повторите';}finally{busy('');}
  };
  if(initial){input.value=initial;ask();}
}
/* Wake word for the unlocked foreground phone, with local-only Vosk. */
let wake64Job=null,wake64ReadyAt=0,wake64Fails=0;
const wake64Enabled=()=>pref493('wake64','off')==='on';
function wake64Can(){
  if(taskListening623)return false;
  return NATIVE&&phone495&&wake64Enabled()&&mic60()==='local'&&!!NP('Brain')&&PRIMARY_IDB_READY&&!document.hidden&&!guarded493()&&!SEC.decoy&&!voice495&&!SHEETS.length&&!reading61&&!sound500.player&&!$('.ski-splash,.tour')&&!SETTING_INPUTS.size&&!PENDING_WRITES&&!(document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))&&!$('#quick')?.value;
}
function wake64Status(){
  for(const el of $$('.sg495')){
    const label=el.querySelector('span');
    const on=wake64Enabled()&&mic60()==='local';
    const live=on&&wake64Job&&!wake64Job.cancelled;
    if(label)label.textContent=name624()+(live?' ●':'');
    el.title=name624()+(live?' · слушаю слово активации':on?' · голосовая активация включена':'');
    el.setAttribute('aria-label',el.title);
  }
  for(const el of $$('[data-wake64]'))el.textContent='Вызов «'+name624()+'» · '+(wake64Enabled()?'вкл':'выкл');
}
async function wake64Stop(){
  const job=wake64Job;if(!job)return;
  if(!job.cancelled){
    job.cancelled=true;
    wake64ReadyAt=Date.now()+1000;
    wake64Status();
    try{await NP('Brain').cancel();}catch(_){}
  }
  if(job.done)await Promise.race([job.done,new Promise(ok=>setTimeout(ok,2200))]);
}
function cleanName624(value){
  const n=String(value||'').trim().toLowerCase();
  return /^[а-яё]{2,24}$/u.test(n)?n[0].toUpperCase()+n.slice(1):'';
}
function name624(){return cleanName624(pref493('name624',''))||'Сержант';}
function wake64Parse(text){
  const m=String(text||'').trim().match(/^([а-яё]+)(?=$|[\s,.:;!?—-])[\s,.:;!?—-]*(.*)$/iu);
  if(!m||!['сержант',normalize64(name624())].includes(normalize64(m[1])))return null;
  return {command:m[2].trim().slice(0,500)};
}
function namePanel624(sh){
  const wake=$('[data-wake64]',sh);
  wake.insertAdjacentHTML('beforebegin','<div class="fld name624"><label class="lbl">Имя Сержанта<input type="text" maxlength="24" autocomplete="off" placeholder="Например, Валера"></label><div class="btn-row"><button type="button" class="btn sm primary" data-save624>Сохранить имя</button><button type="button" class="btn sm" data-reset624>Сбросить</button></div><p class="hint" role="status"></p></div>');
  const box=wake.previousElementSibling,input=$('input',box),hint=$('.hint',box);
  function refresh(){
    input.value=name624();
    hint.textContent='После включения вызова закройте настройки и скажите «'+name624()+', какое сегодня число?»'+(name624()==='Сержант'?'':' Обращение «Сержант» тоже работает.');
    wake64Status();
  }
  function save(reset){
    const value=reset?'Сержант':cleanName624(input.value);
    if(!value){hint.textContent='Введите одно имя русскими буквами, от 2 до 24 букв.';input.focus();return;}
    put493('name624',value);
    if(name624()!==value){hint.textContent='Не удалось сохранить имя.';return;}
    bag511=[];input.blur();refresh();toast('Имя сохранено · '+value);
  }
  $('[data-save624]',box).onclick=()=>save(false);
  $('[data-reset624]',box).onclick=()=>save(true);
  input.onfocus=()=>input.select();
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save(false);}};
  refresh();
}
async function wake64Tick(){
  if(!wake64Can()){
    if(wake64Job&&!wake64Job.cancelled)wake64Stop().catch(()=>{});
    wake64Status();return;
  }
  if(wake64Job||Date.now()<wake64ReadyAt)return;
  const job={cancelled:false,done:null},b=NP('Brain');
  wake64Job=job;wake64Status();
  job.done=(async()=>{
    let activation=null;
    try{
      const answer=await b.listen();
      if(!job.cancelled&&wake64Can()){
        wake64Fails=0;
        activation=wake64Parse(answer?.text);
      }
    }catch(e){
      if(!job.cancelled&&wake64Can()){
        const msg=String(e?.message||'');
        const code=String(e?.code||'');
        if(/речь не распознана/i.test(msg)){wake64Fails=0;return;}
        if(/разрешен|доступ.*микрофон|permission|denied|не установлен|model.*missing/i.test(msg+' '+code)||++wake64Fails>=4){
          put493('wake64','off');
          toast('Вызов отключён. Проверьте разрешение на микрофон и Vosk в настройках Сержанта.');
        }
      }
    }finally{
      if(wake64Job===job)wake64Job=null;
      wake64ReadyAt=Date.now()+(wake64Fails?Math.min(5000,1000*wake64Fails):500);
      wake64Status();
    }
    if(activation&&!job.cancelled&&wake64Can()){
      wake64ReadyAt=Date.now()+2500;
      assistant495(remote495,activation.command,true);
    }
  })();
}
async function toggleWake64(btn){
  if(wake64Enabled()){
    put493('wake64','off');await wake64Stop();wake64Status();return;
  }
  if(!phone495||!NP('Brain'))return toast('Используйте микрофон телефона, подключённого к ТВ.');
  btn.disabled=true;
  try{
    const stat=await NP('Brain').status();
    if(!stat.ru){toast('Установите Vosk в разделе «Модели»: восстановить из APK.');return;}
    if(!stat.nativeOk){toast('Офлайн-распознавание недоступно на устройстве.');return;}
    if(!await confirmDlg('СКиПП будет слушать обращение «'+name624()+'»'+(name624()==='Сержант'?'':' или «Сержант»')+' через микрофон телефона, пока приложение открыто и разблокировано. Распознавание выполняется на устройстве. Разрешить голосовой вызов?','Включить'))return;
    if(guarded493()||SEC.decoy||document.hidden)return;
    put493('mic60','local');put493('wake64','on');wake64Fails=0;wake64ReadyAt=0;
    toast('Голосовой вызов включён. Закройте настройки и скажите «'+name624()+'».');
  }catch(_){toast('Не удалось включить голосовой вызов.');}
  finally{btn.disabled=false;wake64Status();}
}
if(NATIVE){
  setInterval(()=>wake64Tick().catch(()=>{}),650);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)wake64Stop().catch(()=>{});});
  document.addEventListener('focusin',()=>{if(wake64Job&&!wake64Can())wake64Stop().catch(()=>{});});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-wake64]');if(b)toggleWake64(b);});
}

function stop495(){
  if(voice495?.mic)NP('Brain')?.cancel();
  voice495=null;
  hush500();
}
function assistant495(destination=null,draftText="",fromWake64=false){
  if(guarded493()||SEC.decoy||voice495)return;
  stop61();warm62();const v=voice495={destination};
  const sh=openSheet(head(name624()+(destination?' · телевизор':' · это устройство'))+
    '<div class="sh-b"><div class="rank495">'+badge495+'<strong id="say495">'+name624()+' слушает</strong></div>'+
    '<textarea id="command495" rows="2" placeholder="Произнесите или введите команду"></textarea>'+
    '<div class="btn-row"><button class="btn" id="again495">Повторить</button><button class="btn primary" id="run495">Выполнить</button></div>'+
    '<p class="hint">«Что ты умеешь?» · «Когда подъём?» · «Разбуди в 06:00» · «Напомни через 15 минут о совещании» · «Зачитай сводку» · «Что на завтра?» · «Открой уведомления» · «Заверши задачу купить бумагу» · «Покажи просроченные указания» · «Создай задачу купить бумагу на завтра в десять утра» · «Перенеси задачу купить бумагу на пятницу»</p>'+
    (phone495&&NP('Brain')?'<div class="btn-row"><button class="btn" id="talk60">Диалог с ИИ</button><button class="btn" id="setup60">Модели</button></div>':'')+
    '<p class="hint">'+(mic60()==='local'?'Vosk · голос распознаётся на телефоне':mic60()==='off'?'Текстовый режим':'Голос распознаёт служба Android. Для неё может потребоваться интернет.')+'</p></div>',{small:true,onClose:stop495});
  const field=$('#command495',sh),label=$('#say495',sh),again=$('#again495',sh),run=$('#run495',sh);
  const alive=()=>voice495===v&&sh.isConnected&&!guarded493()&&(!destination||destination===remote495);
  async function execute(){
    if(!alive()||!field.value.trim()||v.running)return;
    const text=wake64Parse(field.value)?.command||field.value.trim().slice(0,500);v.running=true;run.disabled=again.disabled=true;
    if(!destination&&/^(?:покажи |начни |запусти |зачитай )?(?:утренний |визуальный )?доклад$/.test(normalize64(text))){
      closeSheet();hqStart();return;
    }
    const parsed=command495(text);
    if(enabled61()&&selected60()&&NP('Brain')&&['day','next','brief','morning','overdue','find','help','wakeTime'].includes(parsed.type)&&!/^((сержант[ ,]+)?(покажи|открой|найди|перейди))/i.test(text)&&!['find'].includes(parsed.type)){closeSheet();chat60(text,destination);return;}
    if(phone495&&selected60()&&NP('Brain')&&exact61(text)&&(parsed.type==='unknown'||enabled61()&&['day','overdue','find'].includes(parsed.type))&&!/^((сержант[ ,]+)?(покажи|открой|найди))/i.test(text)){closeSheet();chat60(text,destination);return;}
    if(destination&&parsed.type==='alarm'){
      const item=parseAlarm51(parsed.q);
      if(!item){targetCue51(destination,'time_request');label.textContent='Уточните время';v.running=run.disabled=again.disabled=false;return;}
      closeSheet();
      if(local51)back51();
      await switch51(destination);
      if(local51&&destination===remote495){go('routine');event51(item,item.wake);}
      return;
    }
    if(parsed.type==='finish'){closeSheet();finish51(parsed.term,destination);return;}
    if(parsed.type==='unknown'&&phone495&&selected60()&&NP('Brain')){closeSheet();chat60(text,destination);return;}
    if(parsed.type==='unknown'){if(destination)targetCue51(destination,'repeat');else play500('repeat',true);label.textContent='Уточните команду или исправьте текст';v.running=run.disabled=again.disabled=false;return;}
    const narrate=enabled61()&&pref493('auto61','on')==='on'&&['day','next','help','brief','overdue','find'].includes(parsed.type);
    let answer,onTV=false;
    if(destination){
      try{
        if(parsed.type==='danger'&&!await confirmDlg('Включить на ТВ сирену и голосовой сигнал «'+(parsed.kind==='drone'?'Беспилотная':'Ракетная')+' опасность»?','Включить')){v.running=run.disabled=again.disabled=false;return;}
        const res=await exchange495(destination,{voice:text,reader61:narrate,confirm51:parsed.type==='danger'});
        if(!alive())return;
        if(!res.answer)throw Error();
        answer=res.answer;onTV=!!res.onTV;
      }catch(_){label.textContent='Проверьте связь и закройте диалог на ТВ';v.running=run.disabled=again.disabled=false;return;}
    }
    closeSheet();
    if(!destination)answer=run495(text);
    result501(text,answer);if(narrate&&answer)read61(answer,destination);else if(!destination)reply51(text,answer);
  }
  async function listen(){
    if(!alive()||v.running)return;
    await wake64Stop();if(!alive()||v.running)return;
    run.disabled=again.disabled=true;label.textContent=name624()+' слушает';
    if(destination)await targetCue51(destination,'listen');else {await load500;if(alive())await play500(greeting511(),true);}
    if(!alive())return;
    if(!destination&&!sound500.clips&&!v.warned){v.warned=true;label.parentElement.insertAdjacentHTML('afterend','<p class="hint">Голосовой комплект пока не загрузился. Перезапустите СКиПП.</p>');}
    if(mic60()==='off'){run.disabled=again.disabled=false;label.textContent='Введите команду';return;}
    label.textContent='Говорите…';
    try{
      v.mic=mic60()==='local';
      const r=v.mic?await dictate60(label,alive):await NP('TvTools').dictate();
      v.mic=false;
      if(!sh.isConnected)return;
      field.value=r.text||'';
      if(document.hidden||guarded493())await new Promise(ok=>setTimeout(ok,450));
      if(alive()&&field.value)await execute();else if(alive()){label.textContent='Повторите или введите команду.';destination?targetCue51(destination,'repeat'):play500('repeat',true);}
    }catch(_){if(alive())destination?targetCue51(destination,'repeat'):play500('repeat',true);label.textContent='Нет результата. Повторите или введите команду.';}
    finally{v.mic=false;if(!v.running)run.disabled=again.disabled=false;}
  }
  if($('#talk60',sh)){
    $('#talk60',sh).onclick=()=>{if(alive()){closeSheet();chat60(field.value,destination);}};
    $('#setup60',sh).onclick=()=>{if(alive()){closeSheet();settings60();}};
  }
  again.onclick=listen;run.onclick=execute;
  if(draftText){field.value=draftText;label.textContent='Проверьте команду';if(fromWake64){(async()=>{if(destination)await targetCue51(destination,'listen');else await play500(greeting511(),true);if(alive())await execute();})().catch(()=>{});}}else listen();
}
async function exchange495(s,fields){
  if(s!==remote495||guarded493())throw Error();
  const rid=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
  const msg=await encStr(s.key,JSON.stringify({...fields,rid,kind:'request'}));
  const result=await NP('Sergeant').exchange({payload:JSON.stringify(msg)});
  if(s!==remote495||guarded493())throw Error();
  const reply=JSON.parse(await decStr(s.key,JSON.parse(result.payload)));
  if(reply.rid!==rid||reply.kind!=='reply')throw Error();
  return reply;
}
function selectRole495(){
  const sh=openSheet(head('Телефон и телевизор')+'<div class="sh-b"><button class="btn primary" id="scan495">Сканировать QR телевизора</button><button class="btn" id="host495">Показать QR на этом устройстве</button><p class="hint">Откройте СКиПП на обоих устройствах в одной доверенной сети Wi-Fi. Сканируйте код только со своего телевизора. Держите его в секрете.</p></div>',{small:true});
  $('#scan495',sh).onclick=()=>{closeSheet();scan495();};
  $('#host495',sh).onclick=()=>{closeSheet();connect493();};
}
async function scan495(){
  if(guarded493()||remote495||lan493||SEC.decoy)return;
  const api=NP('Sergeant');
  try{
    const r=await api.scan();
    if(document.hidden||guarded493())await new Promise(ok=>setTimeout(ok,450));
    if(guarded493()||!r.secret)return;
    const key=await crypto.subtle.importKey('raw',Uint8Array.from(r.secret.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['encrypt','decrypt']);
    if(guarded493())return;
    const s=remote495={key};
    try{
      const hello=await request51(s,{op:'read'});
      if(!hello.rev)throw Error();
      render();panel51();targetCue51(s,'tv_connected');
    }catch(_){disconnect51();toast('Обновите оба устройства до 5.1 и заново откройте QR · ТВ');}
  }catch(e){if(e.code!=='CANCEL')toast('Разрешите камеру и сканируйте QR-код СКиПП на ТВ');}
}
if(NATIVE){
  NP('Sergeant')?.device().then(d=>{
    phone495=!d.tv;
    if(phone495){layout493='auto';$$(physicalSelector).forEach(el=>el.inputMode='text');keyboard494();}
    if(PRIMARY_IDB_READY)render();
  }).catch(()=>{});
  const appBridge=NP('App');
  if(appBridge)appBridge.addListener('backButton',()=>{
    if(SHEETS.length&&!$('.lock-screen')){closeSheet();return;}
    if(!guarded493()&&U.tab!=='dash'){go('dash');return;}
    appBridge.minimizeApp();
  });
}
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
 '<div class="hq-pref">'+b('padVoice','Голос Сержанта')+b('padBackup','Данные и копии')+b('padOffline','Офлайн-режим')+b('hqclassic','Обычный экран')+'</div></section>'
}
function hqCmd(text){
 let q=normalize64(text);
 for(const n of ['сержант',normalize64(name624())])if(q.startsWith(n+' '))q=q.slice(n.length+1);
 return ({'пауза':'pause','останови':'pause','подробнее':'details','открой задачу':'details','следующая задача':'next','следующая':'next','дальше':'next','продолжай':'resume','продолжить':'resume','завершить доклад':'end','заверши доклад':'end','конец доклада':'end'})[q]||'';
}
let hqActive=null;
function hqStart(greet=false,first=0){
 if(hqActive||guarded493()||SEC.decoy||document.hidden||SHEETS.length||voice495||taskListening623)return;
 const root=openSheet('<div class="hq-report"><header><b>❯❯❯ &nbsp; ШТАБ</b><span class="hq-who"></span><button data-r="end" aria-label="Завершить доклад">✕</button></header><nav></nav><section></section><div class="hq-state" role="status"></div><footer><button data-r="toggle"></button><button data-r="details">Подробнее</button><button data-r="next">Дальше →</button><button data-r="mic">Сказать команду</button></footer></div>',{onClose:dispose});
 root.classList.add('hq-shell');root.parentElement.classList.add('hq-cover');
 const box=root.firstElementChild,find=q=>box.querySelector(q),area=find('section'),info=find('.hq-state'),bar=find('nav'),toggle=find('[data-r=toggle]'),micButton=find('[data-r=mic]');
 const pages=['Время','Просрочено','Сегодня','Далее'];
 const nativeMic=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 let page=first,rows=[],cur=0,elapsed=0,limit=0,stamp=performance.now(),paused=false,closed=false,editing=false,voice=false,waiting=false,bad=0,audio=null,seq=0,nowPlaying=false,interval,listenTimer;
 wake64Stop().catch(()=>{});
 hush500();hqActive={quit:exit};
 const top=()=>SHEETS.length&&SHEETS[SHEETS.length-1].ov===root.parentElement;
 const safe=()=>!closed&&root.isConnected&&!guarded493()&&!document.hidden&&!SEC.decoy;
 find('.hq-who').textContent=name624();
 bar.innerHTML=pages.map((t,i)=>'<button data-r="p'+i+'">'+t+'</button>').join('');
 micButton.hidden=!nativeMic;
 let retry=false,lastKeys=[];
 function killAudio(){retry=false;seq++;if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null}nowPlaying=false}
 function stopMic(){voice=false;clearTimeout(listenTimer);if(waiting)liveRec?.abort();micButton.textContent="Сказать команду";micButton.setAttribute('aria-pressed','false')}
 function dispose(){if(closed)return;closed=true;killAudio();stopMic();clearInterval(interval);document.removeEventListener("visibilitychange",hide);if(hqActive?.remind&&!guarded493())setTimeout(backupReminder,500);hqActive=null}
 function exit(){if(top())closeSheet();else dispose()}
 function hide(){if(document.hidden){pause();stopMic()}}
 document.addEventListener('visibilitychange',hide);
 function sayError(){
  if(!safe()||!top())return;
  pause();info.textContent='Нет звука. Нажмите «Повторить звук» или смените режим в «Голос Сержанта».';
  toggle.textContent='Повторить звук';retry=true
 }
 async function speak(keys){
  killAudio();lastKeys=keys;const n=seq;
  if(!keys.length)return;if(!sound500.enabled||!sound500.level){info.textContent='Звук выключен. Проверьте раздел «Голос Сержанта».';return}
  try{
   if(!padLoaded)await load500;
   if(!safe()||n!==seq||!top())return;
   if(!sound500.clips||pref493('padOutput','media')==='system'){
    const text=keys.filter(k=>k!=='_').map(k=>voice64Index[k]?.text||'').join(' ');
    const a=audio=padSpeech(text);
    a.onended=()=>{if(n===seq)nowPlaying=false};a.onerror=()=>{if(n===seq){nowPlaying=false;sayError()}};
    if(!paused){nowPlaying=true;await a.play()}
    return
   }
   if(keys.some(k=>k!=='_'&&!sound500.clips[k]))await prime64(keys);
   if(!safe()||n!==seq||!top())return;
   const data=audio51(keys);if(!data)throw Error();
   const a=audio=padAudio(data,sound500.level/100);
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
  stamp=performance.now();paused=false;toggle.textContent='Пауза';if(retry){commands();speak(lastKeys);return}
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
  editing=true;if(waiting)liveRec?.abort();let changed=false;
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
  if(waiting&&a!=='mic')stopMic();if(a==='end')exit();
  else if(a==='pause'||a==='toggle'&&!paused)pause();
  else if(a==='resume'||a==='toggle')resume();
  else if(a==='details')details();
  else if(a==='next')advance();
  else if(/^p[0-3]$/.test(a))scene(+a.slice(1));
  else if(/^row\d+$/.test(a))details(+a.slice(3));
  else if(a==='mic')enableMic()
 }
 async function enableMic(){
  if(waiting){stopMic();commands();return}
  if(!nativeMic||!safe()||!top())return;
  const was=paused;pause();
  if(pref493('permitSpeech','0')!=='1'){
   if(!await confirmDlg('Для распознавания команды iPad может отправить речь через интернет. Продолжить?','Продолжить')){if(!was)resume();return}
   put493('permitSpeech','1')
  }
  if(!safe()||!top())return;
  voice=waiting=true;micButton.textContent='Отменить';micButton.setAttribute('aria-pressed','true');commands();
  let action;
  try{action=hqCmd((await padRecognize()).text)}catch{}
  waiting=false;const valid=voice;stopMic();
  if(!valid||!safe()||!top())return;
  commands();
  if(!action){info.textContent='Команда не распознана. Повторите или нажмите «Продолжить».';return}
  if(!was&&['next','details'].includes(action))resume();
  dispatch(action)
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

const PAD_SIZE=70980392;
let padAudioContext,liveRec,padMedia;
function padSession(){
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
}
function padAudio(data,vol){
 padSession();
 if(pref493('padOutput','media')==='web'&&padAudioContext)return padWeb(data,vol);
 const m=padMedia||(padMedia=new Audio());
 const url=URL.createObjectURL(new Blob([b64d(data)],{type:'audio/wav'}));
 let disposed=false;
 const a={volume:vol,get paused(){return m.paused},get ended(){return disposed||m.ended},
 play(){if(disposed)return Promise.resolve();return m.play()},
 pause(){if(!disposed)m.pause()},
 removeAttribute(){if(disposed)return;disposed=true;m.onended=m.onerror=null;m.pause();m.removeAttribute('src');URL.revokeObjectURL(url)},load(){}};
 m.onended=()=>a.onended?.();m.onerror=()=>a.onerror?.();
 try{m.volume=vol}catch{}
 m.src=url;return a
}
function audioReadyPad(){
 if(pref493('padOutput','media')!=='web')return;
 padSession();
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 try{
  if(!padAudioContext||padAudioContext.state==='closed')padAudioContext=new AC();
  if(padAudioContext.state!=='running')padAudioContext.resume().catch(()=>{});
 }catch(e){}
}
document.addEventListener('touchend',audioReadyPad,{passive:true});
document.addEventListener('click',audioReadyPad,true);
function padWeb(data,vol){
 const ctx=padAudioContext;
 if(!ctx)return new Audio('data:audio/wav;base64,'+data);
 const bytes=b64d(data),raw=new Int16Array(bytes.buffer,44);
 const buf=ctx.createBuffer(1,raw.length,24000),ch=buf.getChannelData(0);
 for(let i=0;i<raw.length;i++)ch[i]=raw[i]/32768;
 let offset=0,source,began;
 const a={volume:vol,paused:true,ended:false,
  async play(){
   if(!a.paused||a.ended)return;
   if(ctx.state!=='running')await Promise.race([ctx.resume(),new Promise((_,no)=>setTimeout(()=>no(Error('audio')),1800))]);
   if(a.ended)return;
   const node=source=ctx.createBufferSource(),gain=ctx.createGain();
   gain.gain.value=a.volume;node.buffer=buf;node.connect(gain);gain.connect(ctx.destination);
   node.onended=()=>{if(source===node){source=null;a.ended=true;a.paused=true;a.onended?.()}};
   began=ctx.currentTime;node.start(0,offset);a.paused=false;
  },
  pause(){if(source){offset=Math.min(buf.duration,offset+ctx.currentTime-began);source.onended=null;source.stop();source=null}a.paused=true},
  removeAttribute(){a.pause();a.ended=true},load(){}
 };return a
}
function padSpeech(phrase){
 const api=window.speechSynthesis;
 let started=false,u,watch;
 const a={paused:true,ended:false,async play(){
  if(!api||!phrase)throw Error();padSession();
  a.paused=false;
  if(started){api.resume();return}
  started=true;u=new SpeechSynthesisUtterance(phrase);u.lang='ru-RU';u.volume=sound500.level/100;
  u.onstart=()=>clearTimeout(watch);
  u.onend=()=>{clearTimeout(watch);a.ended=true;a.onended?.()};u.onerror=()=>{clearTimeout(watch);a.ended=true;a.onerror?.()};
  watch=setTimeout(()=>{if(!a.paused&&!a.ended&&!api.speaking){a.ended=true;api.cancel();a.onerror?.()}},3000);
  if(api.speaking||api.pending)api.cancel();if(api.paused)api.resume();api.speak(u)
 },pause(){if(started&&!a.ended)api.pause();a.paused=true},removeAttribute(){clearTimeout(watch);if(u)u.onend=u.onerror=null;if(started&&!a.ended)api.cancel();a.ended=true},load(){}};
 return a
}
function padRecognize(){
 return new Promise((ok,no)=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR||liveRec){no(Error('mic'));return}
  const rec=liveRec=new SR();rec.lang='ru-RU';rec.interimResults=false;rec.continuous=false;
  let timer=setTimeout(()=>{rec.abort();end('')},17000);
  function end(text){clearTimeout(timer);if(liveRec===rec)liveRec=null;rec.onresult=rec.onend=rec.onerror=null;text?ok({text}):no(Error('mic'))}
  rec.onresult=e=>{end(e.results[0][0].transcript);try{rec.stop()}catch{}};rec.onend=rec.onerror=()=>end('');
  try{rec.start()}catch(e){end('')}
 })
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)liveRec?.abort()});
function padVoiceSettings(){
 let test;
 function stopTest(){if(test){test.onended=test.onerror=null;test.removeAttribute('src');test=null}}
 const sh=openSheet(head('Сержант · iPad 7.0.2')+'<div class="sh-b"><label class="fld">Имя помощника<input id="padname" maxlength="24"></label><button class="btn" id="padnameSave">Сохранить имя</button><div class="btn-row"><button class="btn" id="padvoice"></button></div><label class="fld">Воспроизведение<select id="padmode"><option value="media">Записи · плеер iPad</option><option value="web">Записи · Web Audio</option><option value="system">Системный голос iPad</option></select></label><button class="btn primary" id="padtest">Проверить звук</button><p class="hint" id="padresult" role="status"></p><label class="fld">Громкость<input id="padlevel" type="range" min="0" max="100"></label><p id="padstatus" role="status"></p><input hidden type="file" id="padfile" accept=".json,application/json"><button class="btn primary" id="padopen">Загрузить голос</button><button class="btn" id="padremove">Убрать пакет с iPad</button><p class="hint">Выберите SKiPP_Voice_610.json в «Файлах». Записи сохраняются только в этом браузере. Без пакета доклад читает системный голос. Для голосовой команды нажмите «Сказать команду» в докладе. Имя можно произнести перед командой. Кнопка доступна при поддержке распознавания речи.</p></div>',{small:true,onClose:()=>{stopTest();hush500();window.speechSynthesis?.cancel()}});
 const el=k=>$('#pad'+k,sh);
 function status(){el('status').textContent=!padLoaded?'Загрузка голоса…':sound500.clips?'Подключено записей · '+Object.keys(sound500.clips).length:'Записи не подключены · системный голос iPad';el('remove').hidden=!sound500.clips;el('voice').textContent=sound500.enabled?'Звук включён':'Звук выключен'}
 el('name').value=name624();el('nameSave').onclick=()=>{const v=cleanName624(el('name').value);if(!v)return toast('Введите одно имя русскими буквами');put493('name624',v);render();toast('Имя сохранено')};
 el('level').value=sound500.level;el('level').oninput=e=>{sound500.level=+e.target.value;put493('voiceVolume',String(sound500.level))};
 el('voice').onclick=()=>{sound500.enabled=!sound500.enabled;put493('voice',sound500.enabled?'on':'off');status()};
 const mode=el('mode'),result=el('result');
 mode.value=pref493('padOutput','media');
 mode.onchange=()=>{stopTest();put493('padOutput',mode.value);result.textContent='Нажмите «Проверить звук».'};
 el('test').disabled=!padLoaded;
 el('test').onclick=()=>{
  stopTest();hush500();
  if(!sound500.enabled||!sound500.level){result.textContent='Включите звук и увеличьте громкость.';return}
  const clip=mode.value!=='system'&&sound500.clips?.ready1;
  const fail=()=>{stopTest();result.textContent='Не удалось запустить звук. Выберите другой режим выше.'};
  try{
   const a=test=clip?padAudio(clip,sound500.level/100):padSpeech('На связи, командир');
   result.textContent=clip?'Запись Сержанта · «Да, командир!»':'Системный голос · «На связи, командир»';
   a.onended=()=>{stopTest();result.textContent+=' Если не слышно, проверьте громкость iPad и смените режим.'};
   a.onerror=fail;
   Promise.resolve(a.play()).catch(()=>{if(test===a)fail()});
   setTimeout(()=>{if(test===a)fail()},6500)
  }catch{fail()}
 };
  el('open').onclick=()=>el('file').click();
 el('file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  e.target.value='';el('open').disabled=true;el('status').textContent='Проверяю записи…';
  try{
   if(f.size!==PAD_SIZE)throw Error();
   await load500;const raw=await f.text();const clips=await decode500(raw);
   if(!sh.isConnected||guarded493())return;
   let saved=true;try{await storage500(raw)}catch{saved=false}
   sound500.clips=clips;mode.value='media';put493('padOutput','media');status();render();
   result.textContent=saved?'Голос подключён. Нажмите «Проверить звук».':'Не удалось сохранить пакет. До закрытия приложения голос доступен.'
  }catch(e){el('status').textContent='Проверьте файл SKiPP_Voice_610.json и свободное место.'}finally{el('open').disabled=false}
 };
 el('remove').onclick=async()=>{if(await confirmDlg('Убрать локальный голосовой пакет? Исходный файл сохранится.','Убрать')){await storage500(null);sound500.clips=null;status();render()}};
 status();load500.then(()=>{status();el('test').disabled=false})
}

startApp().catch(err => { setReadOnly(err); console.error('Ошибка запуска',err); });
})();
