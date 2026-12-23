import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as content from '../../backend/lib/website-content.ts';
import {defaultSiteSettings} from '../../backend/lib/public-business.ts';
const require=createRequire(import.meta.url),React=require('react'),ts=require('typescript');
const {renderToStaticMarkup}=require('react-dom/server');
function load(categoriesJson){const compiled={exports:{}};const imports={'react/jsx-runtime':require('react/jsx-runtime'),'@shared/website-content':content,'@/lib/use-public-business':{usePublicBusiness:()=>({...defaultSiteSettings,categoriesJson})}};const code=ts.transpileModule(readFileSync(new URL('../app/home-categories.tsx',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;new Function('require','module','exports',code)(name=>{assert.ok(name in imports,name);return imports[name];},compiled,compiled.exports);return compiled.exports.HomeCategories;}
function buttons(element){if(!element||typeof element!=='object')return [];if(element.type==='button')return [element];return React.Children.toArray(element.props?.children).flatMap(buttons);}
test('managed category text, order and visibility preserve the selected property filter',()=>{
 const HomeCategories=load(JSON.stringify([{...content.defaultWebsiteCategories[3],name:'Plots <nearby>',detail:'Choose your plot'},{...content.defaultWebsiteCategories[0],enabled:false},content.defaultWebsiteCategories[1]]));let selected;
 const tree=HomeCategories({choose:type=>{selected=type;}});const html=renderToStaticMarkup(tree);assert.ok(html.includes('Plots &lt;nearby&gt;'));assert.ok(!html.includes('Elevated city living'));assert.ok(html.indexOf('Plots &lt;nearby&gt;')<html.indexOf('Private villas'));const cards=buttons(tree);assert.equal(cards.length,2);cards[0].props.onClick();assert.equal(selected,'Plot');cards[1].props.onClick();assert.equal(selected,'Villa');
});
test('empty categories hide the section and invalid settings fall back to existing filters',()=>{assert.equal(load('[]')({choose:()=>{}}),null);assert.equal(buttons(load('invalid')({choose:()=>{}})).length,4);});
