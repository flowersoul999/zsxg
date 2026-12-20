<script setup lang="ts">
import {ref,computed,watch} from 'vue'
import {ChevronLeft,ChevronRight,Expand,X,ArrowUpRight} from 'lucide-vue-next'
import {shots,kinds,pad} from './album'
import {read} from './homeData'
const idx=ref(0),box=ref<HTMLDialogElement>(),film=ref<HTMLOListElement>(),kind=ref('全部')
const list=computed(()=>kind.value==='全部'?shots:shots.filter(s=>s.kind===kind.value))
const shot=computed(()=>list.value[Math.min(idx.value,list.value.length-1)]||shots[0])
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function pickKind(k:string){
 kind.value=k
 idx.value=0
}
function go(i:number){
 const n=list.value.length
 idx.value=((i%n)+n)%n
}
function step(n:number){go(idx.value+n)}
function open(i=idx.value){
 idx.value=i
 box.value?.showModal()
}
function keep(){
 const bar=film.value,el=bar?.children[idx.value] as HTMLElement|undefined
 if(!bar||!el||bar.scrollWidth<=bar.clientWidth+1)return
 const br=bar.getBoundingClientRect(),er=el.getBoundingClientRect()
 const behavior:ScrollBehavior=calm()?'instant':'smooth'
 if(er.left<br.left)bar.scrollBy({left:er.left-br.left-12,behavior})
 else if(er.right>br.right)bar.scrollBy({left:er.right-br.right+12,behavior})
}
watch(idx,()=>{
 keep()
 if(calm())return
 const n=list.value.length
 for(const k of [1,-1]){const im=new Image();im.src=list.value[(idx.value+k+n)%n].web||list.value[(idx.value+k+n)%n].src}
})
let sx=0
function down(e:TouchEvent){sx=e.touches[0].clientX}
function up(e:TouchEvent){
 const dx=e.changedTouches[0].clientX-sx
 if(Math.abs(dx)>45)step(dx<0?1:-1)
}
</script>
<template>
<section class="album" aria-labelledby="album-title">
<header class="top">
<div>
<small class="eyebrow">影像档案</small>
<h2 id="album-title">影像相册</h2>
<p class="blurb">十个被镜头留住的瞬间，串起竹山之行从展柜、工作台到街头与课堂的脚步。</p>
</div>
<div class="tally"><b>{{shots.length}}</b><span>帧影像<br>2026 · 夏</span></div>
</header>
<nav class="kinds" aria-label="相册分类">
<button v-for="k in kinds" :key="k" type="button" :aria-pressed="kind===k" @click="pickKind(k)">{{k}}<i>{{k==='全部'?shots.length:shots.filter(s=>s.kind===k).length}}</i></button>
</nav>

<div class="stage">
<figure class="mount">
<button class="view" :aria-label="'放大查看：'+shot.title" @click="open()">
<Transition name="swap" mode="out-in">
<img :key="shot.src" :src="shot.web||shot.src" :srcset="shot.set" sizes="(max-width:700px) 92vw, 900px" :alt="shot.title" :style="{objectPosition:shot.focus||'50% 50%'}">
</Transition>
<span class="no">No. {{pad(shot.no)}}</span>
<span class="zoom"><Expand :size="15"/>放大查看</span>
</button>
</figure>

<div class="say" :key="idx" aria-live="polite">
<div class="serial"><b>{{pad(shot.no)}}</b><span>/ {{pad(shots.length)}}</span></div>
<h3>{{shot.title}}</h3>
<p v-if="shot.place||shot.when||shot.kind" class="where"><span class="kind">{{shot.kind}}</span><template v-if="shot.place">{{shot.place}}</template><i v-if="shot.place&&shot.when">·</i><template v-if="shot.when">{{shot.when}}</template></p>
<p v-if="shot.caption" class="caption">{{shot.caption}}</p>
<div class="act">
<RouterLink v-if="shot.post!==undefined" class="more" :to="read(shot.post)">阅读相关纪实 <ArrowUpRight :size="16"/></RouterLink>
<div class="pager">
<button type="button" aria-label="上一张" @click="step(-1)"><ChevronLeft :size="20"/></button>
<button type="button" aria-label="下一张" @click="step(1)"><ChevronRight :size="20"/></button>
</div>
</div>
</div>
</div>

