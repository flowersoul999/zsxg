<script setup lang="ts">
import {computed,ref} from 'vue'
import {useRoute} from 'vue-router'
import posts from './posts.json'
const route=useRoute()
const props=defineProps<{timeline?:boolean}>()
const selected=computed(()=>posts.find(p=>p.id===route.query.read))
const keyword=ref(''),kind=ref('全部'),reverse=ref(true)
const categories=['全部',...new Set(posts.map(p=>p.category))]
const list=computed(()=>{
 if(props.timeline)return posts.filter(p=>p.day)
 const items=posts.filter(p=>(kind.value==='全部'||kind.value===p.category)&&Object.values(p).join(' ').includes(keyword.value))
 return reverse.value?items.reverse():items
})
</script>
<template>
<article v-if="selected" class="reading">
<RouterLink :to="timeline?'/chronicles':'/chronicles?view=posts'">← 返回{{timeline?'实践足迹':'公众号文章'}}</RouterLink>
<h2>{{selected.title}}</h2>
<p class="by">琢石寻Guang　发布于 {{selected.date}}　原文摘要</p>
<strong v-if="selected.day">活动时间　{{selected.day}}　{{selected.place}}</strong>
<p>{{selected.summary}}</p><p>{{selected.detail}}</p>
<a :href="selected.url" target="_blank" rel="noopener">前往微信阅读全文 ↗</a>
</article>
<section v-else class="catalog">
<h2>{{timeline?'实践时间线':'琢石寻Guang'}}</h2>
<p>{{timeline?'按活动时间排列，仅列入推文明确记载日期的活动。':'已收录 '+posts.length+' 篇公众号文章，点击标题查看摘要和原文链接。'}}</p>
<template v-if="!timeline">
<div class="tabs"><button v-for="n in categories" :key="n" :class="{chosen:kind===n}" @click="kind=n">{{n}}</button></div>
<div class="filter"><input type="search" v-model.trim="keyword" aria-label="搜索推文" placeholder="搜索文章、地点或人物"><button @click="reverse=!reverse">{{reverse?'最新发布 ↓':'最早发布 ↑'}}</button></div>
</template>
<p v-if="!list.length">没有匹配的记录。<button @click="kind='全部';keyword=''">重置筛选</button></p>
<RouterLink v-for="p in list" :key="p.id" :to="{path:'/chronicles',query:{view:timeline?undefined:'posts',read:p.id}}">
<small>{{timeline?p.day:p.date}}</small>
<div><h3>{{timeline?p.heading:p.title}}</h3><span>{{p.category}}　{{p.place}}</span></div>↗
</RouterLink>
</section>
</template>
<style scoped>
.catalog{max-width:990px;margin:55px auto 0}
.catalog>a{display:grid;grid-template-columns:115px 1fr 16px;align-items:baseline;width:100%;border-top:1px solid #bed1c7;padding:23px 0}
.catalog h3{line-height:1.55;color:#173f36}
.catalog a:hover h3{color:#008b77}
.catalog span,.by{color:#516b62;display:block;font-size:14px;margin-top:8px}
.filter{display:flex;justify-content:space-between;gap:12px;margin-bottom:24px}
.filter input{width:min(62%,400px)}
@media(max-width:620px){.catalog>a{grid-template-columns:1fr 18px}.catalog small{grid-column:1/-1}.catalog h3{font-size:19px}}
</style>
