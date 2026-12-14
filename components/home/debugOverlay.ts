/**
 * On-screen diagnostics for phones, where there is no developer console.
 *
 * Only active with "?debug=1" in the URL; for every other visitor this script returns at once.
 * It runs inline before any bundle, so it also reports errors that stop the page from starting:
 * JavaScript errors, failed file loads, rejected promises and console.error, plus the browser,
 * reduced-motion and storage state, and after 1.5 / 4 / 8 seconds whether React has started and
 * the intro and Christmas decoration are on the page. Shown as a green-on-black box at the top.
 *
 * Plain ES5 inside String.raw: no ${}, and backslashes reach the browser unchanged.
 */
export const DEBUG_BOOT_SCRIPT = String.raw`(function(){try{
if(!/[?&]debug=1\b/.test(location.search))return;
var log=[],box;
function show(){
  if(!document.body){setTimeout(show,50);return}
  if(!box){box=document.createElement('pre');box.id='hbc-debug';
    box.style.cssText='position:fixed;left:0;right:0;top:0;z-index:2147483647;margin:0;max-height:60vh;overflow:auto;background:rgba(0,0,0,.9);color:#7CFC8A;font:11px/1.35 ui-monospace,Menlo,monospace;padding:8px;white-space:pre-wrap;word-break:break-word';
    document.body.appendChild(box)}
  box.textContent=log.join('\n')}
function add(s){log.push(String(s));show()}
add('HBC debug | '+navigator.userAgent);
var rm='?',ss='ok',ls='ok';
try{rm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
try{sessionStorage.setItem('hbc-debug','1')}catch(e){ss='BLOCKED '+e.name}
try{localStorage.getItem('hbc-debug')}catch(e){ls='BLOCKED '+e.name}
add('reduce-motion: '+rm+' | sessionStorage: '+ss+' | localStorage: '+ls+' | viewport '+innerWidth+'x'+innerHeight+' | screen '+screen.width+'x'+screen.height);
addEventListener('error',function(e){
  var t=e.target;
  if(t&&t!==window&&(t.src||t.href)){add('LOAD FAILED: '+(t.src||t.href));return}
  add('ERROR: '+e.message+' @ '+String(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno+(e.error&&e.error.stack?'\n  '+String(e.error.stack).split('\n').slice(0,5).join('\n  '):''))},true);
addEventListener('unhandledrejection',function(e){var r=e.reason;add('PROMISE: '+(r&&(r.stack||r.message)||r))});
var ce=console.error;
console.error=function(){try{add('console.error: '+[].map.call(arguments,function(a){return a&&a.stack||String(a)}).join(' ').slice(0,600))}catch(x){}return ce.apply(console,arguments)};
[1500,4000,8000].forEach(function(ms){setTimeout(function(){
  var h=document.documentElement,i=document.querySelector('.hbcx-intro'),top=document.getElementById('top');
  var react=!!top&&Object.keys(top).some(function(k){return k.indexOf('__react')===0});
  add('t+'+ms+'ms | react started: '+react+' | html class: "'+h.className.replace(/\S*variable\S*/g,'').trim()+'" | intro: '+(i?i.className:'none')+' | garland: '+!!document.querySelector('.hbcx-garland')+' | snow: '+!!document.querySelector('.hbcx-snow'))},ms)});
}catch(e){}})();`;
