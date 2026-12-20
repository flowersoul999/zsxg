<script setup lang="ts">
import {computed,ref,onMounted,onUnmounted} from 'vue'
import {ArrowDown,ArrowUpRight,ArrowLeft,ArrowRight,Scan,Play} from 'lucide-vue-next'
import {channels,show} from '../media'
import posts from '../posts.json'
import {stops,picture,shot,shotSet,read,dayLink,achievements,group,film,featured} from '../homeData'
import {studentCount} from '../people'
import Ridge from '../Ridge.vue'
import PhotoShow from '../PhotoShow.vue'
const base=import.meta.env.BASE_URL
const heroReady=ref(false)
const lead=posts[featured.lead]
const selected=ref(9)
const point=computed(()=>stops[selected.value])
const entry=computed(()=>posts[point.value.i])
const stats=ref<HTMLElement>(),rail=ref<HTMLElement>(),meta=ref<HTMLElement>()
const current=ref(0)
const metrics=[
 ['实践天数',18,'天','推文记载的活动日，含筹备'],
 ['团队成员',studentCount,'名','学生成员，另有 6 位导师与顾问'],
 ['走访单位','10+','处','麻家渡商户、华周壹兰、博物馆等走访点'],
 ['有效问卷',500,'份','两轮问卷合计'],
 ['原创作品',posts.length,'篇','本站收录的原创推文']
] as const
const progress=ref(0)
let frame=0,observer:IntersectionObserver,lastY=0
const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
function onScroll(){
 const y=window.scrollY
 document.body.classList.toggle('home-away',y>200&&y>lastY)
 lastY=y
}
function fitMeta(){
 const el=meta.value;if(!el)return
 el.classList.remove('stacked')
 if(el.scrollWidth>el.clientWidth+1)el.classList.add('stacked')
}
onMounted(()=>{
 observer=new IntersectionObserver(([e])=>{
  if(!e.isIntersecting)return
  observer.disconnect()
  const start=performance.now()
  function count(t:number){
   const elapsed=Math.max(0,t-start)
   progress.value=reduce()?1:1-Math.pow(1-Math.min(1,elapsed/1150),3)
   if(progress.value<1)frame=requestAnimationFrame(count)
  }
  frame=requestAnimationFrame(count)
 })
 observer.observe(stats.value!)
 fitMeta()
 window.addEventListener('resize',fitMeta)
 document.fonts?.ready.then(fitMeta)
 window.addEventListener('scroll',onScroll,{passive:true})
})
onUnmounted(()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',fitMeta);document.body.classList.remove('home-away')})
function jump(id:string){document.getElementById(id)?.scrollIntoView({behavior:reduce()?'instant':'smooth'})}
function step(){return (rail.value!.children[0] as HTMLElement).offsetWidth+24}
function slide(dir:number){
 const el=rail.value!,end=el.scrollWidth-el.clientWidth
 const next=dir>0&&el.scrollLeft>=end-2?0:dir<0&&el.scrollLeft<2?end:el.scrollLeft+dir*step()
 el.scrollTo({left:next,behavior:reduce()?'instant':'smooth'})
}
function go(i:number){rail.value?.scrollTo({left:i*step(),behavior:reduce()?'instant':'smooth'})}
function track(){current.value=Math.round(rail.value!.scrollLeft/step())}
</script>
<template>
<div class="landing">
<section class="summer">
<picture>
  <source :srcset="base+'team-summer.webp'" type="image/webp" media="(max-width:760px)">
  <img class="heroImage" :class="{ready:heroReady}" :src="base+'team-summer-1600.webp'"
    alt="林荫道上的琢石寻光团队主题插画" width="1600" height="800" fetchpriority="high"
    decoding="async" @load="heroReady=true" @error="heroReady=false">
</picture>
<div class="marks"><img :src="base+'huat.webp'" alt="湖北汽车工业学院校徽" width="180" height="180"><img :src="base+'team.webp'" alt="琢石寻光队徽" width="180" height="170"><img class="svc" :src="base+'service.webp'" alt="三下乡社会实践活动" width="180" height="129"></div>
<div class="title"><h1>琢石寻光<span>社会实践团</span></h1><p>探寻绿松石文化密码，赋能乡村特色产业发展</p><p class="meta" ref="meta"><span>2026 暑期社会实践</span><span><i aria-hidden="true">·</i>湖北十堰</span><span><i aria-hidden="true">·</i>竹山县绿松石产业调研</span></p></div>
<div class="explore">
<button @click="jump('overview')">实践概况<ArrowDown :size="17"/></button>
<a :href="base+'journal.html'">实践手账<ArrowUpRight :size="17"/></a>
<RouterLink to="/results">实践成果<ArrowUpRight :size="17"/></RouterLink>
<button v-if="film" @click="jump('images')"><Play :size="16"/>观看宣传片</button>
</div><Ridge/>
</section>

<section class="panel overview" id="overview">
<div class="frame">
<div class="intro">
<div><small><b>01</b>实践概览</small><h2>青春赴竹山</h2>
<p>2026 年暑假，湖北汽车工业学院琢石寻光社会实践团走进十堰市竹山县。这里的绿松石，既是匠人手里的雕刻材料，也是一代代人经营的地方产业。</p>
<p>从一块原石到一件作品，手艺如何传下去，产品又怎样走向市场？我们走访工作室、商户和车间，在校园与商圈收集问卷，也把竹山的故事带进了孩子们的课堂。</p>
<RouterLink to="/team">了解实践团队 <ArrowUpRight/></RouterLink></div>
<PhotoShow compact/>
</div>
<div class="metrics" ref="stats">
<div v-for="([name,value,unit,hint],i) in metrics" :key="name"><span>{{name}}</span>
<strong v-if="value"><em v-if="i===3">近</em>{{typeof value==='number'?Math.round(value*progress):value}}<em>{{unit}}</em></strong><strong v-else>—</strong>
<span>{{hint}}</span></div></div>
</div></section>

<section class="panel journey">
<div class="frame"><header><div><small><b>02</b>实践足迹</small><h2>步履所至</h2></div><RouterLink to="/chronicles">完整时间线 <ArrowUpRight/></RouterLink></header>
<div class="routeGrid">
<div class="trail" aria-label="十堰与竹山实践路线示意图">
<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
<path v-for="n in 23" :key="n" :d="'M-5 '+(n*5-15)+' Q25 '+(n*4+25)+' 54 '+(n*4-5)+' T110 '+(n*5+3)" fill="none" stroke="#89b4a2" opacity=".24" stroke-width=".24"/>
<path d="M22 10 Q42 7 61 18 T72 34 L33 33 Q9 32 19 50 L49 53 L81 55 Q91 56 70 74 L49 91 M81 55 Q42 58 28 74 L49 91" fill="none" stroke="#388775" stroke-width="2.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>
</svg>
<button v-for="(s,i) in stops" :key="s.label" :aria-pressed="selected===i" :style="{left:s.x+'%',top:s.y+'%'}" @click="selected=i"><i>{{i+1}}</i>{{s.label}}</button>
</div>
<div class="visit" aria-live="polite" :key="selected">
<button class="full" @click="show('image',0,picture(point.photo),point.label)"><img :src="shot(point.photo)" :srcset="shotSet(point.photo)" sizes="(max-width:970px) 89vw, 620px" :alt="point.label" loading="lazy" decoding="async" fetchpriority="low"></button>
<time>2026 年 {{entry.day}}</time><h3>{{point.label}}</h3>
<p>{{point.desc||entry.summary}}</p><RouterLink :to="dayLink(point.day,point.part)">查看详情 <ArrowUpRight/></RouterLink></div>
</div><span class="credit">按活动顺序绘制，非地理坐标。7 月 15 日分组走访后在博物馆汇合。</span>
</div></section>

<section class="panel news" id="news"><div class="frame"><small><b>03</b>实践纪实</small><h2>我们的夏天</h2>
<div class="edition"><RouterLink class="lead" :to="read(featured.lead)"><img :src="shot('9-8')" :srcset="shotSet('9-8')" sizes="(max-width:970px) 89vw, 640px" :alt="lead.heading" loading="lazy" decoding="async" fetchpriority="low">
<time>{{lead.day}}　{{lead.category}}</time><h3>{{lead.title}}</h3><p>{{lead.summary}}</p></RouterLink>
<div class="list"><RouterLink v-for="[i,file] in featured.list" :key="i" :to="read(i)"><img :src="shot(file)" :srcset="shotSet(file)" sizes="(max-width:760px) 35vw, 240px" :alt="posts[i].place" loading="lazy" decoding="async" fetchpriority="low"><div><time>{{posts[i].day}}　{{posts[i].category}}</time><h4>{{posts[i].title}}</h4></div></RouterLink></div>
</div><RouterLink class="further" to="/chronicles?view=posts">查看更多文章 <ArrowUpRight/></RouterLink></div><Ridge/></section>

<section class="panel results" id="results"><div class="frame">
<header><div><small><b>04</b>实践成果</small><h2>寻光有获</h2></div><div class="ctrl"><button aria-label="上一件作品" @click="slide(-1)"><ArrowLeft/></button><button aria-label="下一件作品" @click="slide(1)"><ArrowRight/></button></div></header>
<div ref="rail" class="shelf" @scroll.passive="track">
<div v-for="item in achievements" :key="item.title">
<img loading="lazy" decoding="async" fetchpriority="low" :src="item.image" :alt="item.title"><h3>{{item.title}}</h3><p>{{item.desc}}</p>
<RouterLink v-if="item.to" :to="item.to">查看作品 <ArrowUpRight/></RouterLink>
<button v-else @click="show('poster')">查看海报 <ArrowUpRight/></button>
</div></div>
<div class="dots"><button v-for="(item,i) in achievements" :key="item.title" :aria-label="'第'+(i+1)+'件作品：'+item.title" :aria-current="current===i" @click="go(i)"/></div>
<RouterLink class="further" to="/results">全部成果与资料 <ArrowUpRight/></RouterLink>
</div></section>

<section class="panel images" id="images"><div class="frame">
<header><div><small><b>05</b>实践影像</small><h2>光影留夏</h2></div><RouterLink to="/voice">山海传音 <ArrowUpRight/></RouterLink></header>
<PhotoShow/><span class="credit">影像来源　琢石寻Guang 公众号及团队资料</span>
</div></section>

<section class="closing">
<img class="group" :src="group" alt="琢石寻光团队合影" width="1024" height="576" loading="lazy" decoding="async">
<div class="frame"><small><b>06</b>团队寄语</small><h2>琢一方美石，寻时代之光</h2>
<p>愿我们记得竹山的这个夏天，也记得每一位停下脚步、认真回答我们问题的人。</p>
<div class="logos"><img :src="base+'huat.webp'" alt="湖北汽车工业学院" width="180" height="180"><img :src="base+'team.webp'" alt="琢石寻光" width="180" height="170"><img :src="base+'service.webp'" alt="三下乡" width="180" height="129"></div>
<div class="contacts"><span>湖北汽车工业学院　琢石寻光社会实践团<br>团队导师　徐平<span class="tutors">　指导老师　李惠敏、赵芳、刘文宇</span></span><div><button v-for="i in [3,1,2,0]" :key="i" @click="show('qr',i)"><Scan :size="16"/>{{channels[i]}}</button></div></div>
</div></section>
</div>
</template>
<style scoped src="/src/pages/home.css"></style>
<style>
@media(max-width:970px),(max-height:550px){
 .openNav{transition:opacity .28s,visibility .28s,transform .28s}
 body.home-away .openNav{opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-10px)}
}
</style>


