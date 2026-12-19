import articles from './articles.json'
import posts from './posts.json'
import {picture,shot} from './homeData'
const labels=[
 ['出征纪实'],['人物采访','文化宣传'],['人物采访','实地调研'],['文化宣传','实地调研'],['出征纪实'],
 ['实践总结','出征纪实'],['实地调研'],['志愿服务','文化宣传'],['实践总结','实地调研'],['实地调研','人物采访']
]
const covers=['0-3','5-1','2-1','3-5','4-0','2-4','6-7','7-0','8-1','9-0']
export const library=posts.map((p,i)=>{
 const text=articles.find(a=>a.id===p.id)!
 return {...p,...text,i,cover:shot(covers[i]),coverFull:picture(covers[i]),labels:labels[i]}
})
export const dates=[
 {day:'6 月 15 日',items:[1],place:'专家座谈会',short:'专家座谈会'},
 {day:'7 月 5 日',items:[2],place:'瞿光玉工作室',short:'瞿光玉工作室'},
 {day:'7 月 6 日',items:[3],place:posts[3].place,short:'绿松石产业学院'},
 {day:'7 月 9 日',items:[4],place:'团队专项培训会',short:'专项培训会'},
 {day:'7 月 12 日',items:[6],place:posts[6].place,short:'校园与城区商圈'},
 {day:'7 月 13 日',items:[7,8,6],place:'十堰市档案馆、问卷整理教室及城区商圈',short:'档案馆 · 问卷整理'},
 {day:'7 月 15 日',items:[9],place:posts[9].place,short:'麻家渡 · 博物馆'}
]

// 人物访谈：现阶段的公开材料只有公众号推文的编辑整理稿，逐字原话与影音资料待团队授权后补充
export const stories=[
 {name:'瞿光玉',role:'绿松石雕刻技艺传承人',title:'在工作台前，看一刀如何落下',photo:'2-1',post:2,
  date:'7 月 5 日',place:'瞿光玉工作室',edited:true,
  authorization:'根据团队公众号走访推文整理，采用第三人称转述；受访者逐字原话与影音资料尚未提供，待确认授权范围后补充。',
  quotes:[] as string[],
  notes:[['从一排原石开始','瞿光玉老师带着队员看原石、半成品和摆件。把这三样东西放在一起，大家才看清，一件作品的轮廓怎样从石头原有的纹路里显出来。'],['坐下来谈传承','看完握刀、打磨与修形的示范，队员和瞿老师围坐下来，聊手艺传承的困难，也聊年轻人会喜欢什么样的文创。瞿老师结合自己的从业经历，分享了对行业变化的观察。']]},
 {name:'徐平',role:'团队导师、绿松石文化研究专家',title:'当绿松石遇见大漆',photo:'5-1',post:1,
  date:'6 月 15 日',place:'专家座谈会',edited:true,
  authorization:'根据公众号座谈会纪要编辑整理，采用第三人称转述；逐字原话与影音资料待补充。座谈会另有李惠敏老师与团队骨干参加。',
  quotes:[] as string[],
  notes:[['座谈会上的三个方向','6 月 15 日，徐平、李惠敏两位老师和团队骨干一起讨论，决定从产业调研、非遗传承和文旅传播三个方向展开工作。'],['走出传统摆件','在工作室交流时，徐平老师提出把绿松石的天然纹理与大漆的色彩结合起来，用枇杷叶底托多层刷制大漆、镶嵌绿松石薄片，开发茶盏、茶垫、礼盒等文创。队员由此把目光从传统摆件移向日常使用的物件。']]},
 {name:'麻家渡商户',role:'市场走访',title:'家族店铺与远方顾客',photo:'9-8',post:9,
  date:'7 月 15 日',place:'麻家渡商铺',edited:true,
  authorization:'受访商户未具名，仅收录公开推文中的概述；不含个人原话、姓名与影像，如需引用须另行取得授权。',
  quotes:[] as string[],
  notes:[['门店里关心什么','队员走进麻家渡商铺，与经营者聊家族店铺的传承，也询问海内外顾客在款式和用途上的不同需求。'],['把店里听到的带回展厅','商户谈起原料品级和稀缺性。队员带着这些词来到博物馆，对照矿料标本，再看店里的饰品与摆件是怎样选料和加工的。']]}
]

// 活动详情 → 成果链接（按推文 id 映射到成果页对应栏目）
const outcomeByPost:Record<string,{view:string,label:string}>={}
for(const p of library){
 const v=p.category==='社会调研'?'research':p.category==='公益课堂'?'contribution':'works'
 outcomeByPost[p.id]={view:v,label:v==='research'?'调研设计与样本口径':v==='contribution'?'社会贡献记录':'原创作品与资料'}
}
export const outcomeFor=(id:string)=>outcomeByPost[id]
