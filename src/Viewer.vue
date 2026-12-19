<script setup lang="ts">
import {ref,watch} from 'vue'
import {X,Download} from 'lucide-vue-next'
import {poster,channels,positions,view,show} from './media'
const dialog=ref<HTMLDialogElement>()
watch(()=>view.mode,m=>{if(m)dialog.value?.showModal();else dialog.value?.close()},{flush:'post'})
</script>
<template>
<dialog ref="dialog" aria-label="图片预览" @close="view.mode=''" @click.self="view.mode=''">
<section v-if="view.mode"><div class="bar"><b>{{view.mode==='qr'?'关注琢石寻光':view.title||'团队宣传海报'}}</b>
<button aria-label="关闭" @click="view.mode=''"><X/></button></div>
<div v-if="view.mode==='qr'" class="qr">
<div class="crop"><img :src="poster" :alt="channels[view.index]+'二维码'" :style="{left:-positions[view.index]*10+'%'}"></div>
<div class="tabs"><button v-for="(name,i) in channels" :key="name" :class="{chosen:i===view.index}" @click="view.index=i">{{name}}</button></div>
<p>使用{{view.index===3?'微信':channels[view.index]}}扫一扫，或保存海报后识别</p></div>
<img v-else class="big" :src="view.url||poster" :alt="view.title||'琢石寻光宣传海报'">
<div class="bar"><button v-if="view.mode==='poster'" @click="show('qr',3)">放大二维码</button>
<a :href="view.url||poster" download><Download :size="16"/>保存原图</a></div>
</section></dialog>
</template>
