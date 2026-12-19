<script setup lang="ts">
import {computed,ref} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {ArrowLeft,ArrowRight,ArrowUpRight,Download,Expand,CheckCircle2,Clock,FileText,ListChecks,Users,MapPin} from 'lucide-vue-next'
import {metrics,overviewNote,highlights,research,files,works,contributions,growth,sections} from '../results'
import {show,poster} from '../media'
import {picture} from '../homeData'
import posts from '../posts.json'

const route=useRoute(),router=useRouter()
const active=ref(0)
const selectedWork=computed(()=>works[active.value])
const current=computed(()=>{
 const v=String(route.query.view||'overview')
 return v==='survey'?'research':v
})
function go(id:string){
 router.replace({query:id==='overview'?{}:{view:id}})
}
const workTo=computed(()=>{
 const w=selectedWork.value
 if(w.preview==='culture')return '/culture'
 if(w.preview==='read')return {path:'/chronicles',query:{read:'选题手记｜为什么从一块绿松石出发.txt'}}
 return w.to||null
})
// 展示图走轻量 WebP；放大/下载仍用原图（由 Viewer/独立链接处理）
const workWebp:Record<string,string>={'poster.jpg':'poster-card.webp','mineral.png':'mineral.webp','team-summer.png':'team-summer-1600.webp'}
const assetWork=(name:string)=>{
 if(workWebp[name])return import.meta.env.BASE_URL+workWebp[name]
 if(/^https?:|^\//.test(name))return name  // 已是完整 URL（如 picture() 生成的）
 return picture(name)
}
const publicFiles=files.filter(f=>f.status==='public')
const pendingFiles=files.filter(f=>f.status==='pending')
</script>
<template>
<div class="resultsPage">
<div class="masthead">
<header class="top"><div class="width">
<RouterLink class="back" to="/"><ArrowLeft :size="17"/>返回首页</RouterLink>
<b class="brand">琢石寻光</b>
<span class="meta">结项汇报 · 材料核验</span>
</div></header>

<section class="hero"><div class="width">
<span class="eyebrow">寻光硕果 · 成果与资料</span>
<h1>寻光硕果</h1>
<p class="sub">从一句结论，找到支持它的材料</p>
<p class="lead">这一页承担结项汇报与评审查阅：先看已核实的指标与代表作品，再往下查调研口径、公开文件、原创作品、社会贡献与团队总结。未交接的材料如实标注“待交接”，不以推测数字填充。</p>
<span class="facts"><b>{{metrics.length}}</b> 项已核实指标　·　<b>{{works.length}}</b> 件原创作品　·　<b>{{posts.length}}</b> 篇原创推文</span>
</div></section>
</div>

<nav class="directory" aria-label="成果栏目"><div class="width">
<button v-for="[id,label] in sections" :key="id" :aria-current="current===id" @click="go(id)">{{label}}</button>
</div></nav>

<div class="width body">
<!-- R01 成果总览 -->
<section id="overview" class="block">
<span class="eyebrow"><b>01</b>成果总览</span>
<h2>已核实的数字与代表作品</h2>
<div class="metrics">
<div v-for="m in metrics" :key="m.name" class="metric"><span>{{m.name}}</span><strong>{{m.value}}<em>{{m.unit}}</em></strong><p>{{m.note}}</p></div>
</div>
<p class="note">{{overviewNote}}</p>
<h3>优先展示</h3>
<div class="picks">
<div v-for="h in highlights" :key="h.title" class="pick" :class="{dim:h.action==='pending'}">
<img :src="assetWork(h.image)" :alt="h.title" loading="lazy" decoding="async">
<div><small>{{h.action==='pending'?'待交接材料':'已公开代表作品'}}</small><h4>{{h.title}}</h4><p>{{h.desc}}</p>
<button v-if="h.action==='poster'" class="pill" @click="show('poster')">查看作品 <ArrowUpRight :size="16"/></button>
<RouterLink v-else-if="h.action==='culture'" class="pill" to="/culture">进入展项 <ArrowUpRight :size="16"/></RouterLink>
<span v-else class="waiting"><Clock :size="15"/>等待团队交接</span>
</div></div>
</div>
</section>

<!-- R02 调研成果 -->
<section id="research" class="block tint">
<span class="eyebrow"><b>02</b>调研成果</span>
<h2>问卷、走访与样本口径</h2>
<div class="two">
<div class="card">
<small><ListChecks :size="16"/>调研目的</small>
<p>{{research.purpose}}</p>
</div>
<div class="card">
<small><Users :size="16"/>调研对象</small>
<ul><li v-for="o in research.objects" :key="o">{{o}}</li></ul>
</div>
</div>
<div class="card methods">
<small><MapPin :size="16"/>对象与方法</small>
<ol><li v-for="(m,i) in research.method" :key="i">{{m}}</li></ol>
</div>
<h3>样本与口径说明</h3>
<table class="caliber"><tbody>
<tr v-for="[k,v] in research.rows" :key="k"><th scope="row">{{k}}</th><td>{{v}}</td></tr>
</tbody></table>
<div class="callout">
<h4><Clock :size="17"/>主要发现与数据分析 · 待补充</h4>
<p>问卷的交叉统计、图表与主要发现尚未随结项材料公开。为避免把未核实的数据写成结论，本栏暂不展示图表与推断。</p>
<p class="limits"><b>局限说明：</b>{{research.limits}}</p>
</div>
<div class="links">
<span>口径来源：</span>
<RouterLink v-for="i in research.links" :key="i" :to="{path:'/chronicles',query:{view:'posts',read:posts[i].id}}">{{posts[i].title}} <ArrowUpRight :size="15"/></RouterLink>
</div>
</section>

<!-- R03 文件资料库 -->
<section id="files" class="block">
<span class="eyebrow"><b>03</b>文件资料库</span>
<h2>公开文件与待交接清单</h2>
<p class="intro">已公开文件可直接在站内预览或打开；正式报告、问卷空表、答辩稿与科普手册等待团队交接，交接后补齐格式、大小、版本与日期。</p>
<h3>已公开资料</h3>
<div class="filelist">
<div v-for="f in publicFiles" :key="f.title" class="fileRow">
<FileText :size="20"/>
<div class="fileMain"><b>{{f.title}}</b><span class="metaLine"><i>{{f.format}}</i><em>{{f.size}}</em><em>{{f.version}}</em><em>{{f.date}}</em></span></div>
<button v-if="f.to==='poster'" class="linkBtn" @click="show('poster')">预览 <Expand :size="15"/></button>
<RouterLink v-else class="linkBtn" :to="f.to || '/results'">打开 <ArrowUpRight :size="15"/></RouterLink>
</div>
</div>
<h3>待交接资料</h3>
<div class="filelist pending">
<div v-for="f in pendingFiles" :key="f.title" class="fileRow">
<Clock :size="20"/>
<div class="fileMain"><b>{{f.title}}</b><span class="metaLine"><i>{{f.format}}</i><em>{{f.version}}</em><em>{{f.date}}</em></span></div>
<span class="badge">待交接</span>
</div>
</div>
<p class="note">原始问卷、未授权影像与含个人信息的材料不进入公开区；公开前需完成脱敏与授权核对。</p>
</section>

<!-- R04 原创作品 -->
<section id="works" class="block tint">
<span class="eyebrow"><b>04</b>原创作品</span>
<h2>作品、作者与设计过程</h2>
<div class="switcher">
<button v-for="(w,i) in works" :key="w.title" :aria-pressed="active===i" @click="active=i">{{w.category}}</button>
</div>
<div class="featured" :key="active">
<button v-if="selectedWork.preview==='poster'" class="piece" @click="show('poster')"><img :src="assetWork(selectedWork.image)" :alt="selectedWork.title"><Expand class="zoomIco" :size="18"/></button>
<RouterLink v-else-if="workTo" class="piece" :to="workTo"><img :src="assetWork(selectedWork.image)" :alt="selectedWork.title"></RouterLink>
<div v-else class="piece"><img :src="assetWork(selectedWork.image)" :alt="selectedWork.title"></div>
<div class="workCopy">
<small>{{selectedWork.category}}</small>
<h3>{{selectedWork.title}}</h3>
<dl>
<div><dt>作者</dt><dd>{{selectedWork.author}}</dd></div>
<div><dt>制作目的</dt><dd>{{selectedWork.purpose}}</dd></div>
<div><dt>设计过程</dt><dd>{{selectedWork.process}}</dd></div>
</dl>
<div class="actions">
<button v-if="selectedWork.preview==='poster'" class="pill" @click="show('poster')">预览海报 <ArrowUpRight :size="16"/></button>
<RouterLink v-else-if="workTo" class="pill" :to="workTo">查看作品 <ArrowUpRight :size="16"/></RouterLink>
</div>
</div>
</div>
<p class="note">一个作品只在作品栏保留一份详情，首页、团队页与传音页引用同一源文件。</p>
</section>

<!-- R05 社会贡献 -->
<section id="contribution" class="block">
<span class="eyebrow"><b>05</b>社会贡献</span>
<h2>做了什么，做到哪一步</h2>
<p class="intro">只记录已经开展、可以公开的事项。已提出、已提交与已采用分开表述；没有采纳依据的内容不写成落地成效。</p>
<div class="contrib">
<div v-for="[who,action,status,bound] in contributions" :key="who" class="contribRow">
<div class="who"><b>{{who}}</b></div>
<div class="did"><p>{{action}}</p></div>
<div class="stage"><span :class="{done:status.startsWith('已')}"><CheckCircle2 v-if="status.startsWith('已')" :size="15"/><Clock v-else :size="15"/>{{status}}</span></div>
<div class="bound">{{bound}}</div>
</div>
</div>
</section>

<!-- R06 总结成长 -->
<section id="growth" class="block tint">
<span class="eyebrow"><b>06</b>总结成长</span>
<h2>做过的事、遇到的难处与下一步</h2>
<div class="growth">
<div class="card"><small><CheckCircle2 :size="16"/>已经完成</small><ul><li v-for="d in growth.done" :key="d">{{d}}</li></ul></div>
<div class="card"><small><ListChecks :size="16"/>困难与改进方向</small><ul><li v-for="d in growth.improve" :key="d">{{d}}</li></ul></div>
<div class="card"><small><ArrowRight :size="16"/>后续计划（尚未完成）</small><ul><li v-for="d in growth.next" :key="d">{{d}}</li></ul></div>
</div>
<div class="callout">
<h4>团队总结与成员心得 · 待补充</h4>
<p>正式的团队总结与成员个人心得需由团队核实后提供，当前仅列出已经发生的工作与改进方向。{{growth.memberNotes}}</p>
</div>
</section>

<section class="endBand"><div class="endIn">
<div><span class="eyebrow">下一站</span><h2>看完成果，再读路上的记录</h2><p>每一份材料背后都有对应的走访、问卷与访谈记录。</p></div>
<RouterLink class="pill light" to="/chronicles">继续浏览　琢石纪事 <ArrowRight :size="18"/></RouterLink>
</div></section>
</div>
</div>
</template>

<style scoped>
.resultsPage{background:#fffef9;color:#123d33;--green:#104e42;--gold:#9c6f24;--mist:#eaf4ed;--rule:#16443726;--muted:#47605a;min-height:100svh;padding-bottom:3vw}
.width{width:min(88%,1320px);margin:auto}
.masthead{position:relative;background:radial-gradient(ellipse 46% 56% at 4% 4%,#f1fbf4 0%,transparent 68%),radial-gradient(ellipse 38% 50% at 96% 78%,#dcedde 0%,transparent 70%),linear-gradient(128deg,#fffef9 0%,#fbfcf4 46%,#edf6ec 100%)}
.top{color:#1d4c41;font-size:15px}
.top .width{height:88px;display:flex;align-items:center;gap:26px;font-size:15px;padding-right:92px}
.top .brand{font:normal 26px brush,KaiTi,serif;border-left:1px solid #103f3d33;padding-left:24px;color:#123d33}
.back{display:inline-flex;align-items:center;gap:7px;color:inherit}
.back:hover{color:#0b6b5b}
.meta{margin-left:auto;font-size:13px;letter-spacing:.09em;color:#5a766d}
.hero{padding:38px 0 26px}
.eyebrow{display:inline-flex;align-items:center;gap:11px;font-size:14px;font-weight:600;letter-spacing:.09em;color:#2b6a58}
.eyebrow b{font:normal 13px Georgia,serif;color:#0b6a58;opacity:.85}
.eyebrow:before{content:'';width:22px;height:2px;border-radius:2px;background:#b5872f}
.hero h1{font:normal clamp(46px,5.4vw,78px)/1.18 var(--song);letter-spacing:.07em;color:#143f35;margin:10px 0 6px}
.hero .sub{font:normal clamp(18px,1.6vw,25px)/1.55 var(--song);color:var(--gold);letter-spacing:.05em}
.hero .lead{font-size:16px;line-height:1.95;color:var(--muted);max-width:44em;margin:16px 0 0}
.facts{display:inline-block;margin-top:16px;font-size:14px;color:#5a766d}
.facts b{font:normal 19px Georgia,serif;color:#0f6b58;margin:0 2px}
.directory{position:sticky;top:0;z-index:5;background:#fffef9f2;backdrop-filter:blur(14px);border-top:1px solid #dfe9dc;border-bottom:1px solid #dfe9dc}
.directory .width{display:flex;align-items:center;justify-content:space-evenly;min-height:60px;gap:0;padding-right:clamp(0px,calc((100vw - 1320px)/2),0px)}
.directory button{position:relative;padding:18px 8px;font-size:15px;color:#45655c;letter-spacing:.04em;white-space:nowrap}
.directory button:hover{color:#0f4d40}
.directory button[aria-current=true]{color:#0f4d40;font-weight:700}
.directory button[aria-current=true]:after{content:'';position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:24px;height:3px;border-radius:3px;background:var(--green)}
.body{padding-bottom:30px}
.block{padding:clamp(44px,5vw,84px) 0;scroll-margin-top:60px;border-bottom:1px dashed #d9e3d6}
.block.tint{background:var(--mist);margin-inline:calc((min(88vw,1320px) - 100vw)/2);padding-inline:calc((100vw - min(88vw,1320px))/2);border-radius:22px;margin-top:18px;margin-bottom:18px;border:0}
.block h2{font:700 clamp(28px,2.8vw,46px)/1.35 var(--song);letter-spacing:.02em;margin:10px 0 16px;color:#0f3b31}
.block h3{font:700 22px var(--song);margin:30px 0 14px;color:#143f35}
.intro{font-size:16px;line-height:1.9;color:var(--muted);max-width:46em}
.note{font-size:13.5px;line-height:1.8;color:#5f746c;margin-top:14px}
.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:26px 0 6px}
.metric{border:1px solid var(--rule);border-radius:16px;padding:20px 22px;background:#fffef9;display:flex;flex-direction:column;gap:4px}
.metric span{font-size:13.5px;letter-spacing:.08em;color:#5f7a70}
.metric strong{font:700 clamp(28px,2.6vw,42px)/1.2 Georgia,serif;color:#0f4d40}
.metric em{font:normal 14px "Microsoft YaHei",sans-serif;margin-left:6px;color:#5a766d;letter-spacing:.02em}
.metric p{font-size:13px;line-height:1.75;color:#5f746c;margin:4px 0 0}
.picks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.pick{border:1px solid var(--rule);border-radius:18px;overflow:hidden;background:#fffef9;display:flex;flex-direction:column}
.pick img{width:100%;aspect-ratio:1.55;object-fit:cover}
.pick>div{padding:18px 20px 22px;display:flex;flex-direction:column;gap:6px;flex:1}
.pick small{font-size:12.5px;letter-spacing:.08em;color:#9c6f24}
.pick h4{font:700 21px/1.4 var(--song);color:#123f34}
.pick p{font-size:14.5px;line-height:1.8;color:var(--muted);flex:1}
.pick.dim img{filter:saturate(.45) opacity(.7)}
.pick.dim small{color:#7d8f88}
.pick .pill{align-self:flex-start;margin-top:6px}
.pick .waiting{display:inline-flex;align-items:center;gap:7px;font-size:14px;color:#6d8179;margin-top:6px}
.pill{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 20px;border-radius:40px;font-size:15px;font-weight:600;letter-spacing:.02em;color:#fffef9;background:var(--green);transition:.2s}
.pill:hover{background:#f6d784;color:#123e35;transform:translateY(-2px)}
.pill.light{background:#f3f8e2;color:var(--green);border-color:transparent}
.two{display:grid;grid-template-columns:1.2fr 1fr;gap:18px}
.card{background:#fffef9;border:1px solid var(--rule);border-radius:16px;padding:20px 22px}
.card small{display:inline-flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;letter-spacing:.07em;color:#2b6a58;margin-bottom:8px}
.card p,.card li{font-size:15px;line-height:1.9;color:#45605a}
.card ul,.card ol{margin:0;padding-left:1.25em}
.methods{margin-top:18px}
.caliber{width:100%;border-collapse:collapse;background:#fffef9;border-radius:14px;overflow:hidden;font-size:15px;line-height:1.8}
.caliber th,.caliber td{padding:13px 18px;border-bottom:1px solid var(--rule);text-align:left;vertical-align:top}
.caliber th{width:28%;font-weight:600;color:#1d5446;background:#f4f8ef;white-space:nowrap}
.caliber tr:last-child th,.caliber tr:last-child td{border-bottom:0}
.callout{margin-top:22px;padding:20px 24px;border-radius:16px;background:#fffef9;border:1px dashed #b9cbbd}
.callout h4{display:flex;align-items:center;gap:8px;font-size:16px;color:#1a5547;margin-bottom:8px}
.callout p{font-size:14.5px;line-height:1.85;color:#4f675f}
.callout .limits{margin-top:8px;color:#3d574e}
.links{display:flex;align-items:center;flex-wrap:wrap;gap:10px 22px;margin-top:18px;font-size:15px;color:#2b6a58}
.links a{display:inline-flex;align-items:center;gap:5px;border-bottom:1px solid #2b6a5866;padding-bottom:3px;font-size:14.5px}
.links a:hover{color:#0b5b4b}
.filelist{border-top:1px solid var(--rule)}
.fileRow{display:flex;align-items:center;gap:14px;padding:15px 4px;border-bottom:1px solid var(--rule)}
.fileRow>svg{color:#0f6b58;flex:none}
.fileMain{flex:1;min-width:0}
.fileMain b{display:block;font-weight:600;font-size:15.5px;color:#153f35;margin-bottom:4px}
.metaLine{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;color:#6d8179}
.metaLine i{font-style:normal;color:#1d5446;background:#e7f1e9;border-radius:20px;padding:1px 9px}
.metaLine em{font-style:normal}
.linkBtn{display:inline-flex;align-items:center;gap:5px;font-size:14px;color:#0f6b58;border:1px solid #104e4238;border-radius:30px;padding:8px 15px;flex:none}
.linkBtn:hover{background:var(--green);color:#fffef9;border-color:var(--green)}
.pending .fileRow{opacity:.78}
.pending .fileRow>svg{color:#8a7438}
.badge{font-size:12.5px;color:#7d6230;background:#f6efdc;border:1px solid #e2d4ae;border-radius:20px;padding:5px 12px;flex:none}
.switcher{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0 26px}
.switcher button{padding:10px 18px;border-radius:32px;border:1px solid #104e4240;font-size:14.5px;color:#3d5a4f;background:#fffef9b0}
.switcher button:hover{border-color:var(--green);color:#0f4d40}
.switcher button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fffef9;font-weight:600}
.featured{display:grid;grid-template-columns:1.15fr 1fr;gap:4vw;align-items:center}
.piece{position:relative;display:block;border-radius:18px;overflow:hidden;background:#e8f1e8;box-shadow:0 26px 50px -30px #0c3a2d66;cursor:zoom-in}
.piece img{width:100%;aspect-ratio:1.5;object-fit:cover}
.zoomIco{position:absolute;right:14px;bottom:14px;color:#fff;background:#06271eb5;border-radius:50%;padding:10px;width:40px;height:40px}
.workCopy small{font-size:13px;letter-spacing:.1em;color:#2b6a58;font-weight:600}
.workCopy h3{font:700 clamp(24px,2.2vw,38px)/1.4 var(--song);margin:8px 0 16px;color:#0f3b31}
.workCopy dl{display:grid;gap:12px;margin:0 0 18px}
.workCopy dl div{display:grid;grid-template-columns:72px 1fr;gap:12px;padding-top:12px;border-top:1px solid var(--rule)}
.workCopy dt{font-size:13.5px;color:#8a6a2c;letter-spacing:.06em}
.workCopy dd{font-size:15px;line-height:1.85;color:#486058;margin:0}
.contrib{border-top:1px solid var(--rule);margin-top:22px}
.contribRow{display:grid;grid-template-columns:1.1fr 1.5fr .9fr 1fr;gap:18px;padding:18px 4px;border-bottom:1px solid var(--rule);align-items:start}
.contribRow .who b{font:700 19px/1.5 var(--song);color:#123f34}
.contribRow .did p,.contribRow .bound{font-size:14.5px;line-height:1.8;color:#486058;margin:0}
.contribRow .bound{color:#6a7e76;font-size:13.5px}
.contribRow .stage span{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;line-height:1.5;color:#7d6230;background:#f6efdc;border-radius:20px;padding:6px 12px}
.contribRow .stage span.done{color:#155b47;background:#e3f1e6}
.growth{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:24px}
.endBand{background:radial-gradient(ellipse 70% 85% at 88% 8%,#1a5e4d,transparent 62%),#0b3b31;color:#fbfff5;border-radius:24px;margin:36px 0 0}
.endIn{display:flex;align-items:center;justify-content:space-between;gap:30px;padding:clamp(34px,4vw,58px)}
.endBand h2{font:700 clamp(24px,2.4vw,38px)/1.4 var(--song);margin:8px 0 6px;color:#fbfff5}
.endBand p{font-size:15px;line-height:1.8;color:#cfe6d8}
.endBand .eyebrow{color:#bfe3cb}
.endBand .eyebrow:before{background:#f3dc9d}
@media(max-width:1000px){
 .metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
 .picks{grid-template-columns:1fr 1fr}
 .contribRow{grid-template-columns:1fr 1fr;gap:10px 22px}
 .growth{grid-template-columns:1fr}
}
@media(max-width:820px){
 .two,.featured{grid-template-columns:1fr}
 .picks{grid-template-columns:1fr}
 .directory .width{overflow-x:auto;justify-content:flex-start;gap:6px;scrollbar-width:none}
 .directory button{font-size:14px;padding:15px 10px}
 .endIn{flex-direction:column;align-items:flex-start}
}
@media(max-width:600px){
 .top .width{height:76px;gap:15px;font-size:14px}
 .top .brand{font-size:20px;padding-left:15px}
 .meta{display:none}
 .hero h1{font-size:44px}
 .metrics{grid-template-columns:1fr}
 .contribRow{grid-template-columns:1fr}
 .block.tint{margin-inline:0;padding-inline:6%;border-radius:16px}
 .caliber th{width:34%;padding:11px 12px;font-size:14px}
 .caliber td{padding:11px 12px;font-size:14px}
 .workCopy dl div{grid-template-columns:1fr;gap:4px}
}
@media(prefers-reduced-motion:reduce){.resultsPage *{transition:none!important}}
</style>
<style>
body:has(.resultsPage) .openNav{top:18px;right:5%;mix-blend-mode:normal;color:#103e34;background:#fafffbeb;border-radius:30px;box-shadow:0 4px 18px #092e2520;padding:11px 17px;gap:8px}
body:has(.resultsPage) .openNav svg{width:20px;height:20px}
</style>
