import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

type IoniconName = ComponentProps<typeof Ionicons>['name'];
type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** 首页的状态条用于展示功能密度和即时反馈。 */
export const statsStrip = [
  { label: '今日热门', value: '126w+' },
  { label: '一键成片', value: '47 个' },
  { label: '模板上新', value: '12 组' },
];

/** 首页顶部常用入口，更贴近剪映首页的信息架构。 */
export const homeEntryChips: Array<{
  title: string;
  subtitle: string;
  icon: IoniconName;
  tint: string;
}> = [
  {
    title: '剪同款',
    subtitle: '热门成片',
    icon: 'sparkles',
    tint: 'rgba(255,116,92,0.18)',
  },
  {
    title: '模板中心',
    subtitle: '快速起量',
    icon: 'grid',
    tint: 'rgba(51,196,255,0.18)',
  },
  {
    title: '图文成片',
    subtitle: '批量生视频',
    icon: 'images',
    tint: 'rgba(58,210,159,0.18)',
  },
];

/** 首页的快捷能力入口，后续可与服务端能力列表接口对齐。 */
export const quickCreateActions: Array<{
  title: string;
  description: string;
  icon: IoniconName;
  tint: string;
}> = [
  {
    title: '图文成片',
    description: '导入照片后自动生成镜头节奏和字幕。',
    icon: 'images',
    tint: 'rgba(51,196,255,0.22)',
  },
  {
    title: '拍摄提词器',
    description: '适合口播场景，录完可以直接进入剪辑。',
    icon: 'chatbubble-ellipses',
    tint: 'rgba(58,210,159,0.22)',
  },
  {
    title: '一键剪同款',
    description: '复用热门模板的镜头结构和包装。',
    icon: 'sparkles',
    tint: 'rgba(255,116,92,0.22)',
  },
  {
    title: 'AI 文案配音',
    description: '自动生成口播文本并切换不同音色。',
    icon: 'mic',
    tint: 'rgba(140,123,255,0.22)',
  },
];

/** 首页内容流。 */
export const homeFeed = [
  {
    badge: '爆款模板',
    title: '城市夜拍卡点片头',
    description: '适合快节奏旅游短视频，内置闪白转场和律动字幕。',
    meta: '2.3 万人在用 · 15 秒出片',
    gradient: ['#1b2940', '#27476e'] as const,
  },
  {
    badge: '创作辅助',
    title: '探店口播自动包装',
    description: '自动识别停顿并加重点词高亮，适合测评和探店内容。',
    meta: '支持字幕样式推荐',
    gradient: ['#2d1c28', '#5a2d4b'] as const,
  },
  {
    badge: '人像特效',
    title: '氛围感自拍故事集',
    description: '突出柔焦和胶片质感，适合节日或日常记录类视频。',
    meta: '预设 LUT + 镜头边框',
    gradient: ['#182d2f', '#23656a'] as const,
  },
];

/** 模板分类。 */
export const templateCategories: Array<{ name: string; icon: IoniconName }> = [
  { name: '旅行', icon: 'airplane' },
  { name: '探店', icon: 'restaurant' },
  { name: '口播', icon: 'mic' },
  { name: '混剪', icon: 'flash' },
  { name: '节日', icon: 'gift' },
];

/** 模板列表。 */
export const templateCollections = [
  {
    badge: '上新',
    title: '春日 citywalk 轻快模板',
    description: '适合散步、探店和生活记录，节奏干净，字幕样式清爽。',
    meta: '支持自动镜头排序',
    gradient: ['#1b253a', '#2e5d79'] as const,
  },
  {
    badge: '高转化',
    title: '产品测评对比开场',
    description: '快速完成卖点弹幕、左右对比和结尾行动号召。',
    meta: '适合数码、美妆、家居类视频',
    gradient: ['#2e2120', '#7b4c38'] as const,
  },
  {
    badge: '剪同款',
    title: '情侣合拍纪念日',
    description: '自动匹配温柔滤镜和双人字幕框，突出陪伴氛围。',
    meta: '支持照片和视频混编',
    gradient: ['#271d37', '#5c4487'] as const,
  },
];

