import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenShell } from '@/components/screen-shell';
import { SectionHeader } from '@/components/section-header';
import { palette } from '@/constants/palette';
import { createWorkbench, createWorkbenchTips } from '@/data/mock';
import { useEditorSession } from '@/providers/editor-session-provider';
import { getCapabilityStatusLabel } from '@/services/jianying-collab';

function formatDuration(durationMs: number | null) {
  if (!durationMs) {
    return '时长待识别';
  }

  const totalSeconds = Math.max(1, Math.floor(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/** 开始创作页聚合不同创作入口，为后续接合作接口做承接。 */
export default function CreateScreen() {
  const {
    capabilities,
    importedVideos,
    activeVideo,
    isBootstrapping,
    isImporting,
    errorMessage,
    clearError,
    importVideosAndCreateProject,
    appendVideosToProject,
    loadDemoProject,
  } = useEditorSession();

  async function handleImportVideo() {
    try {
      const project = await importVideosAndCreateProject();
      if (project) {
        router.push('/editor');
      }
    } catch (error) {
      Alert.alert(
        '导入失败',
        error instanceof Error ? error.message : '素材导入失败，请稍后重试。'
      );
    }
  }

  async function handleAppendVideo() {
    try {
      const project = await appendVideosToProject();
      if (project) {
        router.push('/editor');
      }
    } catch (error) {
      Alert.alert(
        '追加失败',
        error instanceof Error ? error.message : '素材追加失败，请稍后重试。'
      );
    }
  }

  async function handleOpenDemoProject() {
    await loadDemoProject();
    router.push('/editor');
  }

  return (
    <ScreenShell
      subtitle="入口先统一到前端编排，后续再逐步接入剪映提供的智能能力。"
      title="开始创作">
      <Pressable onPress={handleImportVideo} style={styles.primaryCard}>
        <View style={styles.primaryIcon}>
          {isImporting ? (
            <ActivityIndicator color={palette.textPrimary} />
          ) : (
            <MaterialCommunityIcons color={palette.textPrimary} name="movie-open-play" size={30} />
          )}
        </View>
        <View style={styles.primaryBody}>
          <Text style={styles.primaryTitle}>从相册批量导入视频开始</Text>
          <Text style={styles.primaryDescription}>
            支持一次选择多段本地视频，导入后会自动生成多素材编辑会话并进入时间线。
          </Text>
        </View>
        <Ionicons color={palette.textPrimary} name="arrow-forward" size={22} />
      </Pressable>

      {importedVideos.length ? (
        <Pressable onPress={handleAppendVideo} style={styles.secondaryCard}>
          <View style={styles.secondaryIcon}>
            <Ionicons color={palette.textPrimary} name="add" size={20} />
          </View>
          <View style={styles.secondaryBody}>
            <Text style={styles.secondaryTitle}>继续追加素材</Text>
            <Text style={styles.secondaryDescription}>把更多镜头补进当前项目，时间线会自动合并到现有会话。</Text>
          </View>
        </Pressable>
      ) : null}

      <Pressable onPress={handleOpenDemoProject} style={styles.secondaryCard}>
        <View style={styles.secondaryIcon}>
          <Ionicons color={palette.textPrimary} name="layers" size={20} />
        </View>
        <View style={styles.secondaryBody}>
          <Text style={styles.secondaryTitle}>没有素材时先体验演示项目</Text>
          <Text style={styles.secondaryDescription}>直接进入预置时间线，继续验证编辑器交互布局。</Text>
        </View>
      </Pressable>

      {activeVideo ? (
        <View style={styles.mediaSummary}>
          <SectionHeader actionLabel={`${importedVideos.length} 段`} title="当前素材池" />
          <View style={styles.mediaSummaryCard}>
            <View style={styles.mediaBadge}>
              <MaterialCommunityIcons color={palette.textPrimary} name="filmstrip" size={18} />
            </View>
            <View style={styles.mediaBody}>
              <Text numberOfLines={1} style={styles.mediaTitle}>
                {activeVideo.fileName}
              </Text>
              <Text style={styles.mediaMeta}>
                当前预览：{formatDuration(activeVideo.durationMs)} · {activeVideo.width}x{activeVideo.height}
              </Text>
            </View>
            <Pressable onPress={() => router.push('/editor')} style={styles.mediaAction}>
              <Text style={styles.mediaActionText}>继续编辑</Text>
            </Pressable>
          </View>
          <View style={styles.mediaChipRow}>
            {importedVideos.slice(0, 4).map((item) => (
              <View
                key={item.id}
                style={[
                  styles.mediaChip,
                  item.id === activeVideo.id ? styles.mediaChipActive : undefined,
                ]}>
                <Text numberOfLines={1} style={styles.mediaChipText}>
                  {item.fileName}
                </Text>
              </View>
            ))}
            {importedVideos.length > 4 ? (
              <View style={styles.mediaChip}>
                <Text style={styles.mediaChipText}>+{importedVideos.length - 4} 段</Text>
              </View>
            ) : null}
          </View>
        </View>
      ) : null}

      <SectionHeader actionLabel={isBootstrapping ? '同步中' : '合作能力'} title="接口接入状态" />
      <View style={styles.capabilityList}>
        {capabilities.map((item) => (
          <View key={item.key} style={styles.capabilityCard}>
            <View style={styles.capabilityHeader}>
              <Text style={styles.capabilityTitle}>{item.title}</Text>
              <View
                style={[
                  styles.capabilityPill,
                  item.status === 'available'
                    ? styles.capabilityPillAvailable
                    : item.status === 'self-host'
                      ? styles.capabilityPillSelfHost
                      : styles.capabilityPillPending,
                ]}>
                <Text style={styles.capabilityPillText}>{getCapabilityStatusLabel(item.status)}</Text>
              </View>
            </View>
            <Text style={styles.capabilityDescription}>{item.description}</Text>
          </View>
        ))}
      </View>

      {errorMessage ? (
        <Pressable onPress={clearError} style={styles.errorBanner}>
          <Ionicons color={palette.accentStrong} name="alert-circle" size={18} />
          <Text style={styles.errorBannerText}>{errorMessage}</Text>
        </Pressable>
      ) : null}

      <SectionHeader actionLabel="能力列表" title="快捷创作" />
      <View style={styles.optionList}>
        {createWorkbench.map((item) => (
          <Pressable key={item.title} onPress={handleOpenDemoProject} style={styles.optionCard}>
            <View style={[styles.optionIcon, { backgroundColor: item.tint }]}>
              <Ionicons color={palette.textPrimary} name={item.icon} size={18} />
            </View>
            <View style={styles.optionBody}>
              <Text style={styles.optionTitle}>{item.title}</Text>
              <Text style={styles.optionDescription}>{item.description}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <SectionHeader title="联调预留说明" />
      <View style={styles.tipCard}>
        {createWorkbenchTips.map((item) => (
          <View key={item} style={styles.tipRow}>
            <View style={styles.tipDot} />
            <Text style={styles.tipText}>{item}</Text>
          </View>
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  primaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 28,
    padding: 20,
    backgroundColor: palette.cardStrong,
    borderWidth: 1,
    borderColor: palette.border,
  },
  primaryIcon: {
    width: 60,
    height: 60,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.accent,
  },
  primaryBody: {
    flex: 1,
    gap: 8,
  },
  primaryTitle: {
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  primaryDescription: {
    color: palette.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  secondaryCard: {
    flexDirection: 'row',
    gap: 14,
    borderRadius: 24,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: palette.border,
  },
  secondaryIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(51,196,255,0.18)',
  },
  secondaryBody: {
    flex: 1,
    gap: 4,
  },
  secondaryTitle: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryDescription: {
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  mediaSummary: {
    gap: 12,
  },
  mediaSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    padding: 16,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  mediaBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,116,92,0.18)',
  },
  mediaBody: {
    flex: 1,
    gap: 4,
  },
  mediaTitle: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  mediaMeta: {
    color: palette.textMuted,
    fontSize: 12,
  },
  mediaAction: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: palette.accent,
  },
  mediaActionText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  mediaChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mediaChip: {
    maxWidth: '47%',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: palette.border,
  },
  mediaChipActive: {
    backgroundColor: 'rgba(255,116,92,0.14)',
    borderColor: 'rgba(255,116,92,0.22)',
  },
  mediaChipText: {
    color: palette.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  capabilityList: {
    gap: 12,
  },
  capabilityCard: {
    borderRadius: 24,
    padding: 16,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 8,
  },
  capabilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  capabilityTitle: {
    flex: 1,
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  capabilityDescription: {
    color: palette.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  capabilityPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  capabilityPillAvailable: {
    backgroundColor: 'rgba(58,210,159,0.16)',
  },
  capabilityPillPending: {
    backgroundColor: 'rgba(255,191,91,0.16)',
  },
  capabilityPillSelfHost: {
    backgroundColor: 'rgba(51,196,255,0.16)',
  },
  capabilityPillText: {
    color: palette.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  errorBanner: {
    flexDirection: 'row',
    gap: 10,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,116,92,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,116,92,0.22)',
  },
  errorBannerText: {
    flex: 1,
    color: palette.accentStrong,
    fontSize: 12,
    lineHeight: 18,
  },
  optionList: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    gap: 14,
    borderRadius: 22,
    padding: 16,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionBody: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  optionDescription: {
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  tipCard: {
    borderRadius: 24,
    padding: 18,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: palette.border,
    gap: 12,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  tipDot: {
    marginTop: 7,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: palette.accent,
  },
  tipText: {
    flex: 1,
    color: palette.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
});
