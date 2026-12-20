<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {QrCode,X,CornerUpLeft,Menu} from 'lucide-vue-next'
import {pages,reloadNotice} from './router'
import StampBook from './Stamp.vue'
import Viewer from './Viewer.vue'
import {show} from './media'

import HomeNav from './HomeNav.vue'
const route=useRoute()
const drawer=ref<HTMLDialogElement>()
const journalUrl=import.meta.env.BASE_URL+'journal.html'
const entries=[
 [['团队介绍','team'],['互动海报','team?view=poster'],['选题背景','team?view=background'],['团队成员','team?view=roster'],['出发之前','team?view=before']],
 [['原石观察','culture'],['形成动画','culture?view=1'],['琢磨对照','culture?view=2'],['历史年表','culture?view=3'],['知识问答','culture?view=4'],['竹山松石','culture?view=5']],
 [['实践足迹','chronicles'],['公众号文章','chronicles?view=posts'],['人物访谈','chronicles?view=voices']],
 [['成果总览','results'],['获奖荣誉','results?view=honors'],['调研成果','results?view=research'],['文件资料库','results?view=files'],['社会贡献','results?view=contribution'],['总结成长','results?view=growth']],
 [['官方账号','voice'],['抖音作品','voice?view=videos'],['媒体报道','voice?view=press'],['影像相册','voice?view=album'],['宣传海报','voice?view=poster']]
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
<div class="top"><span class="cap"><i></i>目录</span><button class="close" aria-label="关闭菜单" @click="drawer?.close()"><X :size="15"/></button></div>
<p v-if="reloadNotice" class="notice" role="status">{{reloadNotice}}</p>
<RouterLink class="back" to="/"><CornerUpLeft :size="15"/>返回首页</RouterLink>
<div v-for="([slug,name],i) in pages.slice(1)" :key="slug" class="grp" :class="{on:seg===slug}">
<h3><RouterLink :to="'/'+slug">{{name}}</RouterLink></h3>
<div class="chips">
<a v-if="slug==='chronicles'" :href="journalUrl" @click="drawer?.close()">实践手账</a>
<RouterLink v-for="[text,target] in entries[i]" :key="text" :to="'/'+target" :class="{cur:isCurrent(target)}">{{text}}</RouterLink>
</div>
</div>
<footer class="foot">
<StampBook/>
<button class="follow" @click="drawer?.close();show('qr',3)"><QrCode :size="15"/>关注团队</button>
</footer>
</div>
</dialog>
<main><RouterView :key="route.path"/></main>
<Viewer/>
</template>
