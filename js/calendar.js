/* USABILITY_STAGE_2 — activity calendar and remembered section */
(function(){
  if(!Array.isArray(s.calendarNotes))s.calendarNotes=[];
  let calendarMonth=today().slice(0,7), selectedDate=today();
  const dayEvents=date=>{
    const out=[];
    const add=(arr,label)=>{(arr||[]).forEach(x=>{if(x.date===date)out.push(label(x));});};
    add(s.work,x=>'Смена · '+x.hours+' ч');
    add(s.payments,x=>(x.kind||'Выплата')+' · '+money(x.amount));
    add(s.adjustments,x=>'Корректировка · '+money(x.amount));
    add(s.fitness,x=>'Занятие · '+(x.minutes||0)+' мин');
    add(s.yoga,x=>'Йога · '+(x.minutes||0)+' мин');
    add(s.journal,x=>'Запись в дневнике'+(x.title?' · '+x.title:''));
    add(s.workouts,x=>'Силовая тренировка · '+(x.exercises||[]).length+' упражн.');
    add(s.recoveryChecks,x=>'Восстановление · сон '+x.sleep+' ч');
    add(s.bodyMeasurements,x=>'Измерение веса · '+x.weight+' кг');
    add(s.calendarNotes,x=>'Напоминание · '+x.title);
    return out;
  };
  const dateLabel=d=>d.split('-').reverse().join('.');
  const calendarNotesFor=date=>s.calendarNotes.map((x,i)=>({...x,_i:i})).filter(x=>x.date===date);
  function openCalendarNote(date,index=-1){
    const old=index>=0?s.calendarNotes[index]:null;
    const x=old||{date,title:'',note:''};
    $('modal').innerHTML='<div class="row modal-heading"><h2>'+(old?'Изменить напоминание':'Новое напоминание')+'</h2><button type="button" class="app-info-button" data-info-toggle aria-label="Информация">i</button>'+btn('close','×','secondary')+'</div><div class="app-info-panel" hidden>Выбери дату, укажи само событие и добавь детали. Переносы строк и форматирование сохраняются.</div>'+
      '<form id="calendarNoteForm"><label>Дата<input name="date" type="date" value="'+esc(x.date)+'" required></label>'+
      '<label>Что нужно сделать?<input name="title" maxlength="90" value="'+esc(x.title||'')+'" placeholder="Например, сходить к врачу" required></label>'+
      '<div class="app-note-field"><label>Подробности<textarea name="note" rows="3" maxlength="1000" placeholder="Адрес, время, что взять с собой…">'+esc(x.note||'')+'</textarea></label>'+journalToolbar()+'</div>'+
      '<div class="body-hint">Приложение напомнит за 3 дня, за 1 день и в выбранную дату.</div>'+
      '<div class="row"><button>Сохранить</button>'+btn('close','Отмена','secondary')+(old?btn('calendarNoteDelete','Удалить','danger'):'')+'</div></form>';
    $('calendarNoteForm').onsubmit=e=>{
      e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
      const item={date:d.date,title:d.title.trim(),note:d.note.trim()};
      if(!item.title){$('status').textContent='Добавь название напоминания';return;}
      if(index>=0)s.calendarNotes[index]=item;else s.calendarNotes.push(item);
      save();$('modal').close();calendarMonth=item.date.slice(0,7);selectedDate=item.date;render();
    };
    $('modal').dataset.calendarNoteIndex=old?String(index):'';
    $('modal').showModal();
  }
  function reminderRows(){
    const base=new Date(today()+'T12:00:00');
    return s.calendarNotes.map((x,i)=>{
      const due=new Date(x.date+'T12:00:00');
      const days=Math.round((due-base)/86400000);
      if(![0,1,3].includes(days))return null;
      const label=days===3?'Через 3 дня':days===1?'Завтра':'Сегодня';
      return {x,i,days,label};
    }).filter(Boolean).sort((a,b)=>a.days-b.days);
  }
  function renderReminders(){
    const rows=reminderRows();if(!rows.length)return;
    const section=document.createElement('section');section.className='section calendar-reminders';
    section.innerHTML='<div class="card"><div class="row"><h2>Напоминания</h2><span class="pill">'+rows.length+'</span></div>'+
      rows.map(r=>'<div class="calendar-reminder-row"><div class="calendar-reminder-date">'+r.label+' · '+dateLabel(r.x.date)+'</div><b>'+esc(r.x.title)+'</b>'+(r.x.note?'<p>'+esc(r.x.note)+'</p>':'')+'<button class="secondary" data-act="calendarReminderOpen" data-date="'+r.x.date+'">Открыть в календаре</button></div>').join('')+
      '<small>Показываются при открытии приложения в дни напоминаний.</small></div>';
    $('view').appendChild(section);
  }
  function renderCalendar(){
    const parts=calendarMonth.split('-').map(Number),year=parts[0],monthNum=parts[1];
    const first=new Date(year,monthNum-1,1,12),offset=(first.getDay()+6)%7;
    const days=new Date(year,monthNum,0,12).getDate();
    const cells=[];
    for(let i=0;i<offset;i++)cells.push('<div class="calendar-day empty"></div>');
    for(let d=1;d<=days;d++){
      const date=year+'-'+String(monthNum).padStart(2,'0')+'-'+String(d).padStart(2,'0');
      const count=dayEvents(date).length;
      const cls='calendar-day'+(date===selectedDate?' selected':'')+(date===today()?' today':'');
      cells.push('<button type="button" class="'+cls+'" data-act="calendarDay" data-date="'+date+'"><span>'+d+'</span><span class="calendar-dot">'+(count?'●'.repeat(Math.min(count,3)):'&nbsp;')+'</span></button>');
    }
    const events=dayEvents(selectedDate);
    const notes=calendarNotesFor(selectedDate);
    const detail=events.length?events.map(x=>'<div class="calendar-event">'+esc(x)+'</div>').join(''):'<p class="muted">На эту дату записей нет.</p>';
    const noteList=notes.length?notes.map(x=>'<div class="calendar-note"><div><b>'+esc(x.title)+'</b>'+(x.note?'<div class="app-rich-text">'+formatJournalText(x.note)+'</div>':'')+'</div><div class="calendar-note-actions"><button type="button" data-act="calendarNoteEdit" data-i="'+x._i+'" aria-label="Изменить напоминание" title="Изменить">✎</button><button type="button" data-act="calendarNoteDelete" data-i="'+x._i+'" aria-label="Удалить напоминание" title="Удалить">×</button></div></div>').join(''):'<p class="muted">Пока нет напоминаний на эту дату.</p>';
    $('view').innerHTML='<div class="row"><h1>Календарь</h1>'+btn('home','← Главная','secondary')+'</div>'+
      '<div class="card"><div class="calendar-toolbar"><button class="secondary calendar-arrow" data-act="calendarPrev" aria-label="Предыдущий месяц">‹</button><label class="calendar-select-label">Месяц<select id="calendarMonthSelect">'+['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'].map((n,i)=>'<option value="'+(i+1)+'" '+(monthNum===i+1?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label class="calendar-select-label year">Год<select id="calendarYearSelect">'+Array.from(new Set([new Date().getFullYear()-8,...Array.from({length:17},(_,i)=>new Date().getFullYear()-8+i),new Date().getFullYear()+8])).sort((a,b)=>a-b).map(y=>'<option value="'+y+'" '+(year===y?'selected':'')+'>'+y+'</option>').join('')+'</select></label><button class="secondary calendar-arrow" data-act="calendarNext" aria-label="Следующий месяц">›</button><button class="calendar-today secondary" data-act="calendarToday">Сегодня</button></div><b>Активность по дням</b>'+
      '<div class="calendar-grid">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<div class="calendar-weekday">'+x+'</div>').join('')+cells.join('')+'</div>'+
      '<small class="muted">Точки отмечают дни, в которые есть записи в приложении.</small></div>'+
      '<div class="card"><h2>'+dateLabel(selectedDate)+'</h2>'+detail+'</div>'+
      '<div class="card"><div class="row"><h2>Мои напоминания</h2>'+btn('calendarNoteAdd','＋ Добавить','secondary')+'</div><div class="app-scroll-region calendar-note-list">'+noteList+'</div></div>';
    const changeCalendarPeriod=()=>{const y=Number($('calendarYearSelect').value),m=Number($('calendarMonthSelect').value),max=new Date(y,m,0,12).getDate(),day=Math.min(Number(selectedDate.slice(-2)),max);calendarMonth=y+'-'+String(m).padStart(2,'0');selectedDate=calendarMonth+'-'+String(day).padStart(2,'0');renderCalendar();};
    $('calendarMonthSelect').onchange=changeCalendarPeriod;$('calendarYearSelect').onchange=changeCalendarPeriod;
  }
  hooks.push(function(){
    if(page==='home'){
      const section=document.createElement('section');
      section.className='section';
      section.innerHTML='<div class="card"><div class="row"><div><h2>Календарь активности</h2><small>Смены, тренировки, йога и личные отметки — в одном месте.</small></div>'+btn('calendar','Открыть','secondary')+'</div></div>';
      $('view').appendChild(section);
    }else if(page==='calendar')renderCalendar();
  });
  document.addEventListener('click',function(e){
    const b=e.target.closest('button');if(!b)return;
    const a=b.dataset.act;
    if(a==='calendar'){
      e.preventDefault();e.stopImmediatePropagation();page='calendar';try{localStorage.setItem('moi-ritm-last-page',page)}catch(err){}render();window.scrollTo(0,0);return;
    }
    if(a==='calendarPrev'||a==='calendarNext'){e.preventDefault();e.stopImmediatePropagation();const d=new Date(calendarMonth+'-01T12:00:00');d.setMonth(d.getMonth()+(a==='calendarPrev'?-1:1));calendarMonth=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');const max=new Date(d.getFullYear(),d.getMonth()+1,0,12).getDate();selectedDate=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(Math.min(Number(selectedDate.slice(-2)),max)).padStart(2,'0');renderCalendar();return;}
    if(a==='calendarToday'){e.preventDefault();e.stopImmediatePropagation();calendarMonth=today().slice(0,7);selectedDate=today();renderCalendar();return;}
    if(a==='calendarDay'){
      e.preventDefault();e.stopImmediatePropagation();selectedDate=b.dataset.date;renderCalendar();return;
    }
    if(a==='calendarNoteAdd'){e.preventDefault();e.stopImmediatePropagation();openCalendarNote(selectedDate);return;}
    if(a==='calendarNoteEdit'){e.preventDefault();e.stopImmediatePropagation();openCalendarNote(selectedDate,Number(b.dataset.i));return;}
    if(a==='calendarNoteDelete'){
      e.preventDefault();e.stopImmediatePropagation();
      const rawIndex=b.dataset.i!==undefined?b.dataset.i:$('modal').dataset.calendarNoteIndex;
      const idx=Number(rawIndex);
      if(Number.isInteger(idx)&&idx>=0&&idx<s.calendarNotes.length&&confirm('Удалить это напоминание?')){
        s.calendarNotes.splice(idx,1);save();$('modal').close();render();
      }
      return;
    }
    if(a==='calendarReminderOpen'){
      e.preventDefault();e.stopImmediatePropagation();selectedDate=b.dataset.date;calendarMonth=selectedDate.slice(0,7);page='calendar';
      try{localStorage.setItem('moi-ritm-last-page',page)}catch(err){}
      render();window.scrollTo(0,0);return;
    }
  },true);
})();
