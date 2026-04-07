import * as ImagePicker from 'expo-image-picker';

import { ImportedVideoAsset } from '@/types/editor';

/** 将图片选择器返回值映射成项目内部统一的素材模型。 */
function mapPickedVideo(
  asset: ImagePicker.ImagePickerAsset,
  index: number,
  source: ImportedVideoAsset['source']
): ImportedVideoAsset {
  return {
    id: asset.assetId ?? `${source}-${Date.now()}-${index}`,
    uri: asset.uri,
    fileName: asset.fileName ?? '未命名素材.mp4',
    fileSize: asset.fileSize ?? null,
    width: asset.width,
    height: asset.height,
    durationMs: asset.duration ?? null,
    mimeType: asset.mimeType ?? null,
    source,
    trimStartMs: 0,
    trimEndMs: asset.duration ?? null,
  };
}

/** 把选择器返回结果统一映射为素材数组。 */
function mapPickedVideos(
  assets: ImagePicker.ImagePickerAsset[],
  source: ImportedVideoAsset['source']
): ImportedVideoAsset[] {
  return assets.map((asset, index) => mapPickedVideo(asset, index, source));
}

/** 触发系统相册选择视频，支持多选。 */
export async function pickVideosFromLibrary(): Promise<ImportedVideoAsset[]> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('请先允许访问相册，才能导入剪辑素材。');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['videos'],
    allowsMultipleSelection: true,
    allowsEditing: false,
    orderedSelection: true,
    quality: 1,
    defaultTab: 'photos',
  });

  if (result.canceled || !result.assets.length) {
    return [];
  }

  return mapPickedVideos(result.assets, 'gallery');
}

/** 恢复 Android 因系统回收 Activity 而丢失的选择结果。 */
export async function getPendingPickedVideos(): Promise<ImportedVideoAsset[]> {
  const result = await ImagePicker.getPendingResultAsync();
  if (!result || 'code' in result || result.canceled || !result.assets.length) {
    return [];
  }

  return mapPickedVideos(result.assets, 'pending-result');
}
