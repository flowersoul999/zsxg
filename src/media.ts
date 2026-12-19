import {reactive} from 'vue'
export const poster=import.meta.env.BASE_URL+'poster.jpg'
// 卡片/列表显示用 900w WebP（64KB），放大预览与下载仍用 poster.jpg 原图，避免首屏下载 449KB
export const posterCard=import.meta.env.BASE_URL+'poster-card.webp'
export const channels=['小红书','QQ','抖音','公众号']
export const positions=[20.15,31.15,42.12,53.1]
export const posterMeta={
 title:'探寻绿松石文化密码，赋能乡村特色产业发展',
 event:'2026 年暑期社会实践 · 湖北汽车工业学院 琢石寻光社会实践团',
 date:'2026 年 7 月发布',
}
export const platforms=[
 {name:'小红书',note:'实践日常与图文记录',handle:'海报第 1 个二维码'},
 {name:'QQ',note:'空间动态与活动推送',handle:'海报第 2 个二维码'},
 {name:'抖音',note:'短视频记录实践过程',handle:'海报第 3 个二维码，也可在抖音内搜索“琢石寻光”'},
 {name:'公众号',note:'原创推文与成果发布',handle:'海报第 4 个二维码，账号名「琢石寻Guang」'},
]
export const view=reactive({mode:'',index:0,url:'',title:''})
export function show(mode:string,index=0,url='',title=''){
 Object.assign(view,{mode,index,url,title})
}
