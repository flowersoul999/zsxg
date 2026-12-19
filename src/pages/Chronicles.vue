<script setup lang="ts">
import {computed,nextTick,ref,watch,onMounted,onUnmounted} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,Expand,Search} from 'lucide-vue-next'
import {library,dates,stories,outcomeFor} from '../chronicles'
import {picture,shot} from '../homeData'
import {show} from '../media'
import Archive from '../Archive.vue'
const route=useRoute(),router=useRouter()
const tabs=[['stops','实践历程'],['posts','实践推文'],['voices','人物访谈']] as const
const active=ref('stops')
const base=import.meta.env.BASE_URL
const mast={eyebrow:'行程票根　·　推文档案　·　人物访谈',lede:`从十堰到竹山，沿着七站行程，读 ${library.length} 篇实践推文和 ${stories.length} 段人物访谈。`}
const selected=computed(()=>library.find(p=>p.id===route.query.read))
const outcome=computed(()=>selected.value?outcomeFor(selected.value.id):undefined)
const day=computed(()=>{const n=Number(route.query.stop);return route.query.stop!==undefined&&Number.isInteger(n)&&n>=0&&n<dates.length?n:0})
const event=computed(()=>dates[day.value])
const part=computed(()=>{const n=Number(route.query.part);return Number.isInteger(n)&&n>=0&&n<event.value.items.length?n:0})
const post=computed(()=>library[event.value.items[part.value]])
const stopJournal=computed(()=>base+'journal.html?stop='+day.value+'&part='+part.value)
const voice=computed(()=>{const n=Number(route.query.voice);return Number.isInteger(n)&&n>=0&&n<stories.length?n:0})
const story=computed(()=>stories[voice.value])
const strip=ref<HTMLElement>()
const pad=(n:number)=>String(n).padStart(2,'0')
const ticketDate=(s:string)=>{const m=s.match(/(\d+)\s*月\s*(\d+)/);return m?m[1]+'.'+m[2]:s}
const nextStop=computed(()=>dates[day.value+1])
const placeLabel=computed(()=>post.value.i===8?'问卷整理教室':post.value.i===9?event.value.short:post.value.place)
const targetView=()=>{const v=String(route.query.view||'');return tabs.some(t=>t[0]===v)?v:''}
function jump(id:string,smooth=true){
 if(id!=='stops'&&!document.getElementById(id))return
 active.value=id
 if(id==='stops'){scrollTo({top:0,behavior:smooth?'smooth':'auto'});return}
 document.getElementById(id)!.scrollIntoView({behavior:smooth?'smooth':'auto',block:'start'})
}
function go(id:string){
 if(selected.value||route.query.read){router.push({path:'/chronicles',query:{view:id}});return}
 jump(id)
}
function spy(){
 if(selected.value){active.value='posts';return}
 const line=innerHeight*.42
 let cur:string='stops'
 for(const [id] of tabs){
  const el=document.getElementById(id)
  if(el&&el.getBoundingClientRect().top<=line)cur=id
 }
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur='voices'
 active.value=cur
}
watch(()=>[route.query.view,route.query.read],async()=>{
 if(route.path!=='/chronicles'||route.query.read||selected.value)return
 const t=targetView()
 if(t){await nextTick();requestAnimationFrame(()=>jump(t,false))}
})
function replaceQuery(patch:Record<string,string|undefined>){
 const q:Record<string,string>={}
 for(const [k,v] of Object.entries(route.query))if(typeof v==='string'&&v)q[k]=v
 for(const [k,v] of Object.entries(patch)){if(v===undefined||v==='')delete q[k];else q[k]=v}
 router.replace({path:'/chronicles',query:q})
}
function choose(n:number){replaceQuery({stop:String(n),part:undefined})}
function pickPart(k:number){replaceQuery({stop:String(day.value),part:k?String(k):undefined})}
function pickVoice(i:number){replaceQuery({view:'voices',voice:i?String(i):undefined})}
function centerDate(){
 const bar=strip.value,el=bar?.children[day.value] as HTMLElement
 if(bar&&el)bar.scrollLeft=el.offsetLeft-(bar.clientWidth-el.clientWidth)/2
}
watch([strip,day],centerDate,{flush:'post'})
onMounted(()=>{
 window.addEventListener('resize',centerDate)
 window.addEventListener('scroll',spy,{passive:true})
 const t=targetView()
 if(t&&!route.query.read&&!selected.value)nextTick(()=>requestAnimationFrame(()=>jump(t,false)))
 requestAnimationFrame(spy)
})
onUnmounted(()=>{
 window.removeEventListener('resize',centerDate)
 window.removeEventListener('scroll',spy)
})
const categories=['全部','出征纪实','实地调研','人物采访','志愿服务','文化宣传','实践总结']
const category=computed({get:()=>{const c=String(route.query.cat||'');return categories.includes(c)?c:'全部'},set:v=>replaceQuery({cat:v==='全部'?undefined:v})})
const query=computed({get:()=>String(route.query.q||''),set:v=>replaceQuery({q:v||undefined})})
const latest=computed({get:()=>route.query.sort!=='oldest',set:v=>replaceQuery({sort:v?undefined:'oldest'})})
const filtered=computed(()=>{
 const matches=library.filter(p=>(category.value==='全部'||p.labels.includes(category.value))&&[p.title,p.editor,p.place,p.summary,...p.lines].join('').toLowerCase().includes(query.value.trim().toLowerCase()))
 return latest.value?[...matches].reverse():matches
})
const readingDay=computed(()=>route.query.stop!==undefined&&!route.query.view)
const adjacent=computed(()=>{
 const p=selected.value!
 if(readingDay.value){
  const idxs=event.value.items,k=idxs.indexOf(p.i)
  return [k>0?library[idxs[k-1]]:undefined,k>=0&&k<idxs.length-1?library[idxs[k+1]]:undefined]
 }
 const list=filtered.value.includes(p)?filtered.value:library
 const i=list.indexOf(p)
 return [list[i-1],list[i+1]]
})
const related=computed(()=>library.filter(p=>p!==selected.value).sort((a,b)=>score(b)-score(a)).slice(0,3))
function score(p:typeof library[number]){return p.labels.filter(k=>selected.value?.labels.includes(k)).length+(p.category===selected.value?.category?1:0)}
function listQuery(){
 const q:Record<string,string>={view:'posts'}
 if(category.value!=='全部')q.cat=category.value
 if(query.value.trim())q.q=query.value.trim()
 if(!latest.value)q.sort='oldest'
 return q
}
function postLink(i:number){return {path:'/chronicles',query:{...listQuery(),read:library[i].id}}}
function dayLoc(i:number){
 for(let d=0;d<dates.length;d++){const k=dates[d].items.indexOf(i);if(k>=0)return {day:d,part:k}}
 return {day:day.value,part:part.value}
}
function dayLink(i:number){const l=dayLoc(i);return {path:'/chronicles',query:{stop:String(l.day),...(l.part?{part:String(l.part)}:{})}}}
function activityLink(i:number){const l=dayLoc(i);return {path:'/chronicles',query:{stop:String(l.day),...(l.part?{part:String(l.part)}:{}),read:library[i].id}}}
function voiceLink(i:number){return {path:'/chronicles',query:{view:'voices',...(voice.value?{voice:String(voice.value)}:{}),read:library[i].id}}}
function link(i:number){
 if(readingDay.value)return activityLink(i)
 if(route.query.view==='voices')return voiceLink(i)
 return postLink(i)
}
const backTo=computed(()=>{
 if(readingDay.value)return dayLink(library.indexOf(selected.value!))
 if(route.query.view==='voices')return {path:'/chronicles',query:{view:'voices',...(voice.value?{voice:String(voice.value)}:{})}}
 return {path:'/chronicles',query:listQuery()}
})
const backLabel=computed(()=>readingDay.value?'实践历程':route.query.view==='voices'?'人物访谈':'实践推文')
watch(()=>route.fullPath,()=>{
 if(route.path==='/chronicles')document.title=(selected.value?.title||'琢石纪事')+' · 琢石寻光'
},{immediate:true,flush:'post'})
</script>
<template>
<div class="chron">
<header><div class="width"><RouterLink to="/"><ArrowLeft :size="17"/>返回首页</RouterLink><b>琢石寻光</b></div></header>
<div class="width">
<div class="mast">
<div class="mast-copy"><span class="eyebrow">{{mast.eyebrow}}</span><h1>琢石纪事</h1><p class="lede">{{mast.lede}}</p></div>
<a class="journal-preview" :href="base+'journal.html?from=chronicles'">
<img :src="base+'journal-preview.webp'" alt="" width="200" height="136">
<span><strong>翻开实践手账 <ArrowUpRight :size="17"/></strong><small>28 页手绘图记</small></span>
</a>
</div>
<nav class="tabbar" aria-label="纪事栏目">
<button v-for="[id,label] in tabs" :key="id" type="button" :class="{active:active===id}" :aria-current="active===id?'true':undefined" @click="go(id)">{{label}}</button>
</nav>
<article v-if="selected" :key="selected.id">
<RouterLink class="back" :to="backTo"><ArrowLeft :size="16"/>返回{{backLabel}}</RouterLink>
<h2>{{selected.title}}</h2>
<small>琢石寻Guang　·　{{selected.date}}　·　主编 {{selected.editor}}</small>
<p class="abstract">{{selected.summary}}</p>
<button class="photoBox" @click="show('image',0,selected.coverFull,selected.heading)"><img :src="selected.cover" :alt="selected.heading"><Expand/></button>
<div class="prose"><template v-for="(line,i) in selected.lines" :key="i">
<h3 v-if="line.length<23&&!/[。！？●▫]/.test(line)">{{line}}</h3><p v-else>{{line}}</p>
</template></div>
<div class="articleActions">
<a :href="selected.url" class="pill" target="_blank" rel="noopener">微信原文 <ArrowUpRight/></a>
<RouterLink v-if="outcome" class="pill alt" :to="{path:'/results',query:{view:outcome.view}}">相关成果 · {{outcome.label}} <ArrowUpRight/></RouterLink>
</div>
<div class="paging"><div v-for="(a,i) in adjacent" :key="i"><RouterLink v-if="a" :to="link(a.i)"><small>{{i?'下一篇 →':'← 上一篇'}}</small>{{a.title}}</RouterLink></div></div>
<h3>相关阅读</h3><RouterLink class="recommend" v-for="r in related" :key="r.id" :to="link(r.i)">{{r.title}}<ArrowUpRight/></RouterLink>
</article>
<Archive v-else-if="String(route.query.read).endsWith('.txt')" folder="纪事"/>
<template v-else>
<section id="stops" class="sec">
<div class="sec-head"><span>01</span><b>实践历程</b><i></i><small>七站行程 · 票根手账</small></div>
<div class="journey">
<div class="tk-head"><b>行程票根</b><i></i><span>点选日期，翻看当日记录</span><em>{{pad(day+1)}} / {{pad(dates.length)}}</em></div>
<div class="tickets" ref="strip" aria-label="行程日期">
<button v-for="(d,i) in dates" :key="d.day" class="ticket" :class="{on:day===i}" :aria-pressed="day===i" @click="choose(i)">
<i>No.{{pad(i+1)}}</i><b>{{ticketDate(d.day)}}</b><span>{{d.short}}</span><u v-if="d.items.length>1">{{d.items.length}}</u></button>
</div>
<div v-if="event.items.length>1" class="choices"><button v-for="(i,k) in event.items" :key="i" :aria-pressed="part===k" @click="pickPart(k)">{{library[i].place}}</button></div>
<section class="spread jspread" :key="post.id+day" aria-live="polite">
<div class="postcard">
<span class="tape"></span>
<button class="photoBox" @click="show('image',0,post.coverFull,post.heading)"><img :src="post.cover" :alt="post.heading"><Expand/></button>
<p class="cap">{{event.day}}　·　{{placeLabel}}</p>
<span class="seal">第<b>{{pad(day+1)}}</b>站</span>
</div>
<div class="sheet">
<span class="kicker"><b>No.{{pad(day+1)}}</b>　{{post.category}}　·　实践手记</span>
<h2>{{post.heading}}</h2>
<p class="lead">{{post.summary}}</p>
<div class="gain"><b>01</b><div><strong>实践收获</strong><p>{{post.detail}}</p></div></div>
<div class="actions">
<RouterLink class="pill" :to="activityLink(post.i)">查看完整活动记录 <ArrowUpRight/></RouterLink>
<a class="journal-stop" :href="stopJournal"><BookOpen :size="17"/>{{post.i===6?'翻看街访手账':'翻到这一天'}}</a>
<button v-if="nextStop" class="next" @click="choose(day+1)"><small>下一站</small><span>{{ticketDate(nextStop.day)}}　{{nextStop.short}}　→</span></button>
</div>
</div>
 </section>
