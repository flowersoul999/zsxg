<script setup lang="ts">
import {computed,ref,shallowRef,onMounted,onUnmounted,nextTick,watch} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {ArrowLeft,ArrowRight,ArrowUpRight,ArrowDown,Rotate3D,MoveHorizontal,RotateCcw} from 'lucide-vue-next'
import {show} from '../media'
import {library} from '../chronicles'

const route=useRoute(),router=useRouter()
const oreUrl=import.meta.env.BASE_URL+'ore.webp'

const tabs=['原石观察','形成动画','琢磨对照','历史年表','知识问答','竹山松石']
const caseList: {tag:string,title:string,place:string,date:string,post:number,voice?:number,text:string}[]=[
 {tag:'终端市场',title:'麻家渡商铺',place:'麻家渡',date:'7 月 15 日',post:9,voice:2,text:'一组队员走进麻家渡商铺，与经营者聊家族店铺的传承，也询问海内外顾客在款式和用途上的不同需求。'},
 {tag:'生产加工',title:'华周壹兰车间',place:'华周壹兰',date:'7 月 15 日',post:9,text:'另一组队员走进华周壹兰车间，观察原石打磨、镂空与抛光工序，了解企业打造品牌和转型时遇到的困难。'},
 {tag:'文化源头',title:'桃花源绿松石博物馆',place:'竹山桃花源',date:'7 月 15 日',post:9,text:'两路队员在博物馆汇合，对照矿料标本理解门店与车间提到的行业术语，从馆藏雕刻作品辨认工序，并了解上庸历史与地方传说。'},
 {tag:'人才培养',title:'绿松石产业学院',place:'湖北工业职业技术学院',date:'7 月 6 日',post:3,text:'团队骨干参加绿松石产业复合型人才培训班，学习原石分级标准与手工雕刻技法，思考数字技术如何帮助传统工艺的学习与展示。'},
 {tag:'非遗传承',title:'瞿光玉工作室',place:'竹山',date:'7 月 5 日',post:2,voice:0,text:'在省级非遗传承人瞿光玉的工作台前，队员看握刀、打磨与修形，也聊手艺传承的难处与年轻人喜欢的文创样式。'},
]

const stages=[
 ['下渗','含铜的酸性地下水沿着岩石裂隙向下流动。'],
 ['相遇','水与含磷、铝的矿物接触，发生反应。'],
 ['沉淀','含水的铜铝磷酸盐在裂隙中沉淀，逐渐形成绿松石。']
] as const
const dates=[
 ['古埃及','王室佩饰','古埃及的统治者曾佩戴绿松石首饰。'],
 ['商周时期','石上的刀痕','三千多年前，中国工匠已经开始雕琢绿松石。'],
 ['13 世纪','名字的旅程','绿松石英文名 turquoise 源自法语中的“土耳其石”，这个称呼记录了宝石进入欧洲的贸易路径。'],
 ['今天','从珠串到镶嵌','圆珠、弧面戒指和细小的镶嵌片，展示了工匠对材料的不同取舍。']
] as const
const quiz=[
 ['绿松石只呈绿色吗？',['是','也有蓝色'],1,'绿松石的色调从草绿到天蓝都有。'],
 ['哪一种水参与了图中矿物的形成？',['含铜的地下水','海水'],0,'地下水穿过裂隙，带来反应所需的铜。'],
 ['古代中国的工匠是否雕琢过绿松石？',['是','否'],0,'这门技艺已有三千多年的历史。']
] as const

/* 原石观察 */
const StoneModel=shallowRef<any>(null)
let loading3d=false
async function load3d(){
 if(StoneModel.value||loading3d)return
 loading3d=true
 try{StoneModel.value=(await import('../components/StoneModel.vue')).default}
 catch{fail3d()}
 finally{loading3d=false}
}
const spin=ref(true),modelReady=ref(false),focus=ref(-1)
const labels=['网状铁线','围岩']
function toggle3d(){
 spin.value=!spin.value
 focus.value=-1
 if(spin.value){modelReady.value=false;load3d()}
}
function fail3d(){
 spin.value=false
 modelReady.value=false
}

