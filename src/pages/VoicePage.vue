<script setup lang="ts">
import {computed,ref} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {ArrowLeft,ArrowUpRight,ArrowRight,Download,Expand,Scan,Newspaper,BarChart3,Clock,QrCode,Play} from 'lucide-vue-next'
import Album from '../Album.vue'
import {poster,posterCard,channels,positions,show,posterMeta,platforms} from '../media'
import {reports,stats,statRules} from '../press'
import {film} from '../homeData'
import posts from '../posts.json'

const route=useRoute(),router=useRouter()
const sections=[['poster','宣传海报'],['press','媒体报道'],['stats','传播数据'],['album','影像相册'],['accounts','官方账号']] as const
const current=computed(()=>String(route.query.view||'poster'))
function go(id:string){router.replace({query:id==='poster'?{}:{view:id}})}
const outlet=ref('全部')
const outlets=computed(()=>['全部',...new Set(reports.map(r=>r.outlet))])
const shownReports=computed(()=>outlet.value==='全部'?reports:reports.filter(r=>r.outlet===outlet.value))
const statPlatforms=['微信公众号','抖音','小红书','QQ'] as const
const statRows=computed(()=>statPlatforms.map(p=>({platform:p,row:stats.find(s=>s.platform===p)})))
const qrIndex=(name:string)=>channels.indexOf(name)
</script>
<template>
<div class="voicePage">
<div class="masthead">
<header class="top"><div class="width">
<RouterLink class="back" to="/"><ArrowLeft :size="17"/>返回首页</RouterLink>
<b class="brand">琢石寻光</b>
<span class="meta">传播 · 报道 · 影像</span>
</div></header>

<section id="poster" class="hero"><div class="width heroGrid">
<div class="posterBox">
<div class="poster">
<RouterLink class="spot ore" to="/culture">＋ 原石</RouterLink>
<RouterLink class="spot town" to="/chronicles">＋ 足迹</RouterLink>
<button class="full" aria-label="放大琢石寻光宣传海报" @click="show('poster')"><img :src="posterCard" alt="琢石寻光团队宣传海报：2026 年暑期社会实践，探寻绿松石文化密码"></button>
<button v-for="(name,i) in channels" :key="name" class="hot" :style="{left:positions[i]+'%'}" :aria-label="'放大'+name+'二维码'" @click="show('qr',i)"/>
</div>
</div>
<div class="heroCopy">
<span class="eyebrow">山海传音 · 传播与影像</span>
<h1>山海传音</h1>
<p class="sub">把竹山的声音，传得更远一点</p>
<p class="lead">集中整理团队宣传作品、第三方报道、传播数据、实践影像与官方账号。团队自产内容与媒体报道分栏展示，便于区分传播渠道与实际影响。</p>
<dl class="posterMeta">
<div><dt>活动名称</dt><dd>{{posterMeta.title}}</dd></div>
<div><dt>所属活动</dt><dd>{{posterMeta.event}}</dd></div>
<div><dt>发布日期</dt><dd>{{posterMeta.date}}</dd></div>
</dl>
<div class="actions">
<button class="pill" @click="show('poster')"><Scan :size="17"/>放大海报</button>
<a class="pill ghost" :href="poster" download="琢石寻光宣传海报.jpg"><Download :size="17"/>下载原图</a>
</div>
<div class="social"><span>平台二维码</span><button v-for="(c,i) in channels" :key="c" @click="show('qr',i)">{{c}}</button></div>
</div>
</div></section>
</div>

<nav class="directory" aria-label="传音栏目"><div class="width">
<button v-for="[id,label] in sections" :key="id" :aria-current="current===id" @click="go(id)">{{label}}</button>
</div></nav>

