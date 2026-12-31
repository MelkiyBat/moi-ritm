/* ANALYTICS_STAGE_4 — weekly/monthly overview from existing local records */
(function(){
  const monthNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  let analyticsMonth=today().slice(0,7);
  const parse=d=>new Date(d+'T12:00:00');
  const inRange=(a,start,end)=>(a||[]).filter(x=>x.date&&x.date>=start&&x.date<=end);
  const total=(a,fn)=>a.reduce((n,x)=>n+Number(fn(x)||0),0);
  const avg=(a,k)=>a.length?total(a,x=>x[k])/a.length:0;
  const fmt=n=>Number(n||0).toLocaleString('ru-RU',{maximumFractionDigits:1});
  const startOfWeek=d=>{const x=parse(d);x.setDate(x.getDate()-6);return x.toISOString().slice(0,10)};
  function barChart(values,field){
    if(!values.some(x=>x.value>0))return '<div class="analytics-empty">Пока недостаточно записей для графика. Данные появятся автоматически.</div>';
    const max=Math.max(1,...values.map(x=>x.value));
    return '<div class="analytics-chart">'+values.map(x=>'<div class="analytics-col"><div class="analytics-bar '+(field==='income'?'alt':'')+'" style="height:'+Math.max(x.value?4:0,x.value/max*100)+'%" title="'+fmt(x.value)+'"></div><span class="analytics-label">'+x.label+'</span></div>').join('')+'</div>';
  }
  function renderAnalytics(){
    const [yy,mm]=analyticsMonth.split('-').map(Number),start=analyticsMonth+'-01',end=yy+'-'+String(mm).padStart(2,'0')+'-'+String(new Date(yy,mm,0).getDate()).padStart(2,'0');
    const now=today(),weekStart=startOfWeek(now);
    const monthWork=inRange(s.work,start,end),monthAdjust=inRange(s.adjustments,start,end),monthPayments=inRange(s.payments,start,end);
    const monthStrength=inRange(s.workouts,start,end),monthFitness=inRange(s.fitness,start,end),monthYoga=inRange(s.yoga,start,end),monthJournal=inRange(s.journal,start,end),monthRecovery=inRange(s.recoveryChecks,start,end);
    const monthEarn=total(monthWork,earned)+total(monthAdjust,x=>x.amount),monthPaid=total(monthPayments,x=>x.amount);
    const weekStrength=inRange(s.workouts,weekStart,now),weekFitness=inRange(s.fitness,weekStart,now),weekYoga=inRange(s.yoga,weekStart,now),weekWork=inRange(s.work,weekStart,now),weekJournal=inRange(s.journal,weekStart,now),weekRecovery=inRange(s.recoveryChecks,weekStart,now);
    const uniqueDays=new Set([...weekStrength,...weekFitness,...weekYoga,...weekWork,...weekJournal,...weekRecovery].map(x=>x.date));
    const weekIncome=total(weekWork,earned)+total(inRange(s.adjustments,weekStart,now),x=>x.amount);
    const weekExercise=weekStrength.length+weekFitness.length;
    const weekCount=Math.ceil(new Date(yy,mm,0).getDate()/7);
    const weeks=Array.from({length:weekCount},(_,i)=>{const a=new Date(yy,mm-1,i*7+1,12),b=new Date(yy,mm-1,Math.min((i+1)*7,new Date(yy,mm,0).getDate()),12),ds=a.toISOString().slice(0,10),de=b.toISOString().slice(0,10);return {label:'Нед '+(i+1),value:total(inRange(s.work,ds,de),earned)+total(inRange(s.adjustments,ds,de),x=>x.amount)};});
    const activity=monthStrength.length+monthFitness.length+monthYoga.length;
    const habitDays=new Set([...monthStrength,...monthFitness,...monthYoga,...monthJournal,...monthRecovery].map(x=>x.date)).size;
    const recoveryAvg=monthRecovery.length?avg(monthRecovery,'energy').toFixed(1).replace('.',',')+'/5':'—';
    const trend=monthWork.length?'За выбранный месяц отработано '+fmt(total(monthWork,x=>x.hours))+' ч.':'Добавляй смены и тренировки — здесь появится личная динамика.';
    const workoutWeeks=Array.from({length:weekCount},(_,i)=>{const a=new Date(yy,mm-1,i*7+1,12),b=new Date(yy,mm-1,Math.min((i+1)*7,new Date(yy,mm,0).getDate()),12),ds=a.toISOString().slice(0,10),de=b.toISOString().slice(0,10);return {label:'Нед '+(i+1),value:inRange(s.workouts,ds,de).length+inRange(s.fitness,ds,de).length};});
    $('view').innerHTML='<div class="dash-date">ТВОИ ДАННЫЕ В ОДНОМ МЕСТЕ</div><h1>Аналитика</h1>'+
      '<div class="card analytics-period"><label>Месяц и год<select id="analyticsMonth">'+Array.from({length:36},(_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-24+i);const v=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');return '<option value="'+v+'" '+(v===analyticsMonth?'selected':'')+'>'+monthNames[d.getMonth()]+' '+d.getFullYear()+'</option>';}).join('')+'</select></label><small>Период для месячных показателей и графика заработка.</small></div>'+
      '<div class="section"><div class="row"><h2>Последние 7 дней</h2><span class="pill">Неделя</span></div><div class="analytics-kpis"><div class="analytics-kpi"><small>Тренировки</small><b>'+weekExercise+'</b></div><div class="analytics-kpi"><small>Йога, минут</small><b>'+fmt(total(weekYoga,x=>x.minutes))+'</b></div><div class="analytics-kpi"><small>Заработано</small><b>'+money(weekIncome)+'</b></div><div class="analytics-kpi"><small>Активных дней</small><b>'+uniqueDays.size+'/7</b></div></div></div>'+
      '<div class="section"><h2>'+monthNames[mm-1]+' '+yy+'</h2><div class="analytics-kpis"><div class="analytics-kpi"><small>Начислено</small><b>'+money(monthEarn)+'</b></div><div class="analytics-kpi"><small>Выплачено</small><b>'+money(monthPaid)+'</b></div><div class="analytics-kpi"><small>Тренировок</small><b>'+activity+'</b></div><div class="analytics-kpi"><small>Активных дней</small><b>'+habitDays+'</b></div></div></div>'+
      '<div class="section"><div class="card"><h2>Заработок по неделям</h2>'+barChart(weeks,'income')+'<div class="analytics-legend"><span class="orange">Начисления, ₽</span></div></div></div>'+
      '<div class="section"><div class="card"><h2>Тренировки по неделям</h2>'+barChart(workoutWeeks,'workouts')+'<div class="analytics-legend"><span>Силовые и другие тренировки</span></div></div></div>'+
      '<div class="section"><div class="card"><h2>Привычки и восстановление</h2><div class="metric-line">Записи в дневнике <b>'+monthJournal.length+'</b></div><div class="metric-line">Вечерние отметки <b>'+monthRecovery.length+'</b></div><div class="metric-line">Средняя энергия <b>'+recoveryAvg+'</b></div><div class="metric-line">Дней с полезной активностью <b>'+habitDays+'</b></div></div></div>'+
      '<div class="analytics-insight">'+trend+' Показатели считаются из уже сохранённых записей на этом устройстве. Ничего не отправляется на сервер.</div>';
    $('analyticsMonth').onchange=e=>{analyticsMonth=e.target.value;renderAnalytics();};
  }
  hooks.push(function(){if(page==='analytics')renderAnalytics();});
})();
