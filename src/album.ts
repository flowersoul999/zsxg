import {photos} from './homeData'

export type Shot={
 src:string
 title:string
 no:number
 kind:string
 place?:string
 when?:string
 caption?:string
 post?:number
 focus?:string
 web?:string
 thumb?:string
 set?:string
}

export const kinds=['全部','调研走访','课堂培训','团队合影']

// 按标题为相册补上地点、时间、说明与分类；未登记的补充图片归入“更多影像”
const notes:Record<string,Omit<Shot,'src'|'title'|'no'>>={
 '博物馆研学':{kind:'调研走访',place:'竹山桃花源绿松石博物馆',when:'7 月 15 日',post:9,focus:'50% 38%',caption:'两路调研在博物馆汇合。队员们对照展柜里的矿料标本，把门店与车间里听到的行业术语一一对上号。'},
 '观摩手工雕刻':{kind:'调研走访',place:'瞿光玉工作室',when:'7 月 5 日',post:2,focus:'50% 34%',caption:'原石、半成品与完成的摆件摆在一起。站在工作台前看师傅怎样下刀，才读懂一件作品如何成形。'},
 '街头问卷调研':{kind:'调研走访',place:'十堰城区商圈',when:'7 月 12–13 日',post:6,focus:'50% 30%',caption:'队员带着同一份纸质问卷走进街道与商圈，向路人和商户了解他们对绿松石文化的认识。'},
 '产业学院培训':{kind:'课堂培训',place:'绿松石产业学院',when:'7 月 6 日',post:3,caption:'团队骨干参加绿松石产业复合型人才培训班，把理论课程与实训操作结合，学习原石分级与手工雕刻。'},
 '档案馆文化课堂':{kind:'课堂培训',place:'十堰市档案馆',when:'7 月 13 日',post:7,focus:'46% 50%',caption:'与青春火支教服务团合作，为暑期托管班的孩子们带来一堂绿松石文化课，从竹山传说讲到镶嵌工艺。'},
 '核对问卷':{kind:'调研走访',place:'问卷整理',when:'7 月 13 日',post:8,caption:'队员逐份核查两轮回收的问卷，识别空白与前后矛盾的记录，交叉复核后保留近 500 份有效样本。'},
 '走进生产车间':{kind:'调研走访',place:'华周壹兰车间',when:'7 月 15 日',post:9,caption:'另一组队员走进华周壹兰的生产车间，在机器旁观察原石打磨的具体工序，了解企业如何打造自己的品牌。'},
 '博物馆前的队员们':{kind:'团队合影',place:'竹山桃花源绿松石博物馆',when:'7 月 15 日',post:9,caption:'走访结束，两组队员在博物馆门前留下一张合影。'},
 '与传承人座谈':{kind:'调研走访',place:'专家座谈',when:'6 月 15 日',post:1,caption:'老师与团队骨干围坐交流，梳理产业、非遗与文旅三个方向，为暑期调研定下基调。'},
 '琢石寻光实践团合影':{kind:'团队合影',place:'实践研讨会',when:'6 月 11 日',post:0,focus:'50% 42%',caption:'暑期社会实践研讨会后，琢石寻光与绿驰未来两支团队在会场留下合影。'}
}

export const shots:Shot[]=photos.map((p,i)=>({...p,no:i+1,...(notes[p.title]||{kind:'更多影像'})}))
export const pad=(n:number)=>String(n).padStart(2,'0')
