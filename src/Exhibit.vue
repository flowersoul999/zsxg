<script setup lang="ts">
import {ref} from 'vue'
import {useRoute} from 'vue-router'
import Archive from './Archive.vue'
import {poster,positions,channels,show} from './media'
import {Download,Scan} from 'lucide-vue-next'
import Culture from './Culture.vue'
import Works from './Works.vue'
import Field from './Field.vue'
import Album from './Album.vue'
import {pages} from './router'
const route=useRoute()
</script>
<template>
<div class="banner"><div class="wrap"><RouterLink to="/" aria-label="返回封面">琢石寻光</RouterLink><h1>{{route.name}}</h1></div></div>
<div class="wrap body">
<Culture v-if="route.path==='/culture'"/>
<Works v-if="route.path==='/results'"/>
<Field v-if="route.path==='/results'"/>
<Album v-if="route.path==='/voice'"/>
<template v-if="route.path==='/voice'"><div class="split">
<div class="poster"><RouterLink class="spot ore" to="/culture">＋ 原石</RouterLink><RouterLink class="spot town" to="/chronicles">＋ 足迹</RouterLink>
<button class="full" @click="show('poster')"><img :src="poster" alt="放大琢石寻光宣传海报"></button>
<button v-for="(name,i) in channels" :key="name" class="hot" :style="{left:positions[i]+'%'}" :aria-label="'放大'+name+'二维码'" @click="show('qr',i)"/>
</div>
<div>
<template v-if="route.path==='/voice'"><h2>关注我们的实践动态</h2><p>点击海报上的二维码或选择下方平台，即可放大查看。</p><div class="tabs"><button v-for="(name,i) in channels" :key="name" @click="show('qr',i)">{{name}}</button></div></template>
<div class="actions"><button @click="show('poster')"><Scan :size="18"/>放大海报</button><a :href="poster" download="琢石寻光.jpg"><Download :size="18"/>下载原图</a></div>
</div></div>
<Archive folder="影像"/>
</template><div class="turn"><RouterLink v-for="([url,title],i) in pages" v-show="i===(pages.findIndex(p=>p[1]===route.name)+1)%6" :to="'/'+url">{{i===0?'返回首页':'继续浏览　'+title}} →</RouterLink></div></div>
</template>






