import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
import {requestAdmin} from '../../admin/lib/admin-request.ts';
const originalFetch=globalThis.fetch;
afterEach(()=>{globalThis.fetch=originalFetch;});
function fixture(){
  const toasts=[];const compiled={exports:{}};
  const code=ts.transpileModule(readFileSync(new URL('../../admin/app/admin-ui.tsx',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  new Function('require','module','exports',code)(name=>name==='../lib/admin-request'?{requestAdmin}:name==='./admin-toasts'?{adminToast:(message,kind='success')=>toasts.push({message,kind})}:require(name),compiled,compiled.exports);
  return{api:compiled.exports.api,toasts};
}
test('admin saves show a success toast only after the server confirms persistence',async()=>{
  const {api,toasts}=fixture();let release;
  globalThis.fetch=()=>new Promise(resolve=>{release=resolve;});
  const pending=api('/site-settings',{method:'PUT',body:'{}'});assert.deepEqual(toasts,[]);
  release(Response.json({name:'Saved company'}));assert.equal((await pending).name,'Saved company');
  assert.equal(toasts.length,1);assert.equal(toasts[0].kind,'success');assert.match(toasts[0].message,/settings saved/i);
});
test('validation and connection failures produce an error toast and never claim changes were saved',async()=>{
  const {api,toasts}=fixture();
  globalThis.fetch=async()=>Response.json({error:'Enter a valid email address.'},{status:400});
  await assert.rejects(api('/site-settings',{method:'PUT',body:'{}'}),/valid email/);
  assert.deepEqual(toasts.map(toast=>toast.kind),['error']);
  globalThis.fetch=async()=>{throw new Error('Offline');};
  await assert.rejects(api('/properties/test',{method:'PUT',body:'{}'}));
  assert.deepEqual(toasts.map(toast=>toast.kind),['error','error']);
});
