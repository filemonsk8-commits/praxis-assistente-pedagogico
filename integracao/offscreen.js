'use strict';
const SIAP='https://siap.educacao.go.gov.br';
let page=null,pageUrl=SIAP+'/DiarioEscolarListagem.aspx',busy=Promise.resolve();
const textOf=el=>String(el?.textContent||'').replace(/\s+/g,' ').trim().slice(0,500);
function parse(html,url){const doc=new DOMParser().parseFromString(html,'text/html');page=doc;pageUrl=url;return doc}
function formFor(doc=page){return doc?.getElementById('FormularioPrincipal')||doc?.forms?.[0]||null}
function authenticated(doc=page,url=pageUrl){return /\/DiarioEscolarListagem\.aspx$/i.test(new URL(url).pathname)&&!!doc?.getElementById('cphFuncionalidade_cphCampos_ddlComposicao')}
function loginPage(doc,url){return /login|autentic/i.test(new URL(url).pathname)||!!doc?.querySelector('input[type="password"]')}
async function request(url,options={}){
 const response=await fetch(url,{credentials:'include',cache:'no-store',redirect:'follow',...options});
 const finalUrl=response.url||url;
 if(!response.ok)throw new Error('O SIAP respondeu com HTTP '+response.status+'.');
 const html=await response.text();
 const doc=parse(html,finalUrl);
 if(loginPage(doc,finalUrl))throw new Error('A sessão autenticada do SIAP não foi encontrada nas requisições silenciosas. Entre no SIAP normalmente e tente novamente.');
 return doc;
}
function addControl(params,el){
 if(!el.name||el.disabled)return;
 const tag=el.tagName.toLowerCase(),type=String(el.type||'').toLowerCase();
 if(tag==='input'&&['button','submit','reset','image','file'].includes(type))return;
 if(tag==='input'&&['checkbox','radio'].includes(type)&&!el.checked)return;
 if(tag==='select'){
  [...el.options].filter(o=>o.selected&&!o.disabled).forEach(o=>params.append(el.name,o.value));
  return;
 }
 params.append(el.name,el.value??'');
}
function formParams(form,extra={}){
 const params=new URLSearchParams();
 [...form.elements].forEach(el=>addControl(params,el));
 Object.entries(extra).forEach(([k,v])=>{params.delete(k);params.append(k,String(v??''))});
 return params;
}
async function postForm(form,extra={},submitter=null){
 if(!form)throw new Error('Formulário do SIAP não encontrado.');
 const action=new URL(form.getAttribute('action')||pageUrl,pageUrl).href;
 const data={...extra};
 if(submitter?.name)data[submitter.name]=submitter.value||'';
 const body=formParams(form,data);
 const doc=await request(action,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'},body:body.toString()});
 return doc;
}
async function navigate(){const doc=await request(SIAP+'/DiarioEscolarListagem.aspx');return navigation(doc)}
function navigation(doc=page){
 const ids=['cphFuncionalidade_cphCampos_txtAnoLetivo','cphFuncionalidade_cphCampos_ddlComposicao','cphFuncionalidade_cphCampos_ddlSerie','cphFuncionalidade_cphCampos_ddlBimestre','cphFuncionalidade_cphCampos_ddlTurno','cphFuncionalidade_cphCampos_ddlDisciplina'];
 const fields={};
 ids.forEach(id=>{const el=doc?.getElementById(id);if(!el)return;fields[id]={value:String(el.value||''),options:el.tagName==='SELECT'?[...el.options].map(o=>({value:String(o.value),label:textOf(o)})):[]}});
 const rows=[...(doc?.querySelectorAll('#cphFuncionalidade_gdvListagem tr, [id*="gdvListagem"] tr')||[])].map((tr,index)=>{
  const raw=[tr.getAttribute('onclick')||'',...([...tr.querySelectorAll('[onclick],a[href]')].map(el=>(el.getAttribute('onclick')||'')+' '+(el.getAttribute('href')||''))),tr.outerHTML||''].join(' ');
  return{index,text:textOf(tr),postback:raw.match(/__doPostBack\(['"]([^'"]+)['"],['"]([^'"]*)['"]\)/)?.slice(1)||null};
 }).filter(r=>r.text&&r.postback);
 return{path:new URL(pageUrl).pathname,authenticated:authenticated(doc),fields,rows,hasListButton:!!doc?.getElementById('cphFuncionalidade_btnListar'),hasNotesButton:!!doc?.getElementById('cphFuncionalidade_btnAuxiliar3')};
}
async function setFilter(payload){
 const allowed=['cphFuncionalidade_cphCampos_txtAnoLetivo','cphFuncionalidade_cphCampos_ddlComposicao','cphFuncionalidade_cphCampos_ddlSerie','cphFuncionalidade_cphCampos_ddlBimestre','cphFuncionalidade_cphCampos_ddlTurno','cphFuncionalidade_cphCampos_ddlDisciplina'];
 if(!allowed.includes(payload?.id))return{ok:false,message:'Filtro não autorizado.'};
 const el=page?.getElementById(payload.id);if(!el)return{ok:false,message:'O filtro solicitado não está disponível na página atual.'};
 const value=String(payload.value??'');if(el.value===value)return{ok:true,changed:false};
 if(el.tagName==='SELECT'&&![...el.options].some(o=>String(o.value)===value))return{ok:false,message:'A opção solicitada não existe no filtro atual.'};
 el.value=value;
 if(payload.postback){
  const target=el.name;if(!target)return{ok:false,message:'O filtro não possui identificador de postback.'};
  await postForm(formFor(),{'__EVENTTARGET':target,'__EVENTARGUMENT':''});
 }else{
  // Os filtros sem postback são enviados junto com o botão Listar.
 }
 return{ok:true,changed:true};
}
async function listClasses(){
 const button=page?.getElementById('cphFuncionalidade_btnListar');
 if(!button)return{ok:false,message:'Botão Listar não encontrado no Diário do Professor.'};
 await postForm(formFor(),{},button);return{ok:true,submitted:true};
}
async function selectClass(payload){
 const table=page?.querySelector('#cphFuncionalidade_gdvListagem, [id*="gdvListagem"]');
 if(!table)return{ok:false,message:'A lista de turmas ainda não foi carregada.'};
 const wanted=String(payload?.classText||'').replace(/\s+/g,' ').trim();
 const row=[...table.querySelectorAll('tr')].find(tr=>textOf(tr)===wanted)||[...table.querySelectorAll('tr')].find(tr=>textOf(tr).includes(wanted));
 if(!row)return{ok:false,message:'A turma selecionada não foi encontrada na lista atual.'};
 const raw=[row.getAttribute('onclick')||'',...([...row.querySelectorAll('[onclick],a[href]')].map(el=>(el.getAttribute('onclick')||'')+' '+(el.getAttribute('href')||''))),row.outerHTML||''].join(' ');
 const match=raw.match(/__doPostBack\(['"]([^'"]+)['"],['"]([^'"]*)['"]\)/);
 if(!match)return{ok:false,message:'Não foi possível identificar o comando de seleção da turma.'};
 await postForm(formFor(),{'__EVENTTARGET':match[1],'__EVENTARGUMENT':match[2]});
 return{ok:true,selected:true};
}
async function openNotes(){
 const button=page?.getElementById('cphFuncionalidade_btnAuxiliar3');
 if(!button)return{ok:false,message:'O botão Notas não está disponível. Selecione uma turma primeiro.'};
 await postForm(formFor(),{},button);
 return{ok:true,opening:true};
}
function rosterFor(doc){
 const map=new Map(),errors=[];
 const elements=[...doc.querySelectorAll('.item .aluno')].filter(el=>!el.closest('.listaDeNotas'));
 elements.forEach((el,index)=>{
  const item=el.closest('.item'),matricula=String(item?.getAttribute('data-matricula')||'').trim();
  const situation=String(item?.getAttribute('data-codigosituacao')||'').trim().toUpperCase();
  const name=textOf(el).replace(/^\s*\d+\s*[.)-]\s*/,'').trim();
  if(!item||!matricula||!name){errors.push({position:index+1,reason:'Registro de estudante sem nome ou matrícula'});return}
  if(map.has(matricula)){errors.push({position:index+1,reason:'Matrícula duplicada na lista de estudantes'});return}
  map.set(matricula,{name,situation});
 });
 return{map,errors,total:elements.length};
}
function inactive(item){
 if(!item)return false;
 if(item.getAttribute('data-status')==='1')return true;
 const state=item.querySelector('.controle.situacao');if(!state)return false;
 const value=[state.getAttribute('title')||'',state.getAttribute('aria-label')||'',state.textContent||''].join(' ');
 return/rem\.?\s*p\/|remanej|transferid|inativ|desligad|cancelad|desistent|evadid/i.test(value);
}
function hiddenByMarkup(el){
 for(let node=el;node&&node.nodeType===1;node=node.parentElement){
  if(node.hidden||node.getAttribute('aria-hidden')==='true')return true;
  const style=(node.getAttribute('style')||'').replace(/\s/g,'').toLowerCase();
  if(/display:none|visibility:hidden/.test(style))return true;
  if(/\bhidden\b/i.test(node.className?.baseVal||node.className||''))return true;
 }
 return false;
}
function readColumns(){
 const doc=page,lists=[...(doc?.querySelectorAll('.listaDeNotas')||[])].filter(el=>!hiddenByMarkup(el));
 if(!lists.length)return[];
 const roster=rosterFor(doc),columns=[];
 lists.forEach((list,listIndex)=>{
  const items=[...list.querySelectorAll('.item')].filter(item=>item.closest('.listaDeNotas')===list);
  if(!items.length)return;
  const rows=[],errors=[...roster.errors];
  if(lists.length!==2)errors.push({position:0,reason:'Quantidade de listas diferente de duas; não é seguro identificar A e B.'});
  if(roster.total!==items.length)errors.push({position:0,reason:'Quantidade de estudantes diferente da quantidade de campos de nota.'});
  items.forEach((item,i)=>{
   const position=i+1,matricula=String(item.getAttribute('data-matricula')||'').trim(),student=roster.map.get(matricula);
   const all=[...item.querySelectorAll('input.seeTextField,input[type="text"]')],edit=all.filter(input=>!input.disabled&&!input.readOnly&&!hiddenByMarkup(input));
   const isInactive=inactive(item),transferred=student?.situation==='T';
   const row={position,matricula,label:student?.name||'',situation:student?.situation||'',action:'ERROR',inputCount:all.length,editableCount:edit.length,currentValue:all.length===1?String(all[0].value||'').trim():'',inactive:isInactive,reason:''};
   if(!matricula){row.reason='Campo de nota sem matrícula';errors.push({position,reason:row.reason})}
   else if(!student){row.reason='Matrícula não encontrada na lista de estudantes';errors.push({position,reason:row.reason})}
   else if(!['N','T'].includes(student.situation)){row.reason='Situação da matrícula não reconhecida pelo PRAXIS';errors.push({position,reason:row.reason})}
   else if(all.length===0){row.action='SKIP';row.reason='Sem campo de nota'}
   else if(edit.length===0){row.reason='Campo não editável ou invisível';errors.push({position,reason:row.reason})}
   else if(all.length!==1||edit.length!==1){row.reason='Quantidade ambígua de campos';errors.push({position,reason:row.reason})}
   else if(transferred){row.action='SKIP';row.reason='Aluno transferido — situação T no SIAP'}
   else if(isInactive){row.reason='Indicador de inatividade com campo editável';errors.push({position,reason:row.reason})}
   else{row.action='WRITE';row.currentValue=String(edit[0].value||'').trim()}
   rows.push(row);
  });
  const seen=new Set();
  rows.forEach(row=>{if(row.matricula){if(seen.has(row.matricula))errors.push({position:row.position,reason:'Matrícula duplicada na lista de notas'});seen.add(row.matricula)}});
  const fingerprint=JSON.stringify(rows.map(r=>[r.position,r.matricula,r.label,r.situation,r.action,r.inputCount,r.editableCount,r.currentValue,r.inactive]));
  columns.push({docIndex:0,listIndex,totalRows:items.length,editableCount:rows.filter(r=>r.action==='WRITE').length,skipCount:rows.filter(r=>r.action==='SKIP').length,transferredCount:rows.filter(r=>r.situation==='T').length,errors,rows,fingerprint,description:list.getAttribute('data-descricao')||''});
 });
 return columns.slice(0,2);
}
function snapshot(){
 const path=new URL(pageUrl).pathname;
 let pageType='outra tela do SIAP';
 if(/NotasModeloEdicao\.aspx/i.test(path))pageType='edição de lançamento';
 if(/DiarioEscolarListagem\.aspx/i.test(path))pageType='Diário do Professor';
 return{capturedAt:new Date().toISOString(),title:page?.title||'',path,pageType,columns:readColumns()};
}
async function run(message){
 const type=message.type,p=message.payload||{};
 if(type==='NAVIGATE')return{ok:true,payload:await navigate()};
 if(type==='GET_NAVIGATION')return{ok:true,payload:navigation()};
 if(type==='SET_FILTER')return await setFilter(p);
 if(type==='LIST_CLASSES')return await listClasses();
 if(type==='SELECT_CLASS')return await selectClass(p);
 if(type==='OPEN_NOTES')return await openNotes();
 if(type==='READ_SIAP')return{ok:true,payload:snapshot()};
 if(type==='APPLY_COLUMN')return{ok:false,message:'Preenchimento desativado nesta etapa de validação. A leitura e a navegação silenciosas precisam ser confirmadas antes de reativar qualquer escrita no SIAP.'};
 return{ok:false,message:'Comando silencioso não reconhecido.'};
}
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
 if(message?.target!=='PRAXIS_OFFSCREEN')return;
 busy=busy.then(()=>run(message)).then(sendResponse).catch(error=>sendResponse({ok:false,message:error?.message||'Falha na comunicação silenciosa com o SIAP.'}));
 return true;
});