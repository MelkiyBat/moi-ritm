(function(){
  function enhanceControls(root=document){
    root.querySelectorAll('input[type="date"],input[type="month"],input[type="number"]').forEach(input=>{
      if(input.closest('.date-stepper,.number-stepper,.set-editor-row')||['amount','adjust'].includes(input.name))return;
      const type=input.type,wrap=document.createElement('div');
      wrap.className=type==='number'?'number-stepper':'date-stepper';
      const prev=document.createElement('button');prev.type='button';prev.className='stepper-button';prev.textContent='−';prev.dataset.control='step';prev.dataset.delta='-1';prev.setAttribute('aria-label',type==='number'?'Уменьшить значение':'Предыдущая дата');
      const next=document.createElement('button');next.type='button';next.className='stepper-button';next.textContent='+';next.dataset.control='step';next.dataset.delta='1';next.setAttribute('aria-label',type==='number'?'Увеличить значение':'Следующая дата');
      input.parentNode.insertBefore(wrap,input);wrap.append(prev,input,next);
    });
    root.querySelectorAll('select#analyticsMonth').forEach(select=>{
      if(select.closest('.select-stepper'))return;
      const wrap=document.createElement('div');wrap.className='select-stepper';
      const prev=document.createElement('button');prev.type='button';prev.className='stepper-button';prev.textContent='‹';prev.dataset.control='select-step';prev.dataset.delta='-1';prev.setAttribute('aria-label','Предыдущий месяц');
      const next=document.createElement('button');next.type='button';next.className='stepper-button';next.textContent='›';next.dataset.control='select-step';next.dataset.delta='1';next.setAttribute('aria-label','Следующий месяц');
      select.parentNode.insertBefore(wrap,select);wrap.append(prev,select,next);
    });
  }
  enhanceControls();
  const observer=new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches?.('input'))enhanceControls(n.parentNode);enhanceControls(n);}})));
  observer.observe(document.body,{childList:true,subtree:true});
  // Select the current numeric value on focus so the next input replaces it.
  document.addEventListener('focusin',e=>{
    const input=e.target;
    if(!(input instanceof HTMLInputElement)||input.type!=='number'||input.disabled||input.readOnly)return;
    window.setTimeout(()=>{
      if(document.activeElement!==input)return;
      try{input.select()}catch(_){}
    },0);
  },true);
  document.addEventListener('click',e=>{
    const selectButton=e.target.closest('button[data-control="select-step"]');
    if(selectButton){const select=selectButton.parentElement.querySelector('select');if(!select)return;const next=Math.max(0,Math.min(select.options.length-1,select.selectedIndex+Number(selectButton.dataset.delta)));if(next!==select.selectedIndex){select.selectedIndex=next;select.dispatchEvent(new Event('change',{bubbles:true}));}return;}
    const b=e.target.closest('button[data-control="step"]');if(!b)return;
    const input=b.parentElement.querySelector('input');if(!input)return;
    const delta=Number(b.dataset.delta),step=Number(input.dataset.step||(input.name==='hours'?.5:input.name==='rate'?10:input.step))||1,min=input.min===''?-Infinity:Number(input.min),max=input.max===''?Infinity:Number(input.max);
    if(input.type==='date'){
      const d=new Date(input.value+'T12:00:00');if(Number.isNaN(d.getTime()))return;d.setDate(d.getDate()+delta);
      input.value=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    }else if(input.type==='month'){
      const [y,m]=input.value.split('-').map(Number);const d=new Date(y,m-1+delta,1,12);
      input.value=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
    }else{
      const current=input.value===''?0:Number(input.value),precision=(String(step).split('.')[1]||'').length;
      const next=Math.min(max,Math.max(min,Number((current+delta*step).toFixed(precision))));
      input.value=String(next);
    }
    input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));
  },true);
})();
