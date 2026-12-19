import {createRouter,createWebHistory} from 'vue-router'
import {ref} from 'vue'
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
const router=createRouter({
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
  if(to.path==='/team' && to.query.view)return false
  if(to.path==='/voice' && to.query.view)return {el:'#'+String(to.query.view),top:sectionTop}
  return {top:0}
 }
})

/* 页面分包加载失败兜底：GitHub Pages 对 index.html 固定 max-age=600，新版本部署后旧 HTML 引用的分包哈希已被删除 → 404，
   vue-router 静默中止导航，表现为「点按钮没反应」。此时整页跳到目标地址（带 r 时间戳绕开 HTML 缓存），10 秒内只自动重试一次防止死循环。 */
export const reloadNotice=ref('')
const RELOAD_KEY='zsxg:chunk-reload'
const CHUNK_ERROR=/Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Loading chunk [\w-]+ failed|Unable to preload CSS|ChunkLoadError/i
export function isChunkError(err:unknown){
 const msg=err instanceof Error?err.message:String(err||'')
 return CHUNK_ERROR.test(msg)
}
export function hardReload(fullPath?:string){
 const now=Date.now()
 let last=0
 try{last=Number(sessionStorage.getItem(RELOAD_KEY)||0)}catch{}
 if(now-last<10000){
  reloadNotice.value='页面刚刚更新过，请手动刷新后重试。'
  return false
 }
 try{sessionStorage.setItem(RELOAD_KEY,String(now))}catch{}
 reloadNotice.value='页面已更新，正在重新加载…'
 let url:URL
 if(fullPath!==undefined)url=new URL(router.options.history.createHref(fullPath),location.origin)
 else url=new URL(location.href)
 url.searchParams.set('r',String(now))
 location.replace(url.pathname+url.search+url.hash)
 return true
}
router.onError((err,to)=>{
 if(isChunkError(err)&&!hardReload(to?.fullPath))console.error(err)
})
export default router
