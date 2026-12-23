import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as content from '../../backend/lib/website-content.ts';
const require=createRequire(import.meta.url),React=require('react'),ts=require('typescript');
const {renderToStaticMarkup}=require('react-dom/server');
function components(settings){
 const code=ts.transpileModule(readFileSync(new URL('../app/website-services.tsx',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 const compiled={exports:{}};const imports={'react/jsx-runtime':require('react/jsx-runtime'),'next/link':{default:({children,...props})=>React.createElement('a',props,children)},'@/lib/use-public-business':{usePublicBusiness:()=>settings},'@shared/website-content':content,'./property-icon':{PropertyIcon:()=>null}};
 new Function('require','module','exports',code)(name=>{assert.ok(name in imports,name);return imports[name];},compiled,compiled.exports);return compiled.exports;
}
test('managed services render saved text, visibility, ordering and safe links in both public placements',()=>{
 const services=[{...content.defaultWebsiteServices[2],title:'Owner-managed service'}, {...content.defaultWebsiteServices[0],enabled:false}];
 const {WebsiteServices}=components({servicesJson:JSON.stringify(services)});
 for(const variant of ['home','about']){const html=renderToStaticMarkup(React.createElement(WebsiteServices,{variant}));assert.match(html,/Owner-managed service/);assert.ok(!html.includes('Buy property in Jaipur.'));assert.match(html,/href="\/sell-property-in-jaipur"/);}
});
test('managed FAQ answers render as visible escaped text and support an empty list',()=>{
 const {WebsiteFaqs}=components({faqsJson:JSON.stringify([{id:'question',q:'Custom FAQ?',a:'<script>text only</script>'}])});
 const html=renderToStaticMarkup(React.createElement(WebsiteFaqs));assert.match(html,/Custom FAQ/);assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));
 const empty=components({faqsJson:'[]'}).WebsiteFaqs;assert.equal(renderToStaticMarkup(React.createElement(empty)),'<div></div>');
});
