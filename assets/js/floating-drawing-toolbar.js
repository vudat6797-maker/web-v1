// Compact drawing favorites, matching the reference order.
function installFloatingDrawingToolbar(bar,host){
 const paths={
  cursor:'<path d="m5 3 13 9-6 1-3 6z"/>',
  hray:'<circle cx="4" cy="12" r="2"/><path d="M6 12h15"/>',
  fibo:'<path d="M3 4h18M3 9h14M3 15h18M3 20h14"/><circle cx="19" cy="9" r="2"/><circle cx="3" cy="20" r="2"/>',
  rectangle:'<rect x="4" y="4" width="16" height="16"/><path d="M2 2h4v4H2zm16 0h4v4h-4zM2 18h4v4H2zm16 0h4v4h-4z"/>',
  avwap:'<path d="M5 5v14m6-17v16m6-12v16M2 16l6-5 5 3 9-9"/><rect x="3" y="9" width="4" height="6"/><rect x="9" y="5" width="4" height="7"/><rect x="15" y="12" width="4" height="5"/>',
  priceRange:'<path d="M4 3h16M4 21h16M12 4v16m-3-13 3-3 3 3m-6 10 3 3 3-3"/>',
  barsPattern:'<path d="M4 5v14m5-17v16m6-12v16m5-18v15"/><path d="M2 8h4v7H2zm5-3h4v8H7zm6 5h4v8h-4zm5-3h4v6h-4z"/>',
  trend:'<path d="m5 19 14-14"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/>',
  channel:'<path d="m3 15 14-12M7 21 21 9m-16 14 14-12"/><circle cx="3" cy="15" r="2"/><circle cx="17" cy="3" r="2"/><circle cx="7" cy="21" r="2"/>',
  dateRange:'<path d="M3 3v18M21 3v18M4 12h16m-13-3-3 3 3 3m10-6 3 3-3 3"/>',
  freehand:'<path d="M3 18c2-16 4 9 8-7s3 15 10-6"/>',ruler:'<path d="m3 18 15-15 3 3L6 21zM7 14l3 3m1-7 3 3m1-7 3 3"/>',hline:'<path d="M2 12h20"/>',vline:'<path d="M12 2v20"/>',arrow:'<path d="m4 20 16-16M9 4h11v11"/>',note:'<path d="M4 4h16v13H9l-5 4zM8 8h8m-8 4h6"/>',eraser:'<path d="m4 12 9-9 8 8-9 9H7zM9 7l8 8M12 20h10"/>',undo:'<path d="M8 4 3 9l5 5M3 9h11c9 0 9 12 0 12"/>',toggle:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12"/><circle cx="12" cy="12" r="3"/>',clear:'<path d="M4 6h16M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'
 };
 const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${paths[k]||paths.more}</svg>`;
 const tools=[['hray','Tia ngang · Horizontal ray'],['fibo','Fibonacci thoái lui · Fib retracement'],['rectangle','Hình chữ nhật · Rectangle'],['avwap','VWAP neo · Anchored VWAP'],['priceRange','Đo khoảng giá · Price range'],['barsPattern','Mẫu nến · Bars pattern'],['trend','Đường xu hướng · Trendline'],['channel','Kênh song song · Parallel channel'],['dateRange','Đo thời gian · Date range']];
 const button=(key,label,action=false)=>`<button type="button" class="draw-tool" ${action?'data-action':'data-tool'}="${key}" title="${label}" aria-label="${label}" ${action?'':'aria-pressed="false"'}>${svg(key)}</button>`;
 bar.classList.add('floating-drawing-toolbar');bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Công cụ vẽ');
 bar.innerHTML=`<button type="button" class="drawing-drag-handle" title="Kéo để di chuyển · dùng phím mũi tên để dịch chuyển" aria-label="Di chuyển thanh công cụ"><svg viewBox="0 0 12 24" aria-hidden="true" fill="currentColor">${[6,12,18].map(y=>`<circle cx="3" cy="${y}" r="1.2"/><circle cx="8" cy="${y}" r="1.2"/>`).join('')}</svg></button>${tools.map(t=>button(...t)).join('')}<span class="drawing-bar-divider"></span>${button('cursor','Chuột · Esc để thoát')}${button('more','Công cụ khác',true)}<span class="drawing-extra" hidden>${[['freehand','Vẽ tự do'],['ruler','Thước đo'],['hline','Đường ngang'],['vline','Đường dọc'],['arrow','Mũi tên'],['note','Ghi chú'],['eraser','Xóa từng hình']].map(t=>button(...t)).join('')}${[['undo','Hoàn tác'],['toggle','Ẩn / hiện hình vẽ'],['clear','Xóa toàn bộ hình vẽ']].map(t=>button(...t,true)).join('')}</span>`;
 host.appendChild(bar);
 const key='xtb_floating_drawing_toolbar_v1';let position={x:80,y:70};try{const p=JSON.parse(localStorage.getItem(key));if(Number.isFinite(p?.x)&&Number.isFinite(p?.y))position=p}catch(e){}
 const constrain=()=>{position.x=clamp(position.x,6,Math.max(6,host.clientWidth-bar.offsetWidth-6));position.y=clamp(position.y,6,Math.max(6,host.clientHeight-bar.offsetHeight-6));bar.style.setProperty('--drawing-x',position.x+'px');bar.style.setProperty('--drawing-y',position.y+'px')};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(position))}catch(e){}};
 const handle=bar.querySelector('.drawing-drag-handle');let drag=null;
 handle.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();handle.focus({preventScroll:true});drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:{...position}};handle.setPointerCapture(e.pointerId);bar.classList.add('is-dragging')});
 handle.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;e.preventDefault();position={x:drag.start.x+e.clientX-drag.x,y:drag.start.y+e.clientY-drag.y};constrain()});
 const end=e=>{if(!drag||drag.id!==e.pointerId)return;drag=null;bar.classList.remove('is-dragging');save()};
 handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);handle.addEventListener('lostpointercapture',end);
 handle.addEventListener('keydown',e=>{const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];if(!d)return;e.preventDefault();position.x+=d[0];position.y+=d[1];constrain();save()});
 bar.addEventListener('pointerdown',e=>e.stopPropagation());bar.addEventListener('wheel',e=>e.stopPropagation());
 bar.querySelector('[data-action="more"]').addEventListener('click',e=>{const extra=bar.querySelector('.drawing-extra');extra.hidden=!extra.hidden;e.currentTarget.setAttribute('aria-expanded',String(!extra.hidden));constrain()});
 new ResizeObserver(constrain).observe(host);requestAnimationFrame(constrain);
 return bar;
}
