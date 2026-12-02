'use strict';
const SIAP='https://siap.educacao.go.gov.br';
let creatingOffscreen=null;
async function ensureOffscreen(){
 const url=chrome.runtime.getURL('offscreen.html');
 const contexts=await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[url]});
 if(contexts.length)return;
 if(!creatingOffscreen){
  creatingOffscreen=chrome.offscreen.createDocument({url:'offscreen.html',reasons:['DOM_PARSER'],justification:'Ler e enviar os formulários autenticados do SIAP sem abrir abas ou janelas visíveis.'}).finally(()=>{creatingOffscreen=null});
 }
 await creatingOffscreen;
}
async function callOffscreen(type,payload={}){
 await ensureOffscreen();
 const result=await chrome.runtime.sendMessage({target:'PRAXIS_OFFSCREEN',type,payload});
 if(!result)throw new Error('O documento interno do PRAXIS não respondeu.');
 if(!result.ok&&result.message)throw new Error(result.message);
 return result;
}
async function navigation(mode='filters'){
 const r=await callOffscreen('GET_NAVIGATION');
 return{type:'NAVIGATION_DATA',payload:{...(r.payload||{}),_mode:mode}};
}
async function runCommand(message){
 const cmd=message.type,p=message.payload||{};
 if(cmd==='RELOAD_NAVIGATION'){
  const r=await callOffscreen('NAVIGATE');
  return{type:'NAVIGATION_DATA',payload:{...(r.payload||{}),_mode:'filters'}};
 }
 if(cmd==='GET_NAVIGATION'){
  let r=await callOffscreen('GET_NAVIGATION');
  if(!r.payload?.fields||!Object.keys(r.payload.fields).length){r=await callOffscreen('NAVIGATE')}
  return{type:'NAVIGATION_DATA',payload:{...(r.payload||{}),_mode:'filters'}};
 }
 if(cmd==='CHANGE_COMPOSITION'||cmd==='CHANGE_SERIES'){
  const id=cmd==='CHANGE_COMPOSITION'?'cphFuncionalidade_cphCampos_ddlComposicao':'cphFuncionalidade_cphCampos_ddlSerie';
  await callOffscreen('SET_FILTER',{id,value:p.value,postback:true});
  return await navigation('filters');
 }
 if(cmd==='SEARCH_CLASSES'){
  const steps=[
   ['cphFuncionalidade_cphCampos_ddlComposicao',p.composition,true],
   ['cphFuncionalidade_cphCampos_ddlSerie',p.series,true],
   ['cphFuncionalidade_cphCampos_txtAnoLetivo',p.year,false],
   ['cphFuncionalidade_cphCampos_ddlBimestre',p.bimester,false],
   ['cphFuncionalidade_cphCampos_ddlTurno',p.shift,false],
   ['cphFuncionalidade_cphCampos_ddlDisciplina',p.subject,false]
  ];
  for(const [id,value,postback] of steps){
   if(value==null||value==='')continue;
   await callOffscreen('SET_FILTER',{id,value,postback});
  }
  await callOffscreen('LIST_CLASSES');
  return await navigation('classes');
 }
 if(cmd==='OPEN_CLASS'){
  await callOffscreen('SELECT_CLASS',{classText:p.classText});
  await callOffscreen('OPEN_NOTES');
  const snap=await callOffscreen('READ_SIAP');
  if(!snap.payload?.columns?.length)throw new Error('A turma foi aberta, mas as colunas A e B não foram identificadas.');
  return{type:'SIAP_SNAPSHOT',payload:snap.payload};
 }
 if(cmd==='READ_SIAP'||cmd==='REQUEST_SIAP_SNAPSHOT'){
  const snap=await callOffscreen('READ_SIAP');
  return{type:'SIAP_SNAPSHOT',payload:snap.payload||{}};
 }
 if(cmd==='APPLY_COLUMN'){
  const result=await callOffscreen('APPLY_COLUMN',p);
  return{type:'APPLY_RESULT',payload:result};
 }
 throw new Error('Comando do PRAXIS não reconhecido.');
}
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
 if(message?.target!=='PRAXIS_BACKGROUND')return;
 if(sender.tab?.id==null){sendResponse({type:'BRIDGE_ERROR',payload:{message:'Não foi possível identificar a janela do PRAXIS.'}});return}
 runCommand(message).then(sendResponse).catch(error=>sendResponse({type:'BRIDGE_ERROR',payload:{message:'Conexão silenciosa indisponível: '+(error?.message||'falha desconhecida')+'. Nenhuma aba ou janela do SIAP foi aberta.'}}));
 return true;
});