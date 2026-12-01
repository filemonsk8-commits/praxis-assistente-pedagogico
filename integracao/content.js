(()=>{'use strict';
const SIAP_ORIGIN='https://siap.educacao.go.gov.br';
if(window.top!==window.self||location.origin!==SIAP_ORIGIN)return;
chrome.runtime.sendMessage({target:'PRAXIS_REGISTER_SIAP'});
const wait=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
function textOf(el){return(el&&(el.innerText||el.textContent)||'').replace(/\s+/g,' ').trim().slice(0,500)}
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
function visible(el){if(!el||!el.isConnected)return false;const view=el.ownerDocument.defaultView;if(!view)return false;const s=view.getComputedStyle(el);return el.getClientRects().length>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.visibility!=='collapse'}
function eligible(input){return!!input&&input.isConnected&&!input.disabled&&!input.readOnly&&visible(input)}
function documents(){const result=[document];document.querySelectorAll('iframe,frame').forEach(frame=>{try{const doc=frame.contentDocument||frame.contentWindow.document;if(doc&&!result.includes(doc))result.push(doc)}catch(e){}});return result}
function inactive(item){if(!item)return false;if(item.getAttribute('data-status')==='1')return true;const state=item.querySelector('.controle.situacao');if(!state)return false;const value=[state.getAttribute('title')||'',state.getAttribute('aria-label')||'',state.textContent||''].join(' ');return/rem\.?\s*p\/|remanej|transferid|inativ|desligad|cancelad|desistent|evadid/i.test(value)}
function readColumns(){
 const docs=documents(),columns=[];
 docs.forEach((doc,docIndex)=>{
  const lists=[...doc.querySelectorAll('.listaDeNotas')].filter(visible);
  if(!lists.length)return;
  const roster=rosterFor(doc);
  lists.forEach((list,listIndex)=>{
   const items=[...list.querySelectorAll('.item')].filter(item=>item.closest('.listaDeNotas')===list);
   if(!items.length)return;
   const rows=[],errors=[...roster.errors];
   if(lists.length!==2)errors.push({position:0,reason:'Quantidade de listas diferente de duas; não é seguro identificar A e B.'});
   if(roster.total!==items.length)errors.push({position:0,reason:'Quantidade de estudantes diferente da quantidade de campos de nota.'});
   let lastTop=-Infinity;
   items.forEach((item,i)=>{
    const position=i+1,top=item.getBoundingClientRect().top;
    if(top+1<lastTop)errors.push({position,reason:'Ordem visual diferente da ordem da lista'});
    lastTop=top;
    const matricula=String(item.getAttribute('data-matricula')||'').trim();
    const student=roster.map.get(matricula);
    const all=[...item.querySelectorAll('input.seeTextField,input[type="text"]')],edit=all.filter(eligible);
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
   columns.push({docIndex,listIndex,totalRows:items.length,editableCount:rows.filter(r=>r.action==='WRITE').length,skipCount:rows.filter(r=>r.action==='SKIP').length,transferredCount:rows.filter(r=>r.situation==='T').length,errors,rows,fingerprint,description:list.getAttribute('data-descricao')||''});
  });
 });
 return columns.slice(0,2);
}
function makeSnapshot(){const path=location.pathname||'/';let pageType='outra tela do SIAP';if(/LancamentoNotasModeloListagem\.aspx/i.test(path))pageType='listagem de lançamentos';if(/LancamentoNotasModeloEdicao\.aspx|NotasModeloEdicao\.aspx/i.test(path))pageType='edição de lançamento';return{capturedAt:new Date().toISOString(),title:document.title||'',path,pageType,columns:readColumns()}}
function setValueAndBlur(input,value){const view=input.ownerDocument.defaultView,setter=Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype,'value')?.set;input.focus();if(setter)setter.call(input,value);else input.value=value;input.dispatchEvent(new view.Event('input',{bubbles:true}));input.dispatchEvent(new view.Event('change',{bubbles:true}));input.blur()}
function inspect(payload){if(!payload||!Number.isInteger(payload.columnIndex)||!Array.isArray(payload.notes))return{error:'Os dados recebidos do PRAXIS são inválidos.'};const columns=readColumns(),column=columns[payload.columnIndex];if(!column)return{error:'A coluna selecionada não foi encontrada. Atualize a leitura do SIAP.'};if(column.errors.length)return{error:'A coluna contém '+column.errors.length+' posição(ões) que precisam de revisão. Nenhuma nota foi preenchida.'};if(column.fingerprint!==payload.fingerprint)return{error:'A estrutura ou os valores dos campos mudaram desde a conferência. Atualize a leitura e confira novamente.'};let notes=payload.notes.map(v=>String(v??'').trim());while(notes.length>column.totalRows&&notes[notes.length-1]==='')notes.pop();if(notes.length!==column.totalRows)return{error:'A coluna possui '+column.totalRows+' posições, mas foram recebidas '+notes.length+' linhas.'};const missing=column.rows.filter(r=>r.action==='WRITE'&&notes[r.position-1]==='');if(missing.length)return{error:'Há notas vazias em campos editáveis nas posições: '+missing.map(r=>r.position).join(', ')+'.'};const overwrites=column.rows.filter(r=>r.action==='WRITE'&&r.currentValue!=='');if(overwrites.length&&payload.allowOverwrite!==true)return{error:'Há campos já preenchidos. Confirme a substituição no aplicativo.'};return{column,notes}}
async function applyColumn(payload){
 const first=inspect(payload);if(first.error)return{ok:false,message:first.error};
 const checked=inspect(payload);if(checked.error)return{ok:false,message:checked.error};
 let filled=0,skipped=0,verified=0;
 try{
  const docs=documents(),column=checked.column,doc=docs[column.docIndex],list=doc&&[...doc.querySelectorAll('.listaDeNotas')].filter(visible)[column.listIndex],items=list?[...list.querySelectorAll('.item')].filter(item=>item.closest('.listaDeNotas')===list):[];
  if(items.length!==column.totalRows)throw new Error('A quantidade de alunos mudou antes do lançamento.');
  for(const row of column.rows){
   if(row.action==='SKIP'){skipped++;continue}
   const item=items[row.position-1],input=item?.querySelector('input.seeTextField,input[type="text"]'),value=checked.notes[row.position-1];
   if(!input||!eligible(input)||inactive(item))throw new Error('Campo inválido ou indisponível na posição '+row.position+'.');
   setValueAndBlur(input,value);filled++;
   await wait(450);
   if(!input.isConnected||String(input.value??'').trim()!==value)throw new Error('O campo da posição '+row.position+' não manteve o valor após a mudança de campo.');
   verified++;
  }
  return{ok:true,filled,verified,skipped,message:'Lançamento enviado: '+filled+' campo(s) preenchido(s), com mudança de campo acionada e valor conferido na tela. '+skipped+' posição(ões) foram preservadas, incluindo estudantes transferidos. O salvamento automático ainda precisa ser confirmado após atualizar a página do SIAP.'}
 }catch(error){return{ok:false,filled,verified,skipped,message:'Lançamento interrompido após '+filled+' campo(s), dos quais '+verified+' tiveram o valor conferido na tela. '+(error?.message||'Erro desconhecido')+' Atualize a leitura antes de continuar.'}}
}
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{if(message?.target!=='PRAXIS_SIAP')return;if(message.type==='READ_SIAP'){sendResponse({ok:true,payload:makeSnapshot()});return}if(message.type==='APPLY_COLUMN'){applyColumn(message.payload||{}).then(sendResponse);return true}});
})();