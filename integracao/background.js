'use strict';
const SIAP_ORIGIN='https://siap.educacao.go.gov.br';
const SIAP_MATCH=SIAP_ORIGIN+'/*';
const HIDDEN_TAB_KEY='praxisHiddenSiapTabId';
const LAST_ACTIVITY_URL_KEY='praxisLastActivityUrl';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function isSiapUrl(value){try{const u=new URL(value);return u.origin===SIAP_ORIGIN}catch{return false}}
function isActivityUrl(value){try{const u=new URL(value);return u.origin===SIAP_ORIGIN&&/\/(NotasModeloEdicao)\.aspx$/i.test(u.pathname)}catch{return false}}
async function waitForTabComplete(tabId,timeout=35000){const current=await chrome.tabs.get(tabId).catch(()=>null);if(!current)return false;if(current.status==='complete')return true;return new Promise(resolve=>{let doneOnce=false;const done=value=>{if(doneOnce)return;doneOnce=true;clearTimeout(timer);chrome.tabs.onUpdated.removeListener(listener);resolve(value)};const listener=(id,info)=>{if(id===tabId&&info.status==='complete')done(true)};const timer=setTimeout(()=>done(false),timeout);chrome.tabs.onUpdated.addListener(listener)})}
async function hideTab(tabId){if(typeof chrome.tabs.hide!=='function')throw new Error('Este Chrome não oferece suporte a abas ocultas. Nenhuma aba visível do SIAP será utilizada.');await chrome.tabs.hide(tabId);const tab=await chrome.tabs.get(tabId);if(!tab.hidden)throw new Error('O Chrome não confirmou que a aba do SIAP ficou oculta.');return tab}
async function getHiddenSiapTab(){const saved=await chrome.storage.session.get(HIDDEN_TAB_KEY);let tab=Number.isInteger(saved[HIDDEN_TAB_KEY])?await chrome.tabs.get(saved[HIDDEN_TAB_KEY]).catch(()=>null):null;if(tab&&isSiapUrl(tab.url)&&tab.hidden)return tab;
 const existing=(await chrome.tabs.query({url:SIAP_MATCH})).find(t=>t.hidden&&isSiapUrl(t.url));if(existing){await chrome.storage.session.set({[HIDDEN_TAB_KEY]:existing.id});return existing}
 const created=await chrome.tabs.create({url:SIAP_ORIGIN+'/DiarioEscolarListagem.aspx',active:false});
 try{tab=await hideTab(created.id)}catch(error){await chrome.tabs.remove(created.id).catch(()=>{});throw error}
 await chrome.storage.session.set({[HIDDEN_TAB_KEY]:tab.id});
 await waitForTabComplete(tab.id);
 return await chrome.tabs.get(tab.id);
}
async function ensureHidden(tabId){const tab=await chrome.tabs.get(tabId).catch(()=>null);if(!tab)throw new Error('A aba oculta do SIAP não está mais disponível.');if(!tab.hidden)await hideTab(tabId);return tab}
async function sendToSiap(tabId,command,payload={}){let lastError;for(let i=0;i<18;i++){await ensureHidden(tabId);try{const result=await chrome.tabs.sendMessage(tabId,{target:'PRAXIS_SIAP',type:command,payload});if(result)return result;lastError=new Error('O conector do SIAP ainda não respondeu.')}catch(e){lastError=e}await sleep(600)}throw lastError||new Error('Tempo esgotado aguardando o SIAP.')}
async function runCommand(message){
 const tab=await getHiddenSiapTab();await waitForTabComplete(tab.id);
 const cmd=message.type,payload=message.payload||{};
 if(cmd==='RELOAD_NAVIGATION'){
  await chrome.tabs.update(tab.id,{url:SIAP_ORIGIN+'/DiarioEscolarListagem.aspx',active:false});
  await sleep(500);await waitForTabComplete(tab.id);
  await ensureHidden(tab.id);
  const nav=await sendToSiap(tab.id,'GET_NAVIGATION',{});
  if(!nav?.ok)throw new Error(nav?.message||'Não foi possível carregar os filtros do Diário.');
  return{type:'NAVIGATION_DATA',payload:{...(nav.payload||{}),_mode:'filters'}};
 }
 if(cmd==='CHANGE_COMPOSITION'||cmd==='CHANGE_SERIES'){
  const id=cmd==='CHANGE_COMPOSITION'?'cphFuncionalidade_cphCampos_ddlComposicao':'cphFuncionalidade_cphCampos_ddlSerie';
  const changed=await sendToSiap(tab.id,'SET_FILTER',{id,value:payload.value,postback:true});
  if(!changed?.ok)throw new Error(changed?.message||'Não foi possível atualizar as opções do filtro.');
  if(changed.changed){await sleep(500);await waitForTabComplete(tab.id);}
  const nav=await sendToSiap(tab.id,'GET_NAVIGATION',{});
  if(!nav?.ok)throw new Error(nav?.message||'Não foi possível atualizar os filtros.');
  return{type:'NAVIGATION_DATA',payload:{...(nav.payload||{}),_mode:'filters'}};
 }
 if(cmd==='SEARCH_CLASSES'){
  const steps=[
   ['cphFuncionalidade_cphCampos_ddlComposicao',payload.composition,true],
   ['cphFuncionalidade_cphCampos_ddlSerie',payload.series,true],
   ['cphFuncionalidade_cphCampos_txtAnoLetivo',payload.year,false],
   ['cphFuncionalidade_cphCampos_ddlBimestre',payload.bimester,false],
   ['cphFuncionalidade_cphCampos_ddlTurno',payload.shift,false],
   ['cphFuncionalidade_cphCampos_ddlDisciplina',payload.subject,false]
  ];
  for(const [id,value,postback] of steps){if(value==null||value==='')continue;let r=await sendToSiap(tab.id,'SET_FILTER',{id,value,postback});if(!r?.ok)throw new Error(r?.message||'Não foi possível aplicar um dos filtros do Diário.');if(r.changed&&postback){await sleep(500);await waitForTabComplete(tab.id)}}
  let listed=await sendToSiap(tab.id,'LIST_CLASSES',{});if(!listed?.ok)throw new Error(listed?.message||'Não foi possível listar as turmas.');await sleep(500);await waitForTabComplete(tab.id);
  const nav=await sendToSiap(tab.id,'GET_NAVIGATION',{});
  if(!nav?.ok)throw new Error(nav?.message||'Não foi possível ler as turmas encontradas.');
  return{type:'NAVIGATION_DATA',payload:{...(nav.payload||{}),_mode:'classes'}};
 }
 if(cmd==='OPEN_CLASS'){
  let selected=await sendToSiap(tab.id,'SELECT_CLASS',{classText:payload.classText});if(!selected?.ok)throw new Error(selected?.message||'Não foi possível selecionar a turma.');await sleep(500);await waitForTabComplete(tab.id);
  let opened=await sendToSiap(tab.id,'OPEN_NOTES',{});if(!opened?.ok)throw new Error(opened?.message||'Não foi possível abrir Notas.');await sleep(500);await waitForTabComplete(tab.id);
  const snap=await sendToSiap(tab.id,'READ_SIAP',{});
  if(!snap?.ok)throw new Error(snap?.message||'Não foi possível ler as colunas A e B.');
  if(!snap.payload?.columns?.length)throw new Error('A turma foi aberta, mas as colunas A e B não foram identificadas.');
  return{type:'SIAP_SNAPSHOT',payload:snap.payload};
 }
 const result=await sendToSiap(tab.id,cmd,payload);
 if(!result?.ok&&result?.message)throw new Error(result.message);
 if(cmd==='READ_SIAP')return{type:'SIAP_SNAPSHOT',payload:result.payload||{}};
 if(cmd==='GET_NAVIGATION')return{type:'NAVIGATION_DATA',payload:result.payload||{}};
 if(cmd==='APPLY_COLUMN')return{type:'APPLY_RESULT',payload:result};
 throw new Error('Comando do PRAXIS não reconhecido.');
}
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
 if(message?.target==='PRAXIS_REGISTER_SIAP'){const url=sender.tab?.url||'';if(isActivityUrl(url))chrome.storage.session.set({[LAST_ACTIVITY_URL_KEY]:url});return}
 if(message?.target!=='PRAXIS_BACKGROUND')return;
 if(sender.tab?.id==null){sendResponse({type:'BRIDGE_ERROR',payload:{message:'Não foi possível identificar a janela do PRAXIS.'}});return}
 runCommand(message).then(sendResponse).catch(error=>sendResponse({type:'BRIDGE_ERROR',payload:{message:'Integração silenciosa indisponível: '+(error?.message||'falha desconhecida')+'. O PRAXIS não abrirá nem reutilizará uma aba visível do SIAP.'}}));
 return true;
});
