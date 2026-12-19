<script setup lang="ts">
import {computed,ref,watch,onMounted,onUnmounted} from 'vue'
import {useRoute} from 'vue-router'
import {ArrowLeft,ArrowRight,ArrowUpRight,ChevronLeft,ChevronRight,Expand,Search} from 'lucide-vue-next'
import {library,dates,stories} from '../chronicles'
import {picture} from '../homeData'
import {show} from '../media'
import Archive from '../Archive.vue'
import Field from '../Field.vue'
const route=useRoute()
const tabs=[['','实践历程'],['posts','实践推文'],['voices','人物访谈']]
const view=computed(()=>String(route.query.view||''))
const selected=computed(()=>library.find(p=>p.id===route.query.read))
const day=ref(route.query.stop!==undefined?6:0),part=ref(0),voice=ref(0)
const event=computed(()=>dates[day.value])
const post=computed(()=>library[event.value.items[part.value]])
const story=computed(()=>stories[voice.value])
const strip=ref<HTMLElement>()
function choose(n:number){
 day.value=n;part.value=0
}
function centerDate(){
  const bar=strip.value,el=bar?.children[day.value] as HTMLElement
  if(bar&&el)bar.scrollLeft=el.offsetLeft-(bar.clientWidth-el.clientWidth)/2
}
watch([strip,day],centerDate,{flush:'post'})
onMounted(()=>window.addEventListener('resize',centerDate))
onUnmounted(()=>window.removeEventListener('resize',centerDate))
const category=ref('全部'),query=ref(''),latest=ref(true)
const categories=['全部','出征纪实','实地调研','人物采访','志愿服务','文化宣传','实践总结']
const filtered=computed(()=>{
 const matches=library.filter(p=>(category.value==='全部'||p.labels.includes(category.value))&&[p.title,p.editor,p.place,p.summary,...p.lines].join('').toLowerCase().includes(query.value.trim().toLowerCase()))
 return latest.value?matches.reverse():matches
})
const adjacent=computed(()=>{
 const p=selected.value!
 const list=filtered.value.includes(p)?filtered.value:library
 const i=list.indexOf(p)
 return [list[i-1],list[i+1]]
})
const related=computed(()=>library.filter(p=>p!==selected.value).sort((a,b)=>score(b)-score(a)).slice(0,3))
function score(p:typeof library[number]){return p.labels.filter(k=>selected.value?.labels.includes(k)).length+(p.category===selected.value?.category?1:0)}
function link(i:number){return {path:'/chronicles',query:{view:view.value||undefined,read:library[i].id}}}
watch(()=>route.fullPath,()=>{
 if(route.path==='/chronicles')document.title=(selected.value?.title||'琢石纪事')+' · 琢石寻光'
},{immediate:true,flush:'post'})
const extra=Object.keys(import.meta.glob('../../资料/纪事/*')).some(n=>!n.includes('演示')&&!n.includes('实地调研｜7月15日')&&!n.includes('.gitkeep'))
</script>
<template>
<div class="chron">
<header><div class="width"><RouterLink to="/"><ArrowLeft :size="17"/>返回首页</RouterLink><b>琢石寻光</b></div></header>
<div class="width">
<div class="mast"><h1>琢石纪事</h1>
<nav aria-label="纪事栏目"><RouterLink v-for="[slug,label] in tabs" :key="slug" :class="{active:view===slug}" :to="{path:'/chronicles',query:{view:slug||undefined}}">{{label}}</RouterLink></nav></div>
<article v-if="selected" :key="selected.id">
<RouterLink class="back" :to="{path:'/chronicles',query:{view:view||undefined}}"><ArrowLeft :size="16"/>返回{{tabs.find(t=>t[0]===view)?.[1]}}</RouterLink>
<h2>{{selected.title}}</h2>
<small>琢石寻Guang　·　{{selected.date}}　·　主编 {{selected.editor}}</small>
<p class="abstract">{{selected.summary}}</p>
<button class="photoBox" @click="show('image',0,selected.cover,selected.heading)"><img :src="selected.cover" :alt="selected.heading"><Expand/></button>
<div class="prose"><template v-for="(line,i) in selected.lines" :key="i">
<h3 v-if="line.length<23&&!/[。！？●▫]/.test(line)">{{line}}</h3><p v-else>{{line}}</p>
</template></div>
<a :href="selected.url" class="pill" target="_blank" rel="noopener">微信原文 <ArrowUpRight/></a>
<div class="paging"><div v-for="(a,i) in adjacent" :key="i"><RouterLink v-if="a" :to="link(a.i)"><small>{{i?'下一篇 →':'← 上一篇'}}</small>{{a.title}}</RouterLink></div></div>
<h3>相关阅读</h3><RouterLink class="recommend" v-for="r in related" :key="r.id" :to="link(r.i)">{{r.title}}<ArrowUpRight/></RouterLink>
</article>
<Archive v-else-if="String(route.query.read).endsWith('.txt')" folder="纪事"/>
<template v-else-if="view==='posts'">
<div class="tools"><label><Search :size="18"/><input type="search" v-model="query" aria-label="搜索推文" placeholder="搜索标题、正文、主编或地点"></label><button @click="latest=!latest">{{latest?'最新发布 ↓':'最早发布 ↑'}}</button></div>
<div class="choices"><button v-for="c in categories" :key="c" :aria-pressed="category===c" @click="category=c">{{c}}</button></div>
<p v-if="!filtered.length">没有匹配的推文。<button @click="category='全部';query=''">清空筛选</button></p>
<div class="grid"><RouterLink v-for="p in filtered" :key="p.id" :to="link(p.i)">
<img :src="p.cover" :alt="p.place" loading="lazy"><small>{{p.date}}　·　主编 {{p.editor}}</small><h3>{{p.title}}</h3><p>{{p.summary}}</p></RouterLink></div>
<section v-if="extra"><h3>团队原创与补充资料</h3><Archive folder="纪事"/></section>
</template>
<template v-else-if="view==='voices'">
<div class="choices"><button v-for="(s,i) in stories" :key="s.name" :aria-pressed="voice===i" @click="voice=i">{{s.name}}</button></div>
<section class="spread" :key="voice">
<button class="photoBox" @click="show('image',0,picture(story.photo),story.name)"><img :src="picture(story.photo)" :alt="story.name+'相关活动'"><Expand/></button>
<div><small>访谈纪要　／　{{story.role}}</small><h2>{{story.title}}</h2>
<div v-for="[title,note] in story.notes" :key="title"><h3>{{title}}</h3><p>{{note}}</p></div>
<RouterLink class="pill" :to="link(story.post)">阅读走访记录 <ArrowUpRight/></RouterLink>
<RouterLink v-if="voice===1" :to="link(2)">工作室交流 ↗</RouterLink></div></section>
<p>根据团队公众号的座谈、工作室交流及市场走访记录整理，采用第三人称转述。</p>
</template>
<template v-else>
<div class="rail"><button aria-label="前一个活动日" :disabled="!day" @click="choose(day-1)"><ChevronLeft/></button>
<div class="dates" ref="strip"><button v-for="(d,i) in dates" :key="d.day" :aria-pressed="day===i" @click="choose(i)">{{d.day}}</button></div>
<button aria-label="后一个活动日" :disabled="day===dates.length-1" @click="choose(day+1)"><ChevronRight/></button></div>
<div v-if="event.items.length>1" class="choices"><button v-for="(i,k) in event.items" :key="i" :aria-pressed="part===k" @click="part=k">{{library[i].place}}</button></div>
<section class="spread" :key="post.id+day" aria-live="polite">
<button class="photoBox" @click="show('image',0,post.cover,post.heading)"><img :src="post.cover" :alt="post.heading"><Expand/><span>2026 年 {{event.day}}</span></button>
<div><small>{{post.category}}　／　{{post.i===8?'问卷整理教室':post.place}}</small>
<h2>{{post.heading}}</h2><p>{{post.summary}}</p><h3>实践收获</h3><p>{{post.detail}}</p>
<RouterLink class="pill" :to="link(post.i)">查看完整活动记录 <ArrowUpRight/></RouterLink></div>
</section>
<div v-if="day===6" class="mapArea"><Field/></div>
<div class="foot"><span>湖北汽车工业学院　·　2026 暑期社会实践</span><RouterLink to="/chronicles?view=posts">全部 {{library.length}} 篇推文 <ArrowRight/></RouterLink></div>
</template>
</div></div>
</template>
<style scoped>
.chron{background:#f8faf5;min-height:100svh;padding-bottom:6vw;color:#103f36;--line:#cbdcd2}
.width{width:min(88%,1320px);margin:auto}
header{background:#0b493d;color:#f6fff4}
header .width,.mast,.tools,.rail,.choices,.foot,.recommend{display:flex;align-items:center;justify-content:space-between;gap:18px}
header .width{height:84px;justify-content:start}
header b{font:26px brush,KaiTi,serif;border-left:1px solid #ffffff60;padding-left:18px}
header a:hover{color:#ffe4ac}
.mast{margin:clamp(30px,4vw,64px) 0 34px}
h1{font:500 clamp(42px,5.2vw,90px)/1.2 var(--song);letter-spacing:.06em}
nav{background:#e3efe6;padding:5px;border-radius:40px}
nav a,.choices button,.pill{padding:12px 24px;border-radius:32px;font-size:16px}
nav .active,.choices [aria-pressed=true],.pill{color:white;background:#0c5244;font-weight:500}
.pill{margin:10px 18px 0 0}
.pill:hover{background:#176c58;transform:translateY(-2px)}
.pill svg,.recommend svg{width:18px}
.rail{margin-bottom:30px}
.rail>button{border:1px solid var(--line);border-radius:50%;width:40px;height:40px;flex:none}
.rail>button:disabled{opacity:.3;cursor:default}
.dates{display:flex;flex:1;overflow:auto;position:relative;scrollbar-width:none;scroll-behavior:auto}
.dates button{flex:1 0 113px;position:relative;padding:8px 0 32px;color:#537466;white-space:nowrap}
.dates button:before,.dates button:after{content:'';position:absolute;background:#afc9ba;bottom:12px;height:1px;width:100%}
.dates button:after{height:9px;width:9px;bottom:8px;border-radius:50%}
.dates [aria-pressed=true]{color:#064439;font-weight:bold}
.dates [aria-pressed=true]:after,.dates button:hover:after{background:#085745;box-shadow:0 0 0 4px #fafbf6,0 0 0 5px #085745}
.spread{display:grid;grid-template-columns:1.27fr 1fr;align-items:center;gap:5vw}
.photoBox{position:relative;overflow:hidden;display:block;width:100%;border-radius:16px}
.spread img{aspect-ratio:1.32;object-fit:cover}
.photoBox svg,.photoBox span{position:absolute;right:18px;bottom:18px;border:1px solid #ffffff66;background:#073a32a6;backdrop-filter:blur(12px);color:white;padding:11px 17px;border-radius:36px;font-size:14px}
.photoBox span{right:auto;left:18px}
.photoBox svg{padding:11px;width:44px;height:44px}
small{display:block;font-size:14px;line-height:1.75;color:#407360}
h2,h3{font:700 clamp(30px,2.7vw,48px)/1.4 var(--song);margin:14px 0;text-wrap:balance}
h3{font-size:21px;margin:19px 0 6px}
p{line-height:1.95;margin:8px 0 16px;color:#435c52}
.foot,.mapArea{margin-top:52px;border-top:1px solid var(--line);padding-top:28px}
.mapArea :deep(.split){align-items:center}
.mapArea :deep(.map){border-radius:16px}
.mapArea :deep(.map button){border-radius:28px;padding:10px 14px;white-space:nowrap}
.mapArea :deep(h2){font:700 28px var(--song);margin:18px 0}
.mapArea :deep(p){line-height:1.9;color:#435c52;margin-bottom:20px}
.mapArea :deep(.split>div:last-child button){padding:10px 16px;border-radius:30px;border:1px solid var(--line)}
.foot span{font-size:14px;color:#4b6b60}
.choices{gap:9px;justify-content:start;flex-wrap:wrap;margin:20px 0 32px}
.choices button{padding:10px 17px;font-size:15px;border:1px solid var(--line)}
.tools label{display:flex;align-items:center;gap:10px;width:min(440px,70%);padding:0 16px;border:1px solid #abc5b9;border-radius:32px;background:white}
.tools input{border:0;width:100%;min-width:0;padding:13px 0;font-size:15px}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px;margin-bottom:48px}
.grid a{display:block}
.grid img{aspect-ratio:1.6;object-fit:cover;border-radius:14px;margin-bottom:16px}
.grid p{font-size:15px}
.grid h3{margin-top:8px}
article{max-width:780px;padding:0}
article .back{margin-bottom:12px}
.abstract{background:#e7f1e9;padding:18px 24px;margin:24px 0}
.prose{margin:34px 0}
.prose p{line-height:2.1;color:#263f36;margin:16px 0}
.prose h3{font-size:23px;margin-top:30px}
.prose h3+h3{margin-top:4px}
.paging{display:grid;grid-template-columns:1fr 1fr;gap:22px;border-block:1px solid var(--line);margin:44px 0;padding:24px 0}
.paging a{display:block;margin:0;line-height:1.65}
.recommend{padding:16px 0;border-bottom:1px solid var(--line);font-size:16px}
@media(max-width:1000px){.spread,.grid{grid-template-columns:1fr 1fr;gap:24px}.spread img{aspect-ratio:1}}
@media(max-width:760px){
 header .width{height:76px;font-size:14px}header b{font-size:20px}
 .mast,.foot{flex-direction:column;align-items:start}
 nav{width:100%}nav a{flex:1;padding:11px 0;font-size:14px}
 .spread,.grid{grid-template-columns:1fr}.spread img{aspect-ratio:1.45}
 .rail{gap:6px;margin-bottom:16px}.dates button{flex-basis:96px;font-size:14px}
 .choices button{padding:9px 12px;font-size:14px}
 .tools{gap:6px;font-size:14px}.tools input{font-size:13px}
 .mapArea :deep(.split){grid-template-columns:1fr}
 h2{font-size:27px}.foot{margin-top:32px}
}
@media(prefers-reduced-motion:no-preference){.spread .photoBox{animation:focusIn .48s ease-out}@keyframes focusIn{from{opacity:.5;transform:translateY(6px)}}}
@media(prefers-reduced-motion:reduce){.dates{scroll-behavior:auto}}
</style>
<style>
body:has(.chron) .openNav{top:18px;right:5%;mix-blend-mode:normal;color:#103e34;background:#fafffbeb;border-radius:30px;box-shadow:0 4px 18px #092e2520;padding:11px 17px;gap:8px}
body:has(.chron) .openNav svg{width:20px;height:20px}
</style>


