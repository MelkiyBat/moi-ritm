/* Переключатель спорта, сводка дня, таймер отдыха, уведомления */
(function(){
  hooks.push(function(){
    if(page==='fitness'||page==='yoga'){
      $('view').insertAdjacentHTML('afterbegin','<div class="segment"><button data-page="fitness" class="'+(page==='fitness'?'on':'')+'">Силовые</button><button data-page="yoga" class="'+(page==='yoga'?'on':'')+'">Йога</button></div>');
      $('nav').querySelector('[data-page="fitness"]').classList.add('active');
    }
    cloud.mark();
    if(page==='home'){
      const c=s.recoveryChecks.find(x=>x.date===today()),w=[...s.workouts].sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
      
      const html='<div class="card today-card">'+(c?'<div class="record-actions"><button type="button" class="record-icon" data-act="recoveryAdd" aria-label="Изменить отметку" title="Изменить">✎</button></div>':'')+'<h2>Сегодня</h2><div class="metric-line">Самочувствие <b>'+(c?'энергия '+c.energy+'/5':'не отмечено')+'</b></div><div class="metric-line">Последняя тренировка <b>'+(w?w.date.split('-').reverse().join('.'):'ещё не было')+'</b></div>'+(c?'':'<p><button data-act="recoveryAdd">Отметить день</button></p>')+'</div>';
      const h1=$('view').querySelector('h1');h1?h1.insertAdjacentHTML('afterend',html):$('view').insertAdjacentHTML('afterbegin',html);
    }});
  let timer;
  document.addEventListener('click',e=>{const b=e.target.closest('[data-act="rest"]');if(!b)return;clearInterval(timer);const end=Date.now()+90000;const tick=()=>{const left=Math.ceil((end-Date.now())/1000);if(left>0)$('status').textContent='Отдых: '+left+' с';else{clearInterval(timer);$('status').textContent='Отдых окончен — следующий подход!';navigator.vibrate?.([200,100,200]);}};tick();timer=setInterval(tick,500);});
  let hide;new MutationObserver(()=>{clearTimeout(hide);if($('status').textContent)hide=setTimeout(()=>$('status').textContent='',3500)}).observe($('status'),{childList:true});
})();