<ol class="film" ref="film" aria-label="相册目录">
<li v-for="(s,i) in list" :key="s.src">
<button type="button" :aria-current="i===idx" :aria-label="pad(s.no)+'　'+s.title" :title="s.title" @click="go(i)">
<img :src="s.thumb||s.src" alt="" loading="lazy" decoding="async" draggable="false">
<b>{{pad(s.no)}}</b><span>{{s.title}}</span>
</button>
</li>
</ol>

<dialog ref="box" class="lightbox" aria-label="影像预览"
 @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)"
 @touchstart.passive="down" @touchend="up">
<div class="lbTop">
<span><b>{{pad(shot.no)}}</b> / {{pad(shots.length)}}　{{shot.title}}</span>
<button type="button" aria-label="关闭预览" @click="box?.close()"><X :size="21"/></button>
</div>
<div class="lbStage">
<button type="button" class="side prev" aria-label="上一张" @click="step(-1)"><ChevronLeft :size="24"/></button>
<img :key="shot.src" :src="shot.src" :alt="shot.title" draggable="false">
<button type="button" class="side next" aria-label="下一张" @click="step(1)"><ChevronRight :size="24"/></button>
</div>
<div class="lbFoot">
<p>{{shot.caption||shot.title}}</p>
<span v-if="shot.place||shot.when">{{shot.place}}<template v-if="shot.when">　{{shot.when}}</template></span>
</div>
</dialog>
</section>
</template>
<style scoped>
.album{--pine:#104e42;--ink:#123d33;--gold:#9c6f24;--mist:#eaf4ed;--rule:#16443726;--soft:#47605a;--paper:#fffef9;--ease:cubic-bezier(.22,.75,.25,1);
 position:relative;margin:6px 0 clamp(48px,6vw,80px);padding:clamp(24px,3.6vw,54px) clamp(22px,3.8vw,58px) clamp(20px,2.6vw,34px);
 background:radial-gradient(ellipse 46% 58% at 100% 0%,#e7f3ea 0%,transparent 62%),linear-gradient(180deg,#fffef9,#fdfcf4);
 border:1px solid #e3e0d0;border-radius:26px;box-shadow:0 36px 70px -52px #0c3a2d80,0 1px 0 #fff inset;
 color:var(--ink);font-size:16px;animation:rise .55s ease-out}
@keyframes rise{from{opacity:0;transform:translateY(12px)}}
.top{display:flex;align-items:flex-end;justify-content:space-between;gap:28px}
.eyebrow{display:inline-flex;align-items:center;gap:10px;font-size:14px;font-weight:600;letter-spacing:.12em;color:#2b6a58}
.eyebrow:before{content:'';width:22px;height:2px;border-radius:2px;background:#b5872f}
.album h2{font:700 clamp(30px,3vw,46px)/1.3 var(--song);letter-spacing:.04em;margin:12px 0 10px;color:#0f3b31}
.blurb{max-width:34em;line-height:1.95;color:var(--soft);font-size:16px}
.tally{display:flex;align-items:center;gap:12px;flex:none;padding-bottom:4px}
.tally b{font:normal clamp(46px,4.4vw,64px)/1 var(--numerals);color:#0b6a58}
.tally span{font-size:13px;line-height:1.7;color:#5d7a70;letter-spacing:.06em}
.stage{display:grid;grid-template-columns:minmax(0,1.62fr) minmax(280px,1fr);gap:clamp(24px,3.4vw,52px);align-items:start;margin-top:clamp(24px,2.8vw,38px)}
.kinds{display:flex;flex-wrap:wrap;gap:8px;margin-top:clamp(18px,2vw,26px)}
.kinds button{gap:7px;padding:8px 15px;border:1px solid #104e4233;border-radius:30px;font-size:14px;color:#45655c;background:#fffef9b0}
.kinds button i{font:normal 12px var(--numerals);color:#8a9b93}
.kinds button:hover{border-color:#104e42aa;color:#0f4d40}
.kinds button[aria-pressed=true]{background:var(--pine);border-color:var(--pine);color:#fffef9}
.kinds button[aria-pressed=true] i{color:#cfe6d8}
.where .kind{color:#8a6320;background:#f6ecd2;border-radius:20px;padding:3px 10px;font-size:12.5px;letter-spacing:.04em}
.mount{position:relative;background:#fffdf6;padding:10px;border-radius:20px;border:1px solid #e8e3d2;box-shadow:0 34px 54px -34px #0c3a2d70,0 4px 12px -6px #0c3a2d26}
.view{position:relative;display:block;width:100%;aspect-ratio:3/2;border-radius:12px;overflow:hidden;background:#0d332b;cursor:zoom-in;isolation:isolate}
.view img{width:100%;height:100%;object-fit:cover;transition:transform .8s var(--ease)}
.view:hover img{transform:scale(1.035)}
.view:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#06271e2e 0%,transparent 24%,transparent 66%,#06271e75 100%)}
.no{position:absolute;z-index:1;left:14px;top:14px;font:600 12px/1 var(--numerals);letter-spacing:.1em;color:#fffef9;background:#0c3a2dc4;border:1px solid #ffffff5c;backdrop-filter:blur(10px);padding:8px 11px;border-radius:20px}
.zoom{position:absolute;z-index:1;right:14px;bottom:14px;display:inline-flex;align-items:center;gap:7px;font-size:13px;letter-spacing:.04em;color:#fffef9;background:#0c3a2dc4;border:1px solid #ffffff5c;backdrop-filter:blur(10px);padding:8px 14px;border-radius:22px;transition:background .25s,color .25s,border-color .25s}
.view:hover .zoom,.view:focus-visible .zoom{background:#f6e3ad;color:#123d33;border-color:transparent}
.swap-enter-active{transition:opacity .32s ease,transform .7s var(--ease)}
.swap-leave-active{transition:opacity .24s ease}
.swap-enter-from{opacity:0;transform:scale(1.035)}
.swap-leave-to{opacity:0}
.say{min-width:0;padding-top:clamp(0px,1vw,12px);animation:sayIn .42s var(--ease)}
@keyframes sayIn{from{opacity:0;transform:translateY(10px)}}
.serial{display:flex;align-items:baseline;gap:8px;color:#0b6a58}
.serial b{font:normal clamp(54px,5vw,76px)/1 var(--numerals);letter-spacing:.01em}
.serial span{font:normal 17px var(--numerals);color:#7b948a;letter-spacing:.06em}
.say h3{font:700 clamp(24px,2.1vw,32px)/1.4 var(--song);margin:14px 0 8px;letter-spacing:.03em;color:#0f3b31}
.where{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:14px;color:#2b6a58;letter-spacing:.05em}
.where i{font-style:normal;color:#b5872f}
.caption{margin:16px 0 0;line-height:1.95;color:var(--soft);font-size:16px;min-height:5.85em}
.act{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:20px;padding-top:18px;border-top:1px solid var(--rule);flex-wrap:wrap}
.more{font-size:15px;color:var(--pine);gap:6px;padding-bottom:4px;border-bottom:1px solid #104e4245;letter-spacing:.03em}
.more:hover{color:#0b6a58;border-color:#0b6a58}
.pager{display:flex;gap:10px;margin-left:auto}
.pager button{width:46px;height:46px;border-radius:50%;border:1px solid #104e4236;color:var(--pine);background:#fffef9;transition:background .25s,color .25s,transform .25s,border-color .25s}
.pager button:hover{background:var(--pine);color:#fffef9;border-color:transparent;transform:translateY(-2px)}
.album :is(button,a):focus-visible{outline:3px solid #dca342;outline-offset:3px}
.film{position:relative;display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:clamp(8px,1vw,14px);list-style:none;margin:clamp(26px,2.8vw,38px) 0 0;padding:20px 0 0;border-top:1px solid var(--rule)}
.film li{min-width:0}
.film button{display:flex;flex-direction:column;align-items:flex-start;gap:6px;width:100%;text-align:left;opacity:.56;filter:saturate(.6);transition:opacity .28s,filter .28s}
.film img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;border:1px solid #ddd8c6;background:#0d332b;transition:box-shadow .28s}
.film b{font:600 11px var(--numerals);letter-spacing:.1em;color:#8a7a52;margin-top:3px}
.film span{display:block;font:600 12.5px/1.5 var(--song);color:#33554c;letter-spacing:.01em;min-height:3em;text-wrap:balance}
.film button:hover{opacity:.88;filter:none}
.film button[aria-current=true]{opacity:1;filter:none}
.film button[aria-current=true] img{box-shadow:0 0 0 2px #fffef9,0 0 0 4px var(--pine),0 10px 20px -10px #104e4270}
.film button[aria-current=true] b{color:var(--gold)}
.film button[aria-current=true] span{color:#0f3b31}

.lightbox{position:fixed;inset:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;border:0;border-radius:0;background:#061b18f2;color:#f3f7ef;overflow:hidden}
.lightbox[open]{display:flex;flex-direction:column}
.lightbox::backdrop{background:#04120fcc;backdrop-filter:blur(6px)}
.lbTop,.lbFoot{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:16px clamp(16px,3vw,34px);font-size:14px;letter-spacing:.05em;color:#cfe2d6;flex:none}
.lbTop b{font:600 14px var(--numerals);color:#f4dc97;margin-right:4px}
.lbTop button{width:42px;height:42px;border-radius:50%;border:1px solid #ffffff40;color:#fff;background:#ffffff12;transition:background .25s,color .25s,border-color .25s}
.lbTop button:hover{background:#f4dc97;color:#0c3a2d;border-color:transparent}
.lbStage{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 clamp(12px,5vw,72px)}
.lbStage img{width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;border-radius:10px;box-shadow:0 30px 70px #000a}
.side{position:absolute;top:50%;transform:translateY(-50%);width:52px;height:52px;border-radius:50%;border:1px solid #ffffff45;background:#061b18a6;color:#fff;backdrop-filter:blur(10px);transition:background .25s,color .25s,border-color .25s}
.side:hover{background:#f4dc97;color:#0c3a2d;border-color:transparent}
.prev{left:clamp(10px,2.4vw,26px)}
.next{right:clamp(10px,2.4vw,26px)}
.lbFoot p{flex:1;max-width:60em;line-height:1.8;color:#dbe9df}
.lbFoot span{flex:none;color:#9db8aa;font-size:13px;text-align:right}
.lightbox button:focus-visible{outline:3px solid #f4dc97;outline-offset:3px}

@media(max-width:1120px){
 .film{display:flex;overflow-x:auto;scroll-snap-type:x proximity;gap:10px;padding-bottom:6px;scrollbar-width:thin}
 .film li{flex:0 0 clamp(104px,14vw,148px);scroll-snap-align:start}
}
@media(max-width:900px){
 .stage{grid-template-columns:1fr;gap:24px}
 .say{padding-top:0}
 .caption{min-height:0}
}
@media(max-width:700px){
 .album{border-radius:20px;padding:22px 18px 18px;margin-bottom:40px}
 .top{align-items:flex-start;gap:10px}
 .album h2{margin:8px 0 8px;font-size:30px}
 .blurb{font-size:14.5px;line-height:1.85}
 .tally{gap:6px;padding-top:22px}
 .tally b{font-size:36px}
 .tally span{font-size:11px;letter-spacing:.02em}
 .stage{gap:20px;margin-top:22px}
 .mount{padding:8px;border-radius:16px}
 .view{aspect-ratio:4/3;border-radius:10px}
 .serial b{font-size:46px}
 .say h3{font-size:24px;margin:8px 0 6px}
 .caption{font-size:15px;line-height:1.85;margin-top:12px}
 .act{margin-top:14px;padding-top:14px}
 .film{margin-top:22px;padding-top:16px}
 .lbFoot span{display:none}
 .side{width:42px;height:42px}
 .lbStage{padding:0 8px}
}
@media(prefers-reduced-motion:reduce){
 .album{animation:none}
 .album *{transition:none!important;animation:none!important}
}
</style>
