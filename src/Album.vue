<script setup lang="ts">
import {ref} from 'vue'
import {photos} from './homeData'
const pics=photos.map(p=>[p.title,p.src])
const box=ref<HTMLDialogElement>(),idx=ref(0)
let x=0
function step(n:number){idx.value=(idx.value+n+pics.length)%pics.length}
</script>
<template>
<h2>影像相册</h2>
<div class="gallery"><button v-for="([name,url],i) in pics" @click="idx=i;box?.showModal()"><img :src="url" :alt="name" loading="lazy">{{name}}</button></div>
<dialog class="cinema" ref="box" @keydown.left="step(-1)" @keydown.right="step(1)" @touchstart="x=$event.touches[0].clientX" @touchend="Math.abs(x-$event.changedTouches[0].clientX)>45&&step(x>$event.changedTouches[0].clientX?1:-1)">
<div class="bar"><span>{{idx+1}} / {{pics.length}}　{{pics[idx][0]}}</span><button @click="box?.close()">关闭 ×</button></div>
<img :src="pics[idx][1]" :alt="pics[idx][0]"><div class="bar"><button @click="step(-1)">← 上一张</button><button @click="step(1)">下一张 →</button></div></dialog>
</template>

