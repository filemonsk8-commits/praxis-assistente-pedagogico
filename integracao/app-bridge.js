(()=>{'use strict';
const APP_ORIGIN='https://filemonsk8-commits.github.io';
const APP_PATH=/^\/praxis-assistente-pedagogico(?:\/|$)/;
if(location.origin!==APP_ORIGIN||!APP_PATH.test(location.pathname))return;
const PAGE_SOURCE='PRAXIS_APP',BRIDGE_SOURCE='PRAXIS_BRIDGE';
window.addEventListener('message',event=>{
 if(event.source!==window||event.origin!==location.origin)return;
 const msg=event.data;if(!msg||msg.source!==PAGE_SOURCE||typeof msg.type!=='string')return;
 if(msg.type==='PRAXIS_READY'){
  window.postMessage({source:BRIDGE_SOURCE,type:'BRIDGE_PRESENT',payload:{version:'0.4.6'}},location.origin);
  return;
 }
 try{
  chrome.runtime.sendMessage({target:'PRAXIS_BACKGROUND',type:msg.type,payload:msg.payload||{}},response=>{
   if(chrome.runtime.lastError){window.postMessage({source:BRIDGE_SOURCE,type:'BRIDGE_ERROR',payload:{message:'A extensão foi detectada, mas o serviço em segundo plano não respondeu: '+chrome.runtime.lastError.message}},location.origin);return}
   if(response)window.postMessage({source:BRIDGE_SOURCE,type:response.type,payload:response.payload||{}},location.origin);
  });
 }catch(error){
  window.postMessage({source:BRIDGE_SOURCE,type:'BRIDGE_ERROR',payload:{message:'Falha ao chamar o serviço em segundo plano da extensão.'}},location.origin);
 }
});
})();