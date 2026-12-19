import {picture} from './homeData'

/* 寻光硕果 · 页面内容
 * 所有数字均来自团队公众号推文或已公开材料；未交接的材料只写“待交接”，不补假设值。 */

export const metrics=[
 {name:'走访单位',value:'10+',unit:'处',note:'麻家渡商户、华周壹兰车间、竹山桃花源绿松石博物馆等走访单位（含 7 月 15 日双线走访）'},
 {name:'有效问卷',value:'近 500',unit:'份',note:'两轮线下回收，剔除空白、前后矛盾与填写时间异常后保留；7 月 13 日完成归档'},
 {name:'原创推文',value:'10',unit:'篇',note:'公众号「琢石寻Guang」，截至 2026 年 7 月 15 日'},
 {name:'实践日',value:'18',unit:'天',note:'推文明确记载的活动日期，含前期筹备'},
 {name:'文化课堂',value:'1',unit:'堂',note:'十堰市档案馆暑期托管班，与青春火支教服务团合作'},
 {name:'互动展项',value:'6',unit:'个',note:'灵石文化专题：原石观察、形成动画、琢磨对照、历史年表、竹山松石、知识问答'},
] as const

export const overviewNote='统计截止 2026 年 7 月 15 日。以上为已核实并可在站内追溯的指标，未公开的数据不写入总览。'

export const highlights=[
 {title:'团队宣传海报',desc:'已公开的代表作品，支持放大与下载原图。',image:'poster.jpg',action:'poster',cta:'查看作品'},
 {title:'灵石文化互动科普展',desc:'把调研材料转成可操作的科普展项，含 6 个展项与 3 道知识问答。',image:'mineral.png',action:'culture',cta:'进入展项'},
 {title:'总结报告',desc:'结项总结报告与调研报告正式版尚未交接。为避免展示未定稿内容，此处留待补充。',image:picture('9-1'),action:'pending',cta:'待交接'},
] as const

export const sections=[
 ['overview','成果总览'],['research','调研成果'],['files','文件资料'],['works','原创作品'],['contribution','社会贡献'],['growth','总结成长']
] as const

export const research={
 purpose:'了解师生、居民、游客与一线商户对绿松石文化的认识与兴趣点，为后续非遗传播、文创设计和地方产业调研提供依据。',
 objects:['校园周边师生','十堰城区居民与游客','城区商圈及麻家渡一线商户'],
 method:['同一份纸质问卷，两轮线下采集（7 月 12–13 日），校园周边、街道商圈与线下交易场所分组走访。','回收后集中核查：识别空白、前后矛盾与填写时间异常的记录，交叉复核。','按样本编号、采集来源和选项编码录入电子文档，开放题单独标注典型回答。'],
 rows:[
  ['有效问卷','近 500 份（两轮线下回收，交叉复核后保留）'],
  ['回收总数','待团队补充（当前公开材料只给出有效份数）'],
  ['剔除规则','空白、答案前后矛盾、填写时间异常（据《归整五百卷，琢石始有基》）'],
  ['抽样方式','便利抽样，非概率抽样；覆盖校园、城区商圈与麻家渡部分商户'],
  ['数据分析','交叉统计与主要发现尚未随结项材料公开'],
 ],
 limits:'样本集中在十堰城区与校园周边，商户样本有限；结论不宜直接外推至竹山全县从业者。问卷统计结果公布前，本页不展示模拟图表。',
 links:[6,8] as const
}

export type FileItem={title:string,format:string,size:string,version:string,date:string,status:'public'|'pending',to?:string,note?:string}

export const files:FileItem[]=[
 {title:'选题手记｜为什么从一块绿松石出发',format:'TXT',size:'599 B',version:'v1.0',date:'2026-07',status:'public',to:'/chronicles?read='+encodeURIComponent('选题手记｜为什么从一块绿松石出发.txt')},
 {title:'实地调研｜7 月 15 日，双线走访与博物馆研学',format:'TXT',size:'733 B',version:'v1.0',date:'2026-07',status:'public',to:'/chronicles?read='+encodeURIComponent('实地调研｜7月15日，双线走访与博物馆研学.txt')},
 {title:'团队宣传海报',format:'JPG',size:'449 KB',version:'v1.0',date:'2026-07',status:'public',to:'poster'},
 {title:'琢石寻光 · 原始推文合集（10 篇）',format:'微信图文',size:'—',version:'—',date:'2026-06 至 2026-07',status:'public',to:'/chronicles?view=posts'},
 {title:'暑期社会实践总结报告',format:'PDF',size:'—',version:'—',date:'—',status:'pending'},
 {title:'绿松石产业调研报告',format:'PDF',size:'—',version:'—',date:'—',status:'pending'},
 {title:'问卷空表与样本说明',format:'PDF',size:'—',version:'—',date:'—',status:'pending'},
 {title:'结项答辩演示稿',format:'PDF',size:'—',version:'—',date:'—',status:'pending'},
 {title:'绿松石文化科普手册',format:'PDF',size:'—',version:'—',date:'—',status:'pending'},
]

export type Work={title:string,category:string,author:string,purpose:string,process:string,image:string,to?:string,preview?:'poster'|'culture'|'read'|'site'}

export const works:Work[]=[
 {title:'团队宣传海报',category:'宣传作品',author:'琢石寻光实践团宣传组',purpose:'用于实践宣传与各平台账号引流。',process:'以竹山山水与队员身影为画面底色，放置队徽、校徽、实践队名与地点，配四个平台二维码。',image:'poster.jpg',preview:'poster'},
 {title:'灵石文化互动科普展',category:'互动展项',author:'琢石寻光实践团网站建设组',purpose:'把走访与查阅到的绿松石材料，转化为访客可以动手操作的科普内容。',process:'从原石三维观察出发，依次设计形成动画、琢磨对照、历史年表、竹山松石案例与知识问答，并标注示意性质与参考来源。',image:'mineral.png',preview:'culture'},
 {title:'选题手记｜为什么从一块绿松石出发',category:'调研文章',author:'琢石寻光实践团',purpose:'说明选题缘由与团队想在竹山弄清楚的四个问题。',process:'从海报上的原石出发，提出“谁读懂纹理、作品如何走向市场”的问题，整理为公开阅读文本。',image:'9-0',preview:'read'},
 {title:'琢石寻光展示网站',category:'网站',author:'琢石寻光实践团网站建设组',purpose:'集中呈现团队、实践经过、成果材料与文化专题，供评审查阅与公众浏览。',process:'沿用 Vue 3 + Vite 静态站，按六页信息架构组织；内容以结构化清单和资料文件夹维护，未接入账号系统或在线管理后台。',image:'team-summer.png',to:'/'},
]

export const contributions=[
 ['十堰市档案馆暑期托管班儿童','与青春火支教服务团合作，开展 1 堂绿松石文化课，从竹山传说讲到古埃及饰物与玛雅镶嵌工艺。','已开展；课堂问答互动（据推文记录）','未收集书面反馈或满意度评分。'],
 ['麻家渡商户、华周壹兰车间、桃花源绿松石博物馆','7 月 15 日双线走访，记录终端市场、加工工序与博物馆研学内容。','已走访；整理进推文与调研素材','尚未向受访单位提交正式调研报告。'],
 ['校园师生、城区居民游客与一线商户','7 月 12–13 日两轮线下问卷，回收并归档近 500 份有效样本。','已完成采集与归档','问卷分析结论待整理公布。'],
 ['竹山绿松石产业（建议与报告）','计划汇总一线调研资料形成调研报告，为地方文旅与企业发展提供参考。','尚未提交','在正式提交并获得采纳依据前，不表述为落地成效。'],
] as const

export const growth={
 done:['完成 10+ 处单位走访与 2 轮线下问卷，归档近 500 份有效样本','登记 10 篇原创推文，建设 6 个科普展项','在十堰市档案馆开展 1 堂绿松石文化课'],
 improve:[
  '问卷样本以十堰城区与校园周边为主，后续可补充竹山本地商户与从业者样本。',
  '人物访谈目前以公众号编辑整理为主，逐字原话、授权范围与影音资料仍需补齐。',
  '问卷交叉统计与正式调研报告仍在整理中，暂未对外公布结论。',
 ],
 next:['完成调研报告并向受访单位回馈','补齐访谈原话、授权与影音资料','交接总结报告、问卷汇总与媒体清单后更新本页'],
 memberNotes:'团队成员个人心得待收齐后补充。'
}
