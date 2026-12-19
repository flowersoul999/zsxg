import {createRouter,createWebHistory} from 'vue-router'
import Home from '../pages/HomePage.vue'
export const pages = [
 ['','首页',''],['team','寻光团队','认识实践团与我们的选题'],
 ['culture','灵石文化','从矿物的形成到镶嵌的技艺'],
 ['chronicles','琢石纪事','阅读来自竹山的实践手记'],
 ['results','寻光硕果','浏览实践作品与研究资料'],
 ['voice','山海传音','查看宣传海报与官方账号']
]
const base=import.meta.env.BASE_URL

// 兼容旧版 hash 链接（如 /#/culture?view=2、/zsxg/#/team）：在路由初始化前改写成 history 路径，旧分享链接不至于失效
if(typeof window!=='undefined' && window.location.hash.startsWith('#/')){
 const legacy=window.location.hash.slice(1)
 window.history.replaceState(null,'',base.replace(/\/$/,'')+legacy)
}

const sectionTop=66
export default createRouter({
 history:createWebHistory(base),
 routes:[...pages.map(([slug,title])=>({path:'/'+slug,name:title,component:slug===''?Home:slug==='chronicles'?()=>import('../pages/Chronicles.vue'):slug==='team'?()=>import('../pages/TeamPage.vue'):slug==='culture'?()=>import('../pages/CulturePage.vue'):slug==='results'?()=>import('../pages/ResultsPage.vue'):()=>import('../pages/VoicePage.vue')})),{path:'/:pathMatch(.*)*',redirect:'/'}],
 scrollBehavior:(to,from,saved)=>{
  if(saved)return saved
  if(to.path===from.path && to.path==='/culture')return false
  if(to.path==='/culture')return false
  if(to.path===from.path && to.path==='/chronicles'){
   if(to.query.read!==from.query.read)return {top:0}
   if((to.query.view||'')!==(from.query.view||''))return {top:0}
   return false
  }
  if(to.path==='/results' && to.query.view){
   const v=String(to.query.view)==='survey'?'research':String(to.query.view)
   return v==='overview'?{top:0}:{el:'#'+v,top:sectionTop}
  }
  if(to.path==='/voice' && to.query.view)return {el:'#'+String(to.query.view),top:sectionTop}
  return {top:0}
 }
})
