<script setup lang="ts">
import {computed,ref,watch} from 'vue'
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
const seg=computed(()=>route.path.split('/')[1]||'')
const isCurrent=(target:string)=>route.fullPath==='/'+target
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
<header class="head">
<div class="brand"><span class="seal" aria-hidden="true">目录</span><div><b>琢石寻光</b><small>社会实践团 · 网站导览</small></div></div>
<button class="close" aria-label="关闭菜单" @click="drawer?.close()"><X :size="17"/></button>
</header>
<nav aria-label="实践专题">
<section v-for="([slug,name],i) in pages.slice(1)" :key="slug" :class="{on:seg===slug}">
<span class="no" aria-hidden="true">{{String(i+1).padStart(2,'0')}}</span>
<div>
<h3><RouterLink :to="'/'+slug" @click="drawer?.close()">{{name}}</RouterLink></h3>
<div class="sub"><RouterLink v-for="[text,target] in entries[i]" :key="text" :to="'/'+target" :class="{cur:isCurrent(target)}" @click="drawer?.close()">{{text}}</RouterLink></div>
</div>
</section>
</nav>
<footer class="foot">
<RouterLink class="back" to="/" @click="drawer?.close()"><CornerUpLeft :size="15"/>返回首页</RouterLink>
<StampBook/>
<button class="follow" @click="drawer?.close();show('qr',3)"><QrCode :size="15"/>关注团队</button>
</footer>
</div>
</dialog>
<main><RouterView :key="route.path"/></main>
<Viewer/>
</template>
