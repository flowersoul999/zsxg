<script setup lang="ts">
import {ref} from 'vue'
import {ArrowUpRight,Download,Expand} from 'lucide-vue-next'
import {show,poster} from './media'
import Archive from './Archive.vue'
const active=ref(0)
const works=[
 ['宣传海报','把竹山带进一张海报','山水和县城构成了画面的底色，队员的身影出现在河岸。点击海报可看原图，也可以通过四个平台的二维码关注实践团。'],
 ['互动科普','从一块原石到一件作品','我们把原石观察、矿物形成和加工对比做成可操作的科普展项。转动模型、拖动滑块，再用三道题检验自己的观察。'],
 ['选题文章','为什么从一块绿松石出发？','从工匠手中的第一刀到游客带走的一件作品，这篇选题文章介绍了团队想在竹山弄清楚的几个问题。']
]
const article='选题手记｜为什么从一块绿松石出发.txt'
const files=import.meta.glob('../资料/成果/*.{txt,pdf,PDF,mp4,MP4,jpg,JPG,jpeg,JPEG,png,PNG,webp}')
</script>
<template>
<section class="portfolio">
<div class="head"><h2>{{$route.path==='/' ? '实践成果' : '作品与资料'}}</h2><RouterLink v-if="$route.path==='/'" to="/results">全部成果与问卷调研 <ArrowUpRight :size="18"/></RouterLink></div>
<Archive v-if="Object.keys(files).length" folder="成果"/>
<div class="switcher">
<button v-for="([name],i) in works" :key="name" :aria-pressed="active===i" @click="active=i">{{name}}</button>
</div>
<div class="featured" :key="active">
<button class="piece" v-if="active===0" @click="show('poster')"><img loading="lazy" :src="poster" alt="放大琢石寻光宣传海报"></button>
<RouterLink class="piece" v-else :to="active===1?'/culture':{path:'/chronicles',query:{read:article}}"><img :src="active===1?'mineral.png':'team-summer.png'" :alt="works[active][1]"></RouterLink>
<div><h3>{{works[active][1]}}</h3><p>{{works[active][2]}}</p>
<div class="access" v-if="active===0"><button @click="show('poster')"><Expand :size="17"/>预览海报</button><a :href="poster" download="琢石寻光宣传海报.jpg"><Download :size="17"/>下载原图</a></div>
<div class="access" v-if="active===1"><RouterLink to="/culture">进入展项 ↗</RouterLink><RouterLink to="/culture?view=4">知识问答 ↗</RouterLink></div>
<div class="access" v-if="active===2"><RouterLink :to="{path:'/chronicles',query:{read:article}}">阅读全文 ↗</RouterLink></div>
</div></div>
</section>
</template>
<style scoped>
.portfolio{padding-block:clamp(36px,5vw,88px)}
.head,.access,.switcher{display:flex;align-items:center;gap:24px;flex-wrap:wrap}
.head{justify-content:space-between}
.head a{font-size:15px}
.switcher{margin:32px 0;border-bottom:1px solid #c5d8ce;gap:5vw}
.switcher button{padding-bottom:14px;border-bottom:3px solid transparent;color:#48645e}
.switcher [aria-pressed=true]{border-color:#087c65;color:#006952;font-weight:bold}
.featured{display:grid;grid-template-columns:1.18fr 1fr;gap:6vw;align-items:center}
.piece img{width:100%;aspect-ratio:1.5;object-fit:cover}
.featured h3{font:700 clamp(24px,2.2vw,42px)/1.5 var(--song)}
.featured p{margin:18px 0 32px;font-size:17px;line-height:2;color:#455c54}
.access>*{border-bottom:1px solid;padding-bottom:7px}
@media(max-width:760px){.featured{grid-template-columns:1fr}.head{gap:10px}.switcher{margin:24px 0;gap:7vw;font-size:15px}}
</style>


