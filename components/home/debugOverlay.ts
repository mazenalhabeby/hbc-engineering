/**
 * On-screen diagnostics for phones, where there is no developer console.
 *
 * Only active with "?debug=1" in the URL; for every other visitor this script returns at once.
 * It runs inline before any bundle, so it also reports errors that stop the page from starting.
 * Shown as a green-on-black box at the top (tap it to shrink or expand). It logs, with the time
 * since the page started:
 *  - browser, reduced-motion and storage state, how the page was opened (navigate/reload/back)
 *  - JavaScript errors, failed file loads, rejected promises and console.error
 *  - every change of the <html> class (intro chosen, intro ready, intro over) and when the intro
 *    overlay appears or disappears; XmasIntro.tsx reports start and end reason via window.__hbcDebug
 *  - page unload / hide; the log is kept in sessionStorage, so after a reload the previous
 *    page's log is shown too
 *  - whether React started and the Christmas decoration is on the page after 1.5 / 4 / 8 seconds
 * If something removes the box from the page, it is put back and that is logged.
 *
 * Plain ES5 inside String.raw: no ${}, and backslashes reach the browser unchanged.
 */
export const DEBUG_BOOT_SCRIPT = String.raw`(function(){try{
if(!/[?&]debug=1\b/.test(location.search))return;
var T0=Date.now(),KEY='hbc-debug-log',log=[],box,small=false,attached=false;
function ms(){return 't+'+(Date.now()-T0)+'ms '}
var prev=null;try{prev=sessionStorage.getItem(KEY)}catch(e){}
function save(){try{sessionStorage.setItem(KEY,JSON.stringify({at:Date.now(),log:log}))}catch(e){}}
function show(){
  if(!document.body){setTimeout(show,30);return}
  if(!box){box=document.createElement('pre');box.id='hbc-debug';
    box.style.cssText='position:fixed;left:0;right:0;top:0;z-index:2147483647;margin:0;max-height:70vh;overflow:auto;background:rgba(0,0,0,.92);color:#7CFC8A;font:11px/1.35 ui-monospace,Menlo,monospace;padding:8px;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text';
    box.addEventListener('click',function(e){e.stopPropagation();small=!small;box.style.maxHeight=small?'3.2em':'70vh'},true)}
  if(!box.isConnected){if(attached)log.push(ms()+'!! debug box was removed from the page, put back');document.body.appendChild(box);attached=true}
  box.textContent=log.join('\n')}
function add(s){log.push(ms()+String(s));save();show()}
window.__hbcDebug=function(s){add('app: '+s)};
var nav='?';try{var n=performance.getEntriesByType('navigation')[0];nav=n?n.type:'?'}catch(e){}
if(prev){try{var p=JSON.parse(prev);if(Date.now()-p.at<120000){log.push('--- PREVIOUS PAGE LOAD ('+Math.round((Date.now()-p.at)/1000)+'s ago) ---');log=log.concat(p.log);log.push('--- THIS PAGE LOAD ---')}}catch(e){}}
add('HBC debug | '+navigator.userAgent);
add('opened as: '+nav+' | url: '+location.pathname+location.search+' | referrer: '+(document.referrer||'-'));
var rm='?',ss='ok',ls='ok';
try{rm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
try{sessionStorage.setItem('hbc-debug','1')}catch(e){ss='BLOCKED '+e.name}
try{localStorage.getItem('hbc-debug')}catch(e){ls='BLOCKED '+e.name}
add('reduce-motion: '+rm+' | sessionStorage: '+ss+' | localStorage: '+ls+' | intro-seen before: '+(function(){try{return sessionStorage.getItem('hbc-intro-seen')}catch(e){return '?'}})()+' | viewport '+innerWidth+'x'+innerHeight+' | screen '+screen.width+'x'+screen.height);
addEventListener('error',function(e){
  var t=e.target;
  if(t&&t!==window&&(t.src||t.href)){add('LOAD FAILED: '+(t.src||t.href));return}
  add('ERROR: '+e.message+' @ '+String(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno+(e.error&&e.error.stack?'\n  '+String(e.error.stack).split('\n').slice(0,5).join('\n  '):''))},true);
addEventListener('unhandledrejection',function(e){var r=e.reason;add('PROMISE: '+(r&&(r.stack||r.message)||r))});
var ce=console.error;
console.error=function(){try{add('console.error: '+[].map.call(arguments,function(a){return a&&a.stack||String(a)}).join(' ').slice(0,600))}catch(x){}return ce.apply(console,arguments)};
function cls(){return document.documentElement.className.replace(/\S*variable\S*/g,'').trim()}
var lastCls=cls();add('html class at start: "'+lastCls+'"');
try{new MutationObserver(function(){var c=cls();if(c!==lastCls){lastCls=c;add('html class -> "'+c+'"')}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})}catch(e){}
var introOn=false;
function watchBody(){
  if(!document.body){setTimeout(watchBody,30);return}
  try{new MutationObserver(function(){
    var i=document.querySelector('.hbcx-intro');
    if(!!i!==introOn){introOn=!!i;add('intro overlay '+(i?'ON SCREEN':'GONE'))}
    if(box&&!box.isConnected)show();
  }).observe(document.body,{childList:true,subtree:true})}catch(e){}}
watchBody();
addEventListener('pagehide',function(e){add('pagehide (persisted: '+e.persisted+')')});
addEventListener('beforeunload',function(){add('beforeunload: page is being left or reloaded')});
document.addEventListener('visibilitychange',function(){add('visibility: '+document.visibilityState)});
addEventListener('pointerdown',function(e){var t=e.target;add('tap on '+(t&&t.className&&typeof t.className==='string'?'.'+t.className.split(' ')[0]:t&&t.tagName))},true);
[1500,4000,8000].forEach(function(t){setTimeout(function(){
  var top=document.getElementById('top');
  var react=!!top&&Object.keys(top).some(function(k){return k.indexOf('__react')===0});
  add('check | react started: '+react+' | intro: '+((document.querySelector('.hbcx-intro')||{}).className||'none')+' | garland: '+!!document.querySelector('.hbcx-garland')+' | snow: '+!!document.querySelector('.hbcx-snow'))},t)});
}catch(e){}})();`;
