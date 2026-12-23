/** Share push and polling observations; retain refreshes until forms are safe. */
export function createWebsiteSync(refresh:()=>void,settingsChanged:()=>void,canRefresh:()=>boolean){
 const revisions:{catalogue?:string;settings?:string}={};
 let pending=false;
 return {
  observe(kind:'catalogue'|'settings',next:unknown){
   if(typeof next!=='string'||!/^[a-f0-9]{64}$/.test(next)||revisions[kind]===next)return;
   revisions[kind]=next;pending=true;
   if(kind==='settings')settingsChanged();
  },
  flush(){if(pending&&canRefresh()){pending=false;refresh();}}
 };
}
