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
const bar=document.createElement('div');bar.className='progress';document.body.append(bar);
const links=[...document.querySelectorAll('nav a')];
function onScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;
  bar.style.transform=`scaleX(${max>0?scrollY/max:0})`;
  const atDownload=$('download').getBoundingClientRect().top<120;
  links.forEach((a,i)=>a.classList.toggle('on',i===(atDownload?1:0)));
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
