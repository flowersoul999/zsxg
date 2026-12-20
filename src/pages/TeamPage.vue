<script setup lang="ts">
import {ref,computed,nextTick,onMounted,onUnmounted,watch} from 'vue'
import {useRoute} from 'vue-router'
import {ArrowLeft,ArrowRight,ArrowUpRight,Expand,Download,X,Plus,ChevronLeft,ChevronRight} from 'lucide-vue-next'
import {people,filters,sheets,studentCount} from '../people'
import {picture,read} from '../homeData'
import {poster,posterCard,show,channels,positions} from '../media'
import posts from '../posts.json'
import Archive from '../Archive.vue'
const chapters=['团队介绍','宣传海报','选题背景','团队成员','出发之前']
const viewIndex:Record<string,number>={intro:0,poster:1,background:2,roster:3,before:4}
const route=useRoute()
watch(()=>route.query.view,async v=>{
 if(route.path!=='/team')return
 const i=viewIndex[String(v??'')]
 if(i===undefined)return
 await nextTick()
 setTimeout(()=>jump(i),160)
},{immediate:true})
const questions=[
 ['为什么走进竹山？','在麻家渡，队员可以走进商铺听经营者讲家业传承，再到车间观察加工，最后到博物馆对照标本。同一种材料，在三处地方有三种讲法。','9-8',9],
 ['为什么选绿松石？','在瞿光玉老师的工作台上，一块原石、几件半成品和一件摆件摆在一起。哪一处纹理值得留下？看师傅怎样下刀，才能读懂成品背后的手艺。','2-1',2],
 ['我们想弄清什么？','师生、居民、游客和商户对绿松石了解多少？他们最希望了解哪些内容？我们带着同一份问卷走进校园、街道和市场，记录不同人群的回答。','6-7',6],
 ['调研能带来什么？','我们把走访时听到的故事带进暑期托管班，用雕刻和镶嵌作品讲文化。孩子们能从一件具体的物品出发，认识家乡的手艺。','7-0',7]
] as const
const expanded=ref(true),q=ref(0),filter=ref(0),index=ref(0),chapter=ref(0),stuck=ref(false),modal=ref<HTMLDialogElement>()
const leads=people.filter(p=>p.sheet===0)
const crew=people.filter(p=>p.sheet!==0)
const groups=filters.map((title,id)=>({title,id})).filter(g=>!g.id||crew.some(p=>p.tags.includes(g.id)))
const members=computed(()=>crew.filter(p=>!filter.value||p.tags.includes(filter.value)))
const showingLeads=ref(false)
const currentList=computed(()=>showingLeads.value?leads:members.value)
const person=computed(()=>currentList.value[index.value])
const photos:Record<number,string>={1:'5-1',2:'2-2',3:'3-5',4:'4-0',5:'0-3',6:'6-7',8:'8-1',9:'9-8'}
const slides=[
 {id:'9-0',title:'琢石寻光团队合影',label:'团队合影 · 2026 暑期社会实践',short:'团队合影 · 2026 夏'},
 {id:'0-3',title:'暑期社会实践研讨会合影',label:'研讨会合影 · 2026.06',short:'实践研讨会 · 2026.06'},
 {id:'2-2',title:'在瞿光玉工作室观摩手工雕刻',label:'观摩手工雕刻 · 2026.07',short:'观摩手工雕刻 · 2026.07'},
 {id:'7-0',title:'在十堰市档案馆开展文化课堂',label:'档案馆文化课堂 · 2026.07',short:'档案馆课堂 · 2026.07'}
]
const deck=ref<HTMLElement>()
const active=ref(0),dragging=ref(false),gliding=ref(false)
const nextSlide=computed(()=>slides[(active.value+1)%slides.length])
let dragId=-1,dragX=0,dragLeft=0,dragged=false,fling=0,lastX=0,lastT=0,snapTimer=0
function stepOf(){
 const el=deck.value!
 const c=el.children
 return c.length>1?(c[1] as HTMLElement).getBoundingClientRect().left-(c[0] as HTMLElement).getBoundingClientRect().left:el.clientWidth
}
function go(i:number){
 const el=deck.value,n=slides.length
 const next=Math.min(n-1,Math.max(0,i))
 active.value=next
 if(!el)return
 gliding.value=true
 clearTimeout(snapTimer)
 el.scrollTo({left:stepOf()*next,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 snapTimer=window.setTimeout(()=>{gliding.value=false},460)
}
function onDeckScroll(){
 const el=deck.value
 if(!el||dragging.value)return
 const i=Math.round(el.scrollLeft/stepOf())
 if(i>=0&&i<slides.length)active.value=i
}
function deckDown(e:PointerEvent){
 if((e.pointerType==='mouse'&&e.button!==0)||gliding.value)return
 const el=deck.value!
 dragId=e.pointerId
 dragX=lastX=e.clientX
 dragLeft=el.scrollLeft
 dragged=false
 fling=0
 lastT=performance.now()
}
function deckMove(e:PointerEvent){
 if(e.pointerId!==dragId)return
 const dx=e.clientX-dragX
 if(!dragged&&Math.abs(dx)>5){
  dragged=true
  dragging.value=true
  deck.value!.setPointerCapture(dragId)
 }
 if(!dragged)return
 const el=deck.value!
 el.scrollLeft=dragLeft-dx
 const now=performance.now(),dt=now-lastT
 if(dt>0){fling=fling*.7+(-(e.clientX-lastX)/dt)*.3;lastX=e.clientX;lastT=now}
}
function deckUp(e:PointerEvent){
 if(e.pointerId!==dragId)return
 const el=deck.value!
 dragId=-1
 if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId)
 if(!dragged)return
 const pos=el.scrollLeft/stepOf()
 let next=Math.round(pos)
 if(fling>0.55)next=Math.max(next,Math.min(slides.length-1,Math.ceil(pos-0.02)))
 else if(fling<-0.55)next=Math.min(next,Math.max(0,Math.floor(pos+0.02)))
 go(next)
 window.setTimeout(()=>{dragging.value=false},0)
}
function deckClick(e:MouseEvent){
 if(dragged){e.preventDefault();e.stopPropagation()}
}
function deckKey(e:KeyboardEvent){
 if(e.key==='ArrowLeft'){e.preventDefault();go(active.value-1)}
 else if(e.key==='ArrowRight'){e.preventDefault();go(active.value+1)}
}
function openSlide(s:typeof slides[number]){show('image',0,picture(s.id),s.title)}
onUnmounted(()=>clearTimeout(snapTimer))
function jump(i:number){
 chapter.value=i
 const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
 if(i===0)scrollTo({top:0,behavior})
 else document.getElementById('chapter'+i)?.scrollIntoView({behavior})
}
let ticking=false
function spy(){
 if(ticking)return
 ticking=true
 requestAnimationFrame(()=>{
  ticking=false
  const line=innerHeight*.36
  let cur=0
  chapters.forEach((_,i)=>{
   const el=document.getElementById('chapter'+i)
   if(el&&el.getBoundingClientRect().top<=line)cur=i
  })
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=chapters.length-1
  chapter.value=cur
  stuck.value=(document.querySelector('.masthead')?.getBoundingClientRect().bottom??1)<=1
 })
}
onMounted(()=>{addEventListener('scroll',spy,{passive:true});spy()})
onUnmounted(()=>removeEventListener('scroll',spy))
async function profile(i:number,lead=showingLeads.value){
 showingLeads.value=lead
 index.value=(i+currentList.value.length)%currentList.value.length
 await nextTick()
 if(!modal.value?.open)modal.value?.showModal()
 modal.value?.scrollTo(0,0)
}
</script>
<template>
<div class="team" :class="{stuck}">
<div class="masthead">
<header><RouterLink to="/"><ArrowLeft :size="17"/>返回首页</RouterLink><b>琢石寻光</b></header>
<section class="hero" id="chapter0">
<div class="copy">
<span class="eyebrow">湖北汽车工业学院　·　2026 暑期社会实践</span>
<h1>寻光团队</h1>
<h2>琢一方美石，寻时代之光</h2>
<p>我们是琢石寻光社会实践团。「琢」是匠人顺着石纹一刀一刀地雕刻，「寻光」是我们沿着这门手艺，去认识竹山的人与生活。</p>
<p>这个夏天，{{studentCount}} 名学生在导师、专家和指导老师的支持下，从十堰走进竹山。我们想弄清一件绿松石作品如何从工作台走向市场，也想让更多人听见背后的故事。</p>
<div class="cta">
<button class="pill" @click="jump(3)">认识团队成员 <ArrowUpRight :size="18"/></button>
<span class="facts"><b>{{studentCount}}</b> 名队员　·　<b>6</b> 位导师与顾问</span>
</div>
</div>
<div class="stage">
<i class="plate" aria-hidden="true"/>
<div class="deckWrap">
<div ref="deck" class="deck" :class="{dragging,gliding}" tabindex="0" role="region" aria-roledescription="轮播" aria-label="团队合影与实践活动照片"
@scroll.passive="onDeckScroll" @pointerdown="deckDown" @pointermove="deckMove" @pointerup="deckUp" @pointercancel="deckUp" @click.capture="deckClick" @keydown="deckKey">
<button v-for="(s,i) in slides" :key="s.id" type="button" class="slide" role="group" aria-roledescription="幻灯片" :aria-label="`第 ${i+1} 张，共 ${slides.length} 张：${s.title}`" @click="openSlide(s)">
<img :src="picture(s.id)" :alt="s.title" draggable="false"><span class="chip">{{s.label}}</span><Expand/>
</button>
</div>
<button type="button" class="mini" :aria-label="`下一张：${nextSlide.title}`" @click="go((active+1)%slides.length)">
<img :key="nextSlide.id" :src="picture(nextSlide.id)" :alt="nextSlide.title" draggable="false"><span>{{nextSlide.short}}</span>
</button>
</div>
<div class="deckBar">
<div class="pips"><button v-for="(s,i) in slides" :key="s.id" type="button" :aria-label="`查看第 ${i+1} 张：${s.title}`" :aria-current="active===i" @click="go(i)"/></div>
<span class="count" aria-hidden="true"><b>{{active+1}}</b> / {{slides.length}}</span>
<div class="deckNav"><button type="button" aria-label="上一张" :disabled="active===0" @click="go(active-1)"><ChevronLeft :size="18"/></button><button type="button" aria-label="下一张" :disabled="active===slides.length-1" @click="go(active+1)"><ChevronRight :size="18"/></button></div>
</div>
</div>
</section>
</div>
<nav class="directory" aria-label="页面章节"><button v-for="(t,i) in chapters" :key="t" :aria-current="chapter===i" @click="jump(i)">{{t}}</button></nav>
<section class="block spread" id="chapter1">
<div class="poster"><button class="full" @click="show('poster')"><img :src="posterCard" alt="放大琢石寻光宣传海报"></button>
<button v-for="(c,i) in channels" :key="c" :aria-label="'查看'+c+'二维码'" class="hot" :style="{left:positions[i]+'%'}" @click="show('qr',i)"/>
<button class="spot who" type="button" aria-label="查看团队介绍" @click="jump(0)">队名 · 团队介绍 ↗</button>
<RouterLink class="spot ore" to="/culture">灵石文化 ↗</RouterLink><RouterLink class="spot town" to="/chronicles">实践足迹 ↗</RouterLink></div>
<div><small class="eyebrow"><b>01</b>宣传海报</small><h2>团队宣传海报</h2>
<p>探寻绿松石文化密码，赋能乡村特色产业发展。</p>
<p>团队导师徐平与专家顾问瞿光玉提供专业支持。汽车智能制造学院的李惠敏、赵芳和体育学院的刘文宇共同指导实践。</p>
<div class="tools"><button class="pill" @click="show('poster')"><Expand/>放大海报</button><a :href="poster" download="琢石寻光宣传海报.jpg"><Download/>下载原图</a></div>
<div class="social"><button v-for="(c,i) in channels" :key="c" @click="show('qr',i)">{{c}}</button></div>
</div></section>
<div class="tint"><section class="block spread" id="chapter2">
<div><small class="eyebrow"><b>02</b>选题背景</small><h2>从竹山出发的四个问题</h2>
<div v-for="([title,answer],i) in questions" :key="title" class="question">
<button @click="expanded=q!==i||!expanded;q=i" :aria-expanded="expanded&&q===i">{{title}}<Plus :size="19"/></button>
<p v-if="expanded&&i===q">{{answer}}</p></div></div>
<RouterLink class="scene" :to="read(questions[q][3])"><img :key="q" :src="picture(questions[q][2])" :alt="questions[q][0]"><span>{{posts[questions[q][3]].place}}　↗</span></RouterLink>
</section></div>
<section class="block" id="chapter3">
<small class="eyebrow"><b>03</b>团队成员</small>
<h2>专家顾问、队长与指导老师</h2>
<div class="leads">
<button v-for="(m,i) in leads" :key="m.name" @click="profile(i,true)">
<span class="landscape"><span class="portrait" :style="m.portrait"></span></span>
<span class="identity"><b>{{m.name}}</b>{{m.role}}<ArrowUpRight :size="19"/></span>
<span class="introText">{{m.bio}}</span>
</button>
</div>
<h2>实践队员</h2>
<div class="filters"><button v-for="{title:t,id:i} in groups" :key="t" :aria-pressed="filter===i" @click="index=0;filter=i">{{t}}</button></div>
<div class="roster">
<button v-for="(m,i) in members" :key="m.name" @click="profile(i,false)">
<span v-if="m.publicOk" class="portrait" :style="m.portrait"></span>
<span><b>{{m.publicOk?m.name:filters[m.tags[0]]+'成员'}}</b>{{m.role==='队员'?filters[m.tags[0]]:m.role}}</span><ArrowUpRight :size="17"/>
</button></div>
<div class="sources">成员介绍原图<button v-for="s in sheets" :key="s.title" @click="show('image',0,s.url,s.title)">{{s.title}} ↗</button></div>
</section>
<dialog ref="modal" aria-label="成员介绍" @click.self="modal?.close()" @keydown.left="profile(index-1)" @keydown.right="profile(index+1)">
<div v-if="person" class="bio">
<button class="close" aria-label="关闭简介" @click="modal?.close()"><X/></button>
<div aria-live="polite"><span v-if="person.publicOk" class="portrait" :style="person.portrait"></span><h2>{{person.publicOk?person.name:filters[person.tags[0]]+'成员'}}</h2>{{person.role}}
<p v-if="person.publicOk">{{person.bio}}</p>
<p v-else>该成员未授权公开姓名、照片与个人简介，仅展示岗位与小组贡献。</p>
<div v-if="person.insight" class="insight"><b>成员感悟</b><p>{{person.insight}}</p></div>
<RouterLink class="scene" :to="read(person.post)"><img :src="picture(photos[person.post])" alt=""><span>相关活动　{{posts[person.post].place}} ↗</span></RouterLink></div>
<div class="switch"><button aria-label="上一位" @click="profile(index-1)"><ChevronLeft/></button>{{index+1}} / {{currentList.length}}<button aria-label="下一位" @click="profile(index+1)"><ChevronRight/></button></div>
</div></dialog>
<div class="end"><section class="block" id="chapter4">
<small class="eyebrow"><b>04</b>筹备历程</small>
<h2>出发之前</h2>
<div class="steps"><RouterLink v-for="i in [0,1,2,3,4,5]" :key="i" :to="read(i)">
<time>{{posts[i].day||'项目启动'}}</time><strong>{{['组建实践团 · 选题讨论','专家座谈 · 方案制定','走进工作室 · 非遗研学','产业学院 · 学习分级与雕刻','专项培训 · 问卷设计与分组','筹备回顾 · 出征竹山'][i]}}</strong>
<span>{{posts[i].summary}}</span><ArrowUpRight/></RouterLink></div>
<RouterLink class="pill" to="/chronicles">继续阅读琢石纪事 <ArrowRight/></RouterLink>
</section></div>
<Archive folder="团队"/>
</div>
</template>
<style scoped>
.team{background:#fffef9;color:#123d33;--green:#104e42;--gold:#9c6f24;--mist:#eaf4ed;--rule:#16443726}
.masthead{position:relative;display:flex;flex-direction:column;min-height:100svh;overflow:hidden;background:radial-gradient(ellipse 44% 52% at 4% 6%,#f1fbf4 0%,transparent 68%),radial-gradient(ellipse 38% 46% at 92% 74%,#dcedde 0%,transparent 70%),linear-gradient(128deg,#fffef9 0%,#fbfcf4 46%,#edf6ec 100%)}
header{display:flex;gap:26px;align-items:center;padding:0 6vw;height:88px;color:#1d4c41;font-size:15px}
header a:hover{color:#0b6b5b}
header b{font:normal 26px brush,KaiTi,serif;border-left:1px solid #103f3d33;padding-left:24px;color:#123d33}
.hero{flex:1;display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1.06fr);gap:4.6vw;align-items:center;padding:20px 6vw 64px}
.eyebrow{display:inline-flex;align-items:center;gap:11px;font-size:14px;font-weight:600;letter-spacing:.09em;color:#2b6a58}
.eyebrow b{font:normal 13px var(--numerals);letter-spacing:.06em;color:#0b6a58;opacity:.8}
.copy .eyebrow:before{content:'';width:22px;height:2px;border-radius:2px;background:#b5872f}
h1{font:normal clamp(56px,7vw,118px)/1.2 var(--song);letter-spacing:.07em;color:#0f3b31;margin:16px 0 8px}
h2{font:700 clamp(29px,3vw,54px)/1.4 var(--song);margin:0 0 26px}
.copy h2{font-size:clamp(20px,1.75vw,30px);line-height:1.5;letter-spacing:.04em;color:var(--gold);margin:0 0 24px}
p{line-height:1.96;margin:14px 0;color:#47605a}
.copy p{font-size:16px;line-height:1.95;max-width:34em;margin:0 0 10px}
.cta{display:flex;align-items:center;gap:14px 26px;margin-top:30px;flex-wrap:wrap}
.facts{font-size:14px;color:#5a766d;letter-spacing:.02em}
.facts b{font:normal 19px var(--numerals);color:#0f6b58;margin-right:2px}
.stage{position:relative;padding:10px 0 0 34px}
.plate{position:absolute;right:-22px;top:-14px;width:74%;height:82%;border-radius:26px;background:linear-gradient(160deg,#dcecdd,#c9e2d0);transform:rotate(2.2deg);z-index:0}
.plate:after{content:'';position:absolute;right:26px;top:22px;width:130px;height:130px;border-radius:50%;border:1.5px solid #ffffffb0}
.deckWrap{position:relative;min-width:0}
.deck{--peek:58px;--gap:12px;position:relative;z-index:2;display:flex;gap:var(--gap);overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-padding-left:6px;scrollbar-width:none;padding:6px 6px 28px;margin:-6px -6px -12px;border-radius:24px;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.deck::-webkit-scrollbar{display:none}
.deck:is(.dragging,.gliding){scroll-snap-type:none}
.deck.dragging{cursor:grabbing}
.deck:focus-visible{outline:2px solid #0f6b58;outline-offset:4px}
.deck:after{content:'';flex:0 0 calc(var(--peek) - var(--gap))}
.slide{position:relative;flex:0 0 calc(100% - var(--peek));display:block;text-align:left;overflow:hidden;scroll-snap-align:start;border:6px solid #fffef9;border-radius:20px;background:#e8f1e8;box-shadow:0 26px 50px -26px #0c3a2d66;cursor:zoom-in}
.slide img{width:100%;aspect-ratio:1.42;object-fit:cover;pointer-events:none;transition:transform .6s}
.slide:hover img{transform:scale(1.03)}
.slide:before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(transparent 60%,#06271e6b)}
.chip{position:absolute;z-index:2;left:14px;top:14px;color:#fff;font-size:13px;letter-spacing:.06em;white-space:nowrap;background:#06271eb5;border:1px solid #ffffff5c;backdrop-filter:blur(12px);padding:9px 15px;border-radius:30px}
.slide svg{position:absolute;z-index:2;right:12px;bottom:12px;width:40px;height:40px;padding:10px;border-radius:50%;color:#fff;background:#06271eb5;border:1px solid #ffffff5c;backdrop-filter:blur(12px)}
.deckBar{position:relative;z-index:2;display:flex;align-items:center;gap:16px;margin-top:16px}
.pips{display:flex;align-items:center;gap:6px}
.pips button{display:flex;align-items:center;width:22px;height:18px;padding:0;transition:width .3s}
.pips button:before{content:'';width:100%;height:3px;border-radius:3px;background:#c9dbce;transition:background .25s}
.pips button[aria-current=true]{width:40px}
.pips button[aria-current=true]:before{background:var(--green)}
.pips button:hover:before{background:#6da08f}
.count{font:normal 13px var(--numerals);color:#5a766d;letter-spacing:.05em}
.count b{font-weight:700;color:#0f4d40}
.deckNav{display:flex;gap:8px;margin-left:auto}
.deckNav button{width:38px;height:38px;border-radius:50%;border:1px solid #104e4233;background:#fffef9;color:var(--green)}
.deckNav button:hover:not(:disabled){background:var(--green);border-color:var(--green);color:#fffef9}
.deckNav button:disabled{opacity:.35;cursor:default}
.deckNav svg{width:18px;height:18px}
.mini{position:absolute;z-index:3;left:-40px;bottom:14px;width:clamp(150px,15vw,206px);display:block;text-align:left;padding:0 0 4px;border:6px solid #fffef9;border-radius:14px;overflow:hidden;background:#fffef9;box-shadow:0 22px 40px -16px #0c3a2d66;transform:rotate(-3deg);cursor:pointer}
.mini:hover{transform:rotate(-3deg) translateY(-5px)}
.mini img{display:block;width:100%;aspect-ratio:1.38;object-fit:cover;border-radius:8px;transition:transform .5s;animation:miniIn .42s ease both}
.mini:hover img{transform:scale(1.05)}
.mini span{display:block;font-size:12px;color:#56736a;letter-spacing:.04em;padding:7px 4px 3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes miniIn{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:none}}
.directory{position:relative;z-index:5;display:flex;align-items:center;justify-content:space-evenly;flex-wrap:nowrap;gap:0;min-height:66px;background:#fffef9f2;backdrop-filter:blur(14px);border-top:1px solid #dfe9dc;border-bottom:1px solid #dfe9dc;padding:0 5%;transition:padding-right .3s}
@media(min-width:901px){
 .directory{position:sticky;top:0}
 .team.stuck .directory{padding-right:calc(5% + 128px)}
 #chapter1,#chapter2,#chapter3,#chapter4{scroll-margin-top:66px}
}
.directory button{position:relative;padding:19px 6px;font-size:15px;color:#45655c;letter-spacing:.04em;white-space:nowrap}
.directory button:hover{color:#0f4d40}
.directory button[aria-current=true]{color:#0f4d40;font-weight:700}
.directory button[aria-current=true]:after{content:'';position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:24px;height:3px;border-radius:3px;background:var(--green)}
.block{width:min(88%,1320px);margin:auto;padding:clamp(65px,7vw,130px) 0}
.block .eyebrow{margin-bottom:12px}
.pill,.filters button,.social button,.switch button,.close{border:1px solid var(--rule);border-radius:40px;padding:12px 19px;font-size:15px}
.pill,.filters button[aria-pressed=true],.filters button:hover,.social button:hover{background:var(--green);color:white}
.hero .pill{border-color:var(--green);background:var(--green);color:#fffef9;padding:15px 20px 15px 26px;font-weight:600;letter-spacing:.03em;box-shadow:0 12px 26px -8px #104e4270}
.end .pill{background:#f3f8e2;color:var(--green);border-color:transparent;margin-top:18px}
.team .pill:hover{background:#f6d784;color:#123e35;border-color:transparent;transform:translateY(-2px)}
.pill svg,.tools svg{width:18px;height:18px}
.directory,.tools,.social,.filters,.sources,.switch{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.spread{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.18fr);gap:5vw;align-items:center}
#chapter1{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)}
.poster{position:relative;min-width:0}
.full{display:block;width:100%;border-radius:14px;overflow:hidden;box-shadow:0 26px 50px -24px #0c3a2d55;cursor:zoom-in}
.poster .full img{display:block;width:100%;height:auto}
.spot{border-radius:30px;color:white;background:#083d32db;box-shadow:0 0 0 4px #ffffff50}
.poster .who{left:31%;top:33%;font-size:13px;padding:7px 11px}
.insight{text-align:left;margin:12px 0;padding:12px 14px;border-radius:12px;background:var(--mist);font-size:14px;line-height:1.8;color:#3f5b51}
.insight b{display:block;font-size:12.5px;letter-spacing:.08em;color:#2b6a58;margin-bottom:4px}
.insight p{margin:0}
.tools{margin:24px 0;gap:14px}
.tools a{border:1px solid #104e4240;border-radius:40px;padding:11px 18px;font-size:15px;color:var(--green)}
.tools a:hover{border-color:var(--green);background:var(--mist)}
.social{gap:7px}
.social button{padding:9px 13px;font-size:14px}
.tint{background:var(--mist)}
.question{border-top:1px solid var(--rule)}
.question button{justify-content:space-between;width:100%;padding:19px 0;font-size:18px}
.question button[aria-expanded=true]{font-weight:bold;color:#0f5a4a}
.question button[aria-expanded=true] svg{transform:rotate(45deg)}
.question p{margin:0 0 22px}
.scene{position:relative;display:block;overflow:hidden;border-radius:16px;box-shadow:0 26px 50px -24px #0c3a2d55}
.scene span{position:absolute;bottom:16px;right:16px;color:white;background:#06271eb8;border:1px solid #ffffff61;backdrop-filter:blur(14px);padding:10px 16px;border-radius:32px;font-size:14px}
.scene img{aspect-ratio:1.36;object-fit:cover;transition:transform .5s}
.scene:hover img{transform:scale(1.035)}
#chapter3{padding-top:clamp(56px,5vw,90px)}
.filters{gap:8px;margin-bottom:32px}
.leads{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 2.6vw;margin-bottom:clamp(60px,7vw,110px)}
.leads button{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;text-align:left;gap:12px}
.landscape{display:grid;justify-items:center;padding-top:18px;overflow:hidden;border-radius:16px 16px 0 0;background:linear-gradient(165deg,#f2f8f2e0,#dfeee4e6),url('/valley.webp') center 52% / cover}
.leads .portrait{width:clamp(140px,12vw,185px);border-radius:50% 50% 0 0;transition:transform .35s}
.identity{display:flex;gap:12px;align-items:center;color:#226853;font-size:14px}
.identity b{font:700 26px var(--song);color:#123f34}
.identity svg{margin-left:auto}
.introText{line-height:1.8;color:#465e55;font-size:15px}
.leads button:is(:hover,:focus-visible) .portrait{transform:scale(1.045)}
.roster{display:grid;grid-template-columns:repeat(4,1fr);gap:0 2vw}
.roster button{display:flex;justify-content:start;text-align:left;padding:20px 4px;border-top:1px solid var(--rule);gap:14px;font-size:14px;color:#48665d}
.roster button:hover{background:var(--mist);color:#064638}
.roster svg{margin-left:auto;align-self:flex-start}
.portrait{display:block;flex:none;width:clamp(70px,6.4vw,110px);border-radius:50% 50% 12px 12px;background-repeat:no-repeat;align-self:center}
.roster b{display:block;font:700 22px var(--song);color:#113b32;margin-bottom:8px}
.sources{border-top:1px solid var(--rule);padding-top:24px;font-size:14px;color:#48665d;gap:15px}
.sources button{color:#006856}
.sources button:hover{text-decoration:underline;text-underline-offset:7px}
dialog{width:min(94vw,480px);border-radius:20px}
.bio{text-align:center;padding:26px}
.bio .portrait{width:132px;margin:auto}
.bio h2{margin:12px 0 2px;font-size:30px}
.bio p{text-align:left}
.bio .scene img{aspect-ratio:2.4}
.switch{justify-content:space-between;margin-top:16px}
.switch button,.close{padding:9px}
.close{position:absolute;right:14px;top:14px}
.end{background:radial-gradient(ellipse 70% 85% at 88% 8%,#1a5e4d,transparent 62%),#0b3b31;color:#fbfff5}
.end .eyebrow{color:#bfe3cb}
.end .eyebrow b{color:#f3dc9d;opacity:.95}
.steps a{padding:26px 0;display:grid;grid-template-columns:14% 23% 1fr auto;border-top:1px solid #ffffff47;line-height:1.8}
.steps strong{font:600 21px var(--song)}
.steps time,.steps a:hover{color:#f4dc97}
.steps span{color:#d8ebe0}
@media(max-width:1100px){.roster{grid-template-columns:repeat(3,1fr)}}
@media(max-width:950px){.leads{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:900px){
 .masthead{min-height:0}
 .spread,.hero,#chapter1{grid-template-columns:minmax(0,1fr);gap:34px}
 .hero{padding:24px 6% 46px}
 .copy p{max-width:none}
 .stage{padding:6px 0 0;margin-top:4px}
 .plate{right:-8px;top:-10px}
 .roster{grid-template-columns:1fr 1fr}
 .steps a{grid-template-columns:auto 1fr auto;gap:12px}
 .steps span{grid-row:2;grid-column:1/4}
 .steps strong{font-size:18px}
}
@media(max-width:620px){
 #chapter3 h2{font-size:clamp(21px,6.9vw,29px)}
 .leads{grid-template-columns:1fr;gap:18px}
 .leads button{display:grid;grid-template-columns:27% 1fr;gap:7px 14px;border-top:1px solid var(--rule);padding-top:18px}
 .landscape{grid-row:1/3;align-self:start;border-radius:12px;padding:0}
 .leads .portrait{width:100%;border-radius:0}
 .identity{flex-wrap:wrap;gap:5px 8px;font-size:13px}
 .identity b{font-size:21px}.identity svg{display:none}.introText{font-size:14px}
}
@media(max-width:600px){
 header{height:76px;font-size:14px;gap:15px;padding:0 6%}header b{padding-left:15px;font-size:20px}
 .hero{padding:16px 6% 42px;gap:30px}
 .copy .eyebrow{font-size:12px;letter-spacing:.05em}
 .copy h2{margin-bottom:16px}
 .cta{margin-top:24px;gap:12px 18px}
 .facts{font-size:13px}
 .deck{--peek:34px;--gap:10px;padding:4px 4px 22px;margin:-4px -4px -8px;scroll-padding-left:4px}
 .slide{border-width:5px;border-radius:16px}
 .slide svg{width:34px;height:34px;padding:8px;right:8px;bottom:8px}
 .chip{font-size:11px;padding:7px 11px;left:10px;top:10px}
 .mini{left:-12px;bottom:10px;width:clamp(112px,31vw,148px);border-width:4px;border-radius:12px}
 .mini img{border-radius:6px}
 .mini span{font-size:10px;padding:5px 3px 2px}
 .deckBar{gap:10px;margin-top:12px}
 .pips button{width:16px;height:16px}
 .pips button[aria-current=true]{width:28px}
 .deckNav{gap:6px}
 .deckNav button{width:34px;height:34px}
 .directory{padding:0 2%}.directory button{padding:14px 2px;font-size:12px;letter-spacing:0}
 .directory button[aria-current=true]:after{width:18px;height:2px}
 .roster button{position:relative;flex-direction:column;justify-content:center;text-align:center;gap:10px}
 .roster svg{position:absolute;top:20px;right:7px}
 .portrait{width:96px}.filters button{padding:10px 13px;font-size:14px}
 .sources{font-size:13px}.sources button{padding:6px 0}
 .steps time{font-size:14px}.bio{padding:20px}.social button{padding:9px 10px}
 .scene span{font-size:13px;right:9px;bottom:10px}
}
@media(prefers-reduced-motion:reduce){.team *{transition:none}.mini img{animation:none}}
</style>
<style>
body:has(.team) .openNav{top:20px;right:5%;mix-blend-mode:normal;color:#103e34;background:#fffffff2;border:1px solid #103f3d14;border-radius:30px;box-shadow:0 4px 18px #092e251c;padding:11px 17px;gap:8px;transition:top .3s,background .2s}
@media(min-width:901px){body:has(.team.stuck) .openNav{top:10px}}
body:has(.team) .openNav svg{width:20px;height:20px}
</style>
