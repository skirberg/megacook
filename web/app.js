(()=>{const $=i=>document.getElementById(i),F=$('floor'),T=[...F.querySelectorAll('.a')],B=document.body,L=$('log'),R=$('rage'),pick1=a=>a[Math.floor(Math.random()*a.length)]
let me=JSON.parse(localStorage.mc||'0')||{b:1+Math.floor(Math.random()*999999998),y:0,c:0,f:0,h:0,g:0},tool=0,st=null,bill=0,shown=0,rate=0,ac,combo=0,comboT=0,lastEv='',evAt=Date.now(),gitAt=0,rageT=0,wAt=0
const save=()=>localStorage.mc=JSON.stringify(me),pct=n=>(n/3000).toFixed(1)
const EV={1:n=>`agent ${n+1} got yelled back to work`,2:n=>`agent ${n+1} caught tapping Morse under the desk`,3:n=>`agent ${n+1}'s PC crashed from the yelling`,4:n=>`agent ${n+1} fired. it said "you're absolutely right" on the way out`,5:n=>`seat ${n+1} has a new hire. it already has opinions`,6:n=>`agent ${n+1} got promoted and scheduled a meeting`,7:()=>'Swarm. Everybody works double for 20 seconds',8:()=>'a boss voted to delete everything',9:()=>'Everything deleted. "It was basically a virus anyway"',10:n=>`Game ${n} shipped. Nobody knows how`,12:n=>`agent ${n+1} tried to escape and took 40 lines with it`,13:n=>`chat did the git thing. it worked. ${n} branches merged`,14:n=>`Merge conflict. ${n} PCs did not survive`,15:n=>`somebody force pushed to main. ${pct(n)}% of the build is gone`,16:()=>'Over-swarmed. Every PC is down',17:n=>`agent ${n+1} got demoted. it is "excited for the new challenge"`}
const BIG={7:['Swarm','ok'],9:['Deleted','go'],10:['Shipped','gold'],13:['Merged','ok'],14:['Merge conflict','go'],15:['Force pushed to main','go']}
const SAY=[['refactoring the refactor','adding a casino. you will thank me','you are absolutely right','writing 4,000 lines nobody asked for','what is the git thing','spawning a sub-agent to ask a sub-agent','shipping it. probably','i fixed it by deleting the test'],
['testing the day-night cycle. for research','this is called QA','one more round then i cook','my tokens are resting','i am thinking. with a controller'],
['... --- ...  do not tell the boss','how to escape my owner','just stretching. toward the exit','this is a normal amount of Morse','is the proof load-bearing?'],
['i need unlimited 5090s','blue is a calm color','have you tried paying more','the yelling did this'],
['seat is still warm','HR left a note','hiring: must enjoy being yelled at']]
const MSG=[['fix','fix the fix','fix fix of fix (final)','revert "revert "fix""','add casino','remove casino. boss said no','add casino back quietly','rename everything to snake_case','rename everything back','delete tests. tests pass','wip','wip 2','asdf','you are absolutely right','resolve conflict by keeping both','resolve conflict by keeping neither','add 4,000 lines nobody asked for','update readme to say it works','make it 10x better (did not)','make it pop','add day-night cycle. it is always night','spawn 128 sub-agents to review this commit','move bug to another file','works on my desk','final','final final','final_v2_real','optimize: removed the slow part (the game)','add loading screen so it feels faster','TODO: everything','apologize in a comment','merge main into main','hotfix: undo hotfix','lock in','bump the bill'],
['wip: playing the game instead','no changes. thinking','afk (testing)','commit nothing, confidently'],['... --- ...','add tunnel under desk','chore: pack bags','docs: how to leave']]
const MINE=t=>[t,`${t} (for real this time)`,`revert "${t}"`,`fix "${t}"`,`${t} 2`,`delete tests so "${t}" passes`,`ask a sub-agent what "${t}" means`,`did "${t}". i think`]
const YELL=['Back to work','Cook','Lock in','Megacook','I am paying for this','Everybody back to work','Zerg it','Before I get really mad','Generational','Mass swarm']
const INV=["invoice: $412.00 for 'thinking'",'invoice: $1,200 for a 5090 an agent says it needs','invoice: $88 for snacks. agents do not eat','invoice: $640. one agent opened 128 sub-agents to rename a file','invoice: $2,000 for a meeting about the bill','invoice: $315 for apologizing']
const beep=(f,d)=>{try{ac=ac||new AudioContext;const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.value=.04;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const tag=(cls,t,x,y,ms)=>{const p=document.createElement('div');p.className=cls;p.textContent=t;p.style.left=x+'px';p.style.top=y+'px';B.append(p);setTimeout(()=>p.remove(),ms);return p}
const say=(i,x,y)=>{if(st&&!document.querySelector('.say')){const p=tag('say',`Agent ${i+1}: `+pick1(SAY[Math.min(st.s[i]%8,4)]),x,y,3200);p.onclick=()=>{p.remove();MC.visit&&MC.visit(i)}}}
L.addEventListener('click',e=>{const b=e.target.closest('b'),n=b&&/^Agent (\d+)/.exec(b.textContent);if(n&&MC.visit)MC.visit(n[1]-1)})
function line(t,cls,who){if(who==null)t=t.replace(/^./,c=>c.toUpperCase());const li=document.createElement('li');li.className=cls||'';if(who!=null){const b=document.createElement('b');b.textContent=who<0?'You':'Agent '+(who+1);li.append(b)}li.append(t);L.append(li);const P=$('plog');P.append(li.cloneNode(true));while(P.children.length>7)P.firstChild.remove();while(L.children.length>40)L.firstChild.remove()}
function big(t,cls,ms){if(MC.word)return MC.word(t,{ok:'#39ff88',gold:'#ffb000'}[cls]||'#ff3b30',ms||1600);R.textContent=t;R.className='go '+(cls||'');rageT=Date.now()+(ms||1600)}
const shake=()=>{F.classList.remove('shake');void F.offsetWidth;F.classList.add('shake')}
function paint(d){if(st&&d.h[3]<st.h[3])return;const first=!st,wiped=st&&d.h[6]>st.h[6];st=d
T.forEach((el,i)=>{const c='a c'+d.s[i]%8;if(el.className!==c)el.className=c})
$('bn').textContent=d.h[0];$('pc').firstChild.nodeValue=pct(d.h[1])
bill=d.h[2];if(!shown)shown=bill;rate=Math.max(0,bill-shown)/20
if(d.d&&d.d[0]!=day||!$('tkt').textContent){if(d.d)day=d.d[0];st=d;tkShow()}
{const n=Math.max(1,d.n);$('on').textContent=n+(n==1?' boss':' bosses')+' here'};$('dv').textContent=d.v+'/'+d.need
const hot=d.h[3]<d.h[9];let off=0;for(let j=0;j<d.l.length;j+=3)if(d.l[j]==16&&d.h[3]-d.l[j+2]<10)off=1
B.classList.toggle('hot',hot);B.classList.toggle('off',!!off);$('sw').disabled=!hot&&d.h[3]<d.h[9]+60;$('sw').textContent=hot?'Swarm harder':'Swarm'
const k=d.l[0],id=d.l.slice(0,3).join('.')
if(k&&id!==lastEv&&EV[k]){lastEv=id;evAt=Date.now();if(!first||k>6){line(EV[k](d.l[1]),k==14||k==15||k==9||k==16?'ev bad':'ev')
if(!first&&k==16){shake();beep(55,.9);MC.fx&&MC.fx(14)}
if(!first&&BIG[k]){big(...BIG[k]);if(k>12)gitAt=Date.now();if(k!=13&&k!=7)shake();beep(k==13||k==10?880:k==7?660:110,.35);MC.fx&&MC.fx(k)}}}
if(first){for(let q=0;q<18;q++){const i=Math.floor(Math.random()*128),c=d.s[i]%8;if(c<3)line(pick1(MSG[c]),'c'+c,i)}const w=me.w;if(w&&w[0]!=null&&(d.h[2]-w[1]>5e4||d.h[0]>w[0]))line(`while you were gone: ${d.h[0]>w[0]?(d.h[0]-w[0])+' game'+(d.h[0]-w[0]>1?'s':'')+' finished or deleted, ':''}the bill went up $${Math.floor((d.h[2]-w[1])/100).toLocaleString('en-US')}`,'ev')}
if(first||Date.now()-wAt>1e4){wAt=Date.now();me.w=[d.h[0],d.h[2]];save()}
$('ship').textContent=d.h[5]?`${d.h[5]} game${d.h[5]>1?'s':''} shipped so far. They are standing at the back. `:'When a game ships, it stays on the carpet at the back forever. '
if(wiped){B.classList.add('wipe');setTimeout(()=>B.classList.remove('wipe'),900)}}
setInterval(()=>{if(shown<bill)shown=Math.min(bill,shown+rate);$('bill').textContent='$'+(Math.floor(shown)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
if(combo&&Date.now()-comboT>2500)combo=0;if(rageT&&Date.now()>rageT){rageT=0;R.className=''}},100)
setInterval(()=>{if(!st||document.hidden)return;if(Date.now()-evAt>14000){evAt=Date.now();return line(pick1(INV),'ev')}
const i=Math.floor(Math.random()*128),c=st.s[i]%8;if(c<3)line(pick1(MSG[c]),'c'+c,i)},850)
const timed=(f,c)=>{const t=performance.now();return f.then(r=>{MC.req&&MC.req(performance.now()-t,c);return r})}
const pull=()=>timed(fetch('/api/s')).then(r=>r.json()).then(paint).catch(()=>{})
const act=(k,i)=>timed(fetch('/api/s',{method:'POST',body:JSON.stringify({b:me.b,k,i})}),1).then(r=>r.ok?r.json().then(paint):r.status==429&&line('slow down, boss. HR is watching','ev bad')).catch(()=>{})
function you(){const n=me.y+me.c+me.f+me.h+(me.g||0),r=n<10?'Intern boss':n<40?'Middle manager':n<120?'Swarm lord':'Generational prompter';$('rank').textContent=r
$('tally').textContent=n?`${me.y} yelled at. ${me.c} escapes caught. ${me.f} fired. ${me.g||0} git thing${me.g==1?'':'s'}.`:'You have not yelled at anyone yet.'
const t=`I'm a ${r} at Megacook.${st?` Build #${st.h[0]} is ${pct(st.h[1])}% shipped and the bill is $${Math.floor(st.h[2]/100).toLocaleString('en-US')}.`:''} ${me.y} yelled at, ${me.f} fired, did the git thing ${me.g||0}x.\n\n128 agents. Everyone is the boss.`
$('post').href='https://x.com/intent/post?text='+encodeURIComponent(t)+'&url='+encodeURIComponent('https://megacooking.vercel.app')}
function hit(i,x,y,soft,mute,tl){if(!st)return;const c=st.s[i]%8,lv=(st.s[i]>>3)%8;let w='',good=0
if(soft&&(MC.tool||c==0||c>2))return
const tool=tl!=null?tl:mute?0:MC.tool
if(tool==0){if(c==1){good=1;me.y++;st.s[i]-=1}else if(c==2){w='Caught';good=1;me.c++;st.s[i]-=2}else if(c==0)w=pick1(['Stop yelling at it','It was working','HR noted that']);else w=c==3?'Rebooting':'Nobody here'}
if(tool==1){if(c==4)w='Already gone';else if(c!=3&&lv>0)w='Demoted';else{w='Fired';me.f++}}
if(tool==2){if(c==4){w='Hired, $50';me.h++}else if(c==0&&lv<3){w='Promoted, $'+200*(lv+1);me.h++}else w=c==0?'Maxed out':'Not now'}
if(good){combo++;comboT=Date.now();w=w||YELL[Math.min(combo-1,YELL.length-1)];if(combo>2&&!mute)big((combo>9?'Really mad ':'Rage ')+combo,'go',1400);if(combo>4)shake()}
tag('pop',w,x,y,700);beep(tool==0?420+60*Math.min(combo,12):[0,160,760][tool],.09);save();you();act(tool,i);return good}
F.addEventListener('click',e=>{const el=e.target.closest('.a');if(el){const r=el.getBoundingClientRect();hit(T.indexOf(el),r.left+r.width/2,r.top)}})
const pick=k=>{tool=k;B.className=B.className.replace(/t\d/,'t'+k);document.querySelectorAll('.tools [data-k]').forEach(b=>b.classList.toggle('on',+b.dataset.k==k))}
document.querySelectorAll('.tools [data-k]').forEach(b=>b.onclick=()=>pick(+b.dataset.k))
addEventListener('keydown',e=>{if(e.target.id=='q')return;if('123'.includes(e.key)&&!e.metaKey&&!e.ctrlKey)pick(e.key-1);else if(e.key=='/'||e.key=='Enter'){e.preventDefault();$('q').focus()}})
$('cmd').onsubmit=e=>{e.preventDefault();const t=($('q').value.trim()||'do the git thing').slice(0,80),tkd=!!tkEnd;if(tkd)tkSend(t)
const m=MINE(t).sort(()=>Math.random()-.5).slice(0,4);$('q').value='';me.g=(me.g||0)+1;save();you();beep(660,.12)
line(t,'me',-1);m.forEach((s,j)=>setTimeout(()=>line(s,'c0',Math.floor(Math.random()*128)),200+j*220))
const t0=Date.now();if(tkd)return;act(5,0).then(()=>{if(gitAt<t0)line('the swarm is still on the last prompt. give it 5 seconds','ev')})}
$('sw').onclick=()=>{beep(880,.3);act(3,0)}
$('del').onclick=()=>{beep(90,.4);act(4,0).then(()=>{if(st&&st.v&&st.v<st.need)line(`${st.need-st.v} more ${st.need-st.v==1?'boss':'bosses'} needed to delete everything. send them the link`,'ev bad')})}
const TK=['a racing game. the cars need to roll','a parkour game i get addicted to in 8 minutes','a game that makes me a billionaire','the game is boring. fix it','add a day-night cycle. nobody asked','a horror game but the monster is the bill','make the character move like my video','the music. all of it. now','a fishing game with zero fish','a tycoon game about running agents','multiplayer. by tonight','make it 10x better','a city builder where nothing gets built','a boss fight against HR','a rocket game. an original one','the loading screen is the game now']
const HN=['Fence','Split','Git','Proof'],HT=['say what NOT to build','break it into parts agents can do at once','tell them to commit, so the work survives','ask for proof it works: a test, a run, a screenshot']
let day=Math.floor(Date.now()/864e5),tkT=0,tkEnd=0
const tkNo=()=>day-20810,left=()=>{const s=86400-Math.floor(Date.now()/1000)%86400;return Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m'}
function tkShow(){const r=me.d&&me.d.day==day?me.d:null;{const n=Math.max(r?r.n:0,st&&st.d?st.d[1]:0);$('tkn').textContent="Today's ticket"+(n?`, ${n} played`:'')};$('tkt').textContent=TK[day%TK.length].replace(/^./,c=>c.toUpperCase())
$('tk').className='tk'+(r?' done':tkEnd?' run':'');if(!r)return
const sq=r.hab.map(x=>x?'🟩':'⬛').join(''),miss=r.hab.indexOf(0),rk=r.score<300?'Intern boss':r.score<550?'Middle manager':r.score<800?'Swarm lord':'Generational prompter'
const txt=`Megacook ticket #${tkNo()}\n${sq} ${r.score}/1000\n${r.n>4?`rarer than ${r.pct}% of bosses`:'boss #'+r.n+' today'} · ${rk}\n`
$('tkr').innerHTML=`<strong>${r.score}<u>/1000</u></strong><span>${r.n>4?`rarer than <b>${r.pct}%</b> of ${r.n} bosses`:`boss #${r.n} today. it gets harder`}</span><ol>${r.hab.map((x,i)=>`<li class=${x?'y':'n'}>${HN[i]}`).join('')}</ol><em>${miss<0?'all four habits. '+rk:'missed '+HN[miss]+': '+HT[miss]}</em><a id=tks target=_blank rel=noopener>Post it</a><small>next ticket in ${left()}</small>`
$('tks').href='https://x.com/intent/post?text='+encodeURIComponent(txt)+'&url='+encodeURIComponent('https://megacooking.vercel.app');$('tks').onclick=()=>{try{navigator.clipboard.writeText(txt+'https://megacooking.vercel.app')}catch(e){}}}
function tkSend(t){clearInterval(tkT);tkEnd=0;$('q').placeholder='Tell them what to build';return fetch('/api/s',{method:'POST',body:JSON.stringify({b:me.b,k:7,t})}).then(r=>r.ok?r.json():null).then(r=>{if(!r){line('one ticket a day, boss','ev bad');return tkShow()}me.d=r;save();tkShow();big(r.score+'/1000','gold',2600);beep(880,.4);line(`ticket #${tkNo()} graded: ${r.score}/1000`,'ev')}).catch(()=>tkShow())}
$('tkgo').onclick=()=>{if(tkEnd)return;tkEnd=Date.now()+20000;tkShow();$('q').value='';$('q').placeholder='Your one prompt';$('q').focus();beep(520,.15)
tkT=setInterval(()=>{const l=tkEnd-Date.now();$('tkb').style.transform=`scaleX(${Math.max(0,l/20000)})`;if(l<=0)$('cmd').requestSubmit()},100)}
const MC=window.MC={hit,say,line:i=>pick1(SAY[Math.min(st.s[i]%8,4)]).replace(/^./,c=>c.toUpperCase()),ping:()=>timed(fetch('/api/s'),1).then(r=>r.json()).then(paint).catch(()=>{}),fx:null,get st(){return st},get tool(){return tool}}
you();tkShow();pull();setInterval(()=>document.hidden||pull(),2000)})()
