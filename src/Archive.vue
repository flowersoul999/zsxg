<script setup lang="ts">
import {computed,ref} from 'vue'
import {useRoute} from 'vue-router'
import {show} from './media'
import {ArrowUpRight} from 'lucide-vue-next'
const props=defineProps<{folder:string}>()
const files=import.meta.glob<string>('../资料/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,mp4,MP4,pdf,PDF}',{eager:true,query:'?url',import:'default'})
const texts=import.meta.glob<string>('../资料/*/*.txt',{eager:true,query:'?raw',import:'default'})
const all=Object.entries({...files,...texts}).filter(([key])=>key.startsWith('../资料/'+props.folder+'/')).sort(([a],[b])=>b.localeCompare(a,'zh-CN',{numeric:true})).map(([key,url])=>{
 const file=key.split('/').pop()!
 return {file,title:file.replace(/\.[^.]+$/,''),type:file.split('.').pop()!.toLowerCase(),url}
})
const route=useRoute(),q=ref('')
const article=computed(()=>all.find(a=>a.file===route.query.read&&a.type==='txt'))
const category=ref('全部')
const kind=(a:typeof all[number])=>a.title.includes('｜')?a.title.split('｜')[0]:'其他'
const categories=['全部',...new Set(all.map(kind))]
const items=computed(()=>all.filter(a=>props.folder!=="纪事"||(!a.file.includes("演示")&&!a.file.includes("实地调研｜7月15日"))).filter(a=>category.value==="全部"||kind(a)===category.value).filter(a=>a.title.includes(q.value)||(a.type==='txt'&&a.url.includes(q.value))))
</script>
<template>
<article v-if="article"><RouterLink :to="route.path==='/chronicles'?'/chronicles?view=posts':route.path">← 返回{{route.name}}</RouterLink>
<h2>{{article.title}}</h2>
<template v-for="(line,i) in article.url.split(/\r?\n/)" :key="i"><a v-if="/^https?:\/\/\S+$/.test(line)" :href="line" target="_blank" rel="noopener">阅读原文 ↗</a><p v-else-if="line.trim()">{{line}}</p></template>
</article>
<section v-else-if="all.length" class="archive">
<div v-if="folder==='纪事'" class="tabs"><button v-for="n in categories" :class="{chosen:n===category}" @click="category=n">{{n}}</button></div><input v-if="all.length>1" v-model.trim="q" type="search" placeholder="搜索标题或正文" aria-label="搜索标题或正文">
<p v-if="!items.length">没有匹配的内容，请换个关键词。</p>
<div v-for="a in items" :key="a.file" class="entry">
<RouterLink v-if="a.type==='txt'" :to="{query:{read:a.file}}"><div><h3>{{a.title}}</h3><p>{{a.url.slice(0,84)}}{{a.url.length>84?'…':''}}</p></div><ArrowUpRight/></RouterLink>
<a v-else-if="a.type==='pdf'" :href="a.url" target="_blank" rel="noopener">{{a.title}} · PDF <ArrowUpRight/></a>
<figure v-else-if="a.type==='mp4'"><video :src="a.url" controls playsinline preload="metadata"/><figcaption>{{a.title}}</figcaption></figure>
<button v-else-if="folder!=='影像'" class="photo" @click="show('image',0,a.url,a.title)"><img loading="lazy" :src="a.url" :alt="a.title">{{a.title}}</button>
</div></section>
</template>