</div>
</section>
<section id="posts" class="sec">
<div class="sec-head"><span>02</span><b>实践推文</b><i></i><small>{{library.length}} 篇原文 · 分类检索</small></div>
<div class="tools"><label><Search :size="18"/><input type="search" v-model="query" aria-label="搜索推文" placeholder="搜索标题、正文、主编或地点"></label><button @click="latest=!latest">{{latest?'最新发布 ↓':'最早发布 ↑'}}</button></div>
<div class="choices"><button v-for="c in categories" :key="c" :aria-pressed="category===c" @click="category=c">{{c}}</button></div>
<p v-if="!filtered.length">没有匹配的推文。<button @click="category='全部';query=''">清空筛选</button></p>
<div class="grid"><RouterLink v-for="p in filtered" :key="p.id" :to="postLink(p.i)">
<img :src="p.cover" :alt="p.place" loading="lazy"><small>{{p.date}}　·　主编 {{p.editor}}</small><h3>{{p.title}}</h3><p>{{p.summary}}</p></RouterLink></div>
</section>
<section id="voices" class="sec">
<div class="sec-head"><span>03</span><b>人物访谈</b><i></i><small>走访与座谈纪要</small></div>
<div class="choices"><button v-for="(s,i) in stories" :key="s.name" :aria-pressed="voice===i" @click="pickVoice(i)">{{s.name}}</button></div>
<section class="spread" :key="voice">
<button class="photoBox" @click="show('image',0,picture(story.photo),story.name)"><img :src="shot(story.photo)" :alt="story.name+'相关活动'" loading="lazy" decoding="async"><Expand/></button>
<div class="voiceCopy">
<div class="voiceMeta"><span class="tag">{{story.edited?'编辑整理':'原话实录'}}</span><time>{{story.date}}</time><span>{{story.place}}</span><span>{{story.role}}</span></div>
<h2>{{story.title}}</h2>
<div v-for="[title,note] in story.notes" :key="title"><h3>{{title}}</h3><p>{{note}}</p></div>
<div class="quoteBox">
<strong>{{story.edited?'受访者原话与影音资料 · 待补充':'受访者原话'}}</strong>
<template v-if="story.quotes.length"><blockquote v-for="(q,i) in story.quotes" :key="i">“{{q}}”</blockquote></template>
<p v-else class="noQuote">现阶段公开材料为公众号推文的{{story.edited?'编辑整理稿，采用第三人称转述':'记录'}}，未收录受访者逐字原话，影音资料亦未提供。</p>
<p class="auth"><b>授权范围：</b>{{story.authorization}}</p>
</div>
<div class="voiceLinks">
<RouterLink class="pill" :to="voiceLink(story.post)">阅读走访记录 <ArrowUpRight/></RouterLink>
<RouterLink v-if="voice===1" :to="voiceLink(2)">工作室交流 ↗</RouterLink>
</div>
</div></section>
<p class="voiceFoot">以上人物访谈均标注整理方式与授权范围：编辑整理稿与受访者原话分开展示，未获得授权的姓名、原话与影像不进入公开页面。</p>
</section>
<div class="foot"><span>湖北汽车工业学院　·　2026 暑期社会实践</span><button type="button" @click="go('posts')">全部 {{library.length}} 篇推文 <ArrowRight/></button></div>
</template>
</div></div>
</template>
<style scoped>
.chron{background:radial-gradient(#ded4bb 1px,transparent 1.2px) 0 0/20px 20px,#f6f1e4;min-height:100svh;padding-bottom:3vw;color:#103f36;--line:#d8cfb6;--pine:#104e42;--gold:#b5872f;overflow-x:clip}
.width{width:min(88%,1320px);margin:auto}
header{color:#1d4c41;font-size:15px}
header .width{height:88px;display:flex;align-items:center;gap:26px}
header b{font:normal 26px brush,KaiTi,serif;border-left:1px solid #103f3d33;padding-left:24px;color:#123d33}
header a{display:inline-flex;align-items:center;gap:6px;color:inherit}
header a:hover{color:#0b6b5b}
.mast{padding:30px 0 20px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.journal-preview,.journal-stop,.journal-preview strong{display:inline-flex;align-items:center;gap:7px;color:var(--pine)}
.journal-preview{gap:16px;flex:none;align-self:center;text-decoration:none;padding-right:1vw}
.journal-preview img{width:clamp(140px,15vw,214px);height:auto;transform:rotate(-6deg);filter:drop-shadow(0 8px 6px #48291330)}
.journal-preview strong{font:700 19px var(--song)}
.journal-preview small{display:block;color:#756039;margin:6px 0 0;font-size:13px;letter-spacing:.08em}
.journal-stop{font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:5px;text-decoration-color:#b5872f}
.journal-preview:hover strong,.journal-stop:hover{color:#8f4e25}
@media(prefers-reduced-motion:no-preference){
 .journal-preview img{transition:transform .25s}
 .journal-preview:hover img,.journal-preview:focus-visible img{transform:rotate(-2deg) translateY(-4px)}
}
@media(max-width:760px){
 .mast{flex-direction:column;align-items:flex-start;gap:14px}
 .journal-preview{align-self:flex-start;gap:13px}
 .journal-preview img{width:105px}
 .journal-preview strong{font-size:17px}
 .journal-preview small{font-size:12px}
}
.eyebrow{display:inline-flex;align-items:center;gap:11px;font-size:13.5px;font-weight:600;letter-spacing:.09em;color:#7a6230}
.eyebrow:before{content:'';width:22px;height:2px;border-radius:2px;background:var(--gold)}
h1{font:normal clamp(46px,5.4vw,78px)/1.18 var(--song);letter-spacing:.07em;color:#143f35;margin:8px 0 8px}
.lede{font-size:15px;line-height:1.7;color:#655f4a;margin:0}
.tabbar{display:flex;width:max-content;max-width:100%;margin:0 0 4px auto;padding:5px;border-radius:40px;background:#ece5d1eb;box-shadow:0 10px 26px -20px #3b2f14cc,0 0 0 1px #d8cfb680;backdrop-filter:blur(10px)}
.tabbar button{display:flex;align-items:center;justify-content:center;padding:12px 25px;border:0;border-radius:32px;background:none;font:inherit;font-size:15.5px;line-height:1.4;color:#5f5a45;white-space:nowrap;cursor:pointer;transition:background .2s,color .2s}
.tabbar button:hover{color:#143f35}
.tabbar button.active{background:var(--pine);color:#fffef9;font-weight:600}
/* 三段式内容分区 */
.sec{position:relative;margin-top:34px;padding-top:30px;border-top:1px dashed #cfc4a6;scroll-margin-top:24px}
.sec:first-of-type{margin-top:16px;padding-top:0;border-top:0}
.sec-head{display:flex;align-items:center;gap:12px;margin:0 0 14px}
.sec-head span{font:italic 600 15px Georgia,serif;color:var(--gold);letter-spacing:.04em}
.sec-head b{font:700 clamp(24px,2.2vw,30px)/1.3 var(--song);letter-spacing:.08em;color:#143f35}
.sec-head i{flex:1;height:1px;min-width:20px;background:repeating-linear-gradient(90deg,#cfc4a6 0 5px,transparent 5px 11px)}
.sec-head small{margin:0;font-size:12.5px;line-height:1.5;letter-spacing:.05em;color:#847a5e}
/* 行程票根 */
.tk-head{display:flex;align-items:center;gap:12px;margin:6px 0 12px}
.tk-head b{font:600 15px var(--song);letter-spacing:.06em;color:#143f35}
.tk-head i{width:1px;height:12px;background:#c9bc9c}
.tk-head span{font-size:12.5px;color:#847a5e}
.tk-head em{margin-left:auto;font:600 13px Georgia,serif;color:#847a5e;letter-spacing:.06em}
.tickets{display:flex;gap:11px;padding:12px 2px 22px;overflow-x:auto;scrollbar-width:none;scroll-behavior:auto}
.tickets::-webkit-scrollbar{display:none}
.ticket{position:relative;width:132px;flex:none;display:flex;flex-direction:column;align-items:flex-start;gap:1px;background:#fffef9;border:1px solid #d8cfb6;border-radius:6px 14px 14px 6px;padding:11px 10px 11px 21px;text-align:left;cursor:pointer;box-shadow:0 8px 16px -12px #3b2f1477;transition:transform .2s,background .2s,box-shadow .2s}
.ticket:before{content:'';position:absolute;left:9px;top:7px;bottom:7px;border-left:1.5px dashed #d3c7a9}
.ticket:after{content:'';position:absolute;left:-5px;top:50%;width:9px;height:9px;border-radius:50%;background:#f6f1e4;border-right:1px solid #d8cfb6;transform:translateY(-50%)}
.ticket i{font:italic 12px Georgia,serif;color:#a08a5c;letter-spacing:.04em}
.ticket b{font:700 26px/1.25 var(--song);color:#123f34;letter-spacing:.01em}
.ticket span{font-size:12.5px;color:#6b6a55;white-space:nowrap}
.ticket u{text-decoration:none;position:absolute;right:7px;top:7px;font-size:10.5px;font-weight:600;background:var(--pine);color:#fffef9;border-radius:9px;padding:0 6px;line-height:16px}
.ticket:hover{border-color:#b9ab88}
.ticket.on{background:var(--pine);border-color:var(--pine);transform:translateY(-7px);box-shadow:0 18px 26px -16px #0c3a2daa}
.ticket.on:before{border-color:#ffffff55}
.ticket.on i{color:#f0d58f}
.ticket.on b{color:#fffef9}
.ticket.on span{color:#d3e9df}
/* 手账跨页 */
.spread{display:grid;grid-template-columns:1.27fr 1fr;align-items:center;gap:5vw}
.photoBox{position:relative;overflow:hidden;display:block;width:100%;border-radius:16px;cursor:zoom-in}
.spread img{width:100%;aspect-ratio:1.32;object-fit:cover}
.photoBox svg{position:absolute;right:14px;bottom:14px;width:44px;height:44px;padding:11px;border-radius:50%;border:1px solid #ffffff5c;background:#06271eb5;backdrop-filter:blur(12px);color:#fff}
small{display:block;font-size:14px;line-height:1.75;color:#407360}
h2,h3{font:700 clamp(30px,2.7vw,48px)/1.4 var(--song);margin:14px 0;text-wrap:balance}
h3{font-size:21px;margin:19px 0 6px}
p{line-height:1.95;margin:8px 0 16px;color:#435c52}
.jspread{grid-template-columns:1.08fr 1fr;gap:72px;align-items:center;padding:26px 0 40px}
.postcard{position:relative;background:#fffef9;border-radius:4px;padding:12px 12px 54px;transform:rotate(-1.7deg);box-shadow:0 30px 50px -26px #3b2f1466,0 0 0 1px #e2d9c1}
.postcard .photoBox{border-radius:2px}
.jspread .photoBox img{aspect-ratio:1.4}
.postcard .photoBox svg{right:12px;bottom:12px;width:40px;height:40px;padding:10px}
.tape{position:absolute;z-index:2;left:50%;top:-15px;width:118px;height:28px;margin-left:-59px;background:#e6d29acc;transform:rotate(-3deg);box-shadow:0 2px 4px #3b2f1422;border-left:1px dashed #ffffff88;border-right:1px dashed #ffffff88}
.cap{position:absolute;left:0;right:0;bottom:15px;padding:0 12px;text-align:center;font:600 18px var(--song);letter-spacing:.06em;color:#3c554b;margin:0;line-height:1.4}
.seal{position:absolute;right:-16px;bottom:30px;width:92px;height:92px;border-radius:50%;border:2.5px solid #ac321e;color:#ac321e;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 17px/1.22 var(--song);letter-spacing:.02em;transform:rotate(9deg);box-shadow:inset 0 0 0 2px #f6f1e4,inset 0 0 0 3px #ac321e66;background:#f6f1e4f0}
.seal b{font:700 24px/1.1 Georgia,serif}
.sheet{position:relative;background:#fffef9;border:1px solid #ddd3ba;border-radius:16px;padding:34px 38px 32px;box-shadow:0 26px 46px -32px #3b2f1477}
.sheet:before{content:'';position:absolute;left:38px;right:38px;top:0;height:3px;border-radius:0 0 3px 3px;background:repeating-linear-gradient(90deg,#104e42 0 14px,transparent 14px 22px);opacity:.55}
.kicker{display:inline-flex;align-items:center;gap:9px;font-size:13px;font-weight:600;letter-spacing:.1em;color:#2b6a58}
.kicker b{color:#9c6f24;font:600 13px Georgia,serif;letter-spacing:.04em}
.sheet h2{font:700 clamp(28px,2.8vw,42px)/1.36 var(--song);letter-spacing:.02em;color:#0f3b31;margin:12px 0 14px;text-wrap:balance}
.lead{font-size:16px;line-height:1.95;color:#3f5b51;margin:0 0 8px}
.gain{display:flex;gap:16px;margin:24px 0 28px;padding-top:22px;border-top:1px dashed #d6cbb0}
.gain>b{font:italic 600 26px/1.1 Georgia,serif;color:var(--gold);flex:none}
.gain strong{display:block;font-size:13.5px;letter-spacing:.12em;color:var(--pine);margin-bottom:4px}
.gain p{font-size:15px;line-height:1.9;color:#536e64;margin:0}
.actions{display:flex;align-items:center;gap:22px;flex-wrap:wrap}
.actions .pill{margin:0}
.next{display:flex;align-items:center;gap:10px;background:none;border:0;padding:0;cursor:pointer;font:inherit;flex-wrap:wrap}
.next small{font-size:12.5px;letter-spacing:.06em;color:#8f866b;line-height:1.4}
.next span{font-size:14px;font-weight:600;color:var(--pine);letter-spacing:.02em}
.next:hover span{text-decoration:underline}
/* 通用件 */
.pill{margin:10px 18px 0 0;padding:13px 16px 13px 24px;border-radius:40px;font-size:15px;font-weight:600;letter-spacing:.03em;color:#fffef9;background:var(--pine);display:inline-flex;align-items:center;gap:10px;box-shadow:0 12px 26px -10px #104e4270;transition:.2s}
.pill:hover{background:#176c58;transform:translateY(-2px)}
.pill svg{width:18px;height:18px}
.choices{display:flex;align-items:center;gap:9px;justify-content:start;flex-wrap:wrap;margin:16px 0 28px}
.choices button{padding:10px 17px;font-size:15px;border:1px solid var(--line);border-radius:32px;color:#3d5a4f;background:#fffef9b0;cursor:pointer}
.choices [aria-pressed=true]{color:#fffef9;background:var(--pine);font-weight:500;border-color:var(--pine)}
.foot{margin-top:40px;border-top:1px dashed #cfc4a6;padding-top:26px}
.foot{display:flex;align-items:center;justify-content:space-between;gap:18px;padding-bottom:30px;font-size:14px;color:#6f6a54}
.foot a,.foot button{color:var(--pine);font-weight:600;display:inline-flex;align-items:center;gap:6px}
.foot button{border:0;background:none;padding:0;font-family:inherit;font-size:inherit;cursor:pointer}
.foot button:hover{text-decoration:underline}
/* 推文列表 */
.tools{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-top:6px}
.tools label{display:flex;align-items:center;gap:10px;width:min(440px,70%);padding:0 16px;border:1px solid #c9bc9c;border-radius:32px;background:#fffef9}
.tools input{border:0;width:100%;min-width:0;padding:13px 0;font-size:15px;background:none;outline:none;color:inherit}
.tools>button{padding:10px 16px;border:1px solid var(--line);border-radius:24px;background:#fffef9b0;cursor:pointer;font-size:14px;color:#3d5a4f}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px;margin-bottom:48px}
.grid a{display:block}
.grid img{aspect-ratio:1.6;object-fit:cover;border-radius:14px;margin-bottom:16px;width:100%}
.grid p{font-size:15px}
.grid h3{margin-top:8px}
/* 文章 */
article{max-width:780px;padding:0}
article .back{display:inline-block;margin-bottom:12px}
.abstract{background:#e7f1e9;padding:18px 24px;margin:24px 0}
.prose{margin:34px 0}
.prose p{line-height:2.1;color:#263f36;margin:16px 0}
.prose h3{font-size:23px;margin-top:30px}
.prose h3+h3{margin-top:4px}
.paging{display:grid;grid-template-columns:1fr 1fr;gap:22px;border-block:1px solid var(--line);margin:44px 0;padding:24px 0}
.paging a{display:block;margin:0;line-height:1.65}
.recommend{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:16px 0;border-bottom:1px solid var(--line);font-size:16px}
.recommend svg{width:18px}
.articleActions{display:flex;flex-wrap:wrap;align-items:center;gap:0 4px}
.pill.alt{background:transparent;color:var(--pine);border:1px solid #104e4266;box-shadow:none}
.pill.alt:hover{background:var(--pine);color:#fffef9;border-color:var(--pine)}
.voiceCopy{min-width:0}
.voiceMeta{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;font-size:13.5px;color:#5b6f61}
.voiceMeta .tag{color:#7a4b1d;background:#f3e4c4;border-radius:20px;padding:3px 11px;font-size:12.5px;letter-spacing:.06em}
.voiceMeta time{font-weight:600;color:#2b6a58}
.quoteBox{margin:18px 0 4px;padding:16px 20px;border:1px dashed #c9bd9e;border-radius:14px;background:#fffef9cc}
.quoteBox strong{display:block;font-size:13.5px;letter-spacing:.08em;color:#7a6230;margin-bottom:6px}
.quoteBox .noQuote{font-size:14px;line-height:1.85;color:#566a60;margin:0 0 6px}
.quoteBox blockquote{margin:8px 0;padding-left:14px;border-left:2px solid #b5872f;font-size:15px;line-height:1.9;color:#26443a}
.quoteBox .auth{font-size:13.5px;line-height:1.8;color:#5f746c;margin:6px 0 0}
.quoteBox .auth b{color:#2b6a58;font-weight:600}
.voiceLinks{display:flex;flex-wrap:wrap;align-items:center;gap:10px 20px;margin-top:12px}
.voiceLinks a:not(.pill){font-size:14px;color:var(--pine)}
.voiceFoot{font-size:13.5px;line-height:1.8;color:#6a7e70;margin-top:22px;padding-top:14px;border-top:1px dashed #cfc4a6}
@media(max-width:1000px){
 .spread,.grid{grid-template-columns:1fr 1fr;gap:24px}
 .spread img{aspect-ratio:1}
 .jspread{grid-template-columns:1fr;gap:42px}
 .jspread .photoBox img{aspect-ratio:1.6}
}
@media(max-width:760px){
 header .width{height:76px;font-size:14px;gap:15px}header b{font-size:20px;padding-left:15px}
 .mast{padding:26px 0 16px}
 .tabbar{width:100%}
 .tabbar button{flex:1;padding:11px 4px;font-size:14px}
 .sec{margin-top:28px;padding-top:24px;scroll-margin-top:14px}
 .sec-head{gap:9px;margin-bottom:10px}
 .sec-head small{display:none}
 .tk-head span{display:none}
 .tickets{gap:9px;padding:10px 2px 18px}
 .ticket{width:116px;padding:10px 8px 10px 19px}
 .ticket b{font-size:23px}
 .choices button{padding:9px 12px;font-size:14px}
 .spread,.grid{grid-template-columns:1fr}
 .jspread{gap:40px;padding:18px 0 30px}
 .postcard{padding:10px 10px 48px;transform:rotate(-1.2deg);margin:0 6px}
 .jspread .photoBox img{aspect-ratio:1.35}
 .cap{font-size:16px;bottom:12px}
 .seal{width:78px;height:78px;font-size:15px;right:-4px;bottom:20px}
 .seal b{font-size:21px}
 .sheet{padding:26px 20px 24px}
 .sheet:before{left:20px;right:20px}
 .gain{gap:12px;margin:20px 0 22px}
 .actions{gap:16px}
 .tools{gap:6px;font-size:14px}.tools label{width:100%}.tools input{font-size:13px}
 h2{font-size:27px}.foot{flex-direction:column;align-items:start;gap:10px;margin-top:28px}
}
@media(prefers-reduced-motion:no-preference){.jspread .postcard{animation:focusIn .48s ease-out}.jspread .sheet{animation:focusIn .48s ease-out}@keyframes focusIn{from{opacity:.5;transform:translateY(6px)}}}
@media(prefers-reduced-motion:reduce){.tickets{scroll-behavior:auto}}
</style>
<style>
body:has(.chron) .openNav{top:18px;right:5%;mix-blend-mode:normal;color:#103e34;background:#fafffbeb;border-radius:30px;box-shadow:0 4px 18px #092e2520;padding:11px 17px;gap:8px}
body:has(.chron) .openNav svg{width:20px;height:20px}
</style>
