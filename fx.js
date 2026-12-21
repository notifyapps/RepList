const $=(id)=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!calm){
  for(let i=0;i<14;i++){
    const d=document.createElement('img');d.src='/assets/replist-icon.png';d.alt='';d.className='drop';
    d.style.left=Math.random()*100+'vw';d.style.animationDuration=8+Math.random()*10+'s';d.style.animationDelay=-Math.random()*18+'s';
    document.body.append(d);
  }
  const icon=document.querySelector('.hello img');
  addEventListener('pointermove',(e)=>{icon.style.transform=`perspective(500px) rotateY(${(e.clientX/innerWidth-.5)*40}deg) rotateX(${(.5-e.clientY/innerHeight)*40}deg)`;});
}
if(!calm&&'IntersectionObserver'in window){
  const io=new IntersectionObserver((list)=>list.forEach((e)=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.1});
  document.querySelectorAll('section').forEach((el)=>{el.classList.add('reveal');io.observe(el);});
}
if(!calm){
  const glow=document.createElement('div');glow.className='spot';document.body.append(glow);
  addEventListener('pointermove',(e)=>{glow.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;});
}
