<script setup lang="ts">
import {ref,defineAsyncComponent} from 'vue'
import {ArrowUpRight,ArrowRight,Scan,Rotate3D} from 'lucide-vue-next'
import {show} from './media'
const Model=defineAsyncComponent(()=>import('./Model.vue'))
const rotate=ref(true),focus=ref(-1)
const labels=['网状铁线','围岩']
let start=0
function drag(e:PointerEvent){if(e.buttons&&Math.abs(e.clientX-start)>6){rotate.value=true;focus.value=-1}}
</script>
<template>
<div class="sample">
<Suspense v-if="rotate"><Model/><template #fallback><div class="rock"><img src="/ore.png" alt="正在加载立体模型"></div></template></Suspense>
<div class="rock" v-else @pointerdown="start=$event.clientX" @pointermove="drag">
<img src="/ore.png" alt="绿松石原石示意图" draggable="false" :class="'detail'+focus">
<button v-for="(name,i) in labels" :key="name" class="pin" :class="'pin'+i" @click="focus=focus===i?-1:i" :aria-pressed="focus===i"><i/>{{focus===i?'还原':name}}</button>
</div>
<button class="switch" @click="rotate=!rotate;focus=-1"><Rotate3D :size="20"/>{{rotate?'返回图版':'拖动旋转 · 3D'}}</button>
</div>
</template>
