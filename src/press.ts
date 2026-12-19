/* 山海传音 · 第三方报道与传播数据
 * 团队交接媒体清单与取数截图后，按下列字段填入即可在页面出现对应栏目。
 * 没有数据的栏目保持空数组，界面会给出如实说明，不显示模拟数字。 */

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

export type ChannelStat={
 platform:'微信公众号'|'抖音'|'小红书'|'QQ'
 posts?:number          // 发布数
 reads?:number          // 阅读量
 plays?:number          // 播放量
 likes?:number          // 互动量（点赞/评论/收藏，按平台口径）
 asOf:string            // 取数日期
 source:string          // 数据来源说明
}

export const stats:ChannelStat[]=[]

export const statRules=[
 ['阅读量 / 播放量','按平台分别统计，注明取数日期；跨平台累计不表述为独立触达人数。'],
 ['互动量','点赞、评论、收藏等合并或分列时注明口径，不做跨平台直接相加。'],
 ['刊发统计','原创稿件数与媒体转载次数分列，按可核实链接登记。'],
] as const
