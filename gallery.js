'use strict';
const $=s=>document.querySelector(s), roster=JSON.parse($('#roster').textContent),player=$('#player'), stage=$('#stage'), search=$('#search'), categories=$('#categories');
const cards=[...document.querySelectorAll('.game')];
let category='All',current='',returnFocus=null,frame=null;
const own=id=>Object.hasOwn(roster,id);
for(const name of ['All',...new Set(cards.map(a=>a.dataset.cat))]){
 const b=document.createElement('button');b.className='categorize';b.textContent=name;b.type='button';b.setAttribute('aria-pressed',String(name==='All'));
 b.addEventListener('click',()=>{category=name;for(const n of categories.children)n.setAttribute('aria-pressed',String(n===b));applyFilters();});categories.append(b);
}
function applyFilters(){
 const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let shown=0;
 for(const c of cards){const show=(category==='All'||c.dataset.cat===category)&&words.every(w=>c.dataset.search.toLowerCase().includes(w));c.hidden=!show;if(show)shown++;}
 $('#result-count').textContent=shown+' '+(shown===1?'GAME':'GAMES');$('#empty').hidden=shown!==0;
}
search.addEventListener('input',applyFilters);
function openGame(id,source){
 if(!own(id)||current===id&&player.open)return;
 current=id;returnFocus=source||returnFocus;$('#player-name').textContent=roster[id];$('#separate').href='games/'+id+'.html';
 if(!player.open)player.showModal();document.body.classList.add('player-open');frame?.remove();$('#loading').hidden=false;
 const i=document.createElement('iframe');frame=i;i.title=roster[id]+' game';i.allow='fullscreen; autoplay';i.addEventListener('load',()=>{if(frame===i)$('#loading').hidden=true;},{once:true});
 i.src='games/'+id+'.html';stage.append(i);$('#back-game').focus({preventScroll:true});
}
function closeGame(){
 if(!current&&!player.open)return;
 current='';frame?.remove();frame=null;$('#loading').hidden=true;document.body.classList.remove('player-open');
 if(player.open)player.close();returnFocus?.focus({preventScroll:true});returnFocus=null;
}
function gameFromHash(){return location.hash.startsWith('#play-')?location.hash.slice(6):'';}
function sync(){const id=gameFromHash();if(own(id))openGame(id);else closeGame();}
function closeFromButton(){
 if(gameFromHash())history.replaceState(null,'',location.pathname+location.search+'#games');
 closeGame();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-play]');if(!a||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const id=a.dataset.play;if(!own(id))return;e.preventDefault();history.pushState({game:id},'','#play-'+id);openGame(id,a);
});
$('#back-game').addEventListener('click',closeFromButton);
player.addEventListener('cancel',e=>{e.preventDefault();closeFromButton();});
window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);sync();