/* 形成动画 —— 岩层剖面：滚动进度驱动 canvas 分层显影（岩石 → 接触带 → 水流 → 矿脉） */
const geo={
 strata:import.meta.env.BASE_URL+'geology/strata.webp',
 slate:import.meta.env.BASE_URL+'geology/slate.webp',
 seep:import.meta.env.BASE_URL+'geology/seep.webp',
 seepPath:import.meta.env.BASE_URL+'geology/seep-path.webp',
 contact:import.meta.env.BASE_URL+'geology/contact.webp',
 deposit:import.meta.env.BASE_URL+'geology/deposit.webp',
 depositPath:import.meta.env.BASE_URL+'geology/deposit-path.webp',
}
const flowEl=ref<HTMLElement>(),pinEl=ref<HTMLElement>(),strataCanvas=ref<HTMLCanvasElement>()
const strataReady=ref(false)
const progress=ref(1),animated=ref(true)
const stage=computed(()=>Math.min(2,Math.floor(progress.value*3)))
const clamp01=(n:number)=>Math.min(1,Math.max(0,n))
/* 三个阶段的显影区间：水 0.01–0.30 ／ 接触带 0.35–0.49 ／ 矿脉 0.58–0.95 */
const waterAt=computed(()=>clamp01((progress.value-.01)/.29))
const contactAt=computed(()=>clamp01((progress.value-.35)/.14))
const oreAt=computed(()=>clamp01((progress.value-.58)/.37))
/* 分步查看（≤900px 或减少动态）：每步的起止进度 */
const STAGE_START=[0,.34,.65] as const,STAGE_END=[.32,.655,.985] as const
const GW=1520,GH=1000,MW=380,MH=250
let strataCtx:CanvasRenderingContext2D|null=null
let waterCv:HTMLCanvasElement|null=null,oreCv:HTMLCanvasElement|null=null,maskCv:HTMLCanvasElement|null=null
let geoLayers:{slate:HTMLImageElement,seep:HTMLImageElement,contact:HTMLImageElement,deposit:HTMLImageElement}|null=null
let pathWater:Uint8ClampedArray|null=null,pathOre:Uint8ClampedArray|null=null
let geoLoading=false,animRaf=0,visible=false,flowIO:IntersectionObserver|null=null
let playing=false,playFrom=0,playGoal=0,playT0=0,playDur=0
function initStrata(){
 const cv=strataCanvas.value
 if(strataCtx||!cv)return
 const ctx=cv.getContext('2d')
 if(!ctx)return
 strataCtx=ctx
 waterCv=document.createElement('canvas');waterCv.width=GW;waterCv.height=GH
 oreCv=document.createElement('canvas');oreCv.width=GW;oreCv.height=GH
 maskCv=document.createElement('canvas');maskCv.width=MW;maskCv.height=MH
}
const loadImg=(src:string)=>new Promise<HTMLImageElement>((res,rej)=>{const im=new Image();im.decoding='async';im.onload=()=>res(im);im.onerror=()=>rej(new Error(src));im.src=src})
function loadMask(src:string){
 return loadImg(src).then(im=>{
  const c=document.createElement('canvas');c.width=MW;c.height=MH
  const x=c.getContext('2d',{willReadFrequently:true})
  if(!x)throw new Error('ctx')
  x.drawImage(im,0,0,MW,MH)
  return x.getImageData(0,0,MW,MH).data
 })
}
async function loadStrata(){
 if(geoLoading||geoLayers)return
 geoLoading=true
 try{
  initStrata()
  const [slate,seep,contact,deposit,pw,po]=await Promise.all([
   loadImg(geo.slate),loadImg(geo.seep),loadImg(geo.contact),loadImg(geo.deposit),
   loadMask(geo.seepPath),loadMask(geo.depositPath),
  ])
  geoLayers={slate,seep,contact,deposit};pathWater=pw;pathOre=po
  strataReady.value=true
  drawStrata(performance.now())
  if(visible)kick()
 }catch{/* 纹理加载失败：保留海报图作降级，不报错 */}
 finally{geoLoading=false}
}
/* 把 380×250 的顺序图按阈值 reveal 切成柔边蒙版（顺序图 R 通道：0 最早显现，255 永不显现） */
let maskImg:ImageData|null=null
function revealMask(cv:HTMLCanvasElement,path:Uint8ClampedArray,reveal:number){
 const c=cv.getContext('2d')
 if(!c)return
 if(!maskImg)maskImg=c.createImageData(MW,MH)
 const d=maskImg.data
 const T=reveal*.98,S=.055
 for(let i=0,j=0,n=MW*MH;i<n;i++,j+=4){
  const a=(T-path[j]/255)/S
  d[j]=238;d[j+1]=250;d[j+2]=255
  d[j+3]=a<=0?0:a>=1?255:a*255
 }
 c.putImageData(maskImg,0,0)
}
function drawStrata(now:number){
 const ctx=strataCtx,L=geoLayers,wc=waterCv,oc=oreCv,mc=maskCv
 if(!ctx||!L||!wc||!oc||!mc||!pathWater||!pathOre)return
 const t=now/1000,p=progress.value,wA=waterAt.value,cA=contactAt.value,oA=oreAt.value
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
 ctx.clearRect(0,0,GW,GH)
 ctx.drawImage(L.slate,0,0,GW,GH)
 /* 接触带：相遇阶段浮起，沉淀阶段回落到常态 */
 if(cA>0){ctx.globalAlpha=cA*(1-.5*clamp01((p-.66)/.3));ctx.drawImage(L.contact,0,0,GW,GH);ctx.globalAlpha=1}
 /* 水流：沿裂隙从入口向下显影，叠一条向下移动的高光带 */
 if(wA>0){
  const x=wc.getContext('2d')
  if(x){
   x.globalCompositeOperation='source-over';x.globalAlpha=1
   x.clearRect(0,0,GW,GH)
   x.drawImage(L.seep,0,0,GW,GH)
   x.globalCompositeOperation='source-atop'
   for(let i=0;i<3;i++){
    const y0=((t*150+i*360)%1480)-320
    const gr=x.createLinearGradient(0,y0,0,y0+250)
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(240,253,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)')
    x.fillStyle=gr;x.fillRect(0,y0,GW,250)
   }
   if(wA<.999){revealMask(mc,pathWater,wA);x.globalCompositeOperation='destination-in';x.drawImage(mc,0,0,GW,GH)}
   x.globalCompositeOperation='source-over'
   ctx.drawImage(wc,0,0)
  }
 }
 /* 矿脉：从交汇中心向四周生长 */
 if(oA>0){
  const x=oc.getContext('2d')
  if(x){
   x.globalCompositeOperation='source-over';x.globalAlpha=1
   x.clearRect(0,0,GW,GH)
   x.drawImage(L.deposit,0,0,GW,GH)
   if(oA<.999){revealMask(mc,pathOre,oA);x.globalCompositeOperation='destination-in';x.drawImage(mc,0,0,GW,GH);x.globalCompositeOperation='source-over'}
   ctx.drawImage(oc,0,0)
  }
 }
 /* 交汇处的反应微光：相遇阶段亮起，进入沉淀后渐弱 */
 const react=clamp01((p-.34)/.1)*(1-clamp01((p-.7)/.22))
 if(react>.002){
  const pulse=.74+.26*Math.sin(t*2.4)
  const cx=812,cy=560,rr=200
  const gr=ctx.createRadialGradient(cx,cy,0,cx,cy,rr)
  gr.addColorStop(0,`rgba(206,255,234,${(.5*react*pulse).toFixed(3)})`)
  gr.addColorStop(.38,`rgba(110,236,200,${(.22*react*pulse).toFixed(3)})`)
  gr.addColorStop(1,'rgba(60,200,170,0)')
  ctx.globalCompositeOperation='lighter'
  ctx.fillStyle=gr;ctx.fillRect(cx-rr,cy-rr,rr*2,rr*2)
  ctx.globalCompositeOperation='source-over'
 }
 /* 四周轻微压暗，让画面收进卡片 */
 const vg=ctx.createRadialGradient(GW/2,GH*.46,GH*.34,GW/2,GH*.46,GW*.6)
 vg.addColorStop(0,'rgba(4,14,16,0)');vg.addColorStop(1,'rgba(4,14,16,.42)')
 ctx.fillStyle=vg;ctx.fillRect(0,0,GW,GH)
}
const easeInOut=(k:number)=>k<.5?2*k*k:1-2*(1-k)*(1-k)
function engine(now:number){
 animRaf=0
 if(playing){
  const k=playDur>0?clamp01((now-playT0)/playDur):1
  progress.value=playFrom+(playGoal-playFrom)*easeInOut(k)
  if(k>=1)playing=false
 }
 drawStrata(now)
 if(playing||(visible&&animated.value))animRaf=requestAnimationFrame(engine)
}
function kick(){if(!animRaf&&(visible||playing))animRaf=requestAnimationFrame(engine)}
function playTo(from:number,to:number,dur:number){
 if(animated.value)return
 progress.value=from
 playFrom=from;playGoal=to;playT0=performance.now();playDur=dur;playing=true
 kick()
}
function pickStage(i:number){
 if(animated.value)return
 playTo(STAGE_START[i],STAGE_END[i],i===0?1100:1300)
}
function replay(){if(animated.value)return;playTo(0,1,4600)}
watch(progress,()=>{if(visible&&!animRaf)kick()})

/* 琢磨对照 / 历史年表 */
const split=ref(50),era=ref(0)

/* 知识问答 */
const q=ref(0),answer=ref(-1),score=ref(0)
function pick(i:number){
 if(answer.value>=0)return
 answer.value=i
 if(i===quiz[q.value][2])score.value++
}
function next(){q.value++;answer.value=-1}
function reset(){q.value=0;answer.value=-1;score.value=0}

/* 吸顶、滚动进度与目录联动 */
const masthead=ref<HTMLElement>(),stuck=ref(false)
const active=ref(0)
let raf=0,lockUntil=0,lockTarget=-1,syncTimer=0
const sections=()=>[...document.querySelectorAll<HTMLElement>('#culture-views > section')]
const dirOffset=()=>innerWidth<=900?0:((document.querySelector('.directory') as HTMLElement|null)?.offsetHeight||66)
function fromQuery(){
 const n=Number(route.query.view)
 return Number.isInteger(n)&&n>=0&&n<tabs.length?n:0
}
function measure(){
 raf=0
 stuck.value=(masthead.value?.getBoundingClientRect().bottom??1)<=1
 animated.value=!(matchMedia('(prefers-reduced-motion: reduce)').matches||innerWidth<=900)
 /* 目录高亮：哪一节的顶边越过了「吸顶目录下方 + 视野三分之一」的判定线 */
 const els=sections()
 if(els.length){
  const line=scrollY+dirOffset()+Math.min(innerHeight*.34,280)
  let idx=0
  for(let i=0;i<els.length;i++)if(els[i].getBoundingClientRect().top+scrollY<=line)idx=i
  const locked=performance.now()<lockUntil && lockTarget>=0 && Math.abs(scrollY-lockTarget)>2
  if(!locked&&idx!==active.value){
   active.value=idx
   if(!syncTimer)syncTimer=window.setTimeout(syncQuery,160)
  }
 }
 const el=flowEl.value,pin=pinEl.value
 if(!el||!pin)return
 if(!animated.value)return
 const top=parseFloat(getComputedStyle(pin).top)||0
 const total=el.offsetHeight-innerHeight+top
 const r=el.getBoundingClientRect()
 progress.value=total>0?clamp01((top-r.top)/total):1
}
function onScroll(){if(!raf)raf=requestAnimationFrame(measure)}
function syncQuery(){
 syncTimer=0
 if(Number(route.query.view||0)!==active.value)
  router.replace(active.value?{query:{view:String(active.value)}}:{query:{}})
}
function scrollToSection(i:number,behavior:ScrollBehavior='smooth'){
 const el=sections()[i]
 if(!el)return
 const off=dirOffset()
 const y=Math.max(0,el.getBoundingClientRect().top+scrollY-off)
 const smooth=behavior==='smooth'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(smooth&&Math.abs(y-scrollY)>4){lockTarget=y;lockUntil=performance.now()+1600}else lockTarget=-1
 scrollTo({top:y,behavior:smooth?'smooth':'auto'})
}
function go(i:number){
 active.value=i
 clearTimeout(syncTimer);syncTimer=0
 if(Number(route.query.view||0)!==i)router.replace(i?{query:{view:String(i)}}:{query:{}})
 scrollToSection(i)
}
watch(()=>route.query.view,()=>{
 const q=fromQuery()
 if(q!==active.value){active.value=q;lockTarget=-1;scrollToSection(q)}
})

onMounted(async()=>{
 addEventListener('scroll',onScroll,{passive:true})
 addEventListener('resize',onScroll)
 load3d()
 initStrata();loadStrata()
 if(flowEl.value){
  flowIO=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)kick()},{threshold:.02})
  flowIO.observe(flowEl.value)
 }
 await nextTick()
 const q=fromQuery()
 if(q){active.value=q;scrollToSection(q,'auto')}
 measure()
})
onUnmounted(()=>{
 removeEventListener('scroll',onScroll)
 removeEventListener('resize',onScroll)
 cancelAnimationFrame(raf)
 clearTimeout(syncTimer)
 if(animRaf)cancelAnimationFrame(animRaf)
 flowIO?.disconnect()
 playing=false
})
</script>

<template>
<div class="culture" :class="{stuck}">
<div class="masthead" ref="masthead">
 <header class="top">
  <RouterLink class="back" to="/"><ArrowLeft :size="17"/>返回首页</RouterLink>
  <b class="brand">琢石寻光</b>
  <span class="meta">文化专题 · 互动展项</span>
 </header>
 <section class="hero">
  <div class="copy">
   <span class="eyebrow">文化专题 · 绿松石</span>
   <h1>灵石文化</h1>
   <p class="sub">从矿物的形成，到镶嵌的技艺</p>
   <p class="lead">一块绿松石，要先在岩层的裂隙里慢慢沉淀，才被工匠顺着纹理辨认、取料、磨圆与镶嵌。沿着六个展项，我们从一块原石出发，看它如何成为指尖上的一抹颜色。</p>
   <span class="facts"><b>6</b> 个互动展项　·　<b>3</b> 道知识问答</span>
  </div>
  <div class="scene">
   <i class="under" aria-hidden="true"/>
   <figure class="painting">
    <img src="/stone.webp" alt="水墨山水之间立着一块绿松石原石">
    <figcaption>灵石 · 山水意象</figcaption>
   </figure>
   <span class="seal" aria-hidden="true">灵石</span>
  </div>
 </section>
</div>

<nav class="directory" aria-label="灵石文化展项">
 <button v-for="(t,i) in tabs" :key="t" :aria-current="active===i" @click="go(i)">{{t}}</button>
</nav>

<div id="culture-views">
<!-- 01 原石观察 -->
<section id="view-0" class="chapter observe" aria-label="原石观察">
 <div class="inner spread">
  <div class="vitrine">
   <div class="vhead">
    <span class="spec"><i/>标本 01 · 绿松石原矿</span>
    <span class="tag">{{spin?'三维模拟':'平面图版'}}</span>
   </div>
   <div class="stageArea">
    <i class="ring" aria-hidden="true"/>
    <template v-if="spin">
     <img class="backdrop" :class="{gone:modelReady}" src="/ore.webp" alt="" aria-hidden="true">
     <div class="stone3d" :class="{shown:modelReady}"><component :is="StoneModel" v-if="StoneModel" @ready="modelReady=true" @fail="fail3d"/></div>
    </template>
    <template v-else>
     <img class="flatStone" :class="{'f0':focus===0,'f1':focus===1}" src="/ore.webp" alt="绿松石原石，表面有深色网状铁线与褐色围岩" draggable="false">
     <button v-for="(name,i) in labels" :key="name" class="hotPin" :class="['hot'+i,{on:focus===i,dim:focus>=0&&focus!==i}]" :aria-pressed="focus===i" @click="focus=focus===i?-1:i"><i/>{{name}}</button>
    </template>
   </div>
   <div class="vfoot">
    <span class="hint">{{spin?'按住石头 · 上下左右拖动旋转':(focus<0?'点击标注 · 放大观察细节':'再次点击标注 · 还原图版')}}</span>
    <button class="toggle" @click="toggle3d"><Rotate3D :size="17"/>{{spin?'返回图版':'拖动旋转 · 3D'}}</button>
   </div>
  </div>
  <div class="copy">
   <span class="eyebrow"><b>01</b>原石观察 · 模拟模型</span>
   <h2>把原石翻过来看看</h2>
   <p class="lead">按住石头上下左右拖动，沿着黑色细线寻找它们的交点。绿松石表面常有围岩留下的纹路，交织成网的部分被称为铁线。</p>
   <dl class="legend">
    <div><dt><i class="dot rust"/>铁线</dt><dd>围岩留下的深色纹路，交织成网的部分。</dd></div>
    <div><dt><i class="dot rim"/>围岩</dt><dd>包裹在矿体外侧的深色岩石。</dd></div>
   </dl>
   <div class="facets" aria-label="松石图鉴的三个观察维度">
    <div><b>颜色</b><span>草绿、蓝绿到天蓝</span></div>
    <div><b>纹理</b><span>铁线成网，或细腻素料</span></div>
    <div><b>形态</b><span>块状、结核状原矿</span></div>
   </div>
   <div class="origin">
    <p><b>常见产地</b>湖北竹山是绿松石的重要产地之一。团队走访了麻家渡商铺、华周壹兰车间与桃花源绿松石博物馆。</p>
    <p><b>常见用途</b>弧面戒面、圆珠、镶嵌首饰与雕刻摆件；团队也在筹备绿松石与大漆结合的文创设计。</p>
   </div>
   <button class="plateNote" type="button" @click="show('image',0,oreUrl,'绿松石原矿图版（示意）')">图注 · 绿松石原矿（示意，非现场采集标本）<span>点击放大 ↗</span></button>
   <div class="cta">
    <button class="pill" @click="go(1)">沿裂隙往下看 <ArrowDown :size="18"/></button>
    <a class="ref" href="https://www.gia.edu/turquoise-description" target="_blank" rel="noopener">参考 · GIA 绿松石介绍 <ArrowUpRight :size="15"/></a>
   </div>
  </div>
 </div>
</section>

<!-- 02 形成动画 -->
<section id="view-1" class="chapter flow" ref="flowEl" aria-label="形成动画">
 <div class="flowPin" ref="pinEl">
  <div class="inner flowGrid">
   <div class="vitrine animCard">
    <div class="vhead">
     <span class="spec"><i/>剖面 01 · 岩层裂隙</span>
     <span class="tag">{{animated?'向下滚动 · 随进度显影':'分步查看 · 可重播'}}</span>
    </div>
    <div class="stageArea art">
     <div class="strata" :class="{ready:strataReady}">
      <img class="strataPoster" :src="geo.strata" alt="" aria-hidden="true" draggable="false">
      <canvas ref="strataCanvas" class="strataCanvas" width="1520" height="1000" role="img" aria-label="岩层剖面动画：含铜地下水沿裂隙下渗，与含磷、铝的矿物相遇，在裂隙中逐渐沉淀出绿松石矿脉"></canvas>
     </div>
    </div>
    <div class="vfoot legendBar">
     <span><i class="sw frac"/>岩层与裂隙</span>
     <span><i class="sw water"/>含铜地下水</span>
     <span><i class="sw vein"/>绿松石沉淀带</span>
     <button v-if="!animated" class="replay" type="button" @click="replay"><RotateCcw :size="13"/>重播</button>
    </div>
   </div>
   <div class="copy">
    <span class="eyebrow"><b>02</b>形成动画</span>
    <h2>跟着一滴水，走进岩层</h2>
    <p class="lead">{{animated?'向下滚动，观察绿松石的形成过程。':'点按下方步骤分步查看，也可以重播整段形成过程。'}}</p>
    <ol class="track" :class="{pick:!animated}">
     <li v-for="([name,desc],i) in stages" :key="name" :class="{on:stage===i,done:stage>i}" :role="animated?undefined:'button'" :tabindex="animated?-1:0" :aria-pressed="animated?undefined:stage===i" @click="pickStage(i)" @keydown.enter.prevent="pickStage(i)" @keydown.space.prevent="pickStage(i)">
      <span class="no">0{{i+1}}</span>
      <div><b>{{name}}</b><p>{{desc}}</p></div>
     </li>
    </ol>
   </div>
  </div>
 </div>
