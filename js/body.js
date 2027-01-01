(function(){
  if(!s.bodyProfile) s.bodyProfile={height:'',goal:'Набор мышечной массы',createdAt:today()};
  if(!Array.isArray(s.bodyMeasurements)) s.bodyMeasurements=[];
  if(s.bodyMeasurements.length===0){
  }
  const nfmt=v=>v===''||v===null||v===undefined?'—':String(v).replace('.',',');
  const sorted=()=>[...s.bodyMeasurements].sort((a,b)=>a.date.localeCompare(b.date));
  const latest=()=>sorted().at(-1);
  const first=()=>sorted()[0];
  const dmy=d=>d?d.split('-').reverse().join('.'): '';
  function chart(){
    const a=sorted().filter(x=>Number.isFinite(Number(x.weight))&&x.weight!=='').slice(-8);
    if(!a.length)return '<p class="muted">Добавь первое измерение, чтобы увидеть динамику.</p>';
    return lineChart(a.map(x=>Number(x.weight)),a.map(x=>dmy(x.date).slice(0,5)),'кг');
  }
  function history(){
    const a=s.bodyMeasurements.map((x,i)=>({...x,_i:i})).sort((x,y)=>y.date.localeCompare(x.date));
    if(!a.length)return '<p class="muted">История пока пустая.</p>';
    return a.map(x=>'<div class="body-history-row"><div class="meta"><b>'+nfmt(x.weight)+' кг</b><br><small>'+dmy(x.date)+(x.note?'<div class="app-rich-text">'+formatJournalText(x.note)+'</div>':'')+'</small></div><div class="actions"><button type="button" data-act="bodyEdit" data-i="'+x._i+'" aria-label="Изменить измерение" title="Изменить">✎</button><button type="button" data-act="bodyDelete" data-i="'+x._i+'" aria-label="Удалить измерение" title="Удалить">×</button></div></div>').join('');
  }
  function renderBody(){
    if(!s.bodyProfile)s.bodyProfile={height:'',goal:'Набор мышечной массы',createdAt:today()};
    if(!Array.isArray(s.bodyMeasurements))s.bodyMeasurements=[{date:today(),weight:73,note:'Стартовое измерение'}];
    const last=latest(),start=first(),delta=last&&start?Number(last.weight)-Number(start.weight):0,profile=s.bodyProfile;
    const bmi=last&&profile.height?Number(last.weight)/Math.pow(Number(profile.height)/100,2):0;
    $('view').innerHTML='<h1>Моё тело</h1>'+
      '<div class="card body-hero"><div class="eyebrow">ТЕКУЩАЯ ФОРМА</div><div class="big">'+(last?nfmt(last.weight)+' кг':'—')+'</div><p>Рост '+nfmt(profile.height)+' см · '+esc(profile.goal||'Цель не задана')+'</p><small>Последнее измерение: '+(last?dmy(last.date):'нет данных')+'</small></div>'+
      '<div class="grid"><div class="body-metric"><small>Изменение веса</small><div class="value">'+(delta>0?'+':'')+delta.toFixed(1).replace('.',',')+' кг</div><small>От первого измерения</small></div><div class="body-metric"><small>ИМТ</small><div class="value">'+(bmi?bmi.toFixed(1).replace('.',','):'—')+'</div><small>Справочный показатель</small></div></div>'+
      '<div class="section"><div class="row"><h2>Динамика веса</h2>'+btn('bodyAdd','＋ Измерить')+'</div>'+card('График веса',chart())+'</div>'+
      '<div class="section">'+card('История измерений','<div class="app-scroll-region body-history-scroll">'+history()+'</div>')+'</div>'+
      '<div class="body-hint">Взвешивайся в одинаковых условиях, желательно утром после туалета. Суточные колебания веса нормальны — оцениваем тенденцию, а не отдельную цифру. ИМТ здесь только справочный показатель.</div>';
  }
  hooks.push(function(){
    const nav=$('nav');
    if(nav&&!nav.querySelector('[data-page="body"]')){
      const tab=document.createElement('button');tab.dataset.page='body';tab.innerHTML='<span>'+iconSvg('body')+'</span>Тело';nav.appendChild(tab);
    }
    if(page==='body')renderBody();});
  document.addEventListener('click',function(e){
    const b=e.target.closest('button');if(!b)return;const a=b.dataset.act;
    if(a==='bodyProfile'){
      $('modal').innerHTML='<div class="row"><h2>Профиль тела</h2>'+btn('close','×','secondary')+'</div><form id="bodyProfileForm"><label>Рост, см<input name="height" type="number" min="100" max="230" step="1" value="'+esc(s.bodyProfile.height||'')+'" required></label><label>Цель<select name="goal">'+['Набор мышечной массы','Сила и выносливость','Поддержание формы','Снижение жировой массы'].map(x=>'<option '+(s.bodyProfile.goal===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><div class="row"><button>Сохранить</button>'+btn('close','Отмена','secondary')+'</div></form>';
      $('bodyProfileForm').onsubmit=function(ev){ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target));s.bodyProfile={...s.bodyProfile,height:Number(d.height),goal:d.goal};save();$('modal').close();render();};$('modal').showModal();return;
    }
    if(a==='bodyAdd'||a==='bodyEdit'){
      const i=a==='bodyEdit'?Number(b.dataset.i):-1,x=i>=0?s.bodyMeasurements[i]:{date:today(),weight:latest()?.weight??''};
      $('modal').innerHTML='<div class="row modal-heading"><h2>'+(i>=0?'Изменить измерение':'Новое измерение')+'</h2><button type="button" class="app-info-button" data-info-toggle aria-label="Информация">i</button>'+btn('close','×','secondary')+'</div><div class="app-info-panel" hidden>Записывай измерения в одинаковых условиях и указывай дату. Заметки поддерживают форматирование и переносы строк.</div><form id="bodyMeasureForm"><label>Дата<input name="date" type="date" value="'+esc(x.date||today())+'" required></label><label>Вес, кг<input name="weight" type="number" min="20" max="300" step="0.1" value="'+esc(x.weight??'')+'" required></label><label>Талия, см <small>необязательно</small><input name="waist" type="number" min="30" max="200" step="0.5" value="'+esc(x.waist??'')+'"></label><label>Грудь, см <small>необязательно</small><input name="chest" type="number" min="30" max="200" step="0.5" value="'+esc(x.chest??'')+'"></label><label>Рука, см <small>необязательно</small><input name="arm" type="number" min="10" max="100" step="0.5" value="'+esc(x.arm??'')+'"></label><label>Бедро, см <small>необязательно</small><input name="thigh" type="number" min="20" max="120" step="0.5" value="'+esc(x.thigh??'')+'"></label><div class="app-note-field"><label>Заметка<textarea name="note" rows="2" maxlength="500">'+esc(x.note||'')+'</textarea></label>'+journalToolbar()+'</div><div class="row"><button>Сохранить</button>'+btn('close','Отмена','secondary')+'</div></form>';
      $('bodyMeasureForm').onsubmit=function(ev){ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target));d.weight=Number(d.weight);for(const k of ['waist','chest','arm','thigh'])if(d[k]!=='')d[k]=Number(d[k]);if(i>=0)s.bodyMeasurements[i]=d;else s.bodyMeasurements.push(d);save();$('modal').close();render();};$('modal').showModal();return;
    }
    if(a==='bodyDelete'){
      const i=Number(b.dataset.i);if(Number.isInteger(i)&&i>=0&&i<s.bodyMeasurements.length&&confirm('Удалить это измерение?')){s.bodyMeasurements.splice(i,1);save();render();}return;
    }
  });
})();
