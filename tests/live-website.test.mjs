import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {createWebsiteSync} from '../lib/website-sync.ts';
const require=createRequire(import.meta.url),ts=require('typescript');
function mount(withEvents=true){
 let effect,refreshes=0,typing=false,revision={revision:'a'.repeat(64),settingsRevision:'b'.repeat(64)},settingsEvents=0,closed=false;
 const timers=new Map(),windowListeners=new Map(),documentListeners=new Map(),streamListeners=new Map();
 const window={dispatchEvent:event=>{if(event.type==='gd-settings-updated')settingsEvents++;},addEventListener:(n,f)=>windowListeners.set(n,f),removeEventListener:n=>windowListeners.delete(n)};
 const document={hidden:false,querySelector:()=>null,get activeElement(){return{matches:()=>typing};},addEventListener:(n,f)=>documentListeners.set(n,f),removeEventListener:n=>documentListeners.delete(n)};
 const imports={react:{useEffect:fn=>{effect=fn;}},'next/navigation':{usePathname:()=>'/our-story',useRouter:()=>({refresh:()=>refreshes++})},'@/lib/website-sync':{createWebsiteSync}};
 const compiled={exports:{}};const code=ts.transpileModule(readFileSync(new URL('../app/live-catalogue.tsx',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 class Events{addEventListener(n,fn){streamListeners.set(n,fn);}close(){closed=true;}}
 const context=vm.createContext({module:compiled,exports:compiled.exports,require:name=>{assert.ok(name in imports,name);return imports[name];},AbortController,AbortSignal,Event,window,document,EventSource:withEvents?Events:undefined,fetch:async()=>({ok:true,json:async()=>revision}),setInterval:(fn,ms)=>{timers.set(ms,fn);return ms;},clearInterval:id=>timers.delete(id)});
 vm.runInContext(code,context);compiled.exports.LiveCatalogue();const cleanup=effect();
 return{settle:()=>new Promise(resolve=>setImmediate(resolve)),get refreshes(){return refreshes;},get settingsEvents(){return settingsEvents;},setTyping:value=>{typing=value;},event:(kind,value)=>streamListeners.get(kind)?.({data:JSON.stringify({revision:value})}),change:value=>{revision={...revision,...value};},poll:()=>timers.get(5000)(),flush:()=>timers.get(500)(),cleanup:()=>{cleanup();assert.equal(timers.size,0);assert.equal(windowListeners.size,0);assert.equal(documentListeners.size,0);if(withEvents)assert.equal(closed,true);}};
}
test('live settings events update consumers immediately, defer page refresh while typing, then recover',async()=>{const app=mount();try{await app.settle();assert.equal(app.refreshes,1);app.setTyping(true);app.event('settings','c'.repeat(64));assert.equal(app.settingsEvents,2);assert.equal(app.refreshes,1);app.setTyping(false);app.flush();assert.equal(app.refreshes,2);app.event('settings','c'.repeat(64));assert.equal(app.refreshes,2);}finally{app.cleanup();}});
test('without EventSource, polling refreshes both server-rendered configuration and properties',async()=>{const app=mount(false);try{await app.settle();assert.equal(app.refreshes,1);app.change({settingsRevision:'c'.repeat(64)});await app.poll();await app.settle();assert.equal(app.refreshes,2);assert.equal(app.settingsEvents,2);app.change({revision:'d'.repeat(64)});await app.poll();await app.settle();assert.equal(app.refreshes,3);await app.poll();await app.settle();assert.equal(app.refreshes,3);}finally{app.cleanup();}});