<div class="width body">
<!-- M02 媒体报道 -->
<section id="press" class="block">
<span class="eyebrow"><b>02</b>媒体报道</span>
<h2>第三方报道与转载</h2>
<p class="intro">按媒体来源整理对外报道：显示媒体名称、发布日期、文章标题与摘要，点击打开原文。团队自产推文统一收录在「琢石纪事」。</p>
<div v-if="reports.length">
<div class="chips"><button v-for="o in outlets" :key="o" :aria-pressed="outlet===o" @click="outlet=o">{{o}}</button></div>
<ul class="reports">
<li v-for="r in shownReports" :key="r.url">
<div class="repHead"><b>{{r.outlet}}</b><time>{{r.date}}</time><span class="rel" :class="{rep:r.kind==='转载'}">{{r.kind}}</span></div>
<h3><a :href="r.url" target="_blank" rel="noopener">{{r.title}} <ArrowUpRight :size="16"/></a></h3>
<p>{{r.summary}}</p>
<small v-if="r.kind==='转载'&&r.origin">转载自 {{r.origin}}</small>
<button v-if="r.screenshot" class="shotBtn" @click="show('image',0,r.screenshot,r.title)"><img :src="r.screenshot" :alt="r.title+'报道截图'" loading="lazy">查看截图</button>
</li>
</ul>
</div>
<div v-else class="empty">
<Newspaper :size="22"/>
<div>
<h3>暂未收录第三方报道</h3>
<p>媒体清单与可核实的刊发链接尚待团队交接。交接后在 <code>src/press.ts</code> 的 <code>reports</code> 中补充，即可按来源筛选并展示原文入口；外链失效时会保留来源、标题与日期并提示原文暂不可用。</p>
<RouterLink class="linkBtn" to="/chronicles?view=posts">查看团队原创推文（{{posts.length}} 篇） <ArrowUpRight :size="15"/></RouterLink>
</div>
</div>
</section>

<!-- M03 传播数据 -->
<section id="stats" class="block tint">
<span class="eyebrow"><b>03</b>传播数据</span>
<h2>按平台列出的传播表现</h2>
<p class="intro">发布数、阅读量或播放量与互动量按平台分别统计，并注明取数日期与来源。未提供的数据留空，不做跨平台估算或相加。</p>
<table class="stats">
<thead><tr><th scope="col">平台</th><th scope="col">发布数</th><th scope="col">阅读量</th><th scope="col">播放量</th><th scope="col">互动量</th><th scope="col">取数日期</th></tr></thead>
<tbody>
<tr v-for="r in statRows" :key="r.platform">
<th scope="row">{{r.platform}}</th>
<td>{{r.row?.posts ?? '—'}}</td>
<td>{{r.row?.reads ?? '—'}}</td>
<td>{{r.row?.plays ?? '—'}}</td>
<td>{{r.row?.likes ?? '—'}}</td>
<td>{{r.row?.asOf || '待取数'}}</td>
</tr>
</tbody>
</table>
<p v-if="!stats.length" class="pendingNote"><Clock :size="15"/>各平台后台数据尚未取数，表格留空；交接取数截图后按平台填入 <code>src/press.ts</code> 的 <code>stats</code>。</p>
<div class="rules">
<h3><BarChart3 :size="18"/>统计口径</h3>
<dl><div v-for="[k,v] in statRules" :key="k"><dt>{{k}}</dt><dd>{{v}}</dd></div></dl>
</div>
</section>

<!-- M04 实践影像 -->
<section id="album" class="block">
<span class="eyebrow"><b>04</b>实践影像</span>
<h2>宣传片、纪录片与分类相册</h2>
<template v-if="film">
<video class="film" :src="film" controls playsinline preload="metadata"/>
</template>
<div v-else class="empty small">
<Play :size="22"/>
<div>
<h3>宣传片与访谈视频待交接</h3>
<p>目前公开材料中尚无成片。视频文件放入 <code>资料/影像</code>（.mp4）后，本栏会自动显示播放器；下方相册已按调研走访、课堂培训、团队合影分类，照片支持全屏、滑动与方向键浏览。</p>
</div>
</div>
<Album/>
</section>

