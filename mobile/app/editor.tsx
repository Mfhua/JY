import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useEvent } from 'expo';
import { Image as ExpoImage } from 'expo-image';
import { router } from 'expo-router';
import { ComponentProps, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoSource, VideoView } from 'expo-video';

import { palette } from '@/constants/palette';
import { editorTools, timelineTracks } from '@/data/mock';
import { useEditorSession } from '@/providers/editor-session-provider';
import { getCapabilityStatusLabel, getEffectiveDurationMs } from '@/services/jianying-collab';

type ThumbnailSource = NonNullable<ComponentProps<typeof ExpoImage>['source']>;

function formatPlaybackTime(seconds: number) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainSeconds = safeSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${remainSeconds.toString().padStart(2, '0')}`;
}

function formatFileSize(fileSize: number | null) {
  if (!fileSize) {
    return '大小待识别';
  }

  if (fileSize < 1024 * 1024) {
    return `${Math.max(1, Math.round(fileSize / 1024))} KB`;
  }

  return `${(fileSize / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTrimRange(startMs: number, endMs: number | null, durationMs: number | null) {
  const safeEndMs = endMs ?? durationMs ?? 0;
  return `${formatPlaybackTime(startMs / 1000)} - ${formatPlaybackTime(safeEndMs / 1000)}`;
}

/** 编辑器页面先实现预览、轨道与工具栏布局，后续再接真实素材和接口。 */
export default function EditorScreen() {
  const {
    activeProject,
    importedVideos,
    activeVideo,
    isBootstrapping,
    isImporting,
    appendVideosToProject,
    selectVideoClip,
    moveActiveVideoClip,
    removeVideoClip,
    adjustActiveVideoTrim,
    setActiveVideoTrimRange,
    loadDemoProject,
  } = useEditorSession();
  const player = useVideoPlayer(null, (instance) => {
    instance.loop = true;
    instance.timeUpdateEventInterval = 0.25;
  });
  const [thumbnailSources, setThumbnailSources] = useState<ThumbnailSource[]>([]);
  const [isGeneratingThumbnails, setIsGeneratingThumbnails] = useState(false);
  const [, setTrimRailWidth] = useState(0);
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { currentTime } = useEvent(player, 'timeUpdate', {
    currentTime: 0,
    bufferedPosition: 0,
    currentLiveTimestamp: null,
    currentOffsetFromLive: null,
  });

  useEffect(() => {
    if (activeVideo?.uri) {
      const source: VideoSource = {
        uri: activeVideo.uri,
      };
      player.replace(source);
      player.currentTime = 0;
      player.pause();
    } else {
      player.replace(null);
    }
  }, [activeVideo?.uri, player]);

  useEffect(() => {
    let isMounted = true;

    async function generateThumbnailStrip() {
      if (!activeVideo || status !== 'readyToPlay') {
        if (isMounted) {
          setThumbnailSources([]);
        }
        return;
      }

      const effectiveDurationMs = getEffectiveDurationMs(activeVideo);
      const segmentCount = Math.max(4, Math.min(6, Math.ceil(Math.max(1, effectiveDurationMs) / 5_000)));
      const trimStartSeconds = activeVideo.trimStartMs / 1000;
      const trimEndSeconds = (activeVideo.trimEndMs ?? activeVideo.durationMs ?? 0) / 1000;
      const safeDurationSeconds = Math.max(trimEndSeconds - trimStartSeconds, 1);
      const step = safeDurationSeconds / segmentCount;
      const times = Array.from({ length: segmentCount }, (_, index) =>
        Number((trimStartSeconds + step * index).toFixed(2))
      );

      try {
        setIsGeneratingThumbnails(true);
        const thumbnails = await player.generateThumbnailsAsync(times);
        if (isMounted) {
          setThumbnailSources(thumbnails as ThumbnailSource[]);
        }
      } catch {
        if (isMounted) {
          setThumbnailSources([]);
        }
      } finally {
        if (isMounted) {
          setIsGeneratingThumbnails(false);
        }
      }
    }

    generateThumbnailStrip();

    return () => {
      isMounted = false;
    };
  }, [activeVideo, player, status]);

  const previewDuration = useMemo(() => {
    if (!activeVideo) {
      return 28;
    }

    return Math.max(1, getEffectiveDurationMs(activeVideo) / 1000);
  }, [activeVideo]);
  const activeVideoDurationMs = activeVideo?.durationMs ?? 0;
  const activeTrimEndMs = activeVideo?.trimEndMs ?? activeVideo?.durationMs ?? 0;
  const videoTimelineClips = importedVideos.length
    ? importedVideos.map((item, index) => ({
        title: item.fileName,
        duration: formatPlaybackTime(getEffectiveDurationMs(item) / 1000),
        tint: getClipTint(index),
        id: item.id,
      }))
    : timelineTracks[0].clips.map((clip, index) => ({
        ...clip,
        id: `demo-${index}`,
      }));
  const totalTimelineDurationMs = importedVideos.reduce((total, item) => total + Math.max(getEffectiveDurationMs(item), 1_000), 0);
  const trimStartMsRef = useRef(0);
  const trimEndMsRef = useRef(0);
  const trimRailWidthRef = useRef(0);

  function getClipTint(index: number) {
    const paletteChoices = ['#355d84', '#2f7f6d', '#805446', '#5d4d93', '#7a5b2c', '#2b6d8b'];
    return paletteChoices[index % paletteChoices.length];
  }

  function handleTrimRailLayout(event: LayoutChangeEvent) {
    const nextWidth = event.nativeEvent.layout.width;
    trimRailWidthRef.current = nextWidth;
    setTrimRailWidth(nextWidth);
  }

  const startHandleResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !!activeVideo && trimRailWidthRef.current > 0,
        onPanResponderGrant: () => {
          trimStartMsRef.current = activeVideo?.trimStartMs ?? 0;
          trimEndMsRef.current = activeTrimEndMs;
        },
        onPanResponderMove: (_, gestureState) => {
          if (!activeVideoDurationMs || !trimRailWidthRef.current) {
            return;
          }

          const nextStart =
            trimStartMsRef.current + (gestureState.dx / trimRailWidthRef.current) * activeVideoDurationMs;
          setActiveVideoTrimRange(nextStart, trimEndMsRef.current);
        },
      }),
    [activeTrimEndMs, activeVideo, activeVideoDurationMs, setActiveVideoTrimRange]
  );

  const endHandleResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !!activeVideo && trimRailWidthRef.current > 0,
        onPanResponderGrant: () => {
          trimStartMsRef.current = activeVideo?.trimStartMs ?? 0;
          trimEndMsRef.current = activeTrimEndMs;
        },
        onPanResponderMove: (_, gestureState) => {
          if (!activeVideoDurationMs || !trimRailWidthRef.current) {
            return;
          }

          const nextEnd =
            trimEndMsRef.current + (gestureState.dx / trimRailWidthRef.current) * activeVideoDurationMs;
          setActiveVideoTrimRange(trimStartMsRef.current, nextEnd);
        },
      }),
    [activeTrimEndMs, activeVideo, activeVideoDurationMs, setActiveVideoTrimRange]
  );

  async function handleAppendVideos() {
    try {
      await appendVideosToProject();
    } catch {
      // 错误信息已由 Provider 统一记录，这里不再重复弹窗打断编辑节奏。
    }
  }

  async function handleLoadDemoProject() {
    await loadDemoProject();
  }

  if (isBootstrapping && !activeProject) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <MaterialCommunityIcons color={palette.textPrimary} name="timer-sand" size={28} />
          </View>
          <Text style={styles.emptyTitle}>正在恢复创作会话</Text>
          <Text style={styles.emptyDescription}>如果你刚从相册返回，素材会在这里自动接续到编辑器。</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!activeProject && !isBootstrapping) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <MaterialCommunityIcons color={palette.textPrimary} name="movie-open-plus" size={28} />
          </View>
          <Text style={styles.emptyTitle}>还没有进入编辑会话</Text>
          <Text style={styles.emptyDescription}>
            先从“开始创作”导入一个本地视频，或者先打开演示项目体验编辑器。
          </Text>
          <View style={styles.emptyActions}>
            <Pressable onPress={() => router.replace('/create')} style={styles.emptyPrimaryAction}>
              <Text style={styles.emptyPrimaryText}>去开始创作</Text>
            </Pressable>
            <Pressable onPress={handleLoadDemoProject} style={styles.emptySecondaryAction}>
              <Text style={styles.emptySecondaryText}>载入演示项目</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const trimStartPercent =
    activeVideo && activeVideoDurationMs ? (activeVideo.trimStartMs / activeVideoDurationMs) * 100 : 0;
  const trimEndPercent =
    activeVideo && activeVideoDurationMs ? (activeTrimEndMs / activeVideoDurationMs) * 100 : 100;
  const trimSelectionWidth = Math.max(6, trimEndPercent - trimStartPercent);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons color={palette.textPrimary} name="chevron-back" size={22} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{activeProject?.title ?? '演示创作项目'}</Text>
          <Text style={styles.headerSubtitle}>
            {activeProject?.sourceLabel ?? '演示工程'} · {activeProject?.timelinePreset ?? '默认时间线'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable style={styles.headerIconButton}>
            <Ionicons color={palette.textPrimary} name="arrow-undo" size={18} />
          </Pressable>
          <Pressable style={styles.headerIconButton}>
            <Ionicons color={palette.textPrimary} name="arrow-redo" size={18} />
          </Pressable>
        </View>
        <Pressable style={[styles.headerButton, styles.publishButton]}>
          <Text style={styles.publishText}>导出</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.previewCard}>
          <View style={styles.previewTopRow}>
            <View style={styles.previewTag}>
              <Ionicons color={palette.textPrimary} name="sparkles" size={16} />
              <Text style={styles.previewTagText}>{status === 'readyToPlay' ? '素材已就绪' : '准备预览中'}</Text>
            </View>
            <View style={styles.previewChip}>
              <Text style={styles.previewChipText}>
                {activeVideo ? `${activeVideo.width}:${activeVideo.height}` : '9:16 竖屏'}
              </Text>
            </View>
          </View>
          <View style={styles.previewCanvas}>
            {activeVideo ? (
              <VideoView
                allowsFullscreen
                allowsPictureInPicture
                contentFit="contain"
                nativeControls={false}
                player={player}
                style={styles.videoView}
              />
            ) : (
              <>
                <View style={styles.previewCanvasGlow} />
                <MaterialCommunityIcons color={palette.textPrimary} name="play-circle" size={70} />
              </>
            )}
          </View>
          <View style={styles.transport}>
            <View style={styles.transportMetaRow}>
              <Text style={styles.transportTime}>
                {formatPlaybackTime(currentTime)} / {formatPlaybackTime(previewDuration)}
              </Text>
              <Text style={styles.transportDetail}>
                {activeVideo ? `${formatFileSize(activeVideo.fileSize)} · ${activeVideo.mimeType ?? 'video/mp4'}` : '演示时间线'}
              </Text>
            </View>
            <View style={styles.transportBar}>
              <View
                style={[
                  styles.transportProgress,
                  { width: `${Math.min(100, (currentTime / Math.max(previewDuration, 1)) * 100)}%` },
                ]}
              />
            </View>
          </View>
          <View style={styles.playerActions}>
            <Pressable
              onPress={() => {
                if (isPlaying) {
                  player.pause();
                } else {
                  player.play();
                }
              }}
              style={styles.playerActionPrimary}>
              <Ionicons color={palette.textPrimary} name={isPlaying ? 'pause' : 'play'} size={18} />
              <Text style={styles.playerActionPrimaryText}>{isPlaying ? '暂停预览' : '播放预览'}</Text>
            </Pressable>
            <View style={styles.playerActionGhost}>
              <Text style={styles.playerActionGhostText}>
                {activeVideo ? `当前片段：${activeVideo.fileName}` : activeProject?.subtitle ?? '可继续联调智能能力。'}
              </Text>
            </View>
          </View>
        </View>

        {activeVideo ? (
          <View style={styles.trimCard}>
            <View style={styles.trimHeader}>
              <Text style={styles.sectionTitle}>粗剪控制</Text>
              <Text style={styles.trimRangeText}>
                {formatTrimRange(activeVideo.trimStartMs, activeVideo.trimEndMs, activeVideo.durationMs)}
              </Text>
            </View>
            <View style={styles.trimButtonRow}>
              <Pressable onPress={() => moveActiveVideoClip('left')} style={styles.ghostAction}>
                <Ionicons color={palette.textPrimary} name="arrow-back" size={16} />
                <Text style={styles.ghostActionText}>左移</Text>
              </Pressable>
              <Pressable onPress={() => moveActiveVideoClip('right')} style={styles.ghostAction}>
                <Ionicons color={palette.textPrimary} name="arrow-forward" size={16} />
                <Text style={styles.ghostActionText}>右移</Text>
              </Pressable>
              <Pressable onPress={() => removeVideoClip(activeVideo.id)} style={styles.deleteAction}>
                <Ionicons color={palette.textPrimary} name="trash" size={16} />
                <Text style={styles.ghostActionText}>删除</Text>
              </Pressable>
            </View>
            <View style={styles.trimAdjustGrid}>
              <View style={styles.trimAdjustCard}>
                <Text style={styles.trimAdjustLabel}>入点</Text>
                <View style={styles.trimAdjustActions}>
                  <Pressable onPress={() => adjustActiveVideoTrim('start', -1_000)} style={styles.trimAdjustButton}>
                    <Text style={styles.trimAdjustButtonText}>-1s</Text>
                  </Pressable>
                  <Pressable onPress={() => adjustActiveVideoTrim('start', 1_000)} style={styles.trimAdjustButton}>
                    <Text style={styles.trimAdjustButtonText}>+1s</Text>
                  </Pressable>
                </View>
              </View>
              <View style={styles.trimAdjustCard}>
                <Text style={styles.trimAdjustLabel}>出点</Text>
                <View style={styles.trimAdjustActions}>
                  <Pressable onPress={() => adjustActiveVideoTrim('end', -1_000)} style={styles.trimAdjustButton}>
                    <Text style={styles.trimAdjustButtonText}>-1s</Text>
                  </Pressable>
                  <Pressable onPress={() => adjustActiveVideoTrim('end', 1_000)} style={styles.trimAdjustButton}>
                    <Text style={styles.trimAdjustButtonText}>+1s</Text>
                  </Pressable>
                </View>
              </View>
            </View>
            <View style={styles.thumbnailStripCard}>
              <View style={styles.thumbnailStripHeader}>
                <Text style={styles.thumbnailStripTitle}>缩略图带</Text>
                <Text style={styles.thumbnailStripMeta}>
                  {isGeneratingThumbnails ? '生成中' : `${thumbnailSources.length || 0} 帧`}
                </Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.thumbnailStrip}>
                  {thumbnailSources.length ? (
                    thumbnailSources.map((item, index) => (
                      <ExpoImage key={`${activeVideo.id}-${index}`} contentFit="cover" source={item} style={styles.thumbnailImage} />
                    ))
                  ) : (
                    Array.from({ length: 5 }).map((_, index) => (
                      <View key={`placeholder-${index}`} style={[styles.thumbnailPlaceholder, { backgroundColor: getClipTint(index) }]}>
                        <MaterialCommunityIcons color={palette.textPrimary} name="image-outline" size={20} />
                      </View>
                    ))
                  )}
                </View>
              </ScrollView>
              <View onLayout={handleTrimRailLayout} style={styles.trimVisualizer}>
                <View style={styles.trimVisualizerTrack} />
                <View
                  style={[
                    styles.trimSelection,
                    {
                      left: `${trimStartPercent}%`,
                      width: `${trimSelectionWidth}%`,
                    },
                  ]}>
                  <View style={styles.trimSelectionFill} />
                  <View
                    {...startHandleResponder.panHandlers}
                    style={[styles.trimHandle, styles.trimHandleLeft]}>
                    <View style={styles.trimHandleGrip} />
                  </View>
                  <View
                    {...endHandleResponder.panHandlers}
                    style={[styles.trimHandle, styles.trimHandleRight]}>
                    <View style={styles.trimHandleGrip} />
                  </View>
                </View>
              </View>
            </View>
          </View>
        ) : null}

        <View style={styles.sessionCard}>
          <Text style={styles.sectionTitle}>会话摘要</Text>
          <View style={styles.sessionMetaGrid}>
            <View style={styles.sessionMetaItem}>
              <Text style={styles.sessionMetaLabel}>素材来源</Text>
              <Text style={styles.sessionMetaValue}>{activeProject?.sourceLabel ?? '演示工程'}</Text>
            </View>
            <View style={styles.sessionMetaItem}>
              <Text style={styles.sessionMetaLabel}>时间线模式</Text>
              <Text style={styles.sessionMetaValue}>{activeProject?.timelinePreset ?? '默认时间线'}</Text>
            </View>
          </View>
          <View style={styles.sessionMetaGrid}>
            <View style={styles.sessionMetaItem}>
              <Text style={styles.sessionMetaLabel}>素材数量</Text>
              <Text style={styles.sessionMetaValue}>{importedVideos.length} 段</Text>
            </View>
            <View style={styles.sessionMetaItem}>
              <Text style={styles.sessionMetaLabel}>当前预览</Text>
              <Text numberOfLines={1} style={styles.sessionMetaValue}>
                {activeVideo?.fileName ?? '演示片段'}
              </Text>
            </View>
          </View>
          <View style={styles.recommendationList}>
            {activeProject?.recommendedActions.map((item) => (
              <View key={item} style={styles.recommendationChip}>
                <Text style={styles.recommendationChipText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.capabilityList}>
          {activeProject?.capabilities.map((item) => (
            <View key={item.key} style={styles.capabilityItem}>
              <View style={styles.capabilityTextBlock}>
                <Text style={styles.capabilityTitle}>{item.title}</Text>
                <Text style={styles.capabilityDescription}>{item.description}</Text>
              </View>
              <View style={styles.capabilityPill}>
                <Text style={styles.capabilityPillText}>{getCapabilityStatusLabel(item.status)}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.assetHeader}>
          <Text style={styles.sectionTitle}>素材池</Text>
          <Pressable onPress={handleAppendVideos} style={styles.assetAddButton}>
            <Ionicons color={palette.textPrimary} name="add" size={16} />
            <Text style={styles.assetAddButtonText}>{isImporting ? '导入中' : '追加素材'}</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.assetTray}>
            {(importedVideos.length ? importedVideos : [null]).map((item, index) => (
              <Pressable
                key={item?.id ?? `demo-${index}`}
                onPress={() => {
                  if (item) {
                    selectVideoClip(item.id);
                  }
                }}
                style={[
                  styles.assetCard,
                  item?.id === activeVideo?.id ? styles.assetCardActive : undefined,
                ]}>
                <View style={[styles.assetPoster, { backgroundColor: getClipTint(index) }]}>
                  <MaterialCommunityIcons color={palette.textPrimary} name="play" size={24} />
                </View>
                <Text numberOfLines={1} style={styles.assetCardTitle}>
                  {item?.fileName ?? '演示片段'}
                </Text>
                <Text style={styles.assetCardMeta}>
                  {item ? formatPlaybackTime((item.durationMs ?? 0) / 1000) : '00:28'}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <View style={styles.timelineHeader}>
          <Text style={styles.sectionTitle}>时间线</Text>
          <View style={styles.timelineMode}>
            <Text style={styles.timelineModeText}>多轨编辑</Text>
          </View>
        </View>

        <View style={styles.timelineOverviewCard}>
          <View style={styles.timelineOverviewHeader}>
            <Text style={styles.timelineOverviewTitle}>时间线总览</Text>
            <Text style={styles.timelineOverviewMeta}>
              {formatPlaybackTime(totalTimelineDurationMs / 1000)} · {importedVideos.length} 段
            </Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.timelineOverviewRow}>
              {videoTimelineClips.map((clip, index) => {
                const effectiveDurationMs = importedVideos[index]
                  ? Math.max(getEffectiveDurationMs(importedVideos[index]), 1_000)
                  : 8_000;
                const width = Math.max(90, (effectiveDurationMs / Math.max(totalTimelineDurationMs, 1)) * 320);
                const isActive = clip.id === activeVideo?.id;
                const previewStrip = isActive && thumbnailSources.length ? thumbnailSources : [];

                return (
                  <Pressable
                    key={`overview-${clip.id}`}
                    onPress={() => {
                      if (importedVideos.length) {
                        selectVideoClip(clip.id);
                      }
                    }}
                    style={[
                      styles.timelineOverviewClip,
                      { width },
                      isActive ? styles.timelineOverviewClipActive : undefined,
                    ]}>
                    <View style={styles.timelineOverviewFrames}>
                      {previewStrip.length ? (
                        previewStrip.map((source, frameIndex) => (
                          <ExpoImage
                            key={`${clip.id}-frame-${frameIndex}`}
                            contentFit="cover"
                            source={source}
                            style={styles.timelineOverviewImage}
                          />
                        ))
                      ) : (
                        Array.from({ length: 4 }).map((_, frameIndex) => (
                          <View
                            key={`${clip.id}-placeholder-${frameIndex}`}
                            style={[
                              styles.timelineOverviewPlaceholder,
                              { backgroundColor: getClipTint(index + frameIndex) },
                            ]}
                          />
                        ))
                      )}
                    </View>
                    <View style={styles.timelineOverviewInfo}>
                      <Text numberOfLines={1} style={styles.timelineOverviewClipTitle}>
                        {clip.title}
                      </Text>
                      <Text style={styles.timelineOverviewClipMeta}>{clip.duration}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>

        <View style={styles.timelineCard}>
          {timelineTracks.map((track) => (
            <View key={track.title} style={styles.trackRow}>
              <View style={styles.trackLabel}>
                <Text style={styles.trackLabelText}>{track.title}</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.clipRow}>
                  {(track.title === '视频'
                    ? videoTimelineClips
                    : track.clips.map((clip, index) => ({
                        ...clip,
                        id: `${track.title}-${index}`,
                      }))).map((clip) => (
                    <Pressable
                      key={`${track.title}-${clip.id}`}
                      onPress={() => {
                        if (track.title === '视频' && importedVideos.length) {
                          selectVideoClip(clip.id);
                        }
                      }}
                      style={[
                        styles.clipCard,
                        { backgroundColor: clip.tint },
                        track.title === '视频' && clip.id === activeVideo?.id ? styles.clipCardActive : undefined,
                      ]}>
                      <Text numberOfLines={1} style={styles.clipTitle}>
                        {clip.title}
                      </Text>
                      <Text style={styles.clipDuration}>{clip.duration}</Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>
          ))}
        </View>

        <View style={styles.toolSectionHeader}>
          <Text style={styles.sectionTitle}>编辑工具</Text>
          <Text style={styles.toolSectionHint}>更贴近移动端剪辑器的横向操作条</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.toolDock}>
            {editorTools.map((tool, index) => (
              <Pressable
                key={tool.title}
                style={[styles.toolDockItem, index === 0 ? styles.toolDockItemActive : undefined]}>
                <View style={[styles.toolDockIcon, { backgroundColor: tool.tint }]}>
                  <MaterialCommunityIcons color={palette.textPrimary} name={tool.icon} size={20} />
                </View>
                <Text style={styles.toolDockTitle}>{tool.title}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
  },
  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.card,
  },
  publishButton: {
    width: 'auto',
    paddingHorizontal: 16,
    backgroundColor: palette.accent,
  },
  publishText: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  headerCenter: {
    flex: 1,
    gap: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerIconButton: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.card,
  },
  headerTitle: {
    color: palette.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: palette.textMuted,
    fontSize: 12,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 18,
  },
  previewCard: {
    borderRadius: 30,
    padding: 20,
    backgroundColor: '#101a2a',
    borderWidth: 1,
    borderColor: palette.border,
    gap: 14,
  },
  previewTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  previewTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  previewTagText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  previewChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,116,92,0.16)',
  },
  previewChipText: {
    color: palette.accentStrong,
    fontSize: 12,
    fontWeight: '700',
  },
  previewCanvas: {
    height: 320,
    overflow: 'hidden',
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1b2637',
  },
  videoView: {
    width: '100%',
    height: '100%',
  },
  previewCanvasGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 999,
    backgroundColor: 'rgba(59, 195, 255, 0.14)',
  },
  transport: {
    gap: 8,
  },
  transportMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  transportTime: {
    color: palette.textSecondary,
    fontSize: 12,
  },
  transportDetail: {
    color: palette.textMuted,
    fontSize: 11,
  },
  transportBar: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  transportProgress: {
    width: '38%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: palette.accent,
  },
  playerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  playerActionPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: palette.accent,
  },
  playerActionPrimaryText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  playerActionGhost: {
    flex: 1,
    justifyContent: 'center',
    borderRadius: 999,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  playerActionGhostText: {
    color: palette.textMuted,
    fontSize: 12,
  },
  trimCard: {
    borderRadius: 26,
    padding: 16,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 14,
  },
  trimHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  trimRangeText: {
    color: palette.accentStrong,
    fontSize: 12,
    fontWeight: '700',
  },
  trimButtonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  ghostAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  deleteAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,116,92,0.16)',
  },
  ghostActionText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  trimAdjustGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  trimAdjustCard: {
    flex: 1,
    borderRadius: 20,
    padding: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    gap: 10,
  },
  trimAdjustLabel: {
    color: palette.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  trimAdjustActions: {
    flexDirection: 'row',
    gap: 8,
  },
  trimAdjustButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 14,
    paddingVertical: 10,
    backgroundColor: palette.backgroundAlt,
  },
  trimAdjustButtonText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  thumbnailStripCard: {
    gap: 10,
  },
  thumbnailStripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  thumbnailStripTitle: {
    color: palette.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  thumbnailStripMeta: {
    color: palette.textMuted,
    fontSize: 12,
  },
  thumbnailStrip: {
    flexDirection: 'row',
    gap: 8,
  },
  thumbnailImage: {
    width: 82,
    height: 64,
    borderRadius: 14,
    backgroundColor: '#223044',
  },
  thumbnailPlaceholder: {
    width: 82,
    height: 64,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trimVisualizer: {
    position: 'relative',
    height: 36,
    justifyContent: 'center',
  },
  trimVisualizerTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  trimSelection: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    minWidth: 24,
    justifyContent: 'center',
  },
  trimSelectionFill: {
    height: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255,116,92,0.26)',
    borderWidth: 1,
    borderColor: 'rgba(255,116,92,0.55)',
  },
  trimHandle: {
    position: 'absolute',
    top: 3,
    width: 22,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.accent,
  },
  trimHandleLeft: {
    left: -8,
  },
  trimHandleRight: {
    right: -8,
  },
  trimHandleGrip: {
    width: 3,
    height: 14,
    borderRadius: 999,
    backgroundColor: palette.textPrimary,
  },
  sessionCard: {
    borderRadius: 26,
    padding: 16,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 14,
  },
  sessionMetaGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  sessionMetaItem: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    gap: 6,
  },
  sessionMetaLabel: {
    color: palette.textMuted,
    fontSize: 12,
  },
  sessionMetaValue: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  recommendationList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  recommendationChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(51,196,255,0.12)',
  },
  recommendationChipText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  capabilityList: {
    gap: 10,
  },
  capabilityItem: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: 22,
    padding: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: palette.border,
  },
  capabilityTextBlock: {
    flex: 1,
    gap: 4,
  },
  capabilityTitle: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  capabilityDescription: {
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  capabilityPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,116,92,0.16)',
  },
  capabilityPillText: {
    color: palette.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  assetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  assetAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  assetAddButtonText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  assetTray: {
    flexDirection: 'row',
    gap: 12,
  },
  assetCard: {
    width: 136,
    borderRadius: 22,
    padding: 12,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 10,
  },
  assetCardActive: {
    borderColor: 'rgba(255,116,92,0.54)',
    backgroundColor: '#1d2a3d',
  },
  assetPoster: {
    height: 84,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assetCardTitle: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  assetCardMeta: {
    color: palette.textMuted,
    fontSize: 11,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: palette.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  timelineMode: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: palette.card,
  },
  timelineModeText: {
    color: palette.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  timelineOverviewCard: {
    borderRadius: 26,
    padding: 16,
    gap: 12,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  timelineOverviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  timelineOverviewTitle: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  timelineOverviewMeta: {
    color: palette.textMuted,
    fontSize: 12,
  },
  timelineOverviewRow: {
    flexDirection: 'row',
    gap: 10,
  },
  timelineOverviewClip: {
    overflow: 'hidden',
    borderRadius: 18,
    backgroundColor: '#1a273a',
    borderWidth: 1,
    borderColor: palette.border,
  },
  timelineOverviewClipActive: {
    borderColor: 'rgba(255,116,92,0.6)',
    transform: [{ translateY: -1 }],
  },
  timelineOverviewFrames: {
    flexDirection: 'row',
    height: 44,
  },
  timelineOverviewImage: {
    flex: 1,
    minWidth: 26,
    backgroundColor: '#223044',
  },
  timelineOverviewPlaceholder: {
    flex: 1,
    minWidth: 26,
  },
  timelineOverviewInfo: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 4,
  },
  timelineOverviewClipTitle: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  timelineOverviewClipMeta: {
    color: palette.textMuted,
    fontSize: 11,
  },
  timelineCard: {
    borderRadius: 26,
    padding: 16,
    gap: 14,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  trackRow: {
    flexDirection: 'row',
    gap: 12,
  },
  trackLabel: {
    width: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  trackLabelText: {
    color: palette.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  clipRow: {
    flexDirection: 'row',
    gap: 10,
  },
  clipCard: {
    width: 140,
    borderRadius: 18,
    padding: 12,
    justifyContent: 'space-between',
  },
  clipCardActive: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  clipTitle: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  clipDuration: {
    marginTop: 20,
    color: 'rgba(255,255,255,0.84)',
    fontSize: 11,
  },
  toolSectionHeader: {
    gap: 4,
  },
  toolSectionHint: {
    color: palette.textMuted,
    fontSize: 12,
  },
  toolDock: {
    flexDirection: 'row',
    gap: 12,
  },
  toolDockItem: {
    width: 84,
    alignItems: 'center',
    gap: 8,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 14,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  toolDockItemActive: {
    borderColor: 'rgba(255,116,92,0.5)',
    backgroundColor: '#1d2a3d',
  },
  toolDockIcon: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolDockTitle: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 16,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.card,
  },
  emptyTitle: {
    color: palette.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  emptyDescription: {
    color: palette.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  emptyActions: {
    flexDirection: 'row',
    gap: 12,
  },
  emptyPrimaryAction: {
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: palette.accent,
  },
  emptyPrimaryText: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  emptySecondaryAction: {
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  emptySecondaryText: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
});
