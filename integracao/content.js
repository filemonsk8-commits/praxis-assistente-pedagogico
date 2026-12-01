(()=>{'use strict';
const APP_URL='https://filemonsk8-commits.github.io/praxis-assistente-pedagogico/';
const APP_ORIGIN=new URL(APP_URL).origin, SIAP_ORIGIN='https://siap.educacao.go.gov.br';
const BUTTON_ID='praxis-open-app-button', APP_SOURCE='PRAXIS_APP', BRIDGE_SOURCE='PRAXIS_BRIDGE';
if(window.top!==window.self||location.origin!==SIAP_ORIGIN||document.getElementById(BUTTON_ID))return;
let appWindow=null,busy=false;

function textOf(el){return(el&&(el.innerText||el.textContent)||'').replace(/\s+/g,' ').trim().slice(0,500)}
function visible(el){if(!el||!el.isConnected)return false;const view=el.ownerDocument.defaultView;if(!view)return false;const s=view.getComputedStyle(el);return el.getClientRects().length>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.visibility!=='collapse'}
function eligible(input){return!!input&&input.isConnected&&!input.disabled&&!input.readOnly&&visible(input)}
function documents(){
 const result=[document];
 document.querySelectorAll('iframe,frame').forEach(frame=>{try{const doc=frame.contentDocument||frame.contentWindow.document;if(doc&&!result.includes(doc))result.push(doc)}catch(e){}});
 return result
}
function inactive(item){
 if(!item)return false;if(item.getAttribute('data-status')==='1')return true;
 const state=item.querySelector('.controle.situacao');if(!state)return false;
 const value=[state.getAttribute('title')||'',state.getAttribute('aria-label')||'',state.textContent||''].join(' ');
 return /rem\.?\s*p\/|remanej|transferid|inativ|desligad|cancelad|desistent|evadid/i.test(value)
}
function readColumns(){
 const docs=documents(),columns=[];
 docs.forEach((doc,docIndex)=>{
  const lists=[...doc.querySelectorAll('.listaDeNotas')].filter(visible);
  lists.forEach((list,listIndex)=>{
   const items=[...list.querySelectorAll('.item')].filter(item=>item.closest('.listaDeNotas')===list);
   if(!items.length)return;
   const rows=[],errors=[];let lastTop=-Infinity;
   items.forEach((item,i)=>{
    const position=i+1,top=item.getBoundingClientRect().top;
    if(top+1<lastTop)errors.push({position,reason:'Ordem visual diferente da ordem da lista'});
    lastTop=top;
    const all=[...item.querySelectorAll('input.seeTextField,input[type="text"]')],edit=all.filter(eligible),isInactive=inactive(item);
    const row={position,label:textOf(item),action:'ERROR',inputCount:all.length,editableCount:edit.length,currentValue:all.length===1?String(all[0].value||'').trim():'',inactive:isInactive};
    if(all.length===0)row.action='SKIP';
    else if(edit.length===0)errors.push({position,reason:'Campo encontrado, mas não editável ou invisível'});
    else if(all.length!==1||edit.length!==1)errors.push({position,reason:'Quantidade ambígua de campos'});
    else if(isInactive)errors.push({position,reason:'Indicador de inatividade com campo editável'});
    else{row.action='WRITE';row.currentValue=String(edit[0].value||'').trim()}
    rows.push(row)
   });
   const fingerprint=JSON.stringify(rows.map(r=>[r.position,r.label,r.action,r.inputCount,r.editableCount,r.currentValue,r.inactive]));
   columns.push({docIndex,listIndex,totalRows:items.length,editableCount:rows.filter(r=>r.action==='WRITE').length,skipCount:rows.filter(r=>r.action==='SKIP').length,errors,rows,fingerprint})
  })
 });
 return columns.slice(0,2)
}
function makeSnapshot(){
 const path=location.pathname||'/';let pageType='outra tela do SIAP';
 if(/LancamentoNotasModeloListagem\.aspx/i.test(path))pageType='listagem de lançamentos';
 if(/LancamentoNotasModeloEdicao\.aspx/i.test(path))pageType='edição de lançamento';
 return{capturedAt:new Date().toISOString(),title:document.title||'',path,pageType,columns:readColumns()}
}
function send(type,payload={}){if(appWindow&&!appWindow.closed)appWindow.postMessage({source:BRIDGE_SOURCE,type,payload},APP_ORIGIN)}
function setValue(input,value){
 const view=input.ownerDocument.defaultView,setter=Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype,'value')?.set;
 input.focus();if(setter)setter.call(input,value);else input.value=value;
 input.dispatchEvent(new view.Event('input',{bubbles:true}));input.dispatchEvent(new view.Event('change',{bubbles:true}));input.blur();
 input.style.border='2px solid #22c55e';input.style.backgroundColor='#f0fdf4'
}
function inspect(payload){
 if(!payload||!Number.isInteger(payload.columnIndex)||!Array.isArray(payload.notes))return{error:'Os dados recebidos do PRAXIS são inválidos.'};
 const columns=readColumns(),column=columns[payload.columnIndex];
 if(!column)return{error:'A coluna selecionada não foi encontrada. Atualize a leitura do SIAP.'};
 if(column.errors.length)return{error:'A coluna contém '+column.errors.length+' posição(ões) que precisam de revisão. Nenhuma nota foi preenchida.'};
 if(column.fingerprint!==payload.fingerprint)return{error:'A estrutura ou os valores dos campos mudaram desde a conferência. Atualize a leitura e confira novamente.'};
 let notes=payload.notes.map(v=>String(v??'').trim());
 while(notes.length>column.totalRows&&notes[notes.length-1]==='')notes.pop();
 if(notes.length!==column.totalRows)return{error:'A coluna possui '+column.totalRows+' posições, mas foram recebidas '+notes.length+' linhas.'};
 const missing=column.rows.filter(r=>r.action==='WRITE'&&notes[r.position-1]==='');
 if(missing.length)return{error:'Há notas vazias em campos editáveis nas posições: '+missing.map(r=>r.position).join(', ')+'.'};
 const overwrites=column.rows.filter(r=>r.action==='WRITE'&&r.currentValue!=='');
 if(overwrites.length&&payload.allowOverwrite!==true)return{error:'Há campos já preenchidos. Confirme a substituição no aplicativo.'};
 return{columns,column,notes,overwrites}
}
async function applyColumn(payload){
 if(busy)return send('APPLY_RESULT',{ok:false,message:'Já existe um preenchimento em andamento.'});
 const first=inspect(payload);if(first.error)return send('APPLY_RESULT',{ok:false,message:first.error});
 const checked=inspect(payload);if(checked.error)return send('APPLY_RESULT',{ok:false,message:checked.error});
 busy=true;let filled=0,skipped=0;
 try{
  const docs=documents(),column=checked.column,doc=docs[column.docIndex];
  const list=doc&&[...doc.querySelectorAll('.listaDeNotas')].filter(visible)[column.listIndex];
  const items=list?[...list.querySelectorAll('.item')].filter(item=>item.closest('.listaDeNotas')===list):[];
  if(items.length!==column.totalRows)throw new Error('A quantidade de alunos mudou antes do preenchimento.');
  for(const row of column.rows){
   if(row.action==='SKIP'){skipped++;continue}
   const item=items[row.position-1],input=item?.querySelector('input.seeTextField,input[type="text"]');
   if(!input||!eligible(input)||inactive(item))throw new Error('Campo inválido ou indisponível na posição '+row.position+'.');
   setValue(input,checked.notes[row.position-1]);filled++;
   await new Promise(resolve=>window.setTimeout(resolve,80))
  }
  await new Promise(resolve=>window.setTimeout(resolve,700));
  send('APPLY_RESULT',{ok:true,message:'Concluído: '+filled+' campo(s) preenchido(s) na coluna '+String.fromCharCode(65+payload.columnIndex)+'. '+skipped+' posição(ões) sem campo foram puladas.'})
 }catch(error){send('APPLY_RESULT',{ok:false,message:'Preenchimento interrompido após '+filled+' campo(s). '+(error?.message||'Erro desconhecido')+' Confira os campos já alterados.'})}
 finally{busy=false}
}
const style=document.createElement('style');style.textContent='#praxis-open-app-button{position:fixed;right:18px;bottom:18px;z-index:2147483647;border:1px solid #72a9ff;border-radius:999px;padding:12px 17px;color:#fff;background:linear-gradient(110deg,#347df0,#245dcc);box-shadow:0 8px 28px #00132f70;font:750 13px system-ui,sans-serif;cursor:pointer;letter-spacing:.02em}#praxis-open-app-button:hover{filter:brightness(1.08)}';document.documentElement.appendChild(style);
const button=document.createElement('button');button.id=BUTTON_ID;button.type='button';button.textContent='Abrir PRAXIS';
button.addEventListener('click',()=>{
 if(appWindow&&!appWindow.closed){appWindow.focus();send('SIAP_SNAPSHOT',makeSnapshot());return}
 appWindow=window.open(APP_URL,'_blank');
 if(!appWindow){button.textContent='Permita pop-ups do SIAP';window.setTimeout(()=>button.textContent='Abrir PRAXIS',3500);return}
 button.textContent='PRAXIS aberto em outra aba';window.setTimeout(()=>button.textContent='Abrir PRAXIS',2500)
});
document.documentElement.appendChild(button);
window.addEventListener('message',event=>{
 if(event.origin!==APP_ORIGIN||!appWindow||event.source!==appWindow)return;
 const message=event.data;if(!message||message.source!==APP_SOURCE)return;
 if(message.type==='PRAXIS_READY'||message.type==='REQUEST_SIAP_SNAPSHOT')send('SIAP_SNAPSHOT',makeSnapshot());
 if(message.type==='APPLY_COLUMN')applyColumn(message.payload||{})
});
})();