/** 创作工作台入口。 */
export const createWorkbench: Array<{
  title: string;
  description: string;
  icon: IoniconName;
  tint: string;
}> = [
  {
    title: '导入素材自动粗剪',
    description: '后续可接剪映智能粗剪能力，先由前端串好入口。',
    icon: 'cloud-upload',
    tint: 'rgba(51,196,255,0.18)',
  },
  {
    title: '语音转字幕',
    description: '提前预留字幕轨和文案样式位置，方便联调。',
    icon: 'text',
    tint: 'rgba(255,191,91,0.18)',
  },
  {
    title: '智能封面',
    description: '先打通封面入口，后续再接服务端候选帧生成。',
    icon: 'image',
    tint: 'rgba(140,123,255,0.18)',
  },
];

/** 创作工作台的联调提示。 */
export const createWorkbenchTips = [
  '素材导入、模板列表、字幕识别和导出任务都已经按“前端编排 + 后端能力接入”的方式预留。',
  '如果剪映合作接口覆盖某个模块，我们只需要把 mock 数据替换成真实请求即可。',
  '如果合作接口不覆盖某个模块，可以在当前页面结构上继续补自研后端，不需要推倒重来。',
];

/** 草稿箱项目列表。 */
export const draftProjects = [
  {
    title: '云南旅行第一天',
    status: '待精剪',
    detail: '已完成粗剪、转场建议和自动字幕第一版。',
    updatedAt: '刚刚更新',
    duration: '00:42',
    tint: '#245b7f',
  },
  {
    title: '探店串场合集',
    status: '待配音',
    detail: '镜头已整理，等待接入配音或录音能力。',
    updatedAt: '今天 09:20',
    duration: '00:28',
    tint: '#6d4635',
  },
  {
    title: '四月穿搭随拍',
    status: '已成片',
    detail: '导出前可继续调整字幕颜色和音乐卡点。',
    updatedAt: '昨天 21:08',
    duration: '00:18',
    tint: '#5a4a87',
  },
];

/** 首页展示最近草稿，降低进入编辑器的跳转成本。 */
export const draftHighlights = draftProjects.slice(0, 2);

/** 我的页面指标。 */
export const profileMetrics = [
  { label: '草稿', value: '08' },
  { label: '模板收藏', value: '26' },
  { label: '云素材', value: '4.7G' },
];

/** 个人页能力卡片。 */
export const creatorCenterCards: Array<{
  title: string;
  description: string;
  icon: IoniconName;
  tint: string;
}> = [
  {
    title: '素材云空间',
    description: '统一管理视频、贴纸、BGM 和封面素材。',
    icon: 'cloud',
    tint: 'rgba(51,196,255,0.18)',
  },
  {
    title: '创作者数据面板',
    description: '后续可接内容表现数据和模板使用情况统计。',
    icon: 'bar-chart',
    tint: 'rgba(58,210,159,0.18)',
  },
  {
    title: '合作能力开关',
    description: '用来配置剪映合作接口与自研后端的启用策略。',
    icon: 'settings',
    tint: 'rgba(255,116,92,0.18)',
  },
];

/** 编辑器时间线轨道。 */
export const timelineTracks = [
  {
    title: '视频',
    clips: [
      { title: '机场转场', duration: '00:06', tint: '#355d84' },
      { title: '大理街景', duration: '00:08', tint: '#2f7f6d' },
      { title: '晚霞收尾', duration: '00:07', tint: '#805446' },
    ],
  },
  {
    title: '字幕',
    clips: [
      { title: '欢迎来到云南', duration: '00:03', tint: '#5d4d93' },
      { title: '夜景真好看', duration: '00:02', tint: '#7a5b2c' },
    ],
  },
  {
    title: '音乐',
    clips: [{ title: '轻快旅拍 BGM', duration: '00:28', tint: '#5f4d73' }],
  },
];

/** 编辑器底部工具栏。 */
export const editorTools: Array<{
  title: string;
  icon: MaterialIconName;
  tint: string;
}> = [
  { title: '分割', icon: 'content-cut', tint: 'rgba(255,116,92,0.18)' },
  { title: '文本', icon: 'format-text', tint: 'rgba(51,196,255,0.18)' },
  { title: '音频', icon: 'music', tint: 'rgba(58,210,159,0.18)' },
  { title: '贴纸', icon: 'sticker-emoji', tint: 'rgba(255,191,91,0.18)' },
  { title: '滤镜', icon: 'image-filter-center-focus', tint: 'rgba(140,123,255,0.18)' },
  { title: '特效', icon: 'auto-fix', tint: 'rgba(255,116,92,0.18)' },
  { title: '画中画', icon: 'layers', tint: 'rgba(51,196,255,0.18)' },
  { title: '比例', icon: 'aspect-ratio', tint: 'rgba(58,210,159,0.18)' },
];
