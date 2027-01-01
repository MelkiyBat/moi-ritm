/* WORKOUT_DIARY_STAGE_2 — дневник упражнений и осторожная прогрессия нагрузки */
(function(){
  if(!Array.isArray(s.workouts)) s.workouts=[];
  const fmt=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2});
  const norm=n=>String(n||'').trim().toLocaleLowerCase('ru-RU');
  function latestFor(name){
    const key=norm(name);
    const rows=[];
    s.workouts.forEach(w=>(w.exercises||[]).forEach(ex=>{
      if(norm(ex.name)===key)rows.push({date:w.date,sets:ex.sets||[]});
    }));
    rows.sort((a,b)=>a.date.localeCompare(b.date));
    return rows[rows.length-1]||null;
  }
  function recommendation(name){
    const prev=latestFor(name);
    if(!prev||!prev.sets.length)return {weight:null,text:'Пока нет истории — начни с комфортного веса и оставь запас 2–3 повтора.'};
    const sets=prev.sets, top=Math.max(...sets.map(x=>Number(x.weight)||0));
    const reps=sets.map(x=>Number(x.reps)||0), rir=sets.map(x=>Number(x.rir??2));
    const allInRange=reps.every(x=>x>=8&&x<=12);
    const controlled=reps.every((x,i)=>x>=8&&rir[i]>=2);
    const tooHard=reps.some((x,i)=>x<6&&rir[i]<=1);
    if(controlled&&top>0)return {weight:Math.round((top+2.5)*100)/100,text:'Все подходы выполнены уверенно. Попробуй прибавить 2,5 кг, сохранив технику.'};
    if(tooHard)return {weight:Math.max(0,Math.round((top-2.5)*100)/100),text:'Прошлая нагрузка оказалась тяжёлой. Уменьши вес примерно на 2,5 кг и проверь технику.'};
    if(allInRange)return {weight:top,text:'Оставь текущий вес и закрепи результат с запасом сил.'};
    return {weight:top,text:'Пока сохрани вес. Постарайся постепенно выйти на 8–12 повторений с запасом 2–3 повтора.'};
  }
  window.recommend=recommendation;
  function workoutHistory(){
    const a=s.workouts.map((w,i)=>({...w,_i:i})).sort((x,y)=>y.date.localeCompare(x.date));
    let html=a.map(w=>'<div class="card workout-card"><div class="workout-heading"><b>'+esc(w.date)+'</b><span class="pill">'+(w.exercises||[]).length+' упражн.</span></div><div class="record-actions"><button type="button" class="record-icon" data-act="workoutEdit" data-i="'+w._i+'" aria-label="Изменить тренировку" title="Изменить">✎</button><button type="button" class="record-icon delete" data-act="workoutDelete" data-i="'+w._i+'" aria-label="Удалить тренировку" title="Удалить">×</button></div>'+
      (w.exercises||[]).map(ex=>{
        const rec=recommendation(ex.name);
        return '<div class="entry"><b>'+esc(ex.name)+'</b>'+(ex.targetWeight!==null&&ex.targetWeight!==undefined?'<p class="muted workout-target">План: '+fmt(ex.targetWeight)+' кг · факт указан в подходах</p>':'')+'<br><small>'+
          (ex.sets||[]).map((st,i)=>(i+1)+') '+fmt(st.weight)+' кг × '+st.reps+' · запас '+st.rir).join(' &nbsp; ')+'</small>'+
          '<p class="muted">Следующий ориентир: '+(rec.weight===null?'подобрать стартовый вес':fmt(rec.weight)+' кг')+' — '+esc(rec.text)+'</p></div>';
      }).join('')+(w.note?'<div class="app-rich-text workout-note">'+formatJournalText(w.note)+'</div>':'')+
      '</div>').join('');
    const legacy=s.fitness.length?'<div class="card"><h3>Старые записи занятий</h3>'+s.fitness.slice().reverse().map(x=>'<div class="entry">'+esc(x.date)+' · '+esc(x.minutes)+' мин'+(x.note?'<div class="app-rich-text">'+formatJournalText(x.note)+'</div>':'')+'</div>').join('')+'</div>':'';
    return (html||'<p class="muted">Пока нет силовых тренировок.</p>')+legacy;
  }
  function renderWorkout(){
    const count=s.workouts.length, exercises=s.workouts.reduce((n,w)=>n+(w.exercises||[]).length,0);
    $('view').innerHTML='<div class="page-info-wrap"><div class="row"><h1>Тренировки</h1><button type="button" class="app-info-button" data-info-toggle aria-label="Информация">i</button></div><div class="app-info-panel" hidden>Создавай программы, записывай плановую и фактическую нагрузку и смотри историю с рекомендациями по прогрессии.</div></div>' +
      '<div class="card hero"><div class="eyebrow">ТВОЯ СИСТЕМА ПРОГРЕССА</div><h2>Становись сильнее постепенно</h2><p>Записывай рабочие подходы — приложение сравнит их с прошлым результатом.</p><div class="hero-actions"><button data-act="workoutAdd">＋ Записать тренировку</button>'+(count?'<button data-act="workoutRepeat">↻ Повторить прошлую</button> ':'')+'<button data-act="rest">⏱ Отдых 90 с</button></div></div>'+
      '<div class="grid"><div class="body-metric"><small>Тренировок</small><div class="value">'+count+'</div></div><div class="body-metric"><small>Упражнений записано</small><div class="value">'+exercises+'</div></div></div>'+
      '<div class="section"><div class="row"><h2>История и рекомендации</h2></div><div class="search-date-field"><input id="workoutSearch" type="search" placeholder="Поиск по упражнениям"><label class="search-calendar-control" aria-label="Фильтр по дате"><input id="workoutDate" type="date" aria-label="Выбрать дату"><span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M7.5 3v4M16.5 3v4M4 9.5h16M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01"/></svg></span></label></div><div class="app-scroll-region workout-history-scroll">'+workoutHistory()+'</div></div>'+
      '<div class="card"><div class="row"><h3>Мои программы</h3>'+btn('program','＋ Создать','secondary')+'</div>'+(s.programs.map((p,i)=>'<div class="entry record-entry"><div class="record-actions"><button type="button" class="record-icon" data-act="edit" data-kind="programs" data-i="'+i+'" aria-label="Изменить программу" title="Изменить">✎</button><button type="button" class="record-icon delete" data-act="deleteRecord" data-kind="programs" data-i="'+i+'" aria-label="Удалить программу" title="Удалить">×</button></div><div class="record-content"><b>'+esc(p.title)+'</b><div class="app-rich-text">'+formatJournalText(p.note)+'</div>'+btn('startF'+i,'Начать','secondary')+'</div></div>').join('')||'<p class="muted">Пока нет программ.</p>')+'</div>'+
      '<div class="body-hint">Рабочий вес повышаем только при уверенном выполнении подходов. Запас повторений — субъективная оценка: сколько качественных повторов ещё мог бы сделать.</div>';
  }
  function parseExercises(raw){
    const lines=raw.split('\n').map(x=>x.trim()).filter(Boolean), out=[];
    for(const line of lines){
      const parts=line.split('|');
      if(parts.length!==2||!parts[0].trim())throw Error('Формат упражнения: название | вес x повторы x запас');
      const sets=parts[1].split(',').map(z=>z.trim()).filter(Boolean).map(z=>{
        const m=z.match(/^(\d+(?:[.,]\d+)?)\s*x\s*(\d+)\s*(?:x\s*(\d+))?$/i);
        if(!m)throw Error('Проверь подход: используй формат 40x10x2');
        const weight=Number(m[1].replace(',','.')),reps=Number(m[2]),rir=m[3]===undefined?2:Number(m[3]);
        if(!Number.isFinite(weight)||weight<0||reps<1||reps>100||rir<0||rir>5)throw Error('Проверь вес, повторы и запас (0–5).');
        return {weight,reps,rir};
      });
      if(!sets.length)throw Error('Добавь хотя бы один подход для каждого упражнения.');
      out.push({name:parts[0].trim().slice(0,70),sets});
    }
    if(!out.length)throw Error('Добавь хотя бы одно упражнение.');
    return out;
  }
  function openWorkout(index=-1,copy=null){
    const old=index>=0?s.workouts[index]:null;
    const src=old||copy;
    let draft=src?(src.exercises||[]).map(ex=>({name:ex.name,targetWeight:ex.targetWeight??'',sets:(ex.sets||[]).map(st=>({...st}))})):[{name:'',sets:[{weight:'',reps:8,rir:2}]}];
    if(!draft.length)draft=[{name:'',sets:[{weight:'',reps:8,rir:2}]}];
    const renderBuilder=()=>{
      $('exerciseBuilder').innerHTML=(draft.length?draft.map((ex,i)=>'<div class="exercise-editor">'+
        '<div class="exercise-title-row"><b>Упражнение '+(i+1)+'</b><button type="button" class="remove-exercise-icon" data-builder="remove-ex" data-ex="'+i+'" aria-label="Удалить упражнение '+(i+1)+'" title="Удалить упражнение">×</button></div>'+
        '<label>Название<input list="exNames" data-builder="name" data-ex="'+i+'" value="'+esc(ex.name||'')+'" placeholder="Например, жим лёжа" required maxlength="70"></label>'+
        '<label class="target-weight-field">Плановый вес, кг<input type="number" min="0" max="500" step="0.5" data-builder="target" data-ex="'+i+'" value="'+esc(ex.targetWeight??'')+'" placeholder="Например, 40"></label>'+
        '<div class="set-editor-head"><span>Подход</span><span>Вес, кг</span><span>Повторы</span><span>Запас</span><span></span></div>'+
        (ex.sets||[]).map((st,j)=>'<div class="set-editor-row"><b>'+(j+1)+'</b>'+
          '<input aria-label="Вес, кг" data-builder="weight" data-ex="'+i+'" data-set="'+j+'" type="number" min="0" max="500" step="0.5" value="'+esc(st.weight??'')+'" required>'+
          '<input aria-label="Повторы" data-builder="reps" data-ex="'+i+'" data-set="'+j+'" type="number" min="1" max="100" step="1" value="'+esc(st.reps??'')+'" required>'+
          '<select aria-label="Повторы в запасе" data-builder="rir" data-ex="'+i+'" data-set="'+j+'">'+[0,1,2,3,4,5].map(n=>'<option value="'+n+'" '+(Number(st.rir??2)===n?'selected':'')+'>'+n+'</option>').join('')+'</select>'+
          '<button type="button" class="secondary mini-button" data-builder="remove-set" data-ex="'+i+'" data-set="'+j+'">×</button></div>').join('')+
        '<button type="button" class="secondary add-set" data-builder="add-set" data-ex="'+i+'">＋ Добавить подход</button></div>').join(''):'<div class="exercise-empty">Пока нет упражнений. Добавь первое, когда будешь готов.</div>')+
      '<button type="button" class="secondary add-exercise" data-builder="add-ex">＋ Добавить упражнение</button>';
    };
    $('modal').innerHTML='<div class="row modal-heading"><h2>'+(old?'Изменить тренировку':'Новая тренировка')+'</h2><button type="button" class="app-info-button" data-info-toggle aria-label="Информация" title="Подсказка">i</button>'+btn('close','×','secondary')+'</div><div class="app-info-panel" hidden>Запиши дату и время. Для каждого упражнения укажи плановый вес, затем внеси фактический вес, повторы и запас по каждому подходу.</div>'+
      '<form id="workoutForm"><div class="workout-datetime"><label>Дата<input name="date" type="date" value="'+esc(old?.date||today())+'" required></label><label>Время<input name="time" type="time" value="'+esc(old?.time||new Date().toTimeString().slice(0,5))+'"></label></div>'+
      '<datalist id="exNames">'+[...new Set(s.workouts.flatMap(w=>(w.exercises||[]).map(x=>x.name)))].map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist><div id="exerciseBuilder"></div><div class="app-note-field"><label>Заметка<textarea name="note" rows="3" maxlength="1000">'+esc(old?.note||'')+'</textarea></label>'+journalToolbar()+'</div>'+
      '<div class="body-hint">Записывай каждый подход отдельно. «Запас» — сколько качественных повторений ещё оставалось бы в запасе.</div>'+
      '<div class="row"><button>Сохранить тренировку</button>'+btn('close','Отмена','secondary')+'</div></form>';
    renderBuilder();
    $('exerciseBuilder').addEventListener('input',e=>{
      const el=e.target,ex=Number(el.dataset.ex),set=Number(el.dataset.set),field=el.dataset.builder;
      if(field==='name')draft[ex].name=el.value;
      if(field==='target'&&draft[ex])draft[ex].targetWeight=el.value===''?'':Number(el.value);
      if(['weight','reps','rir'].includes(field)&&draft[ex]?.sets[set])draft[ex].sets[set][field]=el.value===''?'':Number(el.value);
    });
    $('exerciseBuilder').addEventListener('change',e=>{
      const el=e.target,ex=Number(el.dataset.ex),set=Number(el.dataset.set),field=el.dataset.builder;
      if(field==='rir'&&draft[ex]?.sets[set])draft[ex].sets[set].rir=Number(el.value);
    });
    $('exerciseBuilder').addEventListener('click',e=>{
      const btnEl=e.target.closest('button[data-builder]');if(!btnEl)return;
      const ex=Number(btnEl.dataset.ex),set=Number(btnEl.dataset.set),action=btnEl.dataset.builder;
      if(action==='add-ex')draft.push({name:'',sets:[{weight:'',reps:8,rir:2}]});
      if(action==='remove-ex')draft.splice(ex,1);
      if(action==='add-set')draft[ex].sets.push({weight:draft[ex].sets.at(-1)?.weight??'',reps:8,rir:2});
      if(action==='remove-set'&&draft[ex].sets.length>1)draft[ex].sets.splice(set,1);
      renderBuilder();
    });
    $('workoutForm').onsubmit=e=>{
      e.preventDefault();
      const exercises=draft.map(ex=>({name:String(ex.name||'').trim().slice(0,70),targetWeight:ex.targetWeight===''||ex.targetWeight===undefined?null:Number(ex.targetWeight),sets:(ex.sets||[]).map(st=>({weight:Number(st.weight),reps:Number(st.reps),rir:Number(st.rir??2)}))}));
      if(!exercises.length||exercises.some(ex=>!ex.name||!ex.sets.length||ex.sets.some(st=>!Number.isFinite(st.weight)||st.weight<0||!Number.isInteger(st.reps)||st.reps<1||st.reps>100||!Number.isInteger(st.rir)||st.rir<0||st.rir>5))){
        $('status').textContent='Проверь названия упражнений, вес, повторы и запас 0–5.';return;
      }
      const d=Object.fromEntries(new FormData(e.target)),item={date:d.date,time:d.time||'',exercises,note:d.note||''};
      if(index>=0)s.workouts[index]=item;else s.workouts.push(item);
      save();$('modal').close();render();
    };
    $('modal').showModal();
  }
  window.startWorkoutFromProgram=function(program){const mapped=(program.exercises||[]).map(ex=>({name:ex.name||'',targetWeight:ex.targetWeight??'',sets:[{weight:'',reps:8,rir:2}]}));openWorkout(-1,{date:today(),time:new Date().toTimeString().slice(0,5),exercises:mapped.length?mapped:[{name:'',targetWeight:'',sets:[{weight:'',reps:8,rir:2}]}],note:(program.title||'')+'\\n'+(program.note||'')});};
  hooks.push(function(){if(page==='fitness'){renderWorkout();const search=$('workoutSearch'),date=$('workoutDate');const filter=()=>{const q=(search?.value||'').toLocaleLowerCase('ru-RU'),d=date?.value||'';$('view').querySelectorAll('.workout-history-scroll>.card').forEach(el=>{const dateText=d;el.hidden=!!(q&&!el.textContent.toLocaleLowerCase('ru-RU').includes(q)||d&&!el.textContent.includes(dateText))})};search?.addEventListener('input',filter);date?.addEventListener('change',filter);}});
  document.addEventListener('click',function(e){
    const b=e.target.closest('button');if(!b)return;
    const a=b.dataset.act;
    if(a==='workoutRepeat'){openWorkout(-1,[...s.workouts].sort((x,y)=>x.date.localeCompare(y.date)).at(-1));return;}
    if(a==='workoutAdd'){e.preventDefault();e.stopImmediatePropagation();openWorkout();return;}
    if(a==='workoutEdit'||a==='workoutDelete'){
      e.preventDefault();e.stopImmediatePropagation();
      const idx=Number(b.dataset.i);
      if(!Number.isInteger(idx)||idx<0||idx>=s.workouts.length)return;
      if(a==='workoutEdit')openWorkout(idx);
      else if(confirm('Удалить тренировку?')){s.workouts.splice(idx,1);save();render();}
      return;
    }
  },true);
  document.addEventListener('click',function(e){
    const b=e.target.closest('button');if(!b||b.dataset.act!=='fitness')return;
    e.preventDefault();e.stopImmediatePropagation();openWorkout();
  },true);
})();
