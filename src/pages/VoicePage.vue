<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {ArrowLeft,ArrowUpRight,ArrowRight,Download,Expand,QrCode,Play,X,ChevronDown,Search} from 'lucide-vue-next'
import Album from '../Album.vue'
import {poster,posterCard,channels,positions,show,posterMeta} from '../media'
import {accounts,coverage,reports} from '../press'
import featuredPress from '../featuredPress.json'
import {film,shot} from '../homeData'

const base=import.meta.env.BASE_URL
const route=useRoute()
const active=ref(0)
// 作品墙数据取自抖音主页截图（public/douyin-works.png）；仅主推片有可播放的 video id，其余引流至主页。
const video={title:'琢石问道，青春践知',duration:'03:45',id:'7682366854074414504',link:'https://v.douyin.com/6wQoNmnPGEc/'}
const channelLink='https://v.douyin.com/06sRGucE48o/'
// 各平台最近内容预览，标题取自投稿统计表与推文清单，链接指向站内对应内容或平台主页。
const latest:Record<string,{title:string;to?:string;href?:string}>={
  '小红书':{title:'大学生钻进山里只为一颗会发光的石头',href:'http://xhslink.com/o/AWCMnek355Q'},
  '抖音':{title:'琢石问道，青春践知 · 03:45',to:'/voice?view=videos'},
  '公众号':{title:'以石为媒，共探非遗文创融合发展之道',to:'/chronicles?view=posts&read=AEldpBePB5NmFRK3z9nQuQ'},
  'QQ':{title:'盛夏已至，青春正燃 · 回到出发那天',to:'/voice?view=album'}
}
// 其余四部只有主页入口，配图使用本次实践的现场照片。
const works=[
 {title:'琢石问道，寻光前行',caption:'调研中国青年在场',duration:'00:30',photo:'9-0'},
 {title:'竹山松石的千年风华',caption:'琢石问道，寻光前行',duration:'03:08',photo:'9-1'},
 {title:'我们一同寻光',caption:'用脚步丈量竹山',duration:'00:29',photo:'6-7'},
 {title:'专家座谈与项目研讨',caption:'琢石寻光暑期社会实践团',duration:'01:42',photo:'5-1'}
]
const player=ref<HTMLDialogElement>()
const playing=ref(false)
// 抖音在窄视口下会改用竖屏布局，保持内嵌视口为宽屏，再等比适配弹窗。
const screenWidth=ref(960)
const frameWidth=computed(()=>Math.max(960,screenWidth.value))
const stage=ref<HTMLElement>()
watch(stage,(el,_,cleanup)=>{
  if(!el)return
  const observer=new ResizeObserver(([entry])=>{screenWidth.value=entry.contentRect.width})
  observer.observe(el)
  cleanup(()=>observer.disconnect())
})
function play(){
  player.value?.showModal()
  playing.value=true
}
watch(()=>route.query.view,()=>player.value?.close())
const account=computed(()=>accounts[active.value])
const qr=computed(()=>channels.indexOf(account.value.channel))
const latestPost=computed(()=>latest[account.value.channel])
const ownReports=reports.filter(r=>r.kind==='原创')
const outlets=['中青网','中国报道','中华网','湖北日报']
const selectedOutlet=ref('')
const allFeatured=ref(false)
// 每家优先展示一篇，再按发布日期列出其余报道。
const leads=outlets.flatMap(name=>featuredPress.filter(r=>r.outlet===name).slice(0,1))
const highlights=computed(()=>{
  if(selectedOutlet.value)return featuredPress.filter(r=>r.outlet===selectedOutlet.value)
  return allFeatured.value?[...leads,...featuredPress.filter(r=>!leads.includes(r))]:leads
})
const synd=reports.find(r=>r.kind==='转载')
const sites=synd?.links??[]
const expanded=ref(false)
const query=ref('')
const matches=computed(()=>sites.filter(site=>site.name.toLowerCase().includes(query.value.trim().toLowerCase())))
function closeList(){
  const control=document.querySelector<HTMLButtonElement>('.linkToggle')
  control?.focus({preventScroll:true})
  control?.scrollIntoView({block:'center'})
}
function outletColor(name:string){return accounts.find(a=>a.channel===name)?.color??'#104d44'}
function shortDate(s?:string){const p=(s??'').split('-');return p.length===3?p[1].padStart(2,'0')+'.'+p[2].padStart(2,'0'):(s??'')}
</script>
<template>
<div class="voicePage">
  <header class="pageWidth">
    <RouterLink to="/"><ArrowLeft :size="17"/>返回首页</RouterLink>
    <b>琢石寻光</b>
    <nav aria-label="传音栏目">
      <RouterLink to="/voice">官方账号</RouterLink>
      <RouterLink to="/voice?view=videos">抖音作品</RouterLink>
      <RouterLink to="/voice?view=press">媒体报道</RouterLink>
      <RouterLink to="/voice?view=album">影像相册</RouterLink>
      <RouterLink to="/voice?view=poster">宣传海报</RouterLink>
    </nav>
  </header>
  <section class="pageWidth lead" id="accounts" :style="{'--accent':account.color}">
    <div>
      <small>湖北 · 竹山　 /　 2026 暑期社会实践</small>
      <h1>山海传音</h1>
      <div class="channelTabs" role="group" aria-label="选择平台">
        <button v-for="(a,i) in accounts" :key="a.channel" :aria-pressed="active===i"
          :style="{'--inkColor':a.color}" @click="active=i">{{a.label}}</button>
      </div>
      <div id="stats" aria-live="polite">
        <p>{{account.description}}</p>
        <dl v-if="account.metrics.length">
          <div v-for="[label,value,unit] in account.metrics" :key="label">
            <dt>{{label}}</dt><dd>{{value}}<span v-if="unit">{{unit}}</span></dd>
          </div>
        </dl>
        <p v-else>用手机 QQ 扫描团队二维码，查看空间动态。</p>
        <button class="solid" @click="show('qr',qr)"><QrCode :size="18"/>查看{{account.label}}二维码</button>
        <RouterLink v-if="account.channel==='公众号'" class="more" to="/chronicles?view=posts">阅读推文 <ArrowUpRight :size="16"/></RouterLink>
        <div v-if="latestPost" class="latest">
          <small>最近内容</small>
          <a v-if="latestPost.href" :href="latestPost.href" target="_blank" rel="noopener">{{latestPost.title}} <ArrowUpRight :size="15"/></a>
          <RouterLink v-else :to="latestPost.to!">{{latestPost.title}} <ArrowUpRight :size="15"/></RouterLink>
        </div>
      </div>
    </div>
    <div class="scene">
      <img class="land" :src="base+'journal-art/homeward.webp'" alt="">
      <button class="phone" @click="show('qr',qr)" :aria-label="'放大'+account.label+'二维码'">
        <img class="snapshot" :src="shot(account.photo,640)" :alt="account.caption">
        <b>{{account.name}}</b><span>{{account.handle}}</span>
        <span class="crop"><img :src="poster" :alt="account.label+'二维码'" :style="{left:-positions[qr]*10+'%'}"></span>
        <span>扫码关注 · {{account.label}}</span>
      </button>
    </div>
  </section>
  <section id="videos" class="pageWidth films" aria-labelledby="films-title">
    <img :src="shot('2-2')" alt="实践团在工作室观摩绿松石雕刻" loading="lazy">
    <div class="filmCopy">
      <h2 id="films-title">抖音作品　 /　 调研中国 · 青年观察日记</h2>
      <h3>{{video.title}}</h3>
      <button class="reel" :aria-label="'播放'+video.title" @click="play">
        <span class="playIcon"><Play fill="currentColor" :size="19"/></span>
        播放影片 <span>{{video.duration}}</span>
      </button>
    </div>
  </section>
  <section class="pageWidth works" aria-labelledby="works-title">
    <div class="worksHead">
      <h2 id="works-title">更多影像</h2>
      <a :href="channelLink" target="_blank" rel="noopener">在抖音查看全部 <ArrowUpRight :size="16"/></a>
    </div>
    <ul class="workGrid">
      <li v-for="w in works" :key="w.title">
        <button @click="show('image',0,base+'field/'+w.photo+'.jpg',w.title)" :aria-label="'放大现场照片 · '+w.title">
          <img :src="shot(w.photo,640)" alt="" loading="lazy">
          <Expand :size="17"/><span>{{w.duration}}</span>
        </button>
        <h3>{{w.title}}</h3>
        <p>{{w.caption}}</p>
      </li>
    </ul>
  </section>
  <dialog class="cinema" ref="player" :aria-label="video.title" @close="playing=false" @click.self="player?.close()">
    <div><b>{{video.title}}</b><button aria-label="关闭视频" autofocus @click="player?.close()"><X/></button></div>
    <section v-if="playing" ref="stage" class="screen">
      <iframe :style="{width:frameWidth+'px',transform:'scale('+screenWidth/frameWidth+')'}"
        :title="video.title" :src="'https://open.douyin.com/player/video?vid='+video.id+'&autoplay=1'"
        allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>
    </section>
    <div><span>抖音 · {{video.duration}}</span><a :href="video.link" target="_blank" rel="noopener noreferrer" @click="player?.close()">在抖音打开 <ArrowUpRight :size="16"/></a></div>
  </dialog>
  <section id="press" aria-labelledby="press-title">
    <div class="pageWidth">
      <div class="band">
        <div><h2 id="press-title">媒体报道</h2><small>据团队 12 月 19 日汇报稿</small></div>
        <dl><div v-for="[value,unit,label] in coverage" :key="label">
          <dt>{{label}}</dt><dd>{{value}}<span v-if="unit">{{unit}}</span></dd>
        </div></dl>
      </div>
      <section class="featuredNews" aria-labelledby="news-title">
        <div class="newsHeading">
          <h3 id="news-title">重点媒体报道</h3>
          <div role="group" aria-label="筛选重点媒体">
            <button v-for="name in ['',...outlets]" :key="name" :aria-pressed="selectedOutlet===name"
              @click="selectedOutlet=name;allFeatured=false">{{name||'综合'}}</button>
          </div>
        </div>
        <div id="newsItems" aria-live="polite">
          <a v-for="item in highlights" :key="item.url" :href="item.url" target="_blank" rel="noopener noreferrer">
            <b>{{item.outlet}}</b><time :datetime="item.date">{{item.date}}</time>
            <span>{{item.title}}</span><ArrowUpRight :size="18"/>
          </a>
        </div>
        <button v-if="!selectedOutlet" class="newsToggle" :aria-expanded="allFeatured" aria-controls="newsItems" @click="allFeatured=!allFeatured">
          {{allFeatured?'收起报道':'查看全部 '+featuredPress.length+' 篇报道'}} <ChevronDown :size="16"/>
        </button>
      </section>
      <div class="pressSpread">
        <div v-if="synd" class="story">
          <h3>媒体转载</h3>
          <a :href="synd.url" target="_blank" rel="noopener"><span>{{synd.title}}</span><ArrowUpRight :size="21"/></a>
          <p>{{synd.date}}　·　郑博文、孙琳敏</p>
          <button class="linkToggle" :aria-expanded="expanded" aria-controls="siteList" @click="expanded=!expanded">
            {{expanded?'收起转载名单':'查看 '+sites.length+' 家转载网站'}} <ChevronDown :size="18"/>
          </button>
        </div>
        <div class="originals">
          <h3>团队原创</h3>
          <a v-for="r in ownReports" :key="r.url" :href="r.url" target="_blank" rel="noopener">
            <b :style="{color:outletColor(r.outlet)}">{{r.outlet}}</b>
            <span>{{r.title}}</span><time :title="r.date">{{shortDate(r.date)}}</time><ArrowUpRight :size="16"/>
          </a>
        </div>
      </div>
      <div v-show="expanded" id="siteList">
        <div class="siteTools">
          <label><Search :size="17"/><input v-model="query" type="search" aria-label="搜索转载网站" placeholder="搜索网站名称"></label>
          <span role="status">{{matches.length}} / {{sites.length}} 家</span>
        </div>
        <div class="siteGrid">
          <a v-for="link in matches" :key="link.url" :href="link.url" target="_blank" rel="noopener">{{link.name}}<ArrowUpRight :size="14"/></a>
        </div>
        <p v-if="!matches.length">没有找到匹配的网站。<button @click="query=''">清空搜索</button></p>
        <button v-else class="fold" @click="expanded=false;query='';closeList()">收起名单 ↑</button>
      </div>
    </div>
  </section>
  <div class="pageWidth">
    <section id="album">
      <video v-if="film" :src="film" controls playsinline preload="metadata"/>
      <Album/>
    </section>
    <section id="poster" class="lead">
      <div>
        <small>{{posterMeta.date}}</small><h2>宣传海报</h2>
        <p>{{posterMeta.title}}</p>
        <button class="solid" @click="show('poster')"><Expand :size="16"/>放大海报</button>
        <a class="more" :href="poster" download="琢石寻光宣传海报.jpg"><Download :size="16"/>下载原图</a>
      </div>
      <div class="poster">
        <button class="full" aria-label="查看宣传海报" @click="show('poster')"><img :src="posterCard" loading="lazy" alt="琢石寻光宣传海报"></button>
        <button v-for="(name,i) in channels" :key="name" class="hot" :style="{left:positions[i]+'%'}" :aria-label="'放大'+name+'二维码'" @click="show('qr',i)"/>
      </div>
    </section>
    <footer><RouterLink to="/chronicles">继续阅读琢石纪事 <ArrowRight :size="17"/></RouterLink></footer>
  </div>
</div>
</template>
<style scoped src="./voice.css"></style>
<style>
body:has(.voicePage) .openNav{top:18px;right:4%;mix-blend-mode:normal;color:white;background:#104d44;border-radius:30px;padding:10px 17px;gap:8px}
body:has(.voicePage) .openNav svg{width:18px;height:18px}
</style>
