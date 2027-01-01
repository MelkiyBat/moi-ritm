/* BACKUP_PROTECTION_STAGE_5 — validated full-data export/import */
(function(){
  const backupArrays=['work','payments','fitness','yoga','journal','adjustments','programs','yogaPrograms','bodyMeasurements','calendarNotes','workouts','recoveryChecks'];
  let pending=null;
  const countRows=data=>backupArrays.reduce((n,k)=>n+(Array.isArray(data[k])?data[k].length:0),0);
  const describe=data=>{
    const names={work:'смен',payments:'выплат',fitness:'занятий',yoga:'практик йоги',journal:'записей дневника',adjustments:'корректировок',programs:'программ тренировок',yogaPrograms:'комплексов йоги',bodyMeasurements:'измерений тела',calendarNotes:'напоминаний',workouts:'силовых тренировок',recoveryChecks:'отметок восстановления'};
    return backupArrays.filter(k=>Array.isArray(data[k])&&data[k].length).map(k=>data[k].length+' '+names[k]).join(' · ')||'Записей пока нет';
  };
  function validate(fileData){
    if(!fileData||typeof fileData!=='object'||!fileData.data||typeof fileData.data!=='object'||Array.isArray(fileData.data))throw Error('Структура файла не распознана.');
    if(![1,2].includes(fileData.version))throw Error('Неизвестная версия резервной копии.');
    const data=fileData.data,legacy=fileData.version===1;
    if(!Number.isFinite(Number(data.rate))||Number(data.rate)<0)throw Error('Некорректная ставка за час.');
    for(const k of backupArrays){
      if(!Array.isArray(data[k])){
        if(legacy)continue;
        throw Error('В копии отсутствует раздел: '+k);
      }
      if(data[k].some(x=>!x||typeof x!=='object'||Array.isArray(x)||(x.date!==undefined&&!/^\d{4}-\d{2}-\d{2}$/.test(String(x.date)))))throw Error('Некорректные записи в разделе: '+k);
    }
    if(data.bodyProfile!==undefined&&(!data.bodyProfile||typeof data.bodyProfile!=='object'||Array.isArray(data.bodyProfile)))throw Error('Некорректный профиль тела.');
    return {data,legacy};
  }
  function openBackup(){
    pending=null;const i=cloud.info(),B=(act,text,cls='secondary')=>'<button type="button" class="'+cls+'" data-act="'+act+'">'+text+'</button>';
    let last='';try{last=localStorage.getItem('moi-ritm-last-backup')||''}catch(e){}
    const group=(title,body,open)=>'<details class="setting-group"'+(open?' open':'')+'><summary>'+title+'</summary><div class="setting-content">'+body+'</div></details>';
    $('modal').innerHTML='<div class="row"><h2>Настройки</h2>'+B('backupClose','×')+'</div>'+
      group('Оформление','<p class="setting-description">Подстрой внешний вид приложения под себя.</p>'+B('themeToggle','Сменить тему'))+
      group('Работа и тело','<div class="settings-fields"><label>Ставка за час, ₽<input id="rate" type="number" data-step="10" min="0" value="'+esc(s.rate)+'"></label>'+B('rate','Сохранить ставку')+' '+B('bodyProfile','Рост и цель')+'</div>')+
      group('Напоминания','<label class="setting-switch-row"><span><b>Разрешить уведомления</b><small>Разрешить браузеру отправлять системные уведомления, если они поддерживаются.</small></span><input id="notificationToggle" type="checkbox" '+(localStorage.getItem('moi-ritm-notifications')==='true'?'checked':'')+'><span class="switch-ui" aria-hidden="true"></span></label><p class="setting-description">Отметки и напоминания внутри приложения доступны независимо от этого разрешения.</p>')+
      group('Облако',(i.on?'<p id="cloudState">'+esc(i.state)+'</p>'+B('cloudSync','Синхронизировать','')+' '+B('cloudPush','Оставить данные этого устройства')+' '+B('cloudPull','Взять данные из облака')+' '+B('cloudOff','Отключить'):'<label>Ключ синхронизации<input id="cloudKey" type="password" autocomplete="off"></label>'+B('cloudOn','Подключить','')+'<p id="cloudState" class="muted">Тот же ключ, что задан в Cloudflare.</p>'),i.state.includes('различаются'))+
      group('Резервная копия','<p class="muted">Последняя копия: '+(last?last.split('-').reverse().join('.'):'ещё не было')+'</p>'+B('backupExport','↓ Скачать копию','')+'<label>Восстановить из файла<input id="backupFile" type="file" accept=".json,application/json"></label><div id="backupPreview" class="muted">Файл ещё не выбран.</div><button type="button" class="secondary" data-act="backupRestore" disabled>Восстановить</button>');
    $('backupFile').onchange=async e=>{
      pending=null;const out=$('backupPreview'),button=$('modal').querySelector('[data-act="backupRestore"]');
      button.disabled=true;
      const f=e.target.files&&e.target.files[0];if(!f){out.textContent='Файл ещё не выбран.';return;}
      if(f.size>10*1024*1024){out.textContent='Файл слишком большой (максимум 10 МБ).';return;}
      try{
        const parsed=JSON.parse(await f.text()),checked=validate(parsed);
        pending={data:checked.data,legacy:checked.legacy,name:f.name};
        out.innerHTML='<b>Файл прошёл проверку</b><br>'+describe(checked.data)+'<br><small>'+(checked.legacy?'Старая версия копии. Отсутствующие новые разделы будут созданы пустыми.':'Формат: полная резервная копия v2.')+'</small>';
        button.disabled=false;
      }catch(err){out.textContent='Не удалось проверить файл: '+(err.message||'ошибка формата');}
    };
    $('modal').showModal();
  }
  function openSettingsAgain(){if($('modal').open){$('modal').close();openBackup();$('cloudState').closest('details').open=true;}}
  function exportBackup(){
    const payload={app:'moi-ritm',version:2,createdAt:new Date().toISOString(),data:s};
    try{
      const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      try{localStorage.setItem('moi-ritm-last-backup',today())}catch(e){}
      a.href=url;a.download='moi-ritm-backup-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1500);
      $('status').textContent='Резервная копия подготовлена. Проверь папку «Загрузки».';
    }catch(err){$('status').textContent='Не удалось создать копию. Освободи место на устройстве.';}
  }
  function restoreBackup(){
    if(!pending)return;
    const message='ВНИМАНИЕ: текущие данные приложения будут заменены содержимым файла «'+pending.name+'». Перед продолжением убедись, что у тебя есть свежая копия текущих записей. Продолжить?';
    if(!confirm(message))return;
    const restored=sanitize({...blank(),...pending.data});
    for(const k of backupArrays)if(!Array.isArray(restored[k]))restored[k]=[];
    try{
      localStorage.setItem(key,JSON.stringify(restored));
      s=restored;pending=null;cloud.changed();$('modal').close();render();
      $('status').textContent='Данные восстановлены. Проверь разделы приложения.';
    }catch(err){$('status').textContent='Не удалось сохранить данные: возможно, не хватает места в памяти браузера. Текущие записи не заменены.';}
  }
  $('modal').addEventListener('change',async function(e){
    if(e.target.id!=='notificationToggle')return;
    const toggle=e.target;
    if(!toggle.checked){localStorage.setItem('moi-ritm-notifications','false');return;}
    if(!('Notification' in window)){toggle.checked=false;$('status').textContent='Этот браузер не поддерживает уведомления.';return;}
    const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
    const allowed=permission==='granted';toggle.checked=allowed;localStorage.setItem('moi-ritm-notifications',String(allowed));
    $('status').textContent=allowed?'Разрешение на уведомления включено.':'Разрешение не предоставлено.';
  });
  document.addEventListener('click',function(e){
    const b=e.target.closest('button');if(!b)return;const a=b.dataset.act;
    if(a==='settings'){e.preventDefault();e.stopImmediatePropagation();openBackup();return;}
    if(a==='backupClose'){e.preventDefault();$('modal').close();return;}
    if(a==='backupExport'){e.preventDefault();exportBackup();return;}
    if(a==='cloudOn'){const k=$('cloudKey').value.trim();if(k.length<16){$('cloudState').textContent='Ключ должен быть не короче 16 символов';return}cloud.connect(k).then(openSettingsAgain);return;}
    if(a==='cloudSync'){cloud.sync();return;}
    if(a==='cloudPush'){if(confirm('Заменить данные в облаке данными этого устройства?'))cloud.sync('push');return;}
    if(a==='cloudPull'){if(confirm('Заменить данные на этом устройстве данными из облака?'))cloud.sync('pull');return;}
    if(a==='cloudOff'){cloud.off();openSettingsAgain();return;}
    if(a==='backupRestore'){e.preventDefault();restoreBackup();return;}
  },true);
})();
