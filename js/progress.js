/* STAGE_6 — PWA install, offline shell, Android calendar reminders and body progression */
(function(){
  let swRegistration=null;
  const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  const localGet=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??fallback}catch(e){return fallback}};
  const localSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const datePlus=(value,days)=>{const d=new Date(value+'T12:00:00');d.setDate(d.getDate()+days);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const daysUntil=date=>Math.round((new Date(date+'T12:00:00')-new Date(today()+'T12:00:00'))/86400000);
  const dueNotes=()=>s.calendarNotes.map((x,i)=>({x,i,days:daysUntil(x.date)})).filter(r=>[0,1,3].includes(r.days));
  async function notifyDue(){
    if(!('Notification' in window)||Notification.permission!=='granted')return;
    const sent=localGet('moi-ritm-notified-v1',[]);
    for(const row of dueNotes()){
      const key=row.i+'|'+row.x.date+'|'+row.days;
      if(sent.includes(key))continue;
      const label=row.days===3?'Через 3 дня':row.days===1?'Завтра':'Сегодня';
      const options={body:row.x.note||label+' · '+row.x.date,tag:'moi-ritm-'+key,data:{url:'./'}};
      try{
        const reg=swRegistration||await navigator.serviceWorker?.ready;
        if(reg&&reg.showNotification)await reg.showNotification(label+': '+row.x.title,options);
        else new Notification(label+': '+row.x.title,options);
        sent.push(key);
      }catch(e){}
    }
    localSet('moi-ritm-notified-v1',sent.slice(-200));
  }
  async function enableNotifications(){
    if(!('Notification' in window)){alert('Этот браузер не поддерживает системные уведомления. Напоминания всё равно останутся в календаре и внутри приложения.');return;}
    try{
      const permission=await Notification.requestPermission();
      if(permission==='granted'){await notifyDue();$('status').textContent='Уведомления разрешены. Напоминания будут показываться внутри приложения и как системные уведомления, когда приложение активно.';}
      else $('status').textContent='Разрешение не выдано. Напоминания по-прежнему доступны внутри календаря приложения.';
    }catch(e){$('status').textContent='Не удалось включить уведомления в этом браузере.';}
  }
  function progressionRows(){
    const map=new Map();
    (s.workouts||[]).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).forEach(w=>{
      (w.exercises||[]).forEach(ex=>{
        const name=String(ex.name||'').trim(),key=name.toLocaleLowerCase('ru-RU');
        if(!key)return;
        map.set(key,{name,date:w.date,sets:Array.isArray(ex.sets)?ex.sets:[]});
      });
    });
    return [...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru'));
  }
  function exerciseChart(name){const h=[...s.workouts].sort((a,b)=>a.date.localeCompare(b.date)).flatMap(w=>w.exercises.filter(e=>e.name.trim().toLowerCase()===name.toLowerCase()).map(e=>({d:w.date,w:Math.max(...e.sets.map(x=>x.weight))}))).slice(-8);return h.length>1?lineChart(h.map(x=>x.w),h.map(x=>x.d.slice(8)+'.'+x.d.slice(5,7)),'кг'):''}
  function renderBodyProgress(){
    if(page!=='fitness')return;
    const view=$('view');if(view.querySelector('#body-strength-progress'))return;
    const rows=progressionRows(),recent=(s.workouts||[]).filter(w=>daysUntil(w.date)<=6&&daysUntil(w.date)>=0).length;
    const box=document.createElement('section');box.id='body-strength-progress';box.className='section';
    let content='';
    if(!rows.length)content='<p class="muted">Запиши первую силовую тренировку — здесь появятся история упражнений и ориентир следующего рабочего веса.</p>';
    else content='<label class="progression-search">Найти упражнение<input type="search" id="progressionSearch" placeholder="Например, жим лёжа"></label><div class="progression-list">'+rows.map(row=>{
      const rc=window.recommend(row.name),next={weight:rc.weight,reason:rc.text};
      return '<details class="progression-item" data-exercise="'+esc(row.name.toLocaleLowerCase('ru-RU'))+'"><summary><span class="progression-item-title"><b>'+esc(row.name)+'</b><small>'+esc(row.date)+'</small></span><span class="progression-next">'+(next.weight===null?'—':next.weight.toLocaleString('ru-RU')+' кг')+'</span></summary><div class="progression-detail">'+exerciseChart(row.name)+'<div class="progression-value"><span>Следующий рабочий вес</span><strong>'+(next.weight===null?'—':next.weight.toLocaleString('ru-RU')+' кг')+'</strong></div><small class="muted">Последние подходы: '+row.sets.map(x=>Number(x.weight).toLocaleString('ru-RU')+' кг × '+x.reps+' · запас '+(x.rir??2)).join(' / ')+'</small><p class="muted progression-reason">'+esc(next.reason)+'</p></div></details>';
    }).join('')+'</div>'
    box.innerHTML='<div class="card"><div class="row"><div><div class="eyebrow">СИЛА И ВОССТАНОВЛЕНИЕ</div><h2>Прогресс тренировок</h2></div><span class="pill">По последним записям</span></div>'+
      '<div class="grid progression-summary"><div class="body-metric"><small>Силовых за 7 дней</small><div class="value">'+recent+'</div></div><div class="body-metric"><small>Упражнений с историей</small><div class="value">'+rows.length+'</div></div></div>'+content+
      '<p class="muted">Рекомендация — ориентир, а не команда повышать вес. Если техника ухудшается, появляется боль или сильная усталость, оставь вес прежним или снизь его.</p></div>';
    const firstSection=view.querySelector('.section');
    if(firstSection)view.insertBefore(box,firstSection);else view.appendChild(box);
  }
  hooks.push(function(){renderBodyProgress();});
  document.addEventListener('click',function(e){
    const b=e.target.closest('button');if(!b)return;
    
    if(b.dataset.act==='calendarEnableNotifications'){e.preventDefault();e.stopImmediatePropagation();enableNotifications();return;}
  },true);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)notifyDue();});
  setInterval(()=>{if(!document.hidden)notifyDue();},60000);
  if('serviceWorker' in navigator&&location.protocol==='https:'){
    navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{swRegistration=reg;notifyDue();}).catch(()=>{});
  }
  renderBodyProgress();
  document.addEventListener('input',e=>{if(e.target.id!=='progressionSearch')return;const q=e.target.value.trim().toLocaleLowerCase('ru-RU');document.querySelectorAll('.progression-item').forEach(item=>{item.hidden=!item.dataset.exercise.includes(q);});});
  notifyDue();
})();
