export type ReportLink={name:string;url:string}

// 投稿统计表（docs.qq.com/sheet/DV0duemhkRk15UmJx）共 99 条：4 条自营矩阵 + 95 条同题转载。
// 原表「级别」只有自营媒体矩阵 / 正常网站两类，未提供国家级、省市级依据，不另作标注。
export type Report={
 outlet:string
 title:string
 date:string
 url:string
 summary:string
 kind:'原创'|'转载'
 origin?:string
 screenshot?:string
 level?:'自营媒体矩阵'|'正常网站'
 links?:ReportLink[]
}

export const reports:Report[]=[
 {outlet:'小红书',title:'大学生钻进山里只为一颗会发光的石头',date:'2026-6-12',url:'http://xhslink.com/o/AWCMnek355Q',summary:'团队在小红书发布的原创内容。',kind:'原创',level:'自营媒体矩阵'},
 {outlet:'QQ',title:'盛夏已至，青春正燃🌿',date:'2026-6-12',url:'https://h5.qzone.qq.com/ugc/share/D8FB1AFF1594E8FD403B90857DD6E647?uw=3467189792&subtype=0&qq_aio_chat_type=3&loginfrom=4&jumptoqzone=1&blog_photo=0&appid=311&ciphertext=D8FB1AFF1594E8FD403B90857DD6E647&g_f=&_wv=1',summary:'团队在QQ发布的原创内容。',kind:'原创',level:'自营媒体矩阵'},
 {outlet:'抖音',title:'湖北汽车工业学院「琢石寻光」',date:'2026-6-12',url:'https://v.douyin.com/06sRGucE48o/',summary:'团队在抖音发布的原创内容。',kind:'原创',level:'自营媒体矩阵'},
 {outlet:'公众号',title:'以石为媒，共探非遗文创融合发展之道',date:'2026-6-16',url:'https://mp.weixin.qq.com/s/AEldpBePB5NmFRK3z9nQuQ',summary:'团队在公众号发布的原创内容。',kind:'原创',level:'自营媒体矩阵'},
 {outlet:'95 家网站',title:'湖北汽车工业学院：深耕竹山松石非遗沃土，点亮非遗文创之光',date:'2026-06-19',url:'http://jkw.news/news/xinwen/2026/0618/52527.html',summary:'团队原创稿件经网站转载，原表登记 95 家网站，撰稿人郑博文、孙琳敏。',kind:'转载',origin:'团队原创稿',level:'正常网站',links:[
  {name:'健康网资讯',url:'http://jkw.news/news/xinwen/2026/0618/52527.html'},
  {name:'第一财经网',url:'http://www.diyicaijing.top/a/news/xinwen/2026/0618/47520.html'},
  {name:'中华电商网',url:'http://www.dianshangwang.top/a/news/xinwen/2026/0618/46707.html'},
  {name:'中华财经网',url:'http://www.caijingnews.top/a/news/xinwen/2026/0618/50301.html'},
  {name:'第一金融网',url:'http://www.newxww.com/a/news/xinwen/2026/0618/49982.html'},
  {name:'中国品牌网',url:'http://www.pinpainews.top/a/news/xinwen/2026/0618/52951.html'},
  {name:'母婴信息网',url:'http://www.muyingwang.top/a/news/xinwen/2026/0618/51559.html'},
  {name:'时尚圈',url:'http://www.shishangquan.top/a/news/xinwen/2026/0618/51888.html'},
  {name:'华夏财经网',url:'http://www.caijingxinwen.top/a/news/xinwen/2026/0618/55322.html'},
  {name:'家居简讯',url:'http://www.jiaju.zhgzx.cc/a/news/xinwen/2026/0618/53055.html'},
  {name:'中国商业圈',url:'http://www.shangye.zhgzx.cc/a/news/xinwen/2026/0618/53439.html'},
  {name:'科技战略网',url:'http://zhanlvo.newxww.com/a/news/xinwen/2026/0618/52082.html'},
  {name:'中华学习网',url:'http://studywang.xvaw.top/a/news/xinwen/2026/0618/49814.html'},
  {name:'财经讯',url:'http://www.caijingxun.com/a/news/xinwen/2026/0618/52539.html'},
  {name:'汽车期刊',url:'http://qikan.qchxww.top/a/news/xinwen/2026/0618/48984.html'},
  {name:'中国财经资讯',url:'http://www.caijingzaixian.top/a/news/xinwen/2026/0618/53008.html'},
  {name:'科技资讯网',url:'http://kejixinwen.ncbxn.top/a/news/xinwen/2026/0618/49405.html'},
  {name:'中国娱乐圈',url:'http://www.yulew.top/a/news/xinwen/2026/0618/47965.html'},
  {name:'资讯圈',url:'http://quan.newxww.com/a/news/xinwen/2026/0618/50247.html'},
  {name:'财经简讯',url:'http://www.whxww.top/a/news/xinwen/2026/0618/49955.html'},
  {name:'中国家电网',url:'http://www.abka.top/a/news/xinwen/2026/0618/46496.html'},
  {name:'热点资讯圈',url:'http://www.redian.zxxnews.com/a/news/xinwen/2026/0618/48900.html'},
  {name:'中国生活消费网',url:'http://xiaofei.lifewang.top/news/xinwen/2026/0618/48719.html'},
  {name:'中国视窗',url:'http://www.akkn.top/a/news/xinwen/2026/0618/49594.html'},
  {name:'环球新闻网',url:'http://www.bvmrr.top/a/news/xinwen/2026/0618/49268.html'},
  {name:'国民教育网',url:'http://www.bvmrr.top/a/news/xinwen/2026/0618/49268.html'},
  {name:'历史资讯网',url:'http://zixun.lishiwang.top/a/news/xinwen/2026/0618/46936.html'},
  {name:'生活消费在线',url:'http://www.shxfzx.zxxnews.com/a/news/xinwen/2026/0618/48469.html'},
  {name:'中华教育培训网',url:'http://peixun.eduwang.top/a/news/xinwen/2026/0618/46044.html'},
  {name:'生活文化网',url:'http://life.whxww.top/news/xinwen/2026/0618/47760.html'},
  {name:'时尚焦点网',url:'http://www.cvgts.top/a/news/xinwen/2026/0618/46782.html'},
  {name:'家居讯',url:'http://www.jiajuxinwen.top/a/news/xinwen/2026/0618/46967.html'},
  {name:'中国科技要闻',url:'http://kejixinwen.waeo.top/a/news/xinwen/2026/0618/47285.html'},
  {name:'科技简讯',url:'http://www.keji.zxxnews.com/a/news/xinwen/2026/0618/47944.html'},
  {name:'中华健康快报',url:'http://www.jiankangnews.top/a/news/xinwen/2026/0618/48623.html'},
  {name:'体育资讯网',url:'http://tiyu.zixunw.top/a/news/xinwen/2026/0618/45759.html'},
  {name:'中国财经圈',url:'http://www.caijing.zhgzx.cc/a/news/xinwen/2026/0618/47565.html'},
  {name:'中国新闻头条',url:'http://www.toutiao.zhgzx.cc/a/news/xinwen/2026/0618/49056.html'},
  {name:'财经技术网',url:'http://www.cxccom.top/a/news/xinwen/2026/0618/47406.html'},
  {name:'教育圈',url:'http://www.cxxzw.top/a/news/xinwen/2026/0618/45544.html'},
  {name:'科技资讯圈',url:'http://keji.newxww.com/a/news/xinwen/2026/0618/47099.html'},
  {name:'天下财经网',url:'http://www.mnpu.top/a/news/xinwen/2026/0618/47650.html'},
  {name:'汽车资讯网',url:'http://www.qchxww.top/a/news/xinwen/2026/0618/46444.html'},
  {name:'汽车信息网',url:'http://www.qiche.zxxnews.com/a/news/xinwen/2026/0618/46441.html'},
  {name:'生活消费圈',url:'http://www.jmui.top/news/xinwen/2026/0618/47255.html'},
  {name:'家居圈',url:'http://quan.jiajuxinwen.top/news/xinwen/2026/0618/45887.html'},
  {name:'第一财经新闻网',url:'http://diyi.jinrongwang.top/a/news/xinwen/2026/0618/48022.html'},
  {name:'焦点新闻网',url:'http://www.jiaodianwang.top/a/news/xinwen/2026/0618/48066.html'},
  {name:'娱乐新闻网',url:'http://xinwen.yulew.top/a/news/xinwen/2026/0618/45474.html'},
  {name:'汽车资讯圈',url:'http://www.qichexun.top/a/news/xinwen/2026/0618/46562.html'},
  {name:'旅游资讯网',url:'http://www.lvyounews.top/news/xinwen/2026/0618/45460.html'},
  {name:'中华历史网',url:'http://www.lishiwang.top/a/news/xinwen/2026/0618/45820.html'},
  {name:'中国汽车馆',url:'http://guan.qcfxw.top/news/xinwen/2026/0618/46044.html'},
  {name:'生活馆',url:'http://www.lifewang.top/news/xinwen/2026/0618/47170.html'},
  {name:'奇闻异事网',url:'http://www.qwys.zxxnews.com/html/news/xinwen/2026/0618/45404.html'},
  {name:'中国生活圈',url:'http://www.life.zxxnews.com/a/news/xinwen/2026/0618/47915.html'},
  {name:'财经第一线',url:'http://www.tccww.top/a/news/xinwen/2026/0618/48032.html'},
  {name:'教育焦点网',url:'http://jiaodian.jiaoyucom.top/a/news/xinwen/2026/0618/45614.html'},
  {name:'教育讯',url:'http://zixun.eduwang.top/a/news/xinwen/2026/0618/46147.html'},
  {name:'区块链焦点网',url:'http://qkl.jiaodianwang.top/news/xinwen/2026/0618/47575.html'},
  {name:'中国快讯网',url:'http://www.waeo.top/a/news/xinwen/2026/0618/46819.html'},
  {name:'中国汽车头条',url:'http://www.qiche.zhgzx.cc/a/news/xinwen/2026/0618/45259.html'},
  {name:'时尚新闻网',url:'http://www.shishang.zxxnews.com/a/news/xinwen/2026/0618/44593.html'},
  {name:'影视资讯网',url:'http://www.xvaw.top/a/news/xinwen/2026/0618/43524.html'},
  {name:'中娱网',url:'http://www.zhhxxw.top/a/news/xinwen/2026/0618/44059.html'},
  {name:'生活日报',url:'http://www.mnui.top/news/xinwen/2026/0618/45812.html'},
  {name:'情感资讯网',url:'http://qinggan.zixunw.top/a/news/xinwen/2026/0618/44676.html'},
  {name:'母婴资讯网',url:'http://www.muying.zxxnews.com/a/news/xinwen/2026/0618/45272.html'},
  {name:'亲子教育网',url:'http://jiaoyu.qinziquan.top/a/news/xinwen/2026/0618/44182.html'},
  {name:'汽车简讯',url:'http://jianxun.carnews.cc/a/news/xinwen/2026/0618/45177.html'},
  {name:'中华亲子网',url:'http://zhonghua.qinziquan.top/a/news/xinwen/2026/0618/44515.html'},
  {name:'生活消费网',url:'http://www.shenghuo.zhgzx.cc/a/news/xinwen/2026/0618/46326.html'},
  {name:'城市新闻网',url:'http://www.mittw.top/a/news/xinwen/2026/0618/46089.html'},
  {name:'中国茶叶网',url:'http://chaye.mvcn.top/a/news/xinwen/2026/0618/42610.html'},
  {name:'中国母婴网',url:'http://www.chinababyw.com/a/news/xinwen/2026/0618/45387.html'},
  {name:'母婴圈',url:'http://quan.muyingwang.top/a/news/xinwen/2026/0618/44384.html'},
  {name:'文化传播网',url:'http://www.wenhuawang.top/a/news/xinwen/2026/0618/44261.html'},
  {name:'经济建设网',url:'http://www.xvvbu.top/a/news/xinwen/2026/0618/45116.html'},
  {name:'汽车热点资讯网',url:'http://www.qcfxw.top/news/xinwen/2026/0618/44674.html'},
  {name:'高端时尚网',url:'http://lady.sszxw.top/news/xinwen/2026/0618/43865.html'},
  {name:'综合信息网',url:'http://www.sdxdx.top/a/news/xinwen/2026/0618/46221.html'},
  {name:'中国汽车报',url:'http://www.carnews.cc/a/news/xinwen/2026/0618/44545.html'},
  {name:'商业头条网',url:'http://www.shyttw.top/a/news/xinwen/2026/0618/45776.html'},
  {name:'网商中国',url:'http://www.quanw.top/a/news/xinwen/2026/0618/44720.html'},
  {name:'潮流复古网',url:'http://www.fuguwang.top/a/news/xinwen/2026/0618/44438.html'},
  {name:'中国商务报道网',url:'http://www.mzcbu.top/a/news/xinwen/2026/0618/44855.html'},
  {name:'生活焦点网',url:'http://jiaodian.shenghuowang.top/news/xinwen/2026/0618/45349.html'},
  {name:'天天资讯网',url:'http://tt.zixunw.top/a/news/xinwen/2026/0618/46106.html'},
  {name:'中国焦点资讯网',url:'http://jiaodian.newxww.com/a/news/xinwen/2026/0618/41214.html'},
  {name:'中国生活资讯网',url:'http://shenghuo.zixunw.top/news/xinwen/2026/0618/45404.html'},
  {name:'中国商业报道',url:'http://www.shangyequan.top/a/news/xinwen/2026/0618/45158.html'},
  {name:'家居生活网',url:'http://www.jjxww.top/a/news/xinwen/2026/0618/44758.html'},
  {name:'中国媒体网',url:'http://www.sdxvv.top/a/news/xinwen/2026/0618/45671.html'},
  {name:'汽车快报网',url:'http://www.rscvx.top/a/news/xinwen/2026/0618/44113.html'},
  {name:'亲子圈',url:'http://www.qinziquan.top/a/news/xinwen/2026/0618/44012.html'},
 ]},
]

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
