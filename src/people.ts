export const sheets=['专家与指导团队','团队成员介绍 · 上','团队成员介绍 · 下'].map((title,i)=>({title,url:import.meta.env.BASE_URL+'people/'+i+'.webp'}))
export const filters=['全部','专家顾问','指导老师','团队统筹','调研访谈','宣传影像','综合保障']
/** 未列入此名单的成员视为未获公开授权：仅展示小组与岗位，不展示姓名、照片与个人简介 */
export const privateMembers:string[]=[]
/** 成员个人感悟（可选，按姓名填写后显示在成员详情弹窗中） */
export const insights:Record<string,string>={}
type PortraitSource = [sheet:number,x:number,y:number,w:number] | [file:string]
const rows:[string,string,number[],string,number,...PortraitSource][]=[
 ['徐平','专家顾问、团队导师',[1],'竹山县绿松石行业协会副会长、《绿松石文化》杂志副主编。指导项目开发、资源对接和文旅宣传。',1,0,145,8,242],
 ['瞿光玉','专家顾问',[1],'湖北省工艺美术大师、绿松石雕刻技艺省级非物质文化遗产传承人。在工作室为队员示范雕刻与打磨。',2,0,704,5,244],
 ['郑博文','队长',[3],'负责团队建设，统筹调研实践，撰写调研报告。',4,0,1278,24,220],
 ['李惠敏','指导老师',[2],'汽车智能制造学院辅导员，负责团队整体管理，统筹项目运转。',1,0,149,508,228],
 ['赵芳','指导老师',[2],'汽车智能制造学院辅导员，负责队员培训和选题指导。',4,0,724,501,226],
 ['刘文宇','指导老师',[2],'体育学院教师，负责后勤补给、行程风险评估及预案制定。',4,0,1287,504,226],

 ['黄帅杰','宣传部部长',[5],'统筹宣传部工作，擅长视频剪辑与摄影拍摄。',5,1,704,957,148],
 ['周万丰','综合部部长',[6,3],'负责后勤保障、行程对接与记录，擅长沟通对接和拍摄。',3,1,74,1210,163],
 ['周禹希','队员',[3],'参与团队统筹和项目运营，擅长撰写申报文稿。',4,1,711,1213,144],
 ['刘力铭','队员',[4],'负责团队对接、调研执行及采访访谈。',9,1,82,1465,149],
 ['李佳龙','队员',[4,6],'参与调研访谈和行程统筹，协助对接并整理行程记录。',6,1,709,1466,148],
 ['孙琦越','队员',[6],'管理团队财务，参与文创产品设计和实践行程记录。',5,2,77,459,151],
 ['刘文博','队员',[5],'负责微信公众号运营，擅长文稿撰写和图文制作。',5,'liu-wenbo-v2.webp'],
 ['杨志鑫','队员',[4,6],'撰写每日实践日志与访谈纪要，记录账本收支。',8,2,85,709,149],
 ['韩秋阳','队员',[5],'负责 QQ 动态运营，参与文案、宣传内容和工作总结撰写。',5,2,713,713,146],
 ['周新嵛','队员',[5],'负责抖音账号运营，擅长照片拍摄、视频录制与剪辑。',5,2,66,966,171],
 ['黄贞灵','队员',[5],'负责小红书运营，参与视频剪辑、图片处理和拍摄。',5,2,716,964,146],
 ['张垚琳','队员',[5,6],'协助撰写新闻稿，整理会议记录、行程记录及实践资料。',4,2,86,1214,144],
 ['刘菲洋','队员',[6],'负责物资采购、行程记录、会议纪要整理及师生对接。',4,2,712,1212,152],
 ['孙琳敏','队员',[5],'负责新闻稿撰写与投稿。',5,2,358,1474,165],
 ['佘运祯','队员',[6,5],'负责后勤宣发、物资采购。',4,'she-yunzhen.jpg']
]
function portraitStyle(source:PortraitSource){
 if(source.length===1) return {
   backgroundImage:'url("'+import.meta.env.BASE_URL+'people/'+source[0]+'")',
   backgroundSize:'contain',
   backgroundPosition:'center bottom',
   aspectRatio:'156 / 184'
 }
 const [sheet,x,y,w]=source
 const [width,height]=[[1669,954],[1280,2144],[1280,2087]][sheet]
 const h=sheet===0?w:Math.min(184,w*1.19)
 return {backgroundImage:'url("'+sheets[sheet].url+'")',backgroundSize:width/w*100+'% '+height/h*100+'%',backgroundPosition:x/(width-w)*100+'% '+y/(height-h)*100+'%',aspectRatio:String(w/h)}
}
export const people=rows.map(([name,role,tags,bio,post,...source])=>{
 const sheet=source[0], portrait=portraitStyle(source)
 return {name,role,tags,bio,post,sheet,portrait,publicOk:!privateMembers.includes(name),insight:insights[name]}
})
export const studentCount=people.filter(p=>p.role==='队长'||p.role==='队员'||p.role.endsWith('部长')).length
