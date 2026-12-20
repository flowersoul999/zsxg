<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {ArrowLeft,ArrowUpRight,ArrowRight,Download,Expand,QrCode,Play,X} from 'lucide-vue-next'
import Album from '../Album.vue'
import {poster,posterCard,channels,positions,show,posterMeta} from '../media'
import {accounts,coverage,reports} from '../press'
import {film,shot} from '../homeData'

const base=import.meta.env.BASE_URL
const route=useRoute()
const active=ref(0)
const video={title:'琢石问道，青春践知',duration:'03:45',id:'7682366854074414504',link:'https://v.douyin.com/6wQoNmnPGEc/'}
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
const outlet=ref('全部')
const outlets=computed(()=>['全部',...new Set(reports.map(r=>r.outlet))])
const shownReports=computed(()=>outlet.value==='全部'?reports:reports.filter(r=>r.outlet===outlet.value))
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
            <dt>{{label}}</dt><dd>{{value}}<span>{{unit}}</span></dd>
          </div>
        </dl>
        <p v-else>用手机 QQ 扫描团队二维码，查看空间动态。</p>
        <button class="solid" @click="show('qr',qr)"><QrCode :size="18"/>查看{{account.label}}二维码</button>
        <RouterLink v-if="account.channel==='公众号'" class="more" to="/chronicles?view=posts">阅读推文 <ArrowUpRight :size="16"/></RouterLink>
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
  <dialog class="cinema" ref="player" :aria-label="video.title" @close="playing=false" @click.self="player?.close()">
    <div><b>{{video.title}}</b><button aria-label="关闭视频" autofocus @click="player?.close()"><X/></button></div>
    <section v-if="playing" ref="stage" class="screen">
      <iframe :style="{width:frameWidth+'px',transform:'scale('+screenWidth/frameWidth+')'}"
        :title="video.title" :src="'https://open.douyin.com/player/video?vid='+video.id+'&autoplay=1'"
        allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>
    </section>
    <div><span>抖音 · {{video.duration}}</span><a :href="video.link" target="_blank" rel="noopener noreferrer" @click="player?.close()">在抖音打开 <ArrowUpRight :size="16"/></a></div>
  </dialog>
  <section id="press">
    <div class="pageWidth band">
      <div><h2>媒体报道</h2><p>中青网、中国报道、湖北日报等平台刊发了团队的实践稿件。</p></div>
      <dl><div v-for="[value,unit,label] in coverage" :key="label">
        <dt>{{label}}</dt><dd>{{value}}<span>{{unit}}</span></dd>
      </div></dl>
    </div>
  </section>
  <div class="pageWidth"><div v-if="reports.length">
<div class="chips"><button v-for="o in outlets" :key="o" :aria-pressed="outlet===o" @click="outlet=o">{{o}}</button></div>
<ul class="reports">
<li v-for="r in shownReports" :key="r.url">
<div class="repHead"><b>{{r.outlet}}</b><time>{{r.date}}</time><span class="rel" :class="{rep:r.kind==='转载'}">{{r.kind}}</span></div>
<h3><a :href="r.url" target="_blank" rel="noopener">{{r.title}} <ArrowUpRight :size="16"/></a></h3>
<p>{{r.summary}}</p>
<small v-if="r.kind==='转载'&&r.origin">转载自 {{r.origin}}</small>
<button v-if="r.screenshot" class="shotBtn" @click="show('image',0,r.screenshot,r.title)"><img :src="r.screenshot" :alt="r.title+'报道截图'" loading="lazy">查看截图</button>
</li>
</ul>
</div>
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
