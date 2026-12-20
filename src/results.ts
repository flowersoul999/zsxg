// 实践数据取自 12 月 19 日团队汇报稿，证书按获奖对象分别收录。
export const metrics = [
  ['506','份','有效问卷'], ['9','场','访谈'], ['8','个','实践点位'], ['4','场','培训会']
]

export type Honor={
  title:string
  event:string
  recipient:string
  image?:string       // 有证书图时填 public/honors/<image>.jpg；未颁发证书的荣誉留空
  note?:string        // 无证书时的如实说明
}
const lingyan='教育部新时代高校「智驱领航 固本铸魂」育人共同体 · 2026 年度「百人领雁」专项社会实践'
export const honors:Honor[] = [
  { title:'全国百强团队', event:'2026 南风窗「调研中国」青年领导力公益计划', recipient:'琢石寻光社会实践团', image:'top100' },
  { title:'优秀实践团队', event:'2026 年度「百人领雁」专项社会实践', recipient:'琢石寻光社会实践团', image:'team' },
  { title:'优秀实践标兵', event:'2026 年度「百人领雁」专项社会实践', recipient:'郑博文', image:'model' },
  { title:'优秀调研报告', event:lingyan, recipient:'琢石寻光社会实践团', image:'report' },
  { title:'优秀宣传报道', event:lingyan, recipient:'琢石寻光社会实践团', image:'press' },
  { title:'优秀指导老师', event:'获奖信息待团队核对', recipient:'团队指导教师',
    note:'该项荣誉未颁发证书图片，依据团队获奖记录收录；获奖教师名单与赛事归属待团队核对。' }
]

export const stories = [
  { title:'在工作室，看一刀如何落下', photo:'2-2', post:2, text:'在瞿光玉老师的工作室，我们跟着刻刀的走向观察石料的纹理，也听他谈起绿松石雕刻技艺的传承。' },
  { title:'在街头，听市民谈松石', photo:'6-7', post:6, text:'从校园走到商圈和公园，我们询问市民从哪里认识绿松石、想了解哪些故事，再把回答逐份整理归档。' },
  { title:'在竹山，追踪一块石头的去向', photo:'9-5', post:9, text:'在麻家渡，我们听几代人讲述经营一家店的经历。在华周壹兰的车间，我们记录了原石变成成品的过程。' }
]

export const sections = [
  ['overview','成果总览'], ['honors','获奖荣誉'], ['research','调研成果'],
  ['contribution','社会贡献'], ['files','文件资料'], ['growth','总结成长']
]