<!-- M05 官方账号 -->
<section id="accounts" class="block tint">
<span class="eyebrow"><b>05</b>官方账号</span>
<h2>四个平台，扫码关注</h2>
<p class="intro">平台名称与海报上的二维码一一对应，点击可放大或保存海报后识别。可跳转的账号主页链接尚未提供，因此当前仅支持扫码访问；二维码如有替换，需在手机上重新扫码核验。</p>
<div class="accounts">
<div v-for="p in platforms" :key="p.name" class="acct">
<QrCode :size="22"/>
<b>{{p.name}}</b>
<p>{{p.note}}</p>
<small>{{p.handle}}</small>
<button class="linkBtn" @click="show('qr',qrIndex(p.name))">放大{{p.name}}二维码 <Expand :size="14"/></button>
</div>
</div>
</section>

<section class="endBand"><div class="endIn">
<div><span class="eyebrow">下一站</span><h2>回到实践路上，继续读每一站的故事</h2><p>传播与影像之外，还有完整的行程手记、推文与访谈。</p></div>
<div class="endLinks">
<RouterLink class="pill light" to="/chronicles">继续浏览　琢石纪事 <ArrowRight :size="18"/></RouterLink>
<RouterLink class="pill light" to="/">返回首页</RouterLink>
</div>
</div></section>
</div>
</div>
</template>

