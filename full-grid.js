// Full Grid is a second rendering of the existing public grid: it does not fetch or reveal picks.
(function(){
  const gridView=document.getElementById('view-grid');
  const view=document.getElementById('fullGridView');
  const stage=document.getElementById('fullGridStage');
  const host=document.getElementById('fullGridTable');
  const scroll=document.getElementById('fullGridScroll');
  const slider=document.getElementById('fullGridZoom');
  let baseWidth=0,baseHeight=0,mode='fit',returnFocus=null,pinch=null;

  // The season grids replace their markup on refresh. Reattach the action after each render.
  function enhanceGrid(){
    const hint=gridView.querySelector(':scope > .grid-hint');
    if(!hint||gridView.querySelector('#openFullGrid'))return;
    const actions=document.createElement('div');
    actions.className='grid-actions';
    hint.replaceWith(actions);
    actions.appendChild(hint);
    const button=document.createElement('button');
    button.type='button';
    button.className='full-grid-trigger';
    button.id='openFullGrid';
    button.setAttribute('aria-haspopup','dialog');
    button.textContent='⛶ Full Grid';
    actions.appendChild(button);
  }
  function overviewPercent(){
    return Math.max(10,Math.min(100,Math.floor((scroll.clientHeight-8)/Math.max(1,baseHeight)*100)));
  }
  function applyZoom(){
    const scale=Number(slider.value)/100;
    if(scale===1){
      stage.classList.remove('zoomed');
      stage.style.width='100%';stage.style.height='auto';host.style.width='100%';
    }else{
      host.style.width=baseWidth+'px';
      stage.style.width=Math.ceil(baseWidth*scale)+'px';
      stage.style.height=Math.ceil(baseHeight*scale)+'px';
      stage.style.setProperty('--grid-zoom',String(scale));
      stage.classList.add('zoomed');
    }
    document.getElementById('fullGridZoomLabel').textContent='Zoom '+slider.value+'%';
    document.getElementById('fitFullGrid').setAttribute('aria-pressed',String(mode==='fit'));
    document.getElementById('overviewFullGrid').setAttribute('aria-pressed',String(mode==='overview'));
  }
  function measure(){
    if(view.hidden)return;
    const table=host.querySelector('table.grid');
    if(!table)return;
    stage.classList.remove('zoomed');
    stage.style.width='100%';stage.style.height='auto';host.style.width='100%';
    baseWidth=scroll.clientWidth;
    baseHeight=table.offsetHeight;
    if(mode==='overview')slider.value=overviewPercent();
    applyZoom();
  }
  function setZoom(percent,nextMode){
    slider.value=Math.max(Number(slider.min),Math.min(Number(slider.max),Math.round(percent)));
    mode=nextMode;
    applyZoom();
  }
  function refresh(){
    const source=gridView.querySelector('.grid-wrap table.grid');
    if(!source)return;
    host.classList.toggle('full-grid-football',!source.querySelector('.strike-head'));
    host.replaceChildren(source.cloneNode(true));
    requestAnimationFrame(measure);
  }
  function open(){
    returnFocus=document.activeElement;
    mode='fit';slider.value=100;
    view.hidden=false;
    document.documentElement.classList.add('grid-expanded');
    document.body.classList.add('grid-expanded');
    document.querySelector('.wrap').inert=true;
    scroll.scrollTop=0;scroll.scrollLeft=0;
    refresh();
    document.getElementById('closeFullGrid').focus();
  }
  function close(){
    view.hidden=true;
    document.documentElement.classList.remove('grid-expanded');
    document.body.classList.remove('grid-expanded');
    document.querySelector('.wrap').inert=false;
    if(returnFocus&&returnFocus.isConnected)returnFocus.focus();
  }
  gridView.addEventListener('click',function(event){
    if(event.target.closest('#openFullGrid'))open();
  });
  new MutationObserver(function(){
    enhanceGrid();
    if(!view.hidden)refresh();
  }).observe(gridView,{childList:true});
  enhanceGrid();
  document.getElementById('closeFullGrid').addEventListener('click',close);
  document.getElementById('fitFullGrid').addEventListener('click',function(){setZoom(100,'fit');});
  document.getElementById('overviewFullGrid').addEventListener('click',function(){setZoom(overviewPercent(),'overview');});
  slider.addEventListener('input',function(){mode='custom';applyZoom();});
  host.addEventListener('click',function(event){
    const cell=event.target.closest('td.name-cell,th.wk-head,td.pick');
    if(!cell)return;
    const id=cell.dataset.player||cell.dataset.id;
    if(cell.classList.contains('name-cell')&&id){
      if(typeof openPlayer==='function')openPlayer(id);
      else if(typeof openPlayerSheet==='function')openPlayerSheet(id);
    }else if(cell.dataset.week){
      const week=Number(cell.dataset.week);
      if(typeof openWeek==='function')openWeek(week);
      else if(typeof openWeekSheet==='function')openWeekSheet(week);
    }
  });
  document.addEventListener('keydown',function(event){
    if(event.key==='Escape'&&!view.hidden&&!document.getElementById('sheet').classList.contains('open'))close();
  });
  window.addEventListener('resize',function(){if(!view.hidden)requestAnimationFrame(measure);});
  function distance(touches){
    return Math.hypot(touches[0].clientX-touches[1].clientX,touches[0].clientY-touches[1].clientY);
  }
  scroll.addEventListener('touchstart',function(event){
    if(event.touches.length===2)pinch={distance:distance(event.touches),zoom:Number(slider.value)};
  },{passive:true});
  scroll.addEventListener('touchmove',function(event){
    if(!pinch||event.touches.length!==2||pinch.distance===0)return;
    event.preventDefault();
    setZoom(pinch.zoom*distance(event.touches)/pinch.distance,'custom');
  },{passive:false});
  scroll.addEventListener('touchend',function(event){if(event.touches.length<2)pinch=null;});
})();
