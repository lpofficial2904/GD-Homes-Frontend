import {sanitizeAttribution,type LeadAttribution} from '@shared/lead-attribution';
const key='gd-homes-source';
let initial:LeadAttribution|undefined;
function allowed(){try{return localStorage.getItem('gd-homes-analytics-consent')==='granted';}catch{return false;}}
export function captureAttribution(){
 if(typeof window==='undefined')return;
 if(!initial){const params=new URLSearchParams(location.search);let referrerHost='';try{referrerHost=new URL(document.referrer).hostname;}catch{}
 initial=sanitizeAttribution({landingPath:location.pathname,referrerHost,...Object.fromEntries(['Source','Medium','Campaign'].map(name=>['utm'+name,params.get('utm_'+name.toLowerCase())||'']))});}
 try{if(!allowed()){sessionStorage.removeItem(key);return;}if(!sessionStorage.getItem(key))sessionStorage.setItem(key,JSON.stringify(initial));}catch{}
}
export function enquiryAttribution(){
 if(typeof window==='undefined')return;
 captureAttribution();let stored:LeadAttribution|undefined;
 try{if(allowed())stored=sanitizeAttribution(JSON.parse(sessionStorage.getItem(key)||'null'));}catch{}
 return sanitizeAttribution({...stored,conversionPath:location.pathname});
}