<style scoped>
.voicePage{background:#fffef9;color:#123d33;--green:#104e42;--gold:#9c6f24;--mist:#eaf4ed;--rule:#16443726;--muted:#47605a;min-height:100svh;padding-bottom:3vw}
.width{width:min(88%,1320px);margin:auto}
.masthead{position:relative;background:radial-gradient(ellipse 46% 56% at 4% 4%,#f1fbf4 0%,transparent 68%),radial-gradient(ellipse 38% 50% at 96% 78%,#dcedde 0%,transparent 70%),linear-gradient(128deg,#fffef9 0%,#fbfcf4 46%,#edf6ec 100%)}
.top{color:#1d4c41;font-size:15px}
.top .width{height:88px;display:flex;align-items:center;gap:26px;font-size:15px;padding-right:92px}
.top .brand{font:normal 26px brush,KaiTi,serif;border-left:1px solid #103f3d33;padding-left:24px;color:#123d33}
.back{display:inline-flex;align-items:center;gap:7px;color:inherit}
.back:hover{color:#0b6b5b}
.meta{margin-left:auto;font-size:13px;letter-spacing:.09em;color:#5a766d}
.hero{padding:34px 0 36px}
.heroGrid{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);gap:4.5vw;align-items:center}
.posterBox{min-width:0}
.poster{position:relative}
.poster .full{border-radius:16px;overflow:hidden;box-shadow:0 26px 50px -26px #0c3a2d66;cursor:zoom-in}
.poster .full img{display:block;width:100%;height:auto}
.poster .ore{left:80%;top:37%}
.poster .town{left:57%;top:66%}
.poster .spot{background:#083d32db;border-radius:30px;color:#fff}
.eyebrow{display:inline-flex;align-items:center;gap:11px;font-size:14px;font-weight:600;letter-spacing:.09em;color:#2b6a58}
.eyebrow b{font:normal 13px Georgia,serif;color:#0b6a58;opacity:.85}
.eyebrow:before{content:'';width:22px;height:2px;border-radius:2px;background:#b5872f}
h1{font:normal clamp(46px,5.4vw,78px)/1.18 var(--song);letter-spacing:.07em;color:#143f35;margin:10px 0 6px}
.hero .sub{font:normal clamp(18px,1.6vw,25px)/1.55 var(--song);color:var(--gold);letter-spacing:.05em}
.hero .lead{font-size:16px;line-height:1.95;color:var(--muted);max-width:34em;margin:14px 0 0}
.posterMeta{margin:18px 0 0;display:grid;gap:8px;max-width:34em}
.posterMeta div{display:grid;grid-template-columns:74px 1fr;gap:10px;font-size:14px;line-height:1.75}
.posterMeta dt{color:#8a6a2c;letter-spacing:.05em}
.posterMeta dd{color:#405c53;margin:0}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}
.pill{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 20px;border-radius:40px;font-size:15px;font-weight:600;letter-spacing:.02em;color:#fffef9;background:var(--green);border:1px solid var(--green);transition:.2s}
.pill:hover{background:#f6d784;color:#123e35;border-color:transparent;transform:translateY(-2px)}
.pill.ghost{background:transparent;color:var(--green)}
.pill.ghost:hover{background:var(--green);color:#fffef9}
.pill.light{background:#f3f8e2;color:var(--green);border-color:transparent}
.pill.light:hover{background:#f6d784;color:#123e35}
.social{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:18px;font-size:13.5px;color:#5a766d}
.social button{padding:7px 13px;border-radius:24px;border:1px solid #104e4238;font-size:13.5px;color:#1d5446;background:#fffef9b0}
.social button:hover{background:var(--green);color:#fffef9;border-color:var(--green)}
.directory{position:sticky;top:0;z-index:5;background:#fffef9f2;backdrop-filter:blur(14px);border-top:1px solid #dfe9dc;border-bottom:1px solid #dfe9dc}
.directory .width{display:flex;align-items:center;justify-content:space-evenly;min-height:60px;gap:0}
.directory button{position:relative;padding:18px 8px;font-size:15px;color:#45655c;letter-spacing:.04em;white-space:nowrap}
.directory button:hover{color:#0f4d40}
.directory button[aria-current=true]{color:#0f4d40;font-weight:700}
.directory button[aria-current=true]:after{content:'';position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:24px;height:3px;border-radius:3px;background:var(--green)}
.body{padding-bottom:30px}
.block{padding:clamp(42px,5vw,80px) 0;scroll-margin-top:60px;border-bottom:1px dashed #d9e3d6}
.block.tint{background:var(--mist);margin-inline:calc((min(88vw,1320px) - 100vw)/2);padding-inline:calc((100vw - min(88vw,1320px))/2);border-radius:22px;margin-top:18px;margin-bottom:18px;border:0}
.block h2{font:700 clamp(28px,2.8vw,46px)/1.35 var(--song);letter-spacing:.02em;margin:10px 0 14px;color:#0f3b31}
.block h3{font:700 21px/1.45 var(--song);display:flex;align-items:center;gap:8px;margin-bottom:8px}
.intro{font-size:16px;line-height:1.9;color:var(--muted);max-width:48em}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 6px}
.chips button{padding:8px 15px;border-radius:30px;border:1px solid #104e4233;font-size:14px;color:#45655c;background:#fffef9b0}
.chips button[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fffef9}
.reports{list-style:none;margin:14px 0 0;padding:0;border-top:1px solid var(--rule)}
.reports li{padding:20px 2px;border-bottom:1px solid var(--rule)}
.repHead{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;font-size:14px;color:#48645c}
.repHead b{font-size:15.5px;color:#153f35}
.repHead time{color:#6d8179}
.rel{font-size:12.5px;color:#155b47;background:#e3f1e6;border-radius:20px;padding:3px 10px}
.rel.rep{color:#7d6230;background:#f6efdc}
.reports h3{margin:8px 0 6px;font-size:23px}
.reports h3 a{display:inline-flex;align-items:center;gap:8px;color:#0f3b31;text-align:left}
.reports h3 a:hover{color:#0b6b5b}
.reports p{font-size:15px;line-height:1.85;color:#486058;max-width:52em}
.reports small{display:block;margin-top:6px;font-size:13px;color:#7a8c84}
.shotBtn{display:grid;gap:6px;margin-top:12px;max-width:340px;font-size:13px;color:#0f6b58;border-radius:12px;overflow:hidden;border:1px solid var(--rule);padding-bottom:6px}
.shotBtn img{width:100%;aspect-ratio:1.7;object-fit:cover}
.empty{display:flex;gap:18px;align-items:flex-start;margin-top:22px;padding:22px 24px;border:1px dashed #b9cbbd;border-radius:16px;background:#fffef9}
.empty>svg{color:#0f6b58;flex:none;margin-top:3px}
.empty h3{margin-bottom:8px;font-size:20px}
.empty p{font-size:14.5px;line-height:1.85;color:#4f675f;max-width:52em}
.empty code{font-size:13px;background:#eaf1e7;border-radius:5px;padding:1px 6px;color:#155b47}
.empty .linkBtn{margin-top:12px}
.empty.small{margin-top:6px;margin-bottom:18px;padding:16px 20px;align-items:center}
.empty.small h3{margin-bottom:4px;font-size:17px}
.stats{width:100%;border-collapse:collapse;margin-top:22px;background:#fffef9;border-radius:14px;overflow:hidden;font-size:15px}
.stats th,.stats td{padding:13px 16px;text-align:left;border-bottom:1px solid var(--rule);font-variant-numeric:tabular-nums}
.stats thead th{background:#f4f8ef;font-size:13.5px;font-weight:600;color:#1d5446;letter-spacing:.04em}
.stats tbody th{font-weight:600;color:#153f35}
.stats td{color:#6b8078}
.pendingNote{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:13.5px;color:#7d6230}
.pendingNote code{background:#f6efdc;border-radius:5px;padding:1px 6px}
.rules{margin-top:26px}
.rules dl{display:grid;gap:10px;margin:0}
.rules dl div{display:grid;grid-template-columns:130px 1fr;gap:14px;font-size:14.5px;line-height:1.8}
.rules dt{color:#1d5446;font-weight:600}
.rules dd{margin:0;color:#4f675f}
.film{width:100%;max-height:70vh;border-radius:16px;background:#0b2a25;margin-bottom:22px}
.accounts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:24px}
.acct{background:#fffef9;border:1px solid var(--rule);border-radius:18px;padding:20px;display:flex;flex-direction:column;align-items:flex-start;gap:8px}
.acct>svg{color:#0f6b58}
.acct b{font:700 21px var(--song);color:#123f34}
.acct p{font-size:14px;line-height:1.7;color:#486058;flex:1}
.acct small{font-size:12.5px;line-height:1.7;color:#6d8179}
.linkBtn{display:inline-flex;align-items:center;gap:6px;font-size:14px;color:#0f6b58;border:1px solid #104e4238;border-radius:30px;padding:8px 15px;margin-top:8px;white-space:nowrap}
.linkBtn:hover{background:var(--green);color:#fffef9;border-color:var(--green)}
.endBand{background:radial-gradient(ellipse 70% 85% at 88% 8%,#1a5e4d,transparent 62%),#0b3b31;color:#fbfff5;border-radius:24px;margin:36px 0 0}
.endIn{display:flex;align-items:center;justify-content:space-between;gap:30px;padding:clamp(34px,4vw,58px)}
.endBand h2{font:700 clamp(24px,2.4vw,38px)/1.4 var(--song);margin:8px 0 6px;color:#fbfff5}
.endBand p{font-size:15px;line-height:1.8;color:#cfe6d8}
.endBand .eyebrow{color:#bfe3cb}
.endBand .eyebrow:before{background:#f3dc9d}
.endLinks{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
@media(max-width:980px){
 .heroGrid{grid-template-columns:1fr;gap:28px}
 .accounts{grid-template-columns:1fr 1fr}
}
@media(max-width:820px){
 .directory .width{overflow-x:auto;justify-content:flex-start;gap:6px;scrollbar-width:none}
 .directory button{font-size:14px;padding:15px 10px}
 .endIn{flex-direction:column;align-items:flex-start}
 .stats{display:block;overflow-x:auto;white-space:nowrap}
}
@media(max-width:600px){
 .top .width{height:76px;gap:15px;font-size:14px}
 .top .brand{font-size:20px;padding-left:15px}
 .meta{display:none}
 .hero h1{font-size:44px}
 .acct{padding:16px}
 .accounts{grid-template-columns:1fr}
 .block.tint{margin-inline:0;padding-inline:6%;border-radius:16px}
 .rules dl div{grid-template-columns:1fr;gap:2px}
 .posterMeta div{grid-template-columns:1fr;gap:2px}
 .empty{flex-direction:column;gap:10px}
}
@media(prefers-reduced-motion:reduce){.voicePage *{transition:none!important}}
</style>
<style>
body:has(.voicePage) .openNav{top:18px;right:5%;mix-blend-mode:normal;color:#103e34;background:#fafffbeb;border-radius:30px;box-shadow:0 4px 18px #092e2520;padding:11px 17px;gap:8px}
body:has(.voicePage) .openNav svg{width:20px;height:20px}
</style>
