(function(){
  const themes=[
    {id:'nature',name:'Nature Flow',label:'Спокойствие · хвоя и фарфор',dark:false,bg:'#f3f5ef',card:'#ffffff',accent:'#12684c',detail:'#d7d4a9',ink:'#263b31',muted:'#586b60',soft:'#e3eee5',line:'#dde6dc',orange:'#f2dfc8',blue:'#dcebe5'},
    {id:'rose',name:'Rose Dream',label:'Нежность · пудра и ягоды',dark:false,bg:'#fff0f5',card:'#fffafd',accent:'#b83f70',detail:'#f5bfd0',ink:'#48283a',muted:'#7d5e70',soft:'#f8dce7',line:'#efd0dd',orange:'#fbe0d7',blue:'#e7e4f6'},
    {id:'sunrise',name:'Sunrise Energy',label:'Энергия · персик и терракота',dark:false,bg:'#fff1e5',card:'#fffaf4',accent:'#bd4b27',detail:'#f4c18b',ink:'#4b2d22',muted:'#7b5a4a',soft:'#f8dfca',line:'#efd1ba',orange:'#f7d8bd',blue:'#e8e8ed'},
    {id:'sky',name:'Sky Balance',label:'Гармония · небо и сапфир',dark:false,bg:'#eaf4ff',card:'#fafdff',accent:'#1763b7',detail:'#b7d7ff',ink:'#1e3551',muted:'#526d8c',soft:'#d8e9fb',line:'#cbdff3',orange:'#f5e5d7',blue:'#d9eafb'},
    {id:'neon',name:'Carbon Studio',label:'Графит · шалфей · тёплая медь',dark:true,bg:'#151a20',card:'#202830',accent:'#a6d6ad',detail:'#e6ad82',ink:'#edf2ed',muted:'#a4b0ad',soft:'#2b3838',line:'#39464a',orange:'#e6ad82',blue:'#344453'},
    {id:'midnight',name:'Midnight Calm',label:'Баланс · индиго и лунный свет',dark:true,bg:'#101a35',card:'#192747',accent:'#91aaff',detail:'#e3e8ff',ink:'#f0f3ff',muted:'#a0afd0',soft:'#25365d',line:'#35466d',orange:'#4d3d5a',blue:'#243d70'}
  ];
  const valid=()=>themes.some(t=>t.id===s.theme);
  const paletteIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.4-3.4 1.7 1.7 0 0 1 1.2-2.9H17a4 4 0 0 0 4-4c0-4.3-4-7.7-9-7.7Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/><circle cx="17.5" cy="11" r="1"/></svg>';
  function brandMarkSvg(theme,viewBox='0 0 512 512'){
    const a=theme.accent, d=theme.detail;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+viewBox+'" aria-hidden="true">'+
      '<path d="M105 330 C115 220 181 139 279 119" fill="none" stroke="'+d+'" stroke-width="15" stroke-linecap="round" opacity=".8"/>'+
      '<circle cx="286" cy="103" r="29" fill="'+a+'"/>'+
      '<path d="M260 151 C231 174 214 207 219 235 C224 260 247 270 270 256 L302 235" fill="none" stroke="'+a+'" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path d="M248 174 C220 179 191 198 174 222" fill="none" stroke="'+a+'" stroke-width="27" stroke-linecap="round"/>'+
      '<path d="M270 177 C296 184 318 203 333 228" fill="none" stroke="'+a+'" stroke-width="27" stroke-linecap="round"/>'+
      '<path d="M248 257 C229 285 205 313 181 338" fill="none" stroke="'+a+'" stroke-width="30" stroke-linecap="round"/>'+
      '<path d="M269 257 C292 281 322 304 355 321" fill="none" stroke="'+a+'" stroke-width="30" stroke-linecap="round"/>'+
      '<path d="M130 371 C190 395 267 397 333 371" fill="none" stroke="'+d+'" stroke-width="13" stroke-linecap="round" opacity=".85"/>'+
    '</svg>';
  }
  function applyTheme(){
    if(!valid()){const legacy={porcelain:'nature',apricot:'sunrise',arctic:'sky'};s.theme=legacy[s.theme]||'nature';}
    const theme=themes.find(t=>t.id===s.theme)||themes[3];
    s.dark=theme.dark;
    document.body.dataset.theme=theme.id;
    document.body.classList.toggle('dark',theme.dark);
    const button=document.querySelector('[data-act="themeToggle"]');
    if(button){button.setAttribute('aria-label','Выбрать оформление');button.title='Выбрать оформление';}
    const icon=document.querySelector('.theme-icon');
    if(icon)icon.innerHTML=paletteIcon;
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=theme.bg;
    // One shared human mark for the in-app brand and browser icon; palette changes recolor both.
    const logo=document.querySelector('.logo');
    if(logo){
      logo.innerHTML=brandMarkSvg(theme);
      logo.style.background='linear-gradient(145deg,'+theme.card+','+theme.soft+')';
      logo.style.color=theme.accent;
      logo.style.boxShadow='0 7px 18px '+theme.accent+'30';
    }
    const iconSvg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="brandbg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+theme.card+'"/><stop offset="1" stop-color="'+theme.soft+'"/></linearGradient></defs><rect width="512" height="512" rx="118" fill="url(#brandbg)"/>'+brandMarkSvg(theme).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true">','').replace('</svg>','')+'</svg>';
    const iconUrl='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(iconSvg);
    document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(l=>l.href=iconUrl);
    if(!document.querySelector('link[rel="apple-touch-icon"]')){
      const apple=document.createElement('link');apple.rel='apple-touch-icon';apple.href=iconUrl;document.head.appendChild(apple);
    }
  }
  function openPicker(){
    const modal=$('modal');
    modal.classList.add('theme-picker');
    const current=themes.find(t=>t.id===s.theme)||themes[3];
    modal.innerHTML='<div class="row"><div><div class="eyebrow">ВНЕШНИЙ ВИД</div><h2>Выбери свой стиль</h2></div><button type="button" class="secondary" data-theme-close aria-label="Закрыть">×</button></div>'+
      '<p class="theme-picker-intro">Выбери атмосферу — и сразу увидишь, как преобразится весь «Мой ритм»: фон, карточки, кнопки и акценты.</p>'+
      '<div class="theme-options">'+themes.map(t=>'<button type="button" class="theme-option" data-theme-choice="'+t.id+'" aria-pressed="'+(current.id===t.id)+'"><span class="theme-swatch" style="--swatch-bg:'+t.bg+';--swatch-card:'+t.card+';--swatch-accent:'+t.accent+'"><span class="preview-top"><i></i><i></i><i></i></span><span class="preview-hero"><b></b><i></i></span><span class="preview-bottom"><i></i><i></i><i></i></span></span><b>'+t.name+'</b><small>'+t.label+'</small></button>').join('')+'</div>'+
      '<div class="theme-picker-footer"><small>Выбор сохранится на устройстве</small><button type="button" class="secondary" data-theme-close>Готово</button></div>';
    if(!modal.open)modal.showModal();
  }
  hooks.push(function(){applyTheme();});
  applyTheme();
  document.addEventListener('click',function(e){
    const toggle=e.target.closest('[data-act="themeToggle"]');
    if(toggle){e.preventDefault();e.stopImmediatePropagation();openPicker();return;}
    const close=e.target.closest('[data-theme-close]');
    if(close){e.preventDefault();$('modal').close();$('modal').classList.remove('theme-picker');return;}
    const choice=e.target.closest('[data-theme-choice]');
    if(choice){
      const selected=themes.find(t=>t.id===choice.dataset.themeChoice);if(!selected)return;
      s.theme=selected.id;s.dark=selected.dark;save();render();openPicker();return;
    }
  },true);
  $('modal').addEventListener('close',()=>{$('modal').classList.remove('theme-picker');});
})();
