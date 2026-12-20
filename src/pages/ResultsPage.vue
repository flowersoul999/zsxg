<script setup lang="ts">
import {computed, ref} from 'vue'
import {ArrowLeft, ArrowRight, ArrowUpRight, Award, Download, Expand, FileText} from 'lucide-vue-next'
import {honors, metrics, sections, stories} from '../results'
import {read, shot} from '../homeData'
import {show, poster} from '../media'

const base = import.meta.env.BASE_URL
const selection = ref(0)
const certificates = honors.filter(item => item.image)
const mentions = honors.filter(item => !item.image)
const honor = computed(() => certificates[selection.value])
const certificate = computed(() => honor.value ? base+'honors/'+honor.value.image+'.jpg' : '')
function enlarge() {
  if(certificate.value)show('image', 0, certificate.value, honor.value.title+' · '+honor.value.recipient)
}
</script>

<template>
<div class="harvest" id="overview">
  <header class="sheet">
    <RouterLink to="/"><ArrowLeft :size="17"/>返回首页</RouterLink>
    <b>琢石寻光</b>
    <nav aria-label="成果目录">
      <RouterLink v-for="[id,label] in sections.slice(1)" :key="id" :to="{query:{view:id}}"
        :class="{chosen:$route.query.view===id}">{{label}}</RouterLink>
    </nav>
  </header>

  <div class="cover sheet">
    <div>
      <small>湖北 · 竹山　 /　 2026 暑期社会实践</small>
      <h1>寻光硕果</h1>
      <p>一块绿松石，如何连接手艺人、商户与家乡？<br>从雕刻台到街巷，我们把答案写进调研报告。</p>
      <RouterLink class="jump" to="/results?view=honors">查看获奖荣誉 <ArrowRight :size="17"/></RouterLink>
    </div>
    <img :src="base+'journal-art/carving.webp'" alt="水彩画中的手艺人正在雕琢绿松石">
  </div>
  <dl class="sheet counts">
    <div v-for="[number,unit,label] in metrics" :key="label">
      <dt>{{label}}</dt><dd>{{number}}<span>{{unit}}</span></dd>
    </div>
  </dl>

  <section id="honors">
    <div class="sheet showcase">
      <div>
        <h2><Award :size="33"/>获奖荣誉</h2>
        <p>团队入选南风窗「调研中国」全国百强，并在「百人领雁」专项社会实践中获得多项荣誉。<span v-for="item in mentions" :key="item.title">{{item.recipient}}获评「{{item.title}}」。</span></p>
        <div v-if="certificates.length" class="awards">
          <button v-for="(item,i) in certificates" :key="item.title" :aria-pressed="selection===i" @click="selection=i">
            <span>{{item.title}}<em>{{item.recipient}}</em></span><ArrowRight :size="19"/>
          </button>
        </div>
      </div>
      <figure v-if="certificate" aria-live="polite">
        <button class="frame" @click="enlarge" :aria-label="'放大'+honor.title+'证书'">
          <img :key="certificate" :src="certificate" :alt="honor.title+'证书'">
          <span><Expand :size="15"/>放大</span>
        </button>
        <figcaption>{{honor.event}}</figcaption>
      </figure>
    </div>
  </section>

  <section id="research" class="sheet space">
    <small>「百人领雁」优秀社会实践调研奖</small>
    <h2>调研成果</h2>
    <p>我们把问卷与访谈放在一起分析，发现不少人对绿松石有兴趣，却很少有机会了解一件作品背后的手艺与故事。怎样让公众接触到这些故事，成为调研报告关注的重点。</p>
    <div class="triptych">
      <RouterLink v-for="story in stories" :key="story.photo" :to="read(story.post)">
        <img loading="lazy" :src="shot(story.photo)" :alt="story.title">
        <h3>{{story.title}}</h3><p>{{story.text}}</p><strong>阅读现场记录 <ArrowUpRight :size="16"/></strong>
      </RouterLink>
    </div>
  </section>

  <section id="contribution" class="sheet space pair">
    <img :src="base+'journal-art/classroom.webp'" alt="绿松石文化课堂插画" loading="lazy">
    <div><h2>社会贡献</h2>
      <h3>把松石故事带进暑期课堂</h3>
      <p>在十堰市档案馆暑期托管班，我们和青春火支教服务团一起，从竹山传说讲到古埃及的饰物和玛雅的镶嵌工艺。</p>
      <RouterLink :to="read(7)">走进课堂 <ArrowUpRight :size="16"/></RouterLink>
      <h3>参与整理《绿松石宝典》</h3>
      <p>团队协助专家顾问徐平老师整理撰写《绿松石宝典》，与非遗传承人瞿光玉老师保持长期联系，也与绿松石产业学院建立了联系。</p>
    </div>
  </section>

  <section class="sheet space library" id="files">
    <h2>文件资料</h2>
    <div>
      <RouterLink :to="{path:'/chronicles',query:{read:'选题手记｜为什么从一块绿松石出发.txt'}}"><FileText/>选题手记 · 为什么从一块绿松石出发<ArrowUpRight/></RouterLink>
      <RouterLink :to="{path:'/chronicles',query:{read:'实地调研｜7月15日，双线走访与博物馆研学.txt'}}"><FileText/>实地调研 · 双线走访与博物馆研学<ArrowUpRight/></RouterLink>
      <RouterLink to="/chronicles?view=posts"><FileText/>团队原创推文合集<ArrowUpRight/></RouterLink>
      <a :href="poster" download="琢石寻光宣传海报.jpg"><Download/>下载团队宣传海报 · JPG<ArrowRight/></a>
    </div>
  </section>
  <footer id="growth" class="sheet space pair">
    <div><h2>总结成长</h2>
      <p>起初，我们想知道一块好松石该怎么看。后来，在雕刻台旁、在商铺里，我们开始追问，谁在教下一代读懂这些纹理？</p>
      <p>这次问卷主要覆盖校园和十堰城区。下一步，我们希望多听听竹山本地从业者的声音，把调研发现带回走访过的店铺和工作室。</p>
      <RouterLink class="jump" to="/chronicles">回看琢石纪事 <ArrowRight :size="17"/></RouterLink>
    </div>
    <img :src="base+'journal-art/homeward.webp'" alt="归途中的竹山山景" loading="lazy">
  </footer>
</div>
</template>

<style scoped src="./results.css"></style>
<style>
body:has(.harvest) .openNav{top:18px;right:4%;mix-blend-mode:normal;color:white;background:#104d44;border-radius:30px;padding:10px 17px;gap:8px}
body:has(.harvest) .openNav svg{width:18px;height:18px}
</style>
