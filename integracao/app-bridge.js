(()=>{'use strict';
const APP_ORIGIN='https://filemonsk8-commits.github.io';
if(location.origin!==APP_ORIGIN||!location.pathname.startsWith('/praxis-assistente-pedagogico/'))return;
const PAGE_SOURCE='PRAXIS_APP',BRIDGE_SOURCE='PRAXIS_BRIDGE';
window.addEventListener('message',event=>{
 if(event.source!==window||event.origin!==location.origin)return;
 const msg=event.data;if(!msg||msg.source!==PAGE_SOURCE||typeof msg.type!=='string')return;
 chrome.runtime.sendMessage({target:'PRAXIS_BACKGROUND',type:msg.type,payload:msg.payload||{}},response=>{
  if(chrome.runtime.lastError){window.postMessage({source:BRIDGE_SOURCE,type:'BRIDGE_ERROR',payload:{message:'O conector não respondeu. Verifique se a extensão está instalada e ativa.'}},location.origin);return}
  if(response)window.postMessage({source:BRIDGE_SOURCE,type:response.type,payload:response.payload||{}},location.origin);
 });
});
})();