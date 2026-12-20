export type Report={
 outlet:string          // 媒体名称
 title:string           // 文章标题
 date:string            // 发布日期，如 2026-07-20
 url:string             // 原文链接
 summary:string         // 摘要
 kind:'原创'|'转载'      // 与团队原创稿的关系
 origin?:string         // 转载时注明原始来源
 screenshot?:string     // 报道截图（放进 public 或 import 后的地址）
}

export const reports:Report[]=[]

// 账号截图与团队补充数据。公众号的昨日阅读和分享不计入累计量。
export const accounts = [
  {channel:'小红书', label:'小红书', name:'琢石寻光', handle:'小红书号 63572997908',
   color:'#c33343', photo:'9-1', caption:'博物馆研学', description:'从博物馆展柜里的松石饰品，到工作室里的雕刻细节，跟着图文笔记看竹山。',
   metrics:[['笔记','10','篇'],['粉丝','9','人'],['获赞与收藏','59','次']]},
  {channel:'抖音', label:'抖音', name:'琢石寻光', handle:'抖音号 69220796871',
   color:'#292c40', photo:'9-5', caption:'走进生产车间', description:'跟着镜头走进竹山的街巷与车间，看看一块原石如何慢慢显出形状。',
   metrics:[['作品','12','个'],['粉丝','28','人'],['获赞','436','次']]},
  {channel:'公众号', label:'微信公众号', name:'琢石寻Guang', handle:'微信公众号',
   color:'#08704e', photo:'7-0', caption:'档案馆文化课堂', description:'从拜访雕刻匠人到给孩子们讲松石故事，每一站都有队员写下的现场手记。',
   metrics:[['已发表','10','篇'],['关注者','21','人']]},
  {channel:'QQ', label:'QQ空间', name:'琢石寻光', handle:'QQ空间',
   color:'#14699b', photo:'0-3', caption:'实践团合影', description:'在 QQ 空间看队员们的实践日常，和我们一起回到出发的那一天。',
   metrics:[['说说','16','条'],['相册','185',''],['访客','1189','']]}
]

// 12 月 19 日汇报稿，平台中稿量为分项，不能与总量相加。
export const coverage = [
  ['500','余篇','累计曝光有效稿件'],
  ['11','篇','国家级平台中稿'],
  ['60','余篇','省市级平台中稿']
]
