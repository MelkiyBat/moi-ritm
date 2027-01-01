/* RECOVERY_CHECKIN_STAGE_3 — daily recovery check-in and weekly trends */
(function(){
  if(!Array.isArray(s.recoveryChecks))s.recoveryChecks=[];
  const fmt=(n,d=1)=>Number(n).toFixed(d).replace('.',',');
  const dayKey=()=>today();
  const byDate=()=>[...s.recoveryChecks].sort((a,b)=>b.date.localeCompare(a.date));
  const latestToday=()=>s.recoveryChecks.find(x=>x.date===dayKey());
  const avg=(a,k)=>a.length?a.reduce((n,x)=>n+Number(x[k]||0),0)/a.length:0;
  function weekRows(){
    const now=new Date();now.setHours(0,0,0,0);const from=new Date(now);from.setDate(from.getDate()-6);
    return s.recoveryChecks.filter(x=>{const d=new Date(x.date+'T12:00:00');return d>=from&&d<=now;});
  }
  function weekly(){
    const a=weekRows();if(!a.length)return '<p class="muted">За последние 7 дней пока нет отметок. Заполняй короткий отчёт вечером — появится динамика.</p>';
    const food=Math.round(avg(a,'nutrition')),training=a.filter(x=>x.training==='yes').length;
    return '<div class="recovery-stats"><div class="recovery-stat"><small>Сон в среднем</small><b>'+fmt(avg(a,'sleep'))+' ч</b></div><div class="recovery-stat"><small>Энергия</small><b>'+fmt(avg(a,'energy'))+'/5</b></div><div class="recovery-stat"><small>Усталость</small><b>'+fmt(avg(a,'fatigue'))+'/5</b></div></div>'+
      '<div class="metric-line">Питание, средняя оценка <b>'+food+'/5</b></div><div class="metric-line">Тренировок за неделю <b>'+training+'</b></div><small>Отметок: '+a.length+' из 7 дней. Это ориентиры для наблюдения, не медицинская оценка.</small>';
  }
  function history(){
    const a=byDate().slice(0,7);if(!a.length)return '<p class="muted">История появится после первой отметки.</p>';
    return a.map(x=>'<div class="recovery-row"><div class="meta"><b>'+x.date.split('-').reverse().join('.')+'</b><br><small>Сон '+fmt(x.sleep)+' ч · энергия '+x.energy+'/5 · усталость '+x.fatigue+'/5</small></div><span class="recovery-tag">'+(x.training==='yes'?'Тренировка':'Без тренировки')+'</span><div class="record-actions"><button type="button" data-act="recoveryEdit" data-date="'+x.date+'" aria-label="Изменить отметку" title="Изменить">✎</button><button type="button" data-act="recoveryDeleteDirect" data-date="'+x.date+'" aria-label="Удалить отметку" title="Удалить">×</button></div></div>').join('');
  }
  function renderRecovery(){
    const check=latestToday(),late=new Date().getHours()>=20;
    const prompt=!check&&late?'<div class="recovery-card"><div class="eyebrow">ВЕЧЕРНИЙ ЧЕК-ИН</div><h2>Как прошёл день?</h2><p>Пара минут помогут заметить, хватает ли тебе сна и восстановления после работы.</p><button data-act="recoveryAdd">Заполнить отметку</button></div>':'';
    const todayCard=check?'<div class="recovery-card recovery-today-card"><div class="record-actions"><button type="button" class="record-icon" data-act="recoveryEdit" data-date="'+check.date+'" aria-label="Изменить отметку" title="Изменить">✎</button></div><div class="eyebrow">СЕГОДНЯ УЖЕ ОТМЕЧЕНО</div><h2>Данные сохранены</h2><p>Сон '+fmt(check.sleep)+' ч · энергия '+check.energy+'/5 · усталость '+check.fatigue+'/5.</p></div>':'';
    const area=document.createElement('section');area.className='section';area.innerHTML='<h2>Восстановление</h2>'+prompt+todayCard+
      '<div class="card"><div class="row"><h3>Последние 7 дней</h3><span class="pill">Недельный обзор</span></div>'+weekly()+'</div>'+
      '<div class="card"><div class="row"><h3>История самочувствия</h3><button type="button" class="recovery-plus-button" data-act="recoveryAdd" aria-label="Добавить отметку" title="Добавить отметку">+</button></div><div class="app-scroll-region recovery-history">'+history()+'</div></div>'+
      '<p class="muted">Напоминание сейчас работает внутри приложения: если открыть его вечером после 20:00 и ещё не заполнить отметку, появится приглашение. Автоматическое уведомление Android, когда сайт закрыт, пока не настроено.</p>';
    $('view').appendChild(area);
  }
  function openCheck(date=''){
    const old=date?s.recoveryChecks.find(x=>x.date===date):latestToday();
    const x=old||{date:dayKey(),sleep:7,nutrition:3,training:'no',energy:3,fatigue:3,note:''};
    $('modal').innerHTML='<div class="row modal-heading"><h2>'+(old?'Изменить отметку':'Вечерняя отметка')+'</h2><button type="button" class="app-info-button" data-info-toggle aria-label="Информация">i</button>'+btn('close','×','secondary')+'</div><div class="app-info-panel" hidden>Коротко оцени сон, питание, тренировку, энергию и усталость. Записи помогают отслеживать личную динамику.</div>'+
      '<form id="recoveryForm"><label>Дата<input name="date" type="date" value="'+esc(x.date)+'" required></label>'+
      '<label>Сколько часов спал?<input name="sleep" type="number" min="0" max="16" step="0.5" value="'+esc(x.sleep)+'" required></label>'+
      '<label>Питание за день<select name="nutrition">'+[1,2,3,4,5].map(n=>'<option value="'+n+'" '+(Number(x.nutrition)===n?'selected':'')+'>'+n+' — '+(['','Очень плохо','Слабо','Нормально','Хорошо','Отлично'][n])+'</option>').join('')+'</select></label>'+
      '<label>Была отдельная тренировка?<select name="training"><option value="no" '+(x.training!=='yes'?'selected':'')+'>Нет</option><option value="yes" '+(x.training==='yes'?'selected':'')+'>Да</option></select></label>'+
      '<label>Энергия сегодня<select name="energy">'+[1,2,3,4,5].map(n=>'<option value="'+n+'" '+(Number(x.energy)===n?'selected':'')+'>'+n+' / 5</option>').join('')+'</select></label>'+
      '<label>Общая усталость<select name="fatigue">'+[1,2,3,4,5].map(n=>'<option value="'+n+'" '+(Number(x.fatigue)===n?'selected':'')+'>'+n+' / 5 — '+(['','Почти нет','Небольшая','Средняя','Сильная','Очень сильная'][n])+'</option>').join('')+'</select></label>'+
      '<div class="app-note-field"><label>Комментарий, если нужно<textarea name="note" rows="3" maxlength="1000">'+esc(x.note||'')+'</textarea></label>'+journalToolbar()+'</div>'+
      '<div class="row"><button>Сохранить</button>'+btn('close','Отмена','secondary')+(old?btn('recoveryDelete','Удалить','danger'):'')+'</div></form>';
    $('recoveryForm').onsubmit=e=>{
      e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
      d.sleep=Number(d.sleep);d.nutrition=Number(d.nutrition);d.energy=Number(d.energy);d.fatigue=Number(d.fatigue);
      const idx=s.recoveryChecks.findIndex(z=>z.date===d.date);
      if(idx>=0)s.recoveryChecks[idx]=d;else s.recoveryChecks.push(d);
      save();$('modal').close();render();
    };
    $('modal').dataset.recoveryDate=old?old.date:'';
    $('modal').showModal();
  }
  hooks.push(function(){if(page==='reminders')renderRecovery();});
  document.addEventListener('click',function(e){
    const b=e.target.closest('button');if(!b)return;const a=b.dataset.act;
    if(a==='recoveryAdd'){e.preventDefault();e.stopImmediatePropagation();openCheck();return;}
    if(a==='recoveryEdit'){e.preventDefault();e.stopImmediatePropagation();openCheck(b.dataset.date||dayKey());return;}
    if(a==='recoveryDeleteDirect'){e.preventDefault();e.stopImmediatePropagation();const d=b.dataset.date;if(d&&confirm('Удалить отметку за этот день?')){s.recoveryChecks=s.recoveryChecks.filter(x=>x.date!==d);save();render();}return;}
    if(a==='recoveryDelete'){
      e.preventDefault();e.stopImmediatePropagation();const d=$('modal').dataset.recoveryDate;
      if(d&&confirm('Удалить отметку за этот день?')){s.recoveryChecks=s.recoveryChecks.filter(x=>x.date!==d);save();$('modal').close();render();}
      return;
    }
  },true);
})();
