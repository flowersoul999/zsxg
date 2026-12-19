import posts from './posts.json'
import {previews} from './fieldPreviews'
const base=import.meta.env.BASE_URL
// 原图（jpg）：仅用于点击放大预览，保证大图清晰度
export const picture=(file:string)=>`${base}field/${file}.jpg`
// 卡片/列表用的 WebP 派生图：640 与 1024 两档，配 srcset 由浏览器按屏幕挑
export const shot=(file:string,size:640|1024=1024)=>`${base}field/${file}-${size}.webp`
export const shotSet=(file:string)=>`${shot(file,640)} 640w, ${shot(file,1024)} 1024w`
export const read=(i:number)=>({path:'/chronicles',query:{view:'posts',read:posts[i].id}})
// 从首页足迹进入「琢石纪事 · 实践历程」对应日期与场次
export const dayLink=(day:number,part=0)=>({path:'/chronicles',query:{stop:String(day),...(part?{part:String(part)}:{})}})
export const stops=[
 {i:1,day:0,part:0,label:'专家座谈',photo:'5-1',x:22,y:10},
 {i:2,day:1,part:0,label:'瞿光玉工作室',photo:'2-2',x:61,y:18},
 {i:3,day:2,part:0,label:'产业学院',photo:'3-5',x:72,y:34},
 {i:4,day:3,part:0,label:'专项培训',photo:'4-0',x:33,y:33},
 {i:6,day:4,part:0,label:'街头问卷',photo:'6-7',x:19,y:50},
 {i:7,day:5,part:0,label:'档案馆课堂',photo:'7-0',x:49,y:53},
 {i:8,day:5,part:1,label:'问卷归档',photo:'8-1',x:81,y:55},
 {i:9,day:6,part:0,label:'麻家渡商户',photo:'9-8',x:28,y:74,desc:'一组走进麻家渡商铺，向经营者了解家族店铺传承和不同顾客的选购需求。'},
 {i:9,day:6,part:1,label:'华周壹兰车间',photo:'9-5',x:70,y:74,desc:'另一组前往华周壹兰，观察生产加工的具体工序，了解企业如何打造自己的品牌。'},
 {i:9,day:6,part:2,label:'桃花源绿松石博物馆',photo:'9-0',x:49,y:91,desc:'两组队员在竹山桃花源绿松石博物馆汇合，把沿途听到的专业术语与展柜里的矿料标本一一对照。'}
]
export type Photo={src:string;title:string;web?:string;set?:string;thumb?:string;preview?:string}
export const photos:Photo[]=[['9-1','博物馆研学'],['2-2','观摩手工雕刻'],['6-7','街头问卷调研'],['3-5','产业学院培训'],['7-0','档案馆文化课堂'],['8-1','核对问卷'],['9-5','走进生产车间'],['9-0','博物馆前的队员们'],['2-4','与传承人座谈'],['0-3','琢石寻光实践团合影']].map(([id,title])=>({src:picture(id),web:shot(id,1024),set:shotSet(id),thumb:shot(id,640),preview:previews[id],title}))
const extra=import.meta.glob<string>('../资料/影像/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}',{eager:true,query:'?url',import:'default'})
photos.unshift(...Object.entries(extra).map(([file,src])=>({src,title:file.split('/').pop()!.split('.')[0]})))
export const film=Object.values(import.meta.glob<string>('../资料/影像/*.{mp4,MP4}',{eager:true,query:'?url',import:'default'}))[0]
export const group=Object.values(import.meta.glob<string>('../资料/团队/*.{jpg,png,webp,jpeg,JPG,JPEG,PNG}',{eager:true,query:'?url',import:'default'}))[0]||shot('9-0',1024)
// 首页精选纪实：主推篇目与右侧三篇，改编号即可调整，不必改组件
export const featured={lead:9,list:[[2,'2-1'],[7,'7-0'],[6,'6-7']] as [number,string][]}
export const achievements=[
 {title:'近 500 份问卷的整理与归档',image:shot('8-1'),desc:'两轮问卷如何筛选、核对并建立电子样本库？',to:'/results?view=research'},
 {title:'给孩子的绿松石文化课',image:shot('7-0'),desc:'在十堰市档案馆，从竹山传说讲到世界各地的镶嵌工艺。',to:'/results?view=contribution'},
 {title:'琢石寻光主题海报',image:base+'poster-card.webp',desc:'查看团队宣传海报，保存原图或识别平台二维码。',to:''},
 {title:'从市场到车间的双线调研',image:shot('9-5'),desc:'对照市场走访、企业生产和博物馆研学记录。',to:read(9)},
 {title:'绿松石互动科普展',image:shot('9-1'),desc:'转动原石模型，观察矿物沉淀与琢磨过程。',to:'/culture'},
 {title:'实践团原创推文集',image:shot('2-4'),desc:'从项目筹备到竹山调研，阅读团队发布的系列文章。',to:'/chronicles?view=posts'}
]
