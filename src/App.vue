<script setup lang="ts">
import {ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {QrCode,X,CornerUpLeft,Menu} from 'lucide-vue-next'
import {pages} from './router'
import StampBook from './Stamp.vue'
import Viewer from './Viewer.vue'
import {show} from './media'

import HomeNav from './HomeNav.vue'
const route=useRoute()
const drawer=ref<HTMLDialogElement>()
const entries=[
 [['互动海报','team']],
 [['原石观察','culture'],['形成动画','culture?view=1'],['琢磨对照','culture?view=2'],['历史年表','culture?view=3'],['知识问答','culture?view=4']],
 [['实践足迹','chronicles'],['公众号文章','chronicles?view=posts']],
 [['问卷调研','results?view=survey']],
 [['影像相册','voice']]
]
watch(()=>route.fullPath,()=>{
 drawer.value?.close()
 document.title='琢石寻光 · '+String(route.name||'社会实践团')
},{immediate:true})
</script>
<template>
<HomeNav v-if="route.path==='/'"/>
<button class="openNav" aria-haspopup="dialog" @click="drawer?.showModal()"><Menu :size="18"/>菜单</button>
<dialog class="indexSheet" ref="drawer" aria-label="网站导航" @click.self="drawer?.close()">
<div class="leaves">
<div class="bar">
<RouterLink to="/" @click="drawer?.close()"><CornerUpLeft :size="17"/>返回首页</RouterLink>
<button aria-label="关闭菜单" @click="drawer?.close()"><X/></button>
</div>
<nav aria-label="实践专题">
<section v-for="([slug,name],i) in pages.slice(1)" :key="slug">
<RouterLink :to="'/'+slug" @click="drawer?.close()">{{name}}</RouterLink>
<div><RouterLink v-for="[text,target] in entries[i]" :key="text" :to="'/'+target" @click="drawer?.close()">{{text}}</RouterLink></div>
</section>
</nav>
<div class="bar"><StampBook/><button @click="show('qr',3)"><QrCode :size="17"/>关注团队</button></div>

</div>
</dialog>
<main><RouterView :key="route.path"/></main>
<Viewer/>
</template>








