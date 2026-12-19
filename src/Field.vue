<script setup lang="ts">
import {useRoute} from 'vue-router'
import {ref} from 'vue'
import {visits} from './records'
import posts from './posts.json'
const route=useRoute()
const stop=ref([0,1,2].includes(Number(route.query.stop))?Number(route.query.stop):0)
const stops=visits.map(([name,,desc],i)=>[name,desc,[23,23,76][i],[25,75,50][i]])

</script>
<template>
<div v-if="$route.path==='/chronicles'" class="split"><div class="plate map">
<svg viewBox="0 0 500 360" preserveAspectRatio="none"><path v-for="n in 34" :d="'M-30 '+(n*13-50)+' Q95 '+(n*10+100)+' 195 '+(n*15-30)+' T520 '+(n*10)" stroke="#47706a" fill="none"/>
<path d="M-30 90Q150 40 170 167T315 219T530 346" stroke="#228d92" stroke-width="22" fill="none"/>
<path d="M115 90L380 180 115 270" stroke="#f8d59d" stroke-width="2" stroke-dasharray="7" fill="none"/></svg>
<button v-for="([name,,x,y],i) in stops" :style="{left:x+'%',top:y+'%'}" :class="{selected:i===stop}" @click="stop=i">{{['麻家渡','华周壹兰','博物馆'][i]}}</button></div>
<div><small>7 月 15 日　双线调研示意图（非地理坐标）</small><h2>{{stops[stop][0]}}</h2><p>{{stops[stop][1]}}</p><button @click="stop=(stop+1)%3">切换点位 →</button></div></div>
<section v-else id="survey" class="research">
<h2>问卷调研与样本整理</h2>
<p>7 月 12–13 日，两组队员使用同一份问卷，从校园周边走到城区商圈。经交叉复核，团队整理出<strong>近 500 份有效样本</strong>。</p>
<ol><li>采集　记录师生、居民、游客与经营者的回答。</li><li>复核　检查空白、矛盾和异常填写记录。</li><li>归档　按样本编号、采集来源和选项编码录入，标注开放题回答。</li></ol>
<RouterLink v-for="p in [posts[6],posts[8]]" :key="p.id" :to="{path:'/chronicles',query:{view:'posts',read:p.id}}">{{p.title}} ↗</RouterLink>
</section>
</template>
<style scoped>
.research{max-width:920px;margin:auto;padding-block:40px}.research li{line-height:2}.research a{margin:12px 24px 0 0}
</style>


