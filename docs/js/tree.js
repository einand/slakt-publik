'use strict';
(()=>{
const D=JSON.parse(document.getElementById('tree-data').textContent),people=D.people,svg=document.getElementById('tree'),scroll=document.getElementById('tree-scroll'),depth=document.getElementById('depth');
const index=new Map(D.index.map(p=>[p.id,p]));
const base=new URL('.',location.href);const href=id=>new URL('personer/'+id+'/',base).href;
const el=(name,attrs={},text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',name);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));if(text!==undefined)n.textContent=text;return n};
const W=200,H=77,GAP=22,LEVEL=125;let branch='both',scale=1,fullWidth=0,fullHeight=0,mode=matchMedia('(max-width:760px), (any-pointer:coarse)').matches?'list':'graph',trail=[],expanded=false;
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
const mobile=document.getElementById('mobile-tree'), focus=document.getElementById('focus-ancestry'), generations=document.getElementById('generation-list'), generationCount=document.getElementById('generation-count'), toggle=document.getElementById('toggle-generations');
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const rootIds=()=>branch==='both'?D.roots:[branch];
function personRow(id, label='', edgeType='', path=[]){
 const p=people[id], row=make('div','mobile-person '+p.kind+(edgeType==='unknown'?' open-link':''));
 const info=make('div','person-info');if(label)info.append(make('span','person-label',label));
 const name=make(p.hasCard?'a':'strong','person-name','#'+p.number+' '+p.name);
 if(p.hasCard)name.href=href(p.number);info.append(name);
 if(p.life)info.append(make('span','person-life',p.life));
 if(edgeType==='unknown')info.append(make('span','person-life','Samband ej fastställt'));
 if(!p.hasCard)info.append(make('span','person-life','Ingen personakt ännu'));
 row.append(info);
 if((p.parents||[]).length){const b=make('button','parent-button','Föräldrar ›');b.type='button';b.setAttribute('aria-label','Visa föräldrar till '+p.name);b.onclick=()=>{trail=[...path,id];renderFocus();focus.scrollIntoView({block:'start',behavior:'smooth'})};row.append(b)}
 return row;
}
function renderFocus(){
 focus.replaceChildren();const h=make('h3','','Följ en gren');focus.append(h);
 if(!trail.length){focus.append(make('p','muted','Välj en person för att se föräldrarna. Namnet öppnar personakten.'));for(const id of rootIds())if(people[id])focus.append(personRow(id,'Utgångspunkt · generation 3'));return}
 const bar=make('nav','ancestry-trail');bar.setAttribute('aria-label','Vald släktgren');
 const root=make('button','','Start');root.onclick=()=>{trail=[];renderFocus()};bar.append(root);
 trail.forEach((id,i)=>{const p=people[id],btn=make('button','',p.name);btn.onclick=()=>{trail=trail.slice(0,i+1);renderFocus()};if(i===trail.length-1)btn.setAttribute('aria-current','page');bar.append(btn)});focus.append(bar);
 const id=trail[trail.length-1],p=people[id], current=make('div','mobile-current');current.append(make('span','person-label','Vald person · generation '+(trail.length+2)+' från Ein'));
 const title=make(p.hasCard?'a':'strong','person-name','#'+p.number+' '+p.name);if(p.hasCard)title.href=href(p.number);current.append(title);if(p.life)current.append(make('span','person-life',p.life));focus.append(current);
 const heading=make('p','parents-caption','Föräldrar');focus.append(heading);
 if(!p.parents.length)focus.append(make('p','muted','Inga ytterligare föräldrar registrerade i trädet.'));
 p.parents.forEach((e,i)=>{if(people[e.id]){const n=people[e.id].number;const label=n===p.number*2?'Far':n===p.number*2+1?'Mor':p.parents.length===2?(i===0?'Far':'Mor'):'Förälder';focus.append(personRow(e.id,label,e.type,trail))}});
}
function renderGenerations(){
 generations.replaceChildren();const groups=[],seen=new Set();let max=Number(depth.value);
 function visit(id,level,path=[]){if(!people[id]||path.includes(id)||level>=max)return;const key=id+':'+level;if(seen.has(key))return;seen.add(key);(groups[level]||(groups[level]=[])).push({id,path});for(const e of people[id].parents||[])visit(e.id,level+1,[...path,id])}
 for(const id of rootIds())visit(id,0);
 generationCount.textContent='Generation 3–'+(groups.length+2)+' från Ein · '+seen.size+' rutor (inklusive okända)';
 groups.forEach((group,i)=>{const details=make('details','generation');details.open=expanded||i===0;const summary=make('summary','', 'Generation '+(i+3)+' · '+group.length+(group.length===1?' person':' personer'));details.append(summary);const list=make('div','generation-people');for(const entry of group)list.append(personRow(entry.id,'','',entry.path));details.append(list);generations.append(details)});
 toggle.textContent=expanded?'Stäng alla':'Öppna alla';
}
function refresh(){
 const list=mode==='list';mobile.hidden=!list;scroll.hidden=list;document.getElementById('zoom-tools').hidden=list;
 document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.view===mode)));
 if(list){renderFocus();renderGenerations()}else{build()}
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=(event)=>{event.preventDefault();mode=b.dataset.view;refresh()});
document.querySelectorAll('[data-branch]').forEach(b=>b.onclick=()=>{branch=b.dataset.branch;trail=[];document.querySelectorAll('[data-branch]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));refresh()});
depth.onchange=refresh;toggle.onclick=()=>{expanded=!expanded;renderGenerations()};
document.getElementById('minus').onclick=()=>setZoom(scale/1.25);document.getElementById('plus').onclick=()=>setZoom(scale*1.25);document.getElementById('fit').onclick=()=>setZoom(Math.min(1,scroll.clientWidth/fullWidth));
const siblings=document.getElementById('siblings');for(const [id,members] of Object.entries(D.siblings)){if(!members.length)continue;const section=document.createElement('details'),s=document.createElement('summary');s.textContent=people[id].name+' – närmaste sidogrenar';section.append(s);const ul=document.createElement('ul');for(const i of members){const p=index.get(i);if(!p)continue;const li=document.createElement('li'),a=document.createElement('a');a.textContent='#'+i+' '+p.name+' '+p.life;a.href=href(i);li.append(a);ul.append(li)}section.append(ul);siblings.append(section);}
const input=document.getElementById('search'),results=document.getElementById('results'),count=document.getElementById('count');
function search(){const q=input.value.toLocaleLowerCase('sv-SE').trim().replace(/^#/,'');const found=D.index.filter(p=>!q||String(p.id).includes(q)||p.name.toLocaleLowerCase('sv-SE').includes(q));results.replaceChildren();count.textContent=found.length+' personakter'+(found.length>30?' · visar de första 30':'');for(const p of found.slice(0,30)){const li=document.createElement('li'),a=document.createElement('a'),span=document.createElement('span');a.textContent=p.name;a.href=href(p.id);span.textContent='#'+p.id+' '+p.life;li.append(a,span);results.append(li);}}
input.addEventListener('input',search);search();refresh();
})();