</section>

<!-- 03 琢磨对照 -->
<section id="view-2" class="chapter tint craft" aria-label="琢磨对照">
 <div class="inner spread">
  <div class="vitrine">
   <div class="vhead">
    <span class="spec"><i/>工艺示意 · 琢磨前后</span>
    <span class="tag">原石 {{split}}% · 成品 {{100-split}}%</span>
   </div>
   <div class="stageArea cmpStage">
    <i class="ring" aria-hidden="true"/>
    <img class="rawStone" src="/ore.webp" alt="绿松石原石" draggable="false">
    <div class="craftDone" :style="{clipPath:`inset(0 0 0 ${split}%)`}">
     <div class="gem" aria-hidden="true"><i/></div>
    </div>
    <span class="sideLabel left" v-show="split>12">原石 · 围岩与铁线</span>
    <span class="sideLabel right" v-show="split<88">成品 · 弧面戒坠</span>
    <div class="divider" :style="{left:split+'%'}"><span><MoveHorizontal :size="18"/></span></div>
    <input class="cmpRange" type="range" min="0" max="100" step="1" v-model.number="split" aria-label="左右拖动分界线，对照原石与成品">
   </div>
   <div class="vfoot">
    <span class="hint">左右拖动分界线，模拟取料、磨圆、抛光与包镶</span>
   </div>
  </div>
  <div class="copy">
   <span class="eyebrow"><b>03</b>琢磨对照 · 工艺示意</span>
   <h2>从原石到弧面戒坠</h2>
   <p class="lead">左右拖动分界线，左侧是原石，右侧模拟取料、磨圆、抛光和包镶之后的效果。</p>
   <ol class="steps4" aria-label="从原石到成品的四道工序">
    <li><span>01</span><b>取料</b></li>
    <li><span>02</span><b>磨圆</b></li>
    <li><span>03</span><b>抛光</b></li>
    <li><span>04</span><b>包镶</b></li>
   </ol>
   <div class="cta">
    <a class="ref" href="https://www.gia.edu/turquoise-description" target="_blank" rel="noopener">参考 · GIA 绿松石介绍 <ArrowUpRight :size="15"/></a>
   </div>
  </div>
 </div>
</section>

<!-- 04 历史年表 -->
<section id="view-3" class="chapter history" aria-label="历史年表">
 <div class="inner">
  <div class="head">
   <div>
    <span class="eyebrow"><b>04</b>历史年表</span>
    <h2>同一块石头，四段不同的故事</h2>
   </div>
   <p>从古埃及的王室佩饰，到商周工匠刻下的刀痕，再到今天指尖上的镶嵌——绿松石的名字与用途，随着贸易和手艺一路变化。</p>
  </div>
  <div class="eras">
   <ol class="rail">
    <li v-for="([period,title],i) in dates" :key="period">
     <button :class="{on:era===i}" :aria-pressed="era===i" @click="era=i">
      <i class="node" aria-hidden="true"/>
      <span class="period">{{period}}</span>
      <b>{{title}}</b>
     </button>
    </li>
   </ol>
   <article class="eraCard" :key="era">
    <span class="ghost" aria-hidden="true">0{{era+1}}</span>
    <span class="period">{{dates[era][0]}}</span>
    <h3>{{dates[era][1]}}</h3>
    <span class="eraKind">可核实史料</span>
    <p>{{dates[era][2]}}</p>
    <a class="ref" href="https://www.gia.edu/turquoise-history-lore" target="_blank" rel="noopener">参考 · GIA 绿松石历史 <ArrowUpRight :size="15"/></a>
   </article>
   <p class="eraNote">民间传说与可核实史料分开呈现：竹山“女娲补天”等传说见于<RouterLink to="/chronicles?view=posts&amp;read=CXI2Yaz4rOXKN7GB06yoGg">档案馆文化课堂纪实</RouterLink>，不作为史料引用。</p>
  </div>
 </div>
</section>

<!-- 05 知识问答 -->
<section id="view-4" class="chapter tint quiz" aria-label="知识问答">
 <div class="inner">
  <div class="qcard">
   <div class="qtop">
    <span class="eyebrow"><b>05</b>知识问答</span>
    <div class="dots" aria-hidden="true"><i v-for="(_,i) in quiz" :key="i" :class="{done:i<q,on:i===q}"/></div>
   </div>
   <template v-if="q<quiz.length">
    <p class="count">第 {{q+1}} / {{quiz.length}} 题</p>
    <h2 :key="q">{{quiz[q][0]}}</h2>
    <div class="opts">
     <button v-for="(n,i) in quiz[q][1]" :key="n" :disabled="answer>=0" :aria-pressed="answer===i"
      :class="{chosen:answer===i,right:answer>=0&&i===quiz[q][2],wrong:answer===i&&i!==quiz[q][2]}" @click="pick(i)">{{n}}</button>
    </div>
    <Transition name="verdict">
     <div v-if="answer>=0" class="verdict">
      <p><b>{{answer===quiz[q][2]?'答对了！':'再看一下。'}}</b>{{quiz[q][3]}}</p>
      <button class="pill" @click="next">{{q===quiz.length-1?'查看成绩':'下一题'}} <ArrowRight :size="17"/></button>
     </div>
    </Transition>
   </template>
   <template v-else>
    <div class="result">
     <p class="count">本轮成绩</p>
     <p class="score"><b>{{score}}</b><span>/ {{quiz.length}} 题答对</span></p>
     <p class="remark">{{score===quiz.length?'全部答对，你已经能读懂一块原石上的细节。':score>=2?'不错，再回到「原石观察」和「形成动画」看看，还能补上剩下的细节。':'别急，回到「原石观察」和「形成动画」里再找找答案。'}}</p>
     <div class="cta">
      <button class="pill" @click="reset">再答一次 <RotateCcw :size="17"/></button>
      <button class="ghostBtn" @click="go(1)">回顾形成动画</button>
     </div>
    </div>
   </template>
  </div>
  <p class="qnote">参考 · <a href="https://www.gia.edu/turquoise-description" target="_blank" rel="noopener">GIA 绿松石介绍 <ArrowUpRight :size="13"/></a></p>
 </div>
</section>

<!-- 06 竹山松石 -->
<section id="view-5" class="chapter zsCase" aria-label="竹山松石">
 <div class="inner">
  <div class="head">
   <div>
    <span class="eyebrow"><b>06</b>竹山松石</span>
    <h2>一块石头串起的产业链</h2>
   </div>
   <p>从终端商铺到加工车间，再到博物馆与工作台，团队沿着“市场—生产—文化—传承”走访，把现场听到的说法放回实物与文脉里核对。选择下方案例，可继续阅读当天的纪事或相关访谈。</p>
  </div>
  <div class="caseGrid">
   <article v-for="c in caseList" :key="c.title" class="caseCard">
    <span class="caseTag">{{c.tag}}</span>
    <h3>{{c.title}}</h3>
    <small>{{c.date}}　·　{{c.place}}</small>
    <p>{{c.text}}</p>
    <div class="caseLinks">
     <RouterLink :to="{path:'/chronicles',query:{view:'posts',read:library[c.post].id}}">阅读纪事 <ArrowUpRight :size="15"/></RouterLink>
     <RouterLink v-if="c.voice!==undefined" :to="{path:'/chronicles',query:{view:'voices',voice:String(c.voice)}}">相关访谈 <ArrowUpRight :size="15"/></RouterLink>
    </div>
   </article>
  </div>
  <div class="zsFoot">
   <p>走访与问卷的研究设计、样本口径和局限说明已整理在成果页；人物访谈见人物访谈栏目。</p>
   <div class="cta">
    <RouterLink class="pill" to="/results?view=research">查看调研设计与口径 <ArrowUpRight :size="17"/></RouterLink>
    <RouterLink class="ref" to="/chronicles?view=voices">读人物访谈 <ArrowUpRight :size="15"/></RouterLink>
   </div>
  </div>
 </div>
