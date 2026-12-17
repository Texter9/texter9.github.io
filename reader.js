(()=>{
 const d=document.getElementById('reader'),get=id=>document.getElementById(id)
 const paper=get('paper'),range=get('pageRange'),limit=Number(range.max),wide=get('wide')
 let page=1,zoom=1,start=null,seq=0,ownFull=false
 function fit(){
  const w=Math.min(paper.clientWidth,paper.clientHeight*2400/1698)*zoom
  const img=paper.querySelector('img')
  if(img){img.style.width=w+'px';img.style.height=w*1698/2400+'px'}
  paper.classList.toggle('big',zoom>1)
  get('zoomReset').textContent=zoom===1?'맞춤':Math.round(zoom*100)+'%'
  get('zoomOut').disabled=zoom<=1;get('zoomIn').disabled=zoom>=4
 }
 function scale(n){
  zoom=Math.max(1,Math.min(4,n));fit()
  paper.scrollLeft=(paper.scrollWidth-paper.clientWidth)/2
  paper.scrollTop=(paper.scrollHeight-paper.clientHeight)/2
 }
 function show(n){
  page=Math.max(1,Math.min(limit,n))
  const token=++seq
  range.value=page;get('count').textContent=page+' / '+limit
  get('prevPage').disabled=page===1;get('nextPage').disabled=page===limit
  paper.replaceChildren();scale(1)
  get('load').textContent='불러오는 중…'
  const img=new Image()
  img.alt='한라원앤원타워 분양 상담북 '+page+'쪽'
  img.draggable=false
  img.onload=()=>{
   if(token!==seq||!d.open)return
   get('load').textContent=''
   paper.replaceChildren(img);fit()
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.35},{opacity:1}],{duration:180})
  }
  img.onerror=()=>{if(token===seq)get('load').textContent='페이지를 불러오지 못했습니다.'}
  img.src='book/'+page+'.webp'
 }
 function launch(){
  if(!d.open)d.showModal()
  show(1)
 }
 document.getElementById('focus').addEventListener('click',e=>{if(e.target.closest('.book-open'))launch()})
 get('prevPage').onclick=()=>show(page-1)
 get('nextPage').onclick=()=>show(page+1)
 range.oninput=()=>show(+range.value)
 get('zoomIn').onclick=()=>scale(zoom+.5)
 get('zoomOut').onclick=()=>scale(zoom-.5)
 get('zoomReset').onclick=()=>scale(1)
 paper.onclick=e=>{if(e.target.tagName==='IMG' && !swiped)scale(zoom===1?2:1)}
 let swiped=false
 paper.onpointerdown=e=>{swiped=false;start=zoom===1?[e.clientX,e.clientY]:null}
 paper.onpointercancel=()=>{start=null}
 paper.onpointerup=e=>{
  if(!start)return
  const x=e.clientX-start[0],y=e.clientY-start[1];start=null
  if(Math.abs(x)>42&&Math.abs(x)>Math.abs(y)*1.4){swiped=true;show(page+(x<0?1:-1))}
 }
 d.onkeydown=e=>{
  const keys={ArrowRight:page+1,ArrowLeft:page-1,Home:1,End:limit}
  if(Object.hasOwn(keys,e.key)){e.preventDefault();show(keys[e.key])}
 }
 function setWide(v){d.classList.toggle('wide',v);wide.textContent=v?'원래 크기':'전체화면'}
 wide.onclick=async()=>{
  const on=!d.classList.contains('wide');setWide(on)
  if(on&&document.fullscreenEnabled&&!document.fullscreenElement){
   try{await document.documentElement.requestFullscreen();ownFull=true}catch{}
  }else if(!on&&ownFull&&document.fullscreenElement)await document.exitFullscreen()
 }
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){ownFull=false;setWide(false)}})
 get('closeBook').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d)d.close()}
 d.onclose=()=>{
  seq++;paper.replaceChildren();setWide(false)
  if(ownFull&&document.fullscreenElement)document.exitFullscreen()
  if(location.hash==='#halla-book')history.replaceState(null,'','#halla')
 }
 new ResizeObserver(fit).observe(paper)
 if(location.hash==='#halla-book')launch()
})()
