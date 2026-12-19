import {createRouter,createWebHashHistory} from 'vue-router'
import Home from '../pages/HomePage.vue'
import Exhibit from '../Exhibit.vue'
export const pages = [
 ['','首页',''],['team','寻光团队','认识实践团与我们的选题'],
 ['culture','灵石文化','从矿物的形成到镶嵌的技艺'],
 ['chronicles','琢石纪事','阅读来自竹山的实践手记'],
 ['results','寻光硕果','浏览实践作品与研究资料'],
 ['voice','山海传音','查看宣传海报与官方账号']
]
export default createRouter({
 history:createWebHashHistory(),
 routes:[...pages.map(([slug,title])=>({path:'/'+slug,name:title,component:slug==='chronicles'?()=>import('../pages/Chronicles.vue'):slug==='team'?()=>import('../pages/TeamPage.vue'):slug?Exhibit:Home})),{path:'/:pathMatch(.*)*',redirect:'/'}],
 scrollBehavior:(to,from,saved)=>saved || (to.path==='/results' && to.query.view==='survey' ? {el:'#survey',top:60} : {top:0})
})




