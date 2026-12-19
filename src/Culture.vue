<script setup lang="ts">
import {computed,ref,onMounted,onUnmounted,defineAsyncComponent} from 'vue'
import {useRoute} from 'vue-router'
import Specimen from './Specimen.vue'
const route=useRoute(),page=computed(()=>Number(route.query.view)||0)
const stages=[['下渗','含铜的酸性地下水沿着岩石裂隙向下流动。'],['相遇','水与含磷、铝的矿物接触，发生反应。'],['沉淀','含水的铜铝磷酸盐在裂隙中沉淀，逐渐形成绿松石。']]
const dates=[['古埃及','王室佩饰','古埃及的统治者曾佩戴绿松石首饰。'],['商周时期','石上的刀痕','三千多年前，中国工匠已经开始雕琢绿松石。'],['13 世纪','名字的旅程','绿松石英文名 turquoise 源自法语中的“土耳其石”，这个称呼记录了宝石进入欧洲的贸易路径。'],['今天','从珠串到镶嵌','圆珠、弧面戒指和细小的镶嵌片，展示了工匠对材料的不同取舍。']]
const quiz=[['绿松石只呈绿色吗？',['是','也有蓝色'],1,'绿松石的色调从草绿到天蓝都有。'],['哪一种水参与了图中矿物的形成？',['含铜的地下水','海水'],0,'地下水穿过裂隙，带来反应所需的铜。'],['古代中国的工匠是否雕琢过绿松石？',['是','否'],0,'这门技艺已有三千多年的历史。']] as const
const q=ref(0),answer=ref(-1),score=ref(0),era=ref(0),split=ref(50)
const progress=ref(0),strip=ref<HTMLElement>()
function scroll(){if(strip.value)progress.value=Math.max(0,Math.min(1,(80-strip.value.getBoundingClientRect().top)/(strip.value.offsetHeight-innerHeight*.68)))}
onMounted(()=>window.addEventListener('scroll',scroll));onUnmounted(()=>window.removeEventListener('scroll',scroll))
</script>
<template>
<div class="tabs"><button v-for="(n,i) in ['原石观察','形成动画','琢磨对照','历史年表','知识问答']" :class="{chosen:page===i}" @click="$router.push({query:{view:i}})">{{n}}</button></div>
<div class="split" v-if="!page"><div class="plate"><Specimen/></div><div><small>图版 01　/　模拟模型</small><h2>把原石翻过来看看</h2><p>按住石头上下左右拖动，沿着黑色细线寻找它们的交点。绿松石表面常有围岩留下的纹路，交织成网的部分被称为铁线。</p><RouterLink to="/culture?view=1">沿裂隙往下看 ↓</RouterLink></div></div>
<div v-if="page===1" class="strip" ref="strip"><div class="sticky"><h2>跟着一滴水，走进岩层</h2><p>向下滚动，观察绿松石的形成过程</p>
<svg viewBox="0 0 760 310" style="width:100%;max-height:43vh;background:#112827">
<path v-for="n in 13" :d="'M0 '+n*24+' q130 -25 250 0 t300 -5 t220 0'" stroke="#a18c68" stroke-width="15" opacity=".45" fill="none"/>
<path v-for="i in 3" d="M330 0L370 66 315 113 423 147 395 217 505 281 552 310 M423 147L490 108 535 140" fill="none" :stroke="['#142321','#79beee','#2ae2c1'][i-1]" :stroke-width="[29,7,21][i-1]" pathLength="1" stroke-dasharray="1" :stroke-dashoffset="[0,1-Math.min(progress*2+.08,1),1-Math.max(0,progress*2-1)][i-1]"/>
</svg><p v-for="([name,desc],i) in stages" v-show="i===Math.min(2,Math.floor(progress*3))"><b>0{{i+1}} / {{name}}</b>　{{desc}}</p></div></div>
<div class="split" v-if="page===2"><div class="plate compare"><img src="/ore.png"><div class="finished" :style="{clipPath:'inset(0 0 0 '+split+'%)'}"><div/></div><b :style="{left:split+'%'}">↔</b><input aria-label="原石成品对照" type="range" v-model="split"></div><div><small>工艺示意</small><h2>从原石到弧面戒坠</h2><p>左右拖动分界线，左侧是原石，右侧模拟取料、磨圆、抛光和包镶之后的效果。</p></div></div>
<article v-if="page===3"><div class="tabs"><button v-for="([n],i) in dates" :class="{chosen:i===era}" @click="era=i">{{n}}</button></div><h2>{{dates[era][1]}}</h2><p>{{dates[era][2]}}</p><a href="https://www.gia.edu/turquoise-history-lore" target="_blank">参考 · GIA 绿松石历史 ↗</a></article>
<article v-if="page===4"><template v-if="q<quiz.length"><p>第 {{q+1}} / 3 题</p><h2>{{quiz[q][0]}}</h2><div class="tabs actions"><button v-for="(n,i) in quiz[q][1]" :disabled="answer>=0" :class="{chosen:answer===i}" @click="answer=i;if(i===quiz[q][2])score++">{{n}}</button></div>
<div v-if="answer>=0"><p>{{answer===quiz[q][2]?'答对了！':'再看一下。'}}{{quiz[q][3]}}</p><button class="primary" @click="q++;answer=-1">{{q===2?'查看成绩':'下一题'}}</button></div></template>
<template v-else><h2>答对 {{score}} / 3 题</h2><button class="primary" @click="q=score=0">再答一次</button></template></article>
<p><a href="https://www.gia.edu/turquoise-description" target="_blank">参考 · GIA 绿松石介绍 ↗</a></p>
</template>

