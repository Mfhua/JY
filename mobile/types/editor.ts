/** 合作能力状态，表示当前功能由哪一侧提供。 */
export type CollaborationStatus = 'available' | 'pending' | 'self-host';

/** 合作能力的接入归属，用于后续决定请求转发策略。 */
export type CapabilityMode = 'jianying' | 'hybrid' | 'self-host';

/** 描述一个可联调的视频能力。 */
export type CollaborationCapability = {
  key: string;
  title: string;
  description: string;
  status: CollaborationStatus;
  mode: CapabilityMode;
};

/** 前端当前持有的本地视频素材信息。 */
export type ImportedVideoAsset = {
  id: string;
  uri: string;
  fileName: string;
  fileSize: number | null;
  width: number;
  height: number;
  durationMs: number | null;
  mimeType: string | null;
  source: 'gallery' | 'pending-result';
  trimStartMs: number;
  trimEndMs: number | null;
};

/** 编辑器会话模型，前端先维护一份统一状态，后续可由后端返回替换。 */
export type EditorProject = {
  id: string;
  title: string;
  subtitle: string;
  sourceLabel: string;
  timelinePreset: string;
  importedVideos: ImportedVideoAsset[];
  activeVideoId: string | null;
  recommendedActions: string[];
  capabilities: CollaborationCapability[];
};