</section>
</div>

<section class="endBand">
 <div class="inner endIn">
  <div>
   <span class="eyebrow">下一站</span>
   <h2>把看见的灵石，写进纪事里</h2>
   <p>六个展项只是一次入门的观察。回到实践路上，还有更多关于竹山、绿松石与手艺人的记录。</p>
  </div>
  <RouterLink class="pill light" to="/chronicles">继续浏览　琢石纪事 <ArrowRight :size="18"/></RouterLink>
 </div>
</section>
</div>
</template>

<style scoped>
.culture{background:#fffef9;color:#123d33;--green:#104e42;--gold:#9c6f24;--mist:#eaf4ed;--rule:#16443726;--muted:#47605a;--rust:#b4522c;overflow-anchor:none}
.masthead{position:relative;background:radial-gradient(ellipse 46% 56% at 4% 4%,#f1fbf4 0%,transparent 68%),radial-gradient(ellipse 38% 50% at 96% 78%,#dcedde 0%,transparent 70%),linear-gradient(128deg,#fffef9 0%,#fbfcf4 46%,#edf6ec 100%)}
.top{display:flex;gap:26px;align-items:center;padding:0 calc(5vw + 112px) 0 6vw;height:88px;color:#1d4c41;font-size:15px}
.back{display:inline-flex;align-items:center;gap:8px}
.top .brand{font:normal 26px brush,KaiTi,serif;border-left:1px solid #103f3d33;padding-left:24px;color:#123d33}
.meta{margin-left:auto;font-size:13px;letter-spacing:.09em;color:#5a766d}

.eyebrow{display:inline-flex;align-items:center;gap:11px;font-size:14px;font-weight:600;letter-spacing:.09em;color:#2b6a58}
.eyebrow b{font:normal 13px var(--numerals);letter-spacing:.06em;color:#0b6a58;opacity:.8}
.eyebrow:before{content:'';width:22px;height:2px;border-radius:2px;background:#b5872f}

.hero{display:grid;grid-template-columns:1.04fr .96fr;gap:5vw;align-items:center;padding:22px 6vw 46px}
.hero h1{font:normal clamp(50px,5.4vw,92px)/1.16 var(--song);letter-spacing:.07em;color:#0f3b31;margin:12px 0 8px}
.hero .sub{font:normal clamp(19px,1.7vw,27px)/1.5 var(--song);letter-spacing:.06em;color:var(--gold);margin:0 0 18px}
.lead{font-size:16px;line-height:1.95;color:var(--muted);max-width:34em;margin:0}
.facts{display:inline-block;margin-top:18px;font-size:14px;color:#5a766d;letter-spacing:.02em}
.facts b{font:normal 19px var(--numerals);color:#0f6b58;margin-right:2px}

.scene{position:relative;padding:6px 0 14px 18px}
.under{position:absolute;right:-14px;top:-8px;width:72%;height:78%;border-radius:22px;background:linear-gradient(160deg,#dcecdd,#c9e2d0);transform:rotate(2deg)}
.painting{position:relative;z-index:2;display:block;margin:0;border-radius:18px;overflow:hidden;border:6px solid #fffef9;background:#e8f1e8;box-shadow:0 30px 54px -26px #0c3a2d66;transform:rotate(-1.2deg)}
.painting img{width:100%;aspect-ratio:2.12;object-fit:cover;object-position:center 56%}
.painting figcaption{position:absolute;right:14px;bottom:14px;color:#fff;font-size:13px;letter-spacing:.06em;white-space:nowrap;background:#06271eb5;border:1px solid #ffffff5c;backdrop-filter:blur(12px);padding:8px 14px;border-radius:30px}
.seal{position:absolute;z-index:3;left:0;bottom:-12px;background:#ac321e;color:#fff6e4;font:700 13px/1.1 var(--song);letter-spacing:.2em;padding:11px 7px;border-radius:4px;writing-mode:vertical-rl;box-shadow:0 8px 18px -8px #5a1a1055;transform:rotate(-4deg)}

.directory{position:relative;z-index:5;display:flex;align-items:center;justify-content:space-evenly;flex-wrap:nowrap;min-height:66px;background:#fffef9f2;backdrop-filter:blur(14px);border-top:1px solid #dfe9dc;border-bottom:1px solid #dfe9dc;padding:0 5%;transition:padding-right .3s}
@media(min-width:901px){
 .directory{position:sticky;top:0}
 .culture.stuck .directory{padding-right:calc(5% + 128px)}
}
.directory button{position:relative;padding:19px 6px;font-size:15px;color:#45655c;letter-spacing:.04em;white-space:nowrap}
.directory button:hover{color:#0f4d40}
.directory button[aria-current=true]{color:#0f4d40;font-weight:700}
.directory button[aria-current=true]:after{content:'';position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:24px;height:3px;border-radius:3px;background:var(--green)}

.chapter{position:relative}
.tint{background:var(--mist)}
.inner{width:min(88%,1320px);margin:auto;padding:clamp(48px,4.6vw,82px) 0}
.spread{display:grid;grid-template-columns:1.14fr .86fr;gap:5vw;align-items:center}
.copy h2{font:700 clamp(29px,2.9vw,50px)/1.35 var(--song);letter-spacing:.02em;color:#0f3b31;margin:10px 0 18px}
.copy .lead{max-width:34em}
.cta{display:flex;align-items:center;flex-wrap:wrap;gap:14px 24px;margin-top:30px}

.pill{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:14px 22px;border-radius:40px;font:inherit;font-size:15px;font-weight:600;letter-spacing:.03em;color:#fffef9;background:var(--green);border:1px solid var(--green);box-shadow:0 12px 26px -8px #104e4270;transition:transform .2s,background .2s,color .2s,border-color .2s}
.pill:hover{background:#f6d784;color:#123e35;border-color:transparent;transform:translateY(-2px)}
.pill svg{width:18px;height:18px}
.ref{display:inline-flex;align-items:center;gap:6px;font-size:14px;color:#2b6a58}
.ref:hover{color:#0b5b4b;text-decoration:underline;text-underline-offset:6px}

/* 展台 */
.vitrine{position:relative;overflow:hidden;display:flex;flex-direction:column;border-radius:24px;color:#eaf6ee;background:radial-gradient(78% 64% at 50% 46%,#1d6153 0%,#0f3b33 48%,#08231f 100%);box-shadow:0 38px 70px -34px #06201999,inset 0 1px 0 #ffffff1f,inset 0 0 0 1px #ffffff12}
.vitrine:before{content:'';position:absolute;inset:0;background-image:radial-gradient(#ffffff14 1px,transparent 1.4px);background-size:22px 22px;-webkit-mask-image:radial-gradient(62% 58% at 50% 50%,#000,transparent 78%);mask-image:radial-gradient(62% 58% at 50% 50%,#000,transparent 78%);pointer-events:none}
.vhead{position:relative;z-index:3;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:20px 24px 0}
.spec{display:inline-flex;align-items:center;gap:10px;font-size:13px;letter-spacing:.09em;color:#cfe6d8}
.spec i{width:7px;height:7px;border-radius:50%;background:#e0b25b;box-shadow:0 0 0 4px #e0b25b26;flex:none}
.tag{font-size:12px;letter-spacing:.08em;color:#e7d7ae;border:1px solid #ffffff2e;background:#ffffff10;padding:5px 11px;border-radius:20px;white-space:nowrap}
.stageArea{position:relative;z-index:1;flex:1;min-height:0;display:grid;place-items:center;overflow:hidden}
.vfoot{position:relative;z-index:3;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:0 24px 20px;min-height:52px}
.hint{font-size:13px;color:#a9c9bb;letter-spacing:.03em;line-height:1.5}
.toggle{display:inline-flex;align-items:center;gap:8px;padding:9px 15px;border-radius:30px;font-size:13px;color:#f3fbf6;background:#ffffff14;border:1px solid #ffffff2b;transition:background .2s;white-space:nowrap}
.toggle:hover{background:#ffffff26;color:#fff}
.ring{grid-area:1/1;position:relative;width:58%;aspect-ratio:1;border-radius:50%;border:1px solid #e0b25b33;box-shadow:0 0 0 24px #ffffff05,0 0 90px 10px #0f514555;pointer-events:none}
.ring:after{content:'';position:absolute;inset:7%;border-radius:50%;border:1px dashed #ffffff17}

/* 01 原石观察 */
.observe .vitrine{aspect-ratio:1.08}
.backdrop{grid-area:1/1;height:68%;width:auto;max-width:78%;object-fit:contain;filter:drop-shadow(12px 26px 22px #0009);transition:opacity .35s;pointer-events:none;user-select:none}
.backdrop.gone{opacity:0}
.stone3d{position:absolute;inset:0;z-index:2;display:grid;place-items:center;opacity:0;transition:opacity .5s ease}
.stone3d.shown{opacity:1}
.stone3d :deep(canvas){height:92%;width:auto;max-width:88%;aspect-ratio:1}
.flatStone{grid-area:1/1;z-index:2;height:84%;width:auto;max-width:82%;object-fit:contain;filter:drop-shadow(10px 24px 22px #0009);transition:transform .65s cubic-bezier(.22,.82,.2,1);user-select:none;pointer-events:none}
.flatStone.f0{transform:scale(1.55);transform-origin:40% 36%}
.flatStone.f1{transform:scale(1.5);transform-origin:78% 60%}
.hotPin{position:absolute;z-index:3;display:inline-flex;align-items:center;gap:8px;padding:7px 12px 7px 10px;border-radius:30px;font-size:13px;color:#f4fbf7;background:#06241dd9;border:1px solid #ffffff3d;backdrop-filter:blur(8px);box-shadow:0 8px 18px -8px #000a;transition:opacity .3s,background .3s}
.hotPin i{width:9px;height:9px;border-radius:50%;flex:none}
.hot0{left:36%;top:31%}
.hot0 i{background:#e06a3c;box-shadow:0 0 0 4px #b4522c33}
.hot1{left:64%;top:62%}
.hot1 i{background:#c9b48c;box-shadow:0 0 0 4px #c9b48c2e}
.hotPin:hover{background:#0b3b31f2}
.hotPin.on{background:var(--green);border-color:#ffffff5c}
.hotPin.dim{opacity:0;pointer-events:none}

.legend{margin:26px 0 0;border-top:1px solid var(--rule)}
.legend div{display:grid;grid-template-columns:98px 1fr;gap:14px;align-items:baseline;padding:13px 0;border-bottom:1px solid var(--rule)}
.legend dt{display:inline-flex;align-items:center;gap:9px;font:700 18px var(--song);color:#123d33}
.legend dd{margin:0;font-size:14px;line-height:1.8;color:#5a766d}
.dot{width:9px;height:9px;border-radius:50%;display:inline-block;flex:none}
.dot.rust{background:var(--rust);box-shadow:0 0 0 4px #b4522c1f}
.dot.rim{background:#b9a37b;box-shadow:0 0 0 4px #b9a37b24}

/* 02 形成动画 */
.flow{height:250vh}
.flow .flowPin{position:sticky;top:0;height:100svh;display:flex;align-items:center;padding:94px 0 32px}
.flowGrid{width:min(88%,1320px);padding:0;display:grid;grid-template-columns:1.16fr .84fr;gap:5vw;align-items:center}
.animCard .stageArea{display:block;padding:8px 0 4px}
.strata{position:relative;width:100%;max-width:min(100%,calc((100svh - 330px) * 1.52));aspect-ratio:1520/1000;margin:0 auto;border-radius:14px;overflow:hidden;background:radial-gradient(70% 60% at 50% 45%,#1a2c2e,#0a1416);box-shadow:0 20px 36px -24px #041012cc,inset 0 0 0 1px #ffffff12;isolation:isolate}
.strataPoster,.strataCanvas{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover}
.strataPoster{transition:opacity .4s ease}
.strataCanvas{opacity:0;transition:opacity .5s ease}
.strata.ready .strataCanvas{opacity:1}
.strata.ready .strataPoster{opacity:0}
.legendBar{justify-content:flex-start;gap:10px 18px;flex-wrap:wrap;padding-top:4px}
.legendBar span{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;color:#a9c9bb;letter-spacing:.03em;white-space:nowrap}
.sw{width:11px;height:11px;border-radius:3px;display:inline-block;flex:none}
.sw.frac{background:#3f575b}
.sw.water{background:#9fdff5}
.sw.vein{background:#33d8bc}
.replay{display:inline-flex;align-items:center;gap:6px;margin-left:auto;padding:6px 13px;border-radius:20px;font-size:12.5px;color:#eaf6ee;background:#ffffff14;border:1px solid #ffffff2e;white-space:nowrap;transition:background .2s;cursor:pointer}
.replay:hover{background:#ffffff26}
.track{list-style:none;margin:24px 0 0;padding:0;border-top:1px solid var(--rule)}
.track li{display:flex;gap:16px;align-items:flex-start;padding:15px 0;border-bottom:1px solid var(--rule);opacity:.52;transition:opacity .35s}
.track li.on{opacity:1}
.track.pick li{cursor:pointer;-webkit-tap-highlight-color:transparent}
.track.pick li:hover{opacity:.86}
.track.pick li:focus-visible{outline:2px solid #b5872f;outline-offset:3px;border-radius:8px}
.track.pick li.done{opacity:.72}
.track.pick li.done .no{background:#e3f0e7;border-color:#2b6a5870}
.track .no{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;border:1px solid #2b6a5840;font:normal 13px var(--numerals);letter-spacing:.06em;color:#2b6a58;transition:background .3s,color .3s,border-color .3s}
.track li.on .no{background:var(--green);color:#fffef9;border-color:var(--green)}
.track b{display:block;font:700 21px var(--song);color:#123d33;margin:3px 0 4px}
.track p{margin:0;font-size:14.5px;line-height:1.85;color:var(--muted)}

/* 03 琢磨对照 */
.craft .vitrine{aspect-ratio:1.14}
.cmpStage{overflow:hidden}
.rawStone{position:absolute;left:50%;top:50%;height:78%;width:auto;max-width:82%;transform:translate(-50%,-50%);filter:drop-shadow(10px 24px 22px #000a);z-index:1;pointer-events:none}
.craftDone{position:absolute;inset:0;z-index:2;display:grid;place-items:center;background:radial-gradient(78% 64% at 50% 46%,#1d6153 0%,#0f3b33 48%,#08231f 100%);will-change:clip-path}
.gem{width:33%;aspect-ratio:.86;border-radius:50%;padding:7px;background:linear-gradient(140deg,#f3dca6,#b07c33 42%,#e8c680 68%,#8f6326);box-shadow:inset 0 0 0 1px #fff4cf99,0 20px 34px -14px #000c}
.gem i{display:block;width:100%;height:100%;border-radius:50%;background:radial-gradient(ellipse at 30% 18%,#ffffffb8,transparent 26%),radial-gradient(ellipse at 72% 92%,#052023d9,transparent 58%),url('/ore.webp') 46% 48%/290% auto;box-shadow:inset -10px -12px 22px #052023cc,inset 6px 8px 16px #b6fff22e}
.sideLabel{position:absolute;z-index:3;bottom:14px;font-size:12px;letter-spacing:.08em;color:#e9f5ee;background:#06241d99;border:1px solid #ffffff33;padding:6px 11px;border-radius:20px;backdrop-filter:blur(8px);pointer-events:none;transition:opacity .25s;white-space:nowrap}
.sideLabel.left{left:16px}
.sideLabel.right{right:16px}
.divider{position:absolute;z-index:4;top:0;bottom:0;width:0;pointer-events:none}
.divider:before{content:'';position:absolute;top:0;bottom:0;left:-1px;width:2px;background:#fffef9cc;box-shadow:0 0 14px #0006}
.divider span{position:absolute;top:50%;left:0;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:#fffef9;color:#104e42;box-shadow:0 6px 18px #0008;transition:transform .2s}
.cmpStage:hover .divider span{transform:translate(-50%,-50%) scale(1.06)}
.cmpStage:has(.cmpRange:focus-visible) .divider span{outline:2px solid #e0b25b;outline-offset:3px}
.cmpRange{position:absolute;inset:0;z-index:5;width:100%;height:100%;opacity:0;margin:0;padding:0;border:0;background:transparent;cursor:ew-resize;-webkit-appearance:none;appearance:none}
.steps4{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:26px 0 0;padding:18px 0 0;border-top:1px solid var(--rule)}
.steps4 li{display:flex;flex-direction:column;gap:5px}
.steps4 span{font:normal 13px var(--numerals);letter-spacing:.08em;color:var(--gold)}
.steps4 b{font:700 19px var(--song);color:#123d33;letter-spacing:.03em}

/* 04 历史年表 */
.history .head{display:grid;grid-template-columns:1.05fr .95fr;gap:4vw;align-items:end}
.history .head h2{font:700 clamp(29px,2.9vw,50px)/1.35 var(--song);letter-spacing:.02em;color:#0f3b31;margin:10px 0 0}
.history .head p{margin:0;font-size:15.5px;line-height:2;color:var(--muted);max-width:34em}
.eras{display:grid;grid-template-columns:minmax(230px,.72fr) 1fr;gap:clamp(24px,4vw,64px);margin-top:44px;align-items:start}
.rail{list-style:none;margin:0;padding:0;position:relative}
.rail:before{content:'';position:absolute;left:11px;top:26px;bottom:26px;width:1px;background:linear-gradient(var(--rule),#b5872f66,var(--rule))}
.rail button{position:relative;display:grid;grid-template-columns:23px 1fr;column-gap:14px;row-gap:2px;width:100%;text-align:left;padding:17px 10px 17px 0}
.rail .node{grid-row:1/3;align-self:center;width:11px;height:11px;border-radius:50%;background:#fffef9;border:1.5px solid #b5872f;margin-left:6px;transition:background .25s,border-color .25s,box-shadow .25s}
.rail .period{font:normal 13px var(--numerals), "Songti SC";letter-spacing:.1em;color:#8a6a2c}
.rail b{font:700 clamp(19px,1.7vw,24px)/1.4 var(--song);color:#36574d;transition:color .2s}
.rail button:hover b{color:#0f5a4a}
.rail button.on .node{background:var(--green);border-color:var(--green);box-shadow:0 0 0 4px #104e421f}
.rail button.on b{color:#0f3b31}
.rail button.on .period{color:#0b6a58}
.eraCard{position:relative;overflow:hidden;margin:0;max-width:none;border-radius:20px;background:linear-gradient(160deg,#fdfbf2,#f4f8ee);border:1px solid var(--rule);box-shadow:0 30px 54px -34px #0c3a2d55;padding:clamp(26px,3.4vw,52px);min-height:270px;animation:rise .35s ease}
.ghost{position:absolute;right:22px;top:-8px;font:normal clamp(96px,11vw,170px)/1 var(--numerals);color:#0f3b3110;letter-spacing:-.04em;pointer-events:none}
.eraCard .period{display:inline-flex;align-items:center;gap:10px;font-size:14px;letter-spacing:.12em;color:var(--gold)}
.eraCard .period:before{content:'';width:20px;height:2px;border-radius:2px;background:#b5872f}
.eraCard h3{font:700 clamp(30px,3.2vw,50px)/1.35 var(--song);color:#0f3b31;margin:14px 0 18px}
.eraCard p{position:relative;font-size:17px;line-height:2;color:var(--muted);max-width:30em;margin:0 0 26px}

/* 05 知识问答 */
.qcard{position:relative;max-width:900px;margin:auto;border-radius:24px;background:#fffef9;border:1px solid #dbe8de;box-shadow:0 34px 64px -40px #0c3a2d66;padding:clamp(24px,4vw,56px);overflow:hidden}
.qtop{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:20px}
.dots{display:flex;gap:7px}
.dots i{width:26px;height:5px;border-radius:6px;background:#d6e3d8;transition:background .3s}
.dots i.done{background:var(--green)}
.dots i.on{background:#d9a745}
.count{font-size:13px;letter-spacing:.1em;color:#6a8378;margin:0}
.qcard h2{font:700 clamp(25px,2.7vw,40px)/1.45 var(--song);color:#0f3b31;margin:8px 0 26px;animation:rise .32s ease}
.opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.opts button{display:flex;align-items:center;justify-content:flex-start;padding:16px 20px;border-radius:14px;border:1px solid #bfd3c6;background:#fbfdf9;color:#143f35;font-size:16px;text-align:left;transition:background .2s,border-color .2s,color .2s}
.opts button:hover:not(:disabled){border-color:var(--green);background:var(--mist);color:#0b4a3d}
.opts button:disabled{cursor:default;opacity:.6}
.opts button.chosen{opacity:1}
.opts button.right{opacity:1;background:#e6f4ea;border-color:#2b8064;color:#0e4e3e;box-shadow:inset 0 0 0 1px #2b8064}
.opts button.wrong{opacity:1;background:#fbeadf;border-color:#c4552e;color:#8a3a1f;box-shadow:inset 0 0 0 1px #c4552e}
.verdict{display:flex;align-items:center;justify-content:space-between;gap:18px 28px;flex-wrap:wrap;margin-top:26px;padding-top:22px;border-top:1px solid var(--rule)}
.verdict p{margin:0;font-size:15px;line-height:1.85;color:var(--muted);flex:1 1 320px}
.verdict b{color:#0f3b31;margin-right:8px}
.verdict-enter-active,.verdict-leave-active{transition:opacity .25s,transform .25s}
.verdict-enter-from,.verdict-leave-to{opacity:0;transform:translateY(6px)}
.result{animation:rise .35s ease}
.result .count{margin:0 0 4px}
.score{display:flex;align-items:baseline;gap:12px;margin:8px 0 10px}
.score b{font:normal clamp(72px,9vw,120px)/1 var(--numerals);color:#0f3b31;letter-spacing:-.02em}
.score span{font-size:16px;color:#5a766d}
.remark{font-size:16px;line-height:1.9;color:var(--muted);max-width:30em;margin:0}
.ghostBtn{display:inline-flex;align-items:center;gap:8px;padding:13px 20px;border-radius:40px;border:1px solid #b6cbbd;font-size:14.5px;color:#1f5a4b;background:#fffef9;transition:border-color .2s,background .2s}
.ghostBtn:hover{border-color:var(--green);background:var(--mist)}
.qnote{text-align:center;margin:22px 0 0;font-size:13.5px;color:#6a8378}
.qnote a{display:inline-flex;align-items:center;gap:4px;color:#2b6a58}
.qnote a:hover{text-decoration:underline;text-underline-offset:5px}

/* 收尾 */
.endBand{position:relative;overflow:hidden;background:radial-gradient(ellipse 70% 95% at 88% 6%,#1a5e4d,transparent 62%),#0b3b31;color:#fbfff5}
.endIn{display:flex;align-items:center;justify-content:space-between;gap:28px 6vw;flex-wrap:wrap;padding:clamp(50px,6vw,88px) 0}
.endBand .eyebrow{color:#bfe3cb}
.endBand .eyebrow:before{background:#f3dc9d}
.endBand h2{font:700 clamp(26px,2.7vw,44px)/1.4 var(--song);color:#fffdf4;margin:8px 0 12px}
.endBand p{font-size:15px;line-height:1.9;color:#c9e0d4;max-width:36em;margin:0}
.pill.light{background:#f6f0df;color:#104e42;border-color:transparent;box-shadow:0 14px 30px -12px #000a}
.pill.light:hover{background:#f6d784;color:#123e35}

@keyframes rise{from{opacity:0;transform:translateY(6px)}}
@keyframes viewIn{from{opacity:0}}

@media(max-width:900px){
 .hero{grid-template-columns:1fr;gap:26px;padding:10px 6vw 36px}
 .scene{max-width:560px;padding:4px 0 12px 14px;margin-top:4px}
 .spread,.flowGrid{grid-template-columns:1fr;gap:30px}
 .chapter .inner{padding-top:86px}
 .flow{height:auto}
 .flow .flowPin{position:static;height:auto;display:block;padding:0}
 .flowGrid{padding:86px 0}
 .copy .lead{max-width:none}
 .observe .vitrine,.craft .vitrine{width:100%;max-width:620px;margin:0 auto;aspect-ratio:1.08}
 .animCard{width:100%;max-width:620px;margin:0 auto}
 .strata{max-width:100%}
 .history .head{grid-template-columns:1fr;gap:16px}
 .eras{grid-template-columns:1fr;gap:22px}
 .rail{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}
 .rail:before{display:none}
 .rail li{border-top:1px solid var(--rule)}
 .rail button{padding:14px 4px}
}
@media(max-width:760px){
 .top{height:76px;font-size:14px;gap:14px;padding:0 6%}
 .top .brand{padding-left:14px;font-size:21px}
 .meta{display:none}
 .directory{padding:0 2%}
 .directory button{padding:15px 2px;font-size:12px;letter-spacing:0}
 .directory button[aria-current=true]:after{width:18px;height:2px}
 .inner{width:min(90%,1320px);padding:clamp(42px,9vw,64px) 0}
 .vhead{padding:16px 16px 0}
 .vfoot{padding:0 16px 16px;min-height:46px}
 .hint{font-size:12px}
 .tag{font-size:11px}
 .spec{font-size:12px;letter-spacing:.06em}
 .toggle{font-size:12px;padding:8px 12px}
 .copy h2{font-size:clamp(26px,7vw,38px)}
 .hotPin{font-size:12px;padding:6px 10px 6px 8px}
 .hot0{left:22%;top:26%}
 .hot1{left:56%;top:64%}
 .sideLabel{font-size:11px;padding:5px 9px;bottom:10px}
 .sideLabel.left{left:10px}
 .sideLabel.right{right:10px}
 .opts{grid-template-columns:1fr}
 .qcard{padding:20px 16px}
 .score b{font-size:72px}
}
@media(max-width:620px){
 .hero{gap:22px;padding:6px 6% 30px}
 .hero h1{font-size:clamp(42px,12.5vw,62px)}
 .hero .sub{font-size:19px}
 .lead{font-size:15px}
 .facts{font-size:13px;margin-top:12px}
 .painting{border-width:5px;border-radius:14px}
 .painting figcaption{font-size:11px;padding:6px 10px;right:10px;bottom:10px}
 .seal{left:2px;bottom:-9px;font-size:12px;padding:8px 6px}
 .scene{padding-left:8px}
 .observe .vitrine,.craft .vitrine{aspect-ratio:1.02}
 .legend div{grid-template-columns:88px 1fr;gap:10px}
 .legend dt{font-size:17px}
 .track b{font-size:19px}
 .steps4 b{font-size:16px}
 .steps4 span{font-size:12px}
 .eraCard{padding:22px 18px;min-height:0}
 .eraCard h3{font-size:28px}
 .eraCard p{font-size:15.5px}
 .rail{grid-template-columns:1fr 1fr;gap:0 12px}
 .rail b{font-size:18px}
 .endIn{padding:46px 0}
 .endBand .pill.light{width:100%}
}
@media(max-width:380px){
 .top{gap:10px}
 .top .brand{font-size:18px;padding-left:10px}
}
.facets{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0 0}
.facets div{border:1px solid var(--rule);border-radius:12px;padding:10px 12px;background:#fffef9cc}
.facets b{display:block;font-size:13px;letter-spacing:.08em;color:#2b6a58;margin-bottom:2px}
.facets span{font-size:13px;line-height:1.6;color:#5a766d}
.origin{margin:14px 0 0;display:grid;gap:6px}
.origin p{margin:0;font-size:13.5px;line-height:1.8;color:var(--muted)}
.origin b{color:#2b6a58;margin-right:8px;font-weight:600}
.plateNote{display:inline-flex;align-items:center;gap:10px;margin-top:12px;font-size:12.5px;color:#5a766d;border-bottom:1px dashed #104e4255;padding-bottom:3px;text-align:left}
.plateNote span{color:#0f6b58;font-weight:600}
.plateNote:hover{color:#0f4d40}
.eraKind{display:inline-flex;align-items:center;font-size:12px;letter-spacing:.08em;color:#155b47;background:#e3f1e6;border-radius:20px;padding:4px 11px}
.eraNote{font-size:13px;line-height:1.8;color:#5f746c;margin-top:16px}
.eraNote a{color:var(--pine);border-bottom:1px solid #104e4266}
.zsCase .head{display:grid;grid-template-columns:1.05fr .95fr;gap:4vw;align-items:end}
.zsCase .head h2{font:700 clamp(29px,2.9vw,50px)/1.35 var(--song);letter-spacing:.02em;color:#0f3b31;margin:10px 0 0}
.zsCase .head p{margin:0;font-size:15.5px;line-height:2;color:var(--muted);max-width:36em}
.caseGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:32px}
.caseCard{background:#fffef9;border:1px solid var(--rule);border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:6px;box-shadow:0 24px 46px -36px #0c3a2d66}
.caseTag{align-self:flex-start;font-size:12px;letter-spacing:.1em;color:#7a4b1d;background:#f3e4c4;border-radius:20px;padding:4px 11px}
.caseCard h3{font:700 22px/1.4 var(--song);color:#0f3b31;margin:4px 0 0}
.caseCard small{font-size:12.5px;color:#6d8179}
.caseCard p{font-size:14px;line-height:1.85;color:#486058;margin:6px 0 8px;flex:1}
.caseLinks{display:flex;flex-wrap:wrap;gap:8px 18px;padding-top:10px;border-top:1px dashed #d6cbb0}
.caseLinks a{display:inline-flex;align-items:center;gap:4px;font-size:13.5px;color:var(--pine);font-weight:600}
.caseLinks a:hover{text-decoration:underline}
.zsFoot{margin-top:28px;padding-top:22px;border-top:1px dashed #cfc4a6;display:flex;align-items:center;justify-content:space-between;gap:22px;flex-wrap:wrap}
.zsFoot p{margin:0;font-size:14px;line-height:1.8;color:#5f746c;max-width:42em}
.zsFoot .cta{margin:0}
@media(max-width:900px){
 .caseGrid{grid-template-columns:1fr 1fr}
 .zsCase .head{grid-template-columns:1fr;gap:14px}
}
@media(max-width:620px){
 .caseGrid{grid-template-columns:1fr}
 .facets{grid-template-columns:1fr}
}
@media(prefers-reduced-motion:reduce){
 .culture *{animation:none!important;transition:none!important}
}
</style>
<style>
body:has(.culture) .openNav{top:20px;right:5%;mix-blend-mode:normal;color:#103e34;background:#fffffff2;border:1px solid #103f3d14;border-radius:30px;box-shadow:0 4px 18px #092e251c;padding:11px 17px;gap:8px;transition:top .3s,background .2s}
@media(min-width:901px){body:has(.culture.stuck) .openNav{top:10px}}
body:has(.culture) .openNav svg{width:20px;height:20px}
</style>
