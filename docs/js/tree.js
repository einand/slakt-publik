'use strict';
(()=>{
const D=JSON.parse(document.getElementById('tree-data').textContent),people=D.people,svg=document.getElementById('tree'),scroll=document.getElementById('tree-scroll'),depth=document.getElementById('depth');
const index=new Map(D.index.map(p=>[p.id,p]));
const base=new URL('.',location.href);const href=id=>new URL('personer/'+id+'/',base).href;
const el=(name,attrs={},text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',name);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));if(text!==undefined)n.textContent=text;return n};
const W=200,H=77,GAP=22,LEVEL=125;let branch='both',scale=1,fullWidth=0,fullHeight=0;
function wrap(str,max=25){const words=str.split(/\s+/),lines=[];let current='';for(const word of words){if(current&&current.length+word.length+1>max){lines.push(current);current=word}else current+=(current?' ':'')+word;}if(current)lines.push(current);return lines.slice(0,3);}
function build(){
 const limit=Number(depth.value),roots=branch==='both'?D.roots:[branch],nodes=[],edges=[];
 let deepest=0,position=0;
 function add(id,level,side,ancestors=new Set()){
  const p=people[id];if(!p||ancestors.has(id))return null;
  const ancestry=new Set(ancestors);ancestry.add(id);deepest=Math.max(deepest,level);
  const parents=level<limit-1?p.parents.map(e=>({node:add(e.id,level+1,side,ancestry),type:e.type})).filter(e=>e.node):[];
  let x;if(parents.length)x=parents.reduce((sum,e)=>sum+e.node.x,0)/parents.length;else{x=position+W/2;position+=W+GAP;}
  const n={id,p,x,level,side};nodes.push(n);for(const q of parents)edges.push({from:n,to:q.node,type:q.type});return n;
 }
 for(const r of roots){add(r,0,r);position+=GAP*2;}
 fullWidth=Math.max(position,220)+20;fullHeight=(deepest+1)*LEVEL+30;
 const y=n=>20+(deepest-n.level)*LEVEL;svg.replaceChildren();
 for(const e of edges){const a=e.from,b=e.to,sy=y(a),ey=y(b)+H,mid=(sy+ey)/2;svg.append(el('path',{d:`M ${a.x} ${sy} V ${mid} H ${b.x} V ${ey}`,class:'edge '+a.side+' '+(e.type==='unknown'?'unknown':'')}));}
 for(const n of nodes){const p=n.p,group=el('g',{class:'node '+p.kind});const target=p.hasCard?el('a',{href:href(p.number),tabindex:0,'aria-label':p.name+' #'+p.number+' – öppna personakt'}):el('g',{'aria-label':p.name});const top=y(n);target.append(el('rect',{x:n.x-W/2+6,y:top,width:W-12,height:H,rx:9}));target.append(el('text',{x:n.x-W/2+15,y:top+13,class:'number'},p.number?'#'+p.number:''));const lines=wrap(p.name,25);lines.forEach((s,i)=>target.append(el('text',{x:n.x,y:top+27+i*14,'text-anchor':'middle',class:'name'},s)));if(p.life)target.append(el('text',{x:n.x,y:top+69,'text-anchor':'middle',class:'life'},p.life));group.append(target);svg.append(group);}
 svg.setAttribute('viewBox',`0 0 ${fullWidth} ${fullHeight}`);setZoom(scale);scroll.scrollLeft=Math.max(0,(svg.getBoundingClientRect().width-scroll.clientWidth)/2);
}
function setZoom(next){scale=Math.max(.12,Math.min(2,next));svg.style.width=fullWidth*scale+'px';svg.style.height=fullHeight*scale+'px';}
document.querySelectorAll('[data-branch]').forEach(b=>b.onclick=()=>{branch=b.dataset.branch;document.querySelectorAll('[data-branch]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));build()});
depth.onchange=build;document.getElementById('minus').onclick=()=>setZoom(scale/1.25);document.getElementById('plus').onclick=()=>setZoom(scale*1.25);document.getElementById('fit').onclick=()=>setZoom(Math.min(1,scroll.clientWidth/fullWidth));
const siblings=document.getElementById('siblings');for(const [id,members] of Object.entries(D.siblings)){if(!members.length)continue;const section=document.createElement('details'),s=document.createElement('summary');s.textContent=people[id].name+' – närmaste sidogrenar';section.append(s);const ul=document.createElement('ul');for(const i of members){const p=index.get(i);if(!p)continue;const li=document.createElement('li'),a=document.createElement('a');a.textContent='#'+i+' '+p.name+' '+p.life;a.href=href(i);li.append(a);ul.append(li)}section.append(ul);siblings.append(section);}
const input=document.getElementById('search'),results=document.getElementById('results'),count=document.getElementById('count');
function search(){const q=input.value.toLocaleLowerCase('sv-SE').trim().replace(/^#/,'');const found=D.index.filter(p=>!q||String(p.id).includes(q)||p.name.toLocaleLowerCase('sv-SE').includes(q));results.replaceChildren();count.textContent=found.length+' personakter'+(found.length>30?' · visar de första 30':'');for(const p of found.slice(0,30)){const li=document.createElement('li'),a=document.createElement('a'),span=document.createElement('span');a.textContent=p.name;a.href=href(p.id);span.textContent='#'+p.id+' '+p.life;li.append(a,span);results.append(li);}}
input.addEventListener('input',search);search();build();
})();
