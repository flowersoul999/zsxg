<script setup lang="ts">
import {computed,ref,onUnmounted} from 'vue'
import {ChevronLeft,ChevronRight,Play,Pause,Expand,X} from 'lucide-vue-next'
import {photos,film} from './homeData'
defineProps<{compact?:boolean}>()
const idx=ref(0),playing=ref(false),box=ref<HTMLDialogElement>(),strip=ref<HTMLElement>()
const photo=computed(()=>photos[idx.value])
let timer=0,start=0
function pause(){window.clearInterval(timer);playing.value=false}
function step(n:number){idx.value=(idx.value+n+photos.length)%photos.length}
function toggle(){if(playing.value)pause();else{playing.value=true;timer=window.setInterval(()=>step(1),3500)}}
function open(i:number){pause();idx.value=i;box.value?.showModal()}
function swipe(e:PointerEvent){const dx=e.clientX-start;if(Math.abs(dx)>36)step(dx>0?-1:1);else open(idx.value)}
let left=0,origin=0,dragged=false
function begin(e:PointerEvent){origin=e.clientX;left=strip.value!.scrollLeft;dragged=false}
function drag(e:PointerEvent){
 if(!e.buttons||e.pointerType!=='mouse'||Math.abs(e.clientX-origin)<5)return
 dragged=true;strip.value!.setPointerCapture(e.pointerId);strip.value!.scrollLeft=left+origin-e.clientX
}
onUnmounted(pause)
</script>
<template>
<div class="photoSet" :class="{compact}">
<video v-if="!compact&&film" controls :src="film" preload="metadata" playsinline/>
<div v-else class="stage">
<button class="shot" :aria-label="'放大'+photo.title" @pointerdown="start=$event.clientX;($event.currentTarget as HTMLElement).setPointerCapture($event.pointerId)" @pointerup="swipe" @click="!$event.detail&&open(idx)"><span class="backdrop" :style="{backgroundImage:'url('+(photo.preview||photo.src)+')'}" aria-hidden="true"/><img draggable="false" :src="photo.web||photo.src" :srcset="photo.set" :sizes="compact?'(max-width:970px) 89vw, 620px':'(max-width:700px) 92vw, 1180px'" :alt="photo.title" loading="lazy" decoding="async"><Expand/></button>
<div class="controls"><span>{{photo.title}}</span>
<button v-if="!compact" @click="toggle" :aria-label="playing?'暂停':'播放照片集'"><Pause v-if="playing"/><Play v-else/></button>
<button aria-label="上一张" @click="step(-1)"><ChevronLeft/></button>{{idx+1}} / {{photos.length}}<button aria-label="下一张" @click="step(1)"><ChevronRight/></button></div>
</div>
<div v-if="!compact" class="stripPhotos" ref="strip" @pointerdown="begin" @pointermove="drag">
<button v-for="(p,i) in photos" :key="p.src" @click="(!dragged||!$event.detail)&&open(i)"><img :src="p.thumb||p.src" :alt="p.title" draggable="false" loading="lazy" decoding="async"></button></div>
<dialog ref="box" class="cinema" @keydown.left="step(-1)" @keydown.right="step(1)" @touchstart="start=$event.touches[0].clientX" @touchend="Math.abs(start-$event.changedTouches[0].clientX)>40&&step(start>$event.changedTouches[0].clientX?1:-1)">
<div class="bar">{{photo.title}}<button aria-label="关闭相册" @click="box?.close()"><X/></button></div><img :src="photo.src" :alt="photo.title" loading="lazy" decoding="async">
<div class="bar"><button @click="step(-1)">← 上一张</button>{{idx+1}} / {{photos.length}}<button @click="step(1)">下一张 →</button></div>
</dialog>
</div>
</template>
<style scoped>
.photoSet{min-width:0}
.shot{width:100%;position:relative;cursor:grab;touch-action:pan-y}
.shot img{position:relative;width:100%;height:min(52vh,550px);object-fit:contain;background:#102b26;user-select:none}
.shot .backdrop{display:none}
.photoSet:not(.compact) .shot .backdrop{display:block;position:absolute;inset:0;background-size:cover;background-position:center;filter:brightness(.55) saturate(1.06);transform:scale(1.12)}
.photoSet:not(.compact) .shot img{background:transparent}
.compact .shot img{height:auto;aspect-ratio:1.5;object-fit:cover}
.shot svg{position:absolute;right:12px;top:12px;color:white;filter:drop-shadow(0 1px 3px #222)}
.controls,.stripPhotos{display:flex;gap:12px;align-items:center;font-size:14px}
.controls span{margin-right:auto}.controls button{min-height:42px}.controls svg{width:19px}
.stripPhotos{overflow:auto;scrollbar-width:thin;cursor:grab;padding:8px 0 14px}
.stripPhotos button{flex:0 0 clamp(138px,18vw,265px);cursor:grab}
.stripPhotos img{aspect-ratio:1.6;object-fit:cover}
@media(max-width:700px){.shot img{height:auto;aspect-ratio:1.4}.controls{gap:6px;font-size:13px}}
.shot,.stripPhotos button{overflow:hidden;border-radius:14px}
.shot svg{width:42px;height:42px;padding:11px;border-radius:50%;background:#10342a52;border:1px solid #ffffff70;backdrop-filter:blur(12px);transition:.3s}
.shot:hover svg{background:#10342ad9}
.controls{gap:10px;margin:12px 0;font-variant-numeric:tabular-nums}
.controls button,.cinema button{border:1px solid #ffffff61;background:#ffffff10;border-radius:32px;min-width:42px;min-height:42px;box-shadow:inset 0 1px #ffffff20;padding:0 10px}
.compact .controls button{border-color:#17574330;background:#ffffff9e}
.controls button:hover,.cinema button:hover{background:#fff6dc;color:#104e42}
.compact .controls button:hover{background:#104e42;color:white}
.stripPhotos img{transition:transform .5s}
.stripPhotos button:hover img{transform:scale(1.06)}
@media(max-width:700px){.controls{gap:5px}.controls button{min-width:38px;padding:0 8px}.controls span{max-width:40%}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>

