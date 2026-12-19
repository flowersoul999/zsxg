<script setup lang="ts">
import {ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {pages} from './router'
import {Stamp,X} from 'lucide-vue-next'
const route=useRoute(),book=ref<HTMLDialogElement>(),seen=ref<string[]>([])
try{seen.value=JSON.parse(localStorage.getItem('zs-stamps')||'[]')}catch{}
watch(()=>route.path,path=>{
 if(path!=='/'&&!seen.value.includes(path)){seen.value.push(path);try{localStorage.setItem('zs-stamps',JSON.stringify(seen.value))}catch{}}
 book.value?.close()
},{immediate:true})
const pull=ref(0),torn=ref(false)
let origin=0
function grab(e:PointerEvent){
 origin=e.clientX
 ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function tug(e:PointerEvent){
 if((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId))pull.value=Math.min(Math.max(0,e.clientX-origin),65)
}
function tear(){if(pull.value>32)torn.value=true;pull.value=0}
function save(){
 const c=document.createElement('canvas');c.width=1120;c.height=520
 const ctx=c.getContext('2d')!
 ctx.fillStyle='#082e2e';ctx.fillRect(0,0,1120,520);ctx.fillStyle='#eee9da';ctx.font='bold 88px SimSun';ctx.fillText('琢石寻光  /  竹山',60,150)
 ctx.font='32px SimSun';ctx.fillText('2026 暑期社会实践     ·     湖北汽车工业学院     ·     参观纪念票',60,245)
 ctx.fillStyle='#83eee0';pages.slice(1).forEach(([,n],i)=>ctx.fillText('✦ '+n,60+i*206,410))
 const a=document.createElement('a');a.download='寻光印记.png';a.href=c.toDataURL();a.click()
}
</script>
<template><button class="stamps" @click="book?.showModal()"><Stamp :size="18"/>寻光印记<span class="dots" aria-hidden="true"><i v-for="n in 5" :key="n" :class="{off:n>seen.length}"></i></span><b>{{seen.length}}/5</b></button>
<dialog ref="book"><section class="passport"><div class="bar"><h2>寻光印记</h2><button @click="book?.close()"><X/></button></div>
<p>翻阅五个专题，集齐印记后领取纪念票。</p>
<RouterLink v-for="[url,title] in pages.slice(1)" :key="url" :to="'/'+url" @click="book?.close()" :class="{marked:seen.includes('/'+url)}">{{title}}</RouterLink>
<div v-if="seen.length===5" class="ticket"><div>竹山　✳　寻光纪念票<br><small>{{torn?'已取票 · 2026 夏':'向右拖动票根，或点击取票'}}</small></div>
<button v-if="!torn" aria-label="撕下票根" :style="{transform:'translateX('+pull+'px) rotate('+pull/5+'deg)'}" @pointerdown="grab" @pointermove="tug" @pointerup="tear" @pointercancel="pull=0" @click="!pull && (torn=true)">票根 →</button><button v-else @click="torn=false">复原</button></div>
<button v-if="seen.length===5" class="primary" @click="save">下载纪念票</button></section></dialog></template>


