import { CollaborationCapability, EditorProject, ImportedVideoAsset } from '@/types/editor';

const mockCapabilities: CollaborationCapability[] = [
  {
    key: 'template-feed',
    title: '模板内容流',
    description: '由剪映合作接口提供模板列表、标签和排序策略。',
    status: 'available',
    mode: 'jianying',
  },
  {
    key: 'subtitle-recognition',
    title: '语音转字幕',
    description: '前端已预留字幕轨，后续直接接剪映识别结果。',
    status: 'pending',
    mode: 'hybrid',
  },
  {
    key: 'draft-storage',
    title: '草稿存储',
    description: '当前先在前端会话层维护，后续可切为自研后端。',
    status: 'self-host',
    mode: 'self-host',
  },
  {
    key: 'video-export',
    title: '导出任务',
    description: '先预留导出任务入口，待明确合作协议后再接真实任务链路。',
    status: 'pending',
    mode: 'hybrid',
  },
];

/** 模拟接口延时，保持页面结构与未来真实请求调用方式一致。 */
function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** 获取合作能力清单，后续可替换为真实接口。 */
export async function fetchCollaborationCapabilities(): Promise<CollaborationCapability[]> {
  await wait(120);
  return mockCapabilities;
}

/** 统一计算素材总时长，用于摘要和建议生成。 */
function getTotalDurationMs(importedVideos: ImportedVideoAsset[]) {
  return importedVideos.reduce(
    (total, item) => total + getEffectiveDurationMs(item),
    0
  );
}

/** 根据裁剪区间计算当前片段的有效时长。 */
export function getEffectiveDurationMs(video: ImportedVideoAsset) {
  if (video.durationMs == null) {
    return 0;
  }

  const endMs = video.trimEndMs ?? video.durationMs;
  return Math.max(0, endMs - video.trimStartMs);
}

/** 根据素材结构生成更贴近真实编辑场景的建议。 */
function buildAdaptiveActions(importedVideos: ImportedVideoAsset[]) {
  if (!importedVideos.length) {
    return ['演示项目时间线', '默认节奏模板'];
  }

  const totalDurationMs = getTotalDurationMs(importedVideos);
  const hasLandscapeVideo = importedVideos.some((item) => item.width > item.height);

  return [
    importedVideos.length > 1 ? '多段素材镜头排序' : '单段素材精剪建议',
    totalDurationMs > 60_000 ? '长视频节奏建议' : '短视频卡点建议',
    hasLandscapeVideo ? '横转竖比例建议' : '竖屏包装建议',
  ];
}

/** 根据素材数量生成更自然的项目标题。 */
function buildProjectTitle(importedVideos: ImportedVideoAsset[]) {
  if (!importedVideos.length) {
    return '演示创作项目';
  }

  const firstTitle = importedVideos[0].fileName.replace(/\.[^.]+$/, '');
  return importedVideos.length === 1 ? firstTitle : `${firstTitle} 等 ${importedVideos.length} 段素材`;
}

function composeEditorProject(
  projectId: string,
  importedVideos: ImportedVideoAsset[],
  capabilities: CollaborationCapability[],
  preferredActiveVideoId?: string | null
): EditorProject {
  const baseActions = ['自动粗剪', '字幕轨预留', '封面入口', '导出链路预留'];
  const adaptiveActions = buildAdaptiveActions(importedVideos);
  const activeVideoId =
    preferredActiveVideoId && importedVideos.some((item) => item.id === preferredActiveVideoId)
      ? preferredActiveVideoId
      : importedVideos[0]?.id ?? null;

  return {
    id: projectId,
    title: buildProjectTitle(importedVideos),
    subtitle: importedVideos.length
      ? `已导入 ${importedVideos.length} 段本地素材，可继续切片预览和时间线编排。`
      : '使用演示素材体验编辑器布局。',
    sourceLabel: importedVideos.length ? `本地相册素材 · ${importedVideos.length} 段` : '演示工程',
    timelinePreset:
      importedVideos.length > 1
        ? '多素材粗剪候选轨'
        : importedVideos.length
          ? '单素材粗剪候选轨'
          : '默认三轨模板',
    importedVideos,
    activeVideoId,
    recommendedActions: [...baseActions, ...adaptiveActions],
    capabilities,
  };
}

/** 根据是否导入本地素材生成编辑会话模型。 */
export async function prepareEditorProject(
  importedVideos: ImportedVideoAsset[],
  capabilities: CollaborationCapability[],
  preferredActiveVideoId?: string | null
): Promise<EditorProject> {
  await wait(180);
  return composeEditorProject(`project-${Date.now()}`, importedVideos, capabilities, preferredActiveVideoId);
}

/** 基于当前项目同步重建摘要信息，适合排序、删除、裁剪等本地状态变化。 */
export function rebuildEditorProject(
  currentProject: EditorProject,
  importedVideos: ImportedVideoAsset[],
  preferredActiveVideoId?: string | null
) {
  return composeEditorProject(
    currentProject.id,
    importedVideos,
    currentProject.capabilities,
    preferredActiveVideoId
  );
}

/** 统一将合作能力状态转换为页面文案，避免页面层重复拼接判断。 */
export function getCapabilityStatusLabel(status: CollaborationCapability['status']) {
  if (status === 'available') {
    return '已接协议';
  }

  if (status === 'self-host') {
    return '自研承接';
  }

  return '待联调';
}
