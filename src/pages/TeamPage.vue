<script setup lang="ts">
import {ref,computed,nextTick} from 'vue'
import {ArrowLeft,ArrowRight,ArrowUpRight,Expand,Download,X,Plus,ChevronLeft,ChevronRight} from 'lucide-vue-next'
import {people,filters,sheets} from '../people'
import {group,picture,read} from '../homeData'
import {poster,show,channels,positions} from '../media'
import posts from '../posts.json'
import Archive from '../Archive.vue'
const chapters=['团队介绍','宣传海报','选题背景','团队成员','出发之前']
const questions=[
 ['为什么走进竹山？','在麻家渡，队员可以走进商铺听经营者讲家业传承，再到车间观察加工，最后到博物馆对照标本。同一种材料，在三处地方有三种讲法。','9-8',9],
 ['为什么选绿松石？','在瞿光玉老师的工作台上，一块原石、几件半成品和一件摆件摆在一起。哪一处纹理值得留下？看师傅怎样下刀，才能读懂成品背后的手艺。','2-1',2],
 ['我们想弄清什么？','师生、居民、游客和商户对绿松石了解多少？他们最希望了解哪些内容？我们带着同一份问卷走进校园、街道和市场，记录不同人群的回答。','6-7',6],
 ['调研能带来什么？','我们把走访时听到的故事带进暑期托管班，用雕刻和镶嵌作品讲文化。孩子们能从一件具体的物品出发，认识家乡的手艺。','7-0',7]
] as const
const expanded=ref(true),q=ref(0),filter=ref(0),index=ref(0),modal=ref<HTMLDialogElement>()
const leads=people.filter(p=>p.sheet===0)
const crew=people.filter(p=>p.sheet!==0)
const groups=filters.map((title,id)=>({title,id})).filter(g=>!g.id||crew.some(p=>p.tags.includes(g.id)))
const members=computed(()=>crew.filter(p=>!filter.value||p.tags.includes(filter.value)))
const showingLeads=ref(false)
const currentList=computed(()=>showingLeads.value?leads:members.value)
const person=computed(()=>currentList.value[index.value])
const photos:Record<number,string>={1:'5-1',2:'2-2',3:'3-5',4:'4-0',5:'0-3',6:'6-7',8:'8-1',9:'9-8'}
function jump(i:number){
 document.getElementById('chapter'+i)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
async function profile(i:number,lead=showingLeads.value){
 showingLeads.value=lead
 index.value=(i+currentList.value.length)%currentList.value.length
 await nextTick()
 if(!modal.value?.open)modal.value?.showModal()
 modal.value?.scrollTo(0,0)
}
</script>
<template>
<div class="team">
<header><RouterLink to="/"><ArrowLeft :size="17"/>返回首页</RouterLink><b>琢石寻光</b></header>
<section class="hero" id="chapter0">
<div class="copy">
<span>湖北汽车工业学院　·　2026 暑期社会实践</span>
<h1>寻光团队</h1>
<h2>琢一方美石，寻时代之光</h2>
<p>我们是琢石寻光社会实践团。「琢」是匠人顺着石纹一刀一刀地雕刻，「寻光」是我们沿着这门手艺，去认识竹山的人与生活。</p>
<p>这个夏天，15 名学生在导师、专家和指导老师的支持下，从十堰走进竹山。我们想弄清一件绿松石作品如何从工作台走向市场，也想让更多人听见背后的故事。</p>
<button class="pill" @click="jump(3)">认识团队成员 <ArrowUpRight :size="18"/></button>
</div>
<button class="groupShot" @click="show('image',0,group,'琢石寻光团队合影')"><img :src="group" alt="琢石寻光团队合影"><Expand/></button>
</section>
<div class="directory"><button v-for="(t,i) in chapters" :key="t" @click="jump(i)">{{t}}</button></div>
<section class="block spread" id="chapter1">
<div class="poster"><button class="full" @click="show('poster')"><img :src="poster" alt="放大琢石寻光宣传海报"></button>
<button v-for="(c,i) in channels" :key="c" :aria-label="'查看'+c+'二维码'" class="hot" :style="{left:positions[i]+'%'}" @click="show('qr',i)"/>
<RouterLink class="spot ore" to="/culture">灵石文化 ↗</RouterLink><RouterLink class="spot town" to="/chronicles">实践足迹 ↗</RouterLink></div>
<div><h2>团队宣传海报</h2>
<p>探寻绿松石文化密码，赋能乡村特色产业发展。</p>
<p>团队导师徐平与专家顾问瞿光玉提供专业支持。汽车智能制造学院的李惠敏、赵芳和体育学院的刘文宇共同指导实践。</p>
<div class="tools"><button class="pill" @click="show('poster')"><Expand/>放大海报</button><a :href="poster" download="琢石寻光宣传海报.jpg"><Download/>下载原图</a></div>
<div class="social"><button v-for="(c,i) in channels" :key="c" @click="show('qr',i)">{{c}}</button></div>
</div></section>
<div class="tint"><section class="block spread" id="chapter2">
<div><h2>从竹山出发的四个问题</h2>
<div v-for="([title,answer],i) in questions" :key="title" class="question">
<button @click="expanded=q!==i||!expanded;q=i" :aria-expanded="expanded&&q===i">{{title}}<Plus :size="19"/></button>
<p v-if="expanded&&i===q">{{answer}}</p></div></div>
<RouterLink class="scene" :to="read(questions[q][3])"><img :key="q" :src="picture(questions[q][2])" :alt="questions[q][0]"><span>{{posts[questions[q][3]].place}}　↗</span></RouterLink>
</section></div>
<section class="block" id="chapter3">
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
<span class="portrait" :style="m.portrait"></span>
<span><b>{{m.name}}</b>{{m.role==='队员'?filters[m.tags[0]]:m.role}}</span><ArrowUpRight :size="17"/>
</button></div>
<div class="sources">成员介绍原图<button v-for="s in sheets" :key="s.title" @click="show('image',0,s.url,s.title)">{{s.title}} ↗</button></div>
</section>
<dialog ref="modal" aria-label="成员介绍" @click.self="modal?.close()" @keydown.left="profile(index-1)" @keydown.right="profile(index+1)">
<div v-if="person" class="bio">
<button class="close" aria-label="关闭简介" @click="modal?.close()"><X/></button>
<div aria-live="polite"><span class="portrait" :style="person.portrait"></span><h2>{{person.name}}</h2>{{person.role}}<p>{{person.bio}}</p>
<RouterLink class="scene" :to="read(person.post)"><img :src="picture(photos[person.post])" alt=""><span>相关活动　{{posts[person.post].place}} ↗</span></RouterLink></div>
<div class="switch"><button aria-label="上一位" @click="profile(index-1)"><ChevronLeft/></button>{{index+1}} / {{currentList.length}}<button aria-label="下一位" @click="profile(index+1)"><ChevronRight/></button></div>
</div></dialog>
<div class="end"><section class="block" id="chapter4">
<h2>出发之前</h2>
<div class="steps"><RouterLink v-for="i in [0,1,2,3,4]" :key="i" :to="read(i)">
<time>{{posts[i].day||'项目启动'}}</time><strong>{{['组建实践团','讨论选题','走进工作室','学习分级与雕刻','明确调研分工'][i]}}</strong>
<span>{{posts[i].summary}}</span><ArrowUpRight/></RouterLink></div>
<RouterLink class="pill" to="/chronicles">继续阅读琢石纪事 <ArrowRight/></RouterLink>
</section></div>
<Archive folder="团队"/>
</div>
</template>
<style scoped>
.team{background:#fafbf6;color:#133e35;--green:#0b493d;--rule:#16443728}
.team:has(header){min-height:100vh}
header,.hero,.end{background:var(--green);color:#fbfff5}
header{display:flex;gap:26px;align-items:center;padding:0 6vw;height:88px}
header b{font:26px brush,KaiTi,serif;border-left:1px solid #ffffff44;padding-left:25px}
.hero,.spread{display:grid;grid-template-columns:1fr 1.18fr;gap:5vw;align-items:center}
.hero{padding:2vw 6vw 5vw;background:radial-gradient(ellipse at 80% 70%,#22745b,transparent 58%),var(--green)}
.copy span{color:#c5e7cc;font-size:14px;letter-spacing:.06em}
h1{font:normal clamp(54px,7.4vw,140px)/1.28 var(--song);letter-spacing:.05em;margin:12px 0}
h2{font:700 clamp(29px,3vw,54px)/1.4 var(--song);margin:0 0 26px}
.copy h2{font-size:clamp(19px,1.65vw,32px);color:#f3dc9d}
p{line-height:1.96;margin:14px 0;color:#47605a}
.copy p{color:#e3f0e7;max-width:35em}
.groupShot,.scene{position:relative;display:block;overflow:hidden;border-radius:18px}
.groupShot{box-shadow:0 24px 50px #001d1c38}
.groupShot svg,.scene span{position:absolute;bottom:16px;right:16px;color:white;background:#06271eb8;border:1px solid #ffffff61;backdrop-filter:blur(14px);padding:10px 16px;border-radius:32px;font-size:14px}
.groupShot svg{width:42px;height:42px;padding:11px}
.pill,.filters button,.social button,.switch button,.close{border:1px solid var(--rule);border-radius:40px;padding:12px 19px;font-size:15px}
.pill,.filters button[aria-pressed=true],.filters button:hover,.social button:hover{background:var(--green);color:white}
.hero .pill,.end .pill{background:#eff9de;color:var(--green);margin-top:18px}
.team .pill:hover{background:#f6d784;color:#123e35;transform:translateY(-2px)}
.pill svg,.tools svg{width:18px;height:18px}
.directory,.tools,.social,.filters,.sources,.switch{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.directory{justify-content:space-evenly;background:#e6f0e5;padding:12px 5%;gap:0}
.directory button{padding:13px 6px;font-weight:600}
.directory button:hover,.sources button:hover{color:#097858;text-decoration:underline;text-underline-offset:7px}
.block{width:min(88%,1320px);margin:auto;padding:clamp(65px,7vw,130px) 0}
#chapter1{grid-template-columns:1.45fr 1fr}
.poster img{border-radius:14px}
.spot{border-radius:30px;color:white;background:#083d32db;box-shadow:0 0 0 4px #ffffff50}
.tools{margin:24px 0;gap:24px}
.social{gap:7px}
.social button{padding:9px 13px;font-size:14px}
.tint{background:linear-gradient(#e3f1e9,#fafbf6)}
.question{border-top:1px solid var(--rule)}
.question button{justify-content:space-between;width:100%;padding:19px 0;font-size:18px}
.question button[aria-expanded=true]{font-weight:bold;color:#00705b}
.question button[aria-expanded=true] svg{transform:rotate(45deg)}
.question p{margin:0 0 22px}
.scene img{aspect-ratio:1.36;object-fit:cover;transition:transform .5s}
.scene:hover img{transform:scale(1.035)}
#chapter3{padding-top:20px}
.filters{gap:8px;margin-bottom:32px}
.leads{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 2.6vw;margin-bottom:clamp(60px,7vw,110px)}
.leads button{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;text-align:left;gap:12px}
.landscape{display:grid;justify-items:center;padding-top:18px;overflow:hidden;border-radius:16px 16px 0 0;background:linear-gradient(165deg,#e8f3eacc,#d2eadaeb),url('/valley.png') center 52% / cover}
.leads .portrait{width:clamp(140px,12vw,185px);border-radius:50% 50% 0 0;transition:transform .35s}
.identity{display:flex;gap:12px;align-items:center;color:#226853;font-size:14px}
.identity b{font:700 26px var(--song);color:#123f34}
.identity svg{margin-left:auto}
.introText{line-height:1.8;color:#465e55;font-size:15px}
.leads button:is(:hover,:focus-visible) .portrait{transform:scale(1.045)}
@media(max-width:950px){.leads{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){
 #chapter3 h2{font-size:clamp(21px,6.9vw,29px)}
 .leads{grid-template-columns:1fr;gap:18px}
 .leads button{display:grid;grid-template-columns:27% 1fr;gap:7px 14px;border-top:1px solid var(--rule);padding-top:18px}
 .landscape{grid-row:1/3;align-self:start;border-radius:12px;padding:0}
 .leads .portrait{width:100%;border-radius:0}
 .identity{flex-wrap:wrap;gap:5px 8px;font-size:13px}
 .identity b{font-size:21px}.identity svg{display:none}.introText{font-size:14px}
}
.roster{display:grid;grid-template-columns:repeat(4,1fr);gap:0 2vw}
.roster button{display:flex;justify-content:start;text-align:left;padding:20px 4px;border-top:1px solid var(--rule);gap:14px;font-size:14px;color:#48665d}
.roster button:hover{background:#e5f0e7;color:#064638}
.roster svg{margin-left:auto;align-self:flex-start}
.portrait{display:block;flex:none;width:clamp(70px,6.4vw,110px);border-radius:50% 50% 12px 12px;background-repeat:no-repeat;align-self:center}
.roster b{display:block;font:700 22px var(--song);color:#113b32;margin-bottom:8px}
.sources{border-top:1px solid var(--rule);padding-top:24px;font-size:14px;color:#48665d;gap:15px}
.sources button{color:#006856}
dialog{width:min(94vw,480px);border-radius:20px}
.bio{text-align:center;padding:26px}
.bio .portrait{width:132px;margin:auto}
.bio h2{margin:12px 0 2px;font-size:30px}
.bio p{text-align:left}
.bio .scene img{aspect-ratio:2.4}
.switch{justify-content:space-between;margin-top:16px}
.switch button,.close{padding:9px}
.close{position:absolute;right:14px;top:14px}
.steps a{padding:26px 0;display:grid;grid-template-columns:14% 23% 1fr auto;border-top:1px solid #ffffff47;line-height:1.8}
.steps strong{font:600 21px var(--song)}
.steps time,.end a:hover,header a:hover{color:#f4dc97}
.steps span{color:#d8ebe0}
@media(max-width:1100px){.roster{grid-template-columns:repeat(3,1fr)}}
@media(max-width:900px){
 .spread,.hero,#chapter1{grid-template-columns:1fr;gap:32px}
 .hero{padding:30px 6% 44px}.copy p{max-width:none}
 .roster{grid-template-columns:1fr 1fr}
 .steps a{grid-template-columns:auto 1fr auto;gap:12px}
 .steps span{grid-row:2;grid-column:1/4}
 .steps strong{font-size:18px}
}
@media(max-width:600px){
 header{height:76px;font-size:14px;gap:15px}header b{padding-left:15px;font-size:20px}
 .copy span{font-size:12px}.copy h2{margin-bottom:16px}
 .directory{padding:6px 2%;font-size:12px}.directory button{padding:12px 2px}
 .roster button{position:relative;flex-direction:column;justify-content:center;text-align:center;gap:10px}
 .roster svg{position:absolute;top:20px;right:7px}
 .portrait{width:96px}.filters button{padding:10px 13px;font-size:14px}
 .sources{font-size:13px}.sources button{padding:6px 0}
 .steps time{font-size:14px}.bio{padding:20px}.social button{padding:9px 10px}
 .scene span{font-size:13px;right:9px;bottom:10px}
}
@media(prefers-reduced-motion:reduce){.team *{transition:none}}
</style>
<style>
body:has(.team) .openNav{top:20px;right:5%;mix-blend-mode:normal;color:#103e34;background:#fafffbeb;border-radius:30px;box-shadow:0 4px 18px #092e2520;padding:11px 17px;gap:8px}
body:has(.team) .openNav svg{width:20px;height:20px}
</style>


