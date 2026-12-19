<script setup lang="ts">
import {computed,ref,onMounted,onUnmounted,nextTick} from 'vue'
import {Menu,X} from 'lucide-vue-next'
import {pages} from './router'

const nav=ref<HTMLElement>()
const toggle=ref<HTMLButtonElement>()
const away=ref(false)
const expanded=ref(false)
const open=computed(()=>!away.value||expanded.value)
let timer=0
function windowTop(){window.scrollTo({top:0})}
function close(){
 clearTimeout(timer)
 expanded.value=false
}
function onScroll(){
 if(window.scrollY<24){
  away.value=false
  close()
 }else if(window.scrollY>96){
  away.value=true
  if(!nav.value?.matches(':focus-visible,:has(a:focus-visible)'))close()
 }
}
function enter(e:PointerEvent){
 clearTimeout(timer)
 if(away.value && e.pointerType==='mouse')timer=window.setTimeout(()=>{expanded.value=true},160)
}
function leave(){
 clearTimeout(timer)
 timer=window.setTimeout(()=>{
  if(!nav.value?.matches(':has(a:focus-visible)'))close()
 },600)
}
function outside(e:Event){
 if(!nav.value?.contains(e.target as Node))close()
}
async function activate(e:MouseEvent){
 clearTimeout(timer)
 if(expanded.value){
  close()
  return
 }
 expanded.value=true
 if(!e.detail){
  await nextTick()
  nav.value?.querySelector('a')?.focus({preventScroll:true})
 }
}
function escape(){
 if(away.value){
  close()
  toggle.value?.focus({preventScroll:true})
 }
}
onMounted(()=>{
 onScroll()
 window.addEventListener('scroll',onScroll,{passive:true})
 document.addEventListener('pointerdown',outside)
 document.addEventListener('focusin',outside)
})
onUnmounted(()=>{
 close()
 window.removeEventListener('scroll',onScroll)
 document.removeEventListener('pointerdown',outside)
 document.removeEventListener('focusin',outside)
})
</script>
<template>
<nav ref="nav" class="summerNav" aria-label="首页导航" :class="{away,open}"
 @pointerenter="enter" @pointerleave="leave" @keydown.esc="escape">
 <div class="track" id="home-links" :inert="!open">
  <div class="links">
   <RouterLink v-for="[path,title] in pages" :key="path" :to="'/'+path"
     @click="!path && windowTop()">{{title}}</RouterLink>
  </div>
 </div>
 <button v-if="away" ref="toggle" aria-controls="home-links" :aria-expanded="expanded"
  :aria-label="expanded?'收起菜单':'展开菜单'" @click="activate">
  <X v-if="expanded" :size="19"/><Menu v-else :size="19"/><span v-if="!expanded">菜单</span>
 </button>
</nav>
</template>
<style scoped>
.summerNav{
 position:fixed;z-index:5;top:24px;right:3.5vw;padding:5px;border-radius:40px;
 background:#fafffbe8;backdrop-filter:blur(20px) saturate(150%);
 box-shadow:inset 0 1px 1px white,0 0 0 1px #ffffff80,0 5px 24px #003a3026;
 transition:top .35s
}
.away{top:16px}
.track{display:grid;grid-template-columns:1fr;transition:grid-template-columns .4s cubic-bezier(.22,.82,.2,1),opacity .2s .1s}
.summerNav:not(.open) .links{height:38px}.links{height:44px;transition:height .32s}.links{min-width:0;display:flex;overflow:hidden;white-space:nowrap}
.summerNav:not(.open) .track{grid-template-columns:0fr;opacity:0;transition-delay:0s}
.links a,.summerNav button{
 flex:none;position:relative;isolation:isolate;color:#163f37;
 height:44px;padding:0 clamp(14px,1.35vw,28px);border-radius:30px;
 font-size:clamp(15px,1.08vw,20px);font-weight:500;transition:color .16s
}
.links a:before{
 content:'';position:absolute;inset:0;z-index:-1;border-radius:inherit;
 background:linear-gradient(155deg,#207661,#074e42);
 opacity:0;transform:scale(.84);transition:opacity .14s,transform .3s cubic-bezier(.2,1.45,.45,1)
}
.links:not(:has(a:hover,a:focus-visible)) a:first-child,
.links a:is(:hover,:focus-visible){color:white}
.links:not(:has(a:hover,a:focus-visible)) a:first-child:before,
.links a:is(:hover,:focus-visible):before{opacity:1;transform:scale(1)}
.summerNav button{width:88px;height:38px;padding:0;gap:8px;font-size:15px;transition:width .35s,background .2s}
.open button{width:44px;background:#daebe3}
.summerNav :focus-visible{outline:2px solid #cc8f34;outline-offset:-3px}
@media(max-width:970px),(max-height:550px){.summerNav{display:none}}
@media(prefers-reduced-motion:reduce){.summerNav,.summerNav *,.links a:before{transition:none}}
</style>


