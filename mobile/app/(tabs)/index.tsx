import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FeatureCard } from '@/components/feature-card';
import { ScreenShell } from '@/components/screen-shell';
import { SectionHeader } from '@/components/section-header';
import { palette } from '@/constants/palette';
import { draftHighlights, homeEntryChips, homeFeed, quickCreateActions, statsStrip } from '@/data/mock';

/** 首页承担发现内容和快速进入创作流程的职责。 */
export default function TabOneScreen() {
  return (
    <ScreenShell
      subtitle="开始创作、剪同款、模板和最近草稿都先聚合到首页，尽量贴近剪映常用路径。"
      title="剪映">
      <View style={styles.entryRow}>
        {homeEntryChips.map((item) => (
          <Pressable
            key={item.title}
            onPress={() => {
              if (item.title === '模板中心') {
                router.push('/templates');
                return;
              }

              if (item.title === '剪同款') {
                router.push('/templates');
                return;
              }

              router.push('/create');
            }}
            style={styles.entryChip}>
            <View style={[styles.entryIconWrap, { backgroundColor: item.tint }]}>
              <Ionicons color={palette.textPrimary} name={item.icon} size={18} />
            </View>
            <View style={styles.entryBody}>
              <Text style={styles.entryTitle}>{item.title}</Text>
              <Text style={styles.entrySubtitle}>{item.subtitle}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={() => router.push('/editor')} style={styles.heroCard}>
        <View style={styles.heroGlow} />
        <View style={styles.heroTopRow}>
          <View>
            <Text style={styles.heroEyebrow}>今日主推</Text>
            <Text style={styles.heroTitle}>Vlog 秒速成片</Text>
          </View>
          <View style={styles.heroBadge}>
            <MaterialCommunityIcons color={palette.textPrimary} name="lightning-bolt" size={18} />
            <Text style={styles.heroBadgeText}>智能剪同款</Text>
          </View>
        </View>
        <Text style={styles.heroDescription}>
          导入素材后自动完成卡点、字幕包装、转场推荐，适合旅行和探店内容快速出片。
        </Text>
        <View style={styles.heroFooter}>
          {statsStrip.map((item) => (
            <View key={item.label} style={styles.statItem}>
              <Text style={styles.statValue}>{item.value}</Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      </Pressable>

      <SectionHeader actionLabel="查看全部" title="最近草稿" />
      <View style={styles.draftPreviewList}>
        {draftHighlights.map((item) => (
          <Pressable key={item.title} onPress={() => router.push('/drafts')} style={styles.draftPreviewCard}>
            <View style={[styles.draftPreviewPoster, { backgroundColor: item.tint }]}>
              <MaterialCommunityIcons color={palette.textPrimary} name="play-circle-outline" size={26} />
            </View>
            <View style={styles.draftPreviewBody}>
              <Text numberOfLines={1} style={styles.draftPreviewTitle}>
                {item.title}
              </Text>
              <Text style={styles.draftPreviewMeta}>
                {item.updatedAt} · {item.duration}
              </Text>
            </View>
            <MaterialCommunityIcons color={palette.textMuted} name="chevron-right" size={20} />
          </Pressable>
        ))}
      </View>

      <SectionHeader actionLabel="全部能力" title="快速开始" />
      <View style={styles.quickGrid}>
        {quickCreateActions.map((item) => (
          <Pressable key={item.title} onPress={() => router.push('/create')} style={styles.quickCard}>
            <View style={[styles.quickIconWrap, { backgroundColor: item.tint }]}>
              <Ionicons color={palette.textPrimary} name={item.icon} size={20} />
            </View>
            <Text style={styles.quickTitle}>{item.title}</Text>
            <Text style={styles.quickDescription}>{item.description}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHeader actionLabel="换一批" title="热门精选" />
      <View style={styles.feedList}>
        {homeFeed.map((item) => (
          <FeatureCard
            key={item.title}
            badge={item.badge}
            description={item.description}
            gradient={item.gradient}
            meta={item.meta}
            onPress={() => router.push('/editor')}
            title={item.title}
          />
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  entryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  entryChip: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    borderRadius: 22,
    padding: 14,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  entryIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryBody: {
    flex: 1,
    gap: 3,
  },
  entryTitle: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  entrySubtitle: {
    color: palette.textMuted,
    fontSize: 11,
  },
  heroCard: {
    overflow: 'hidden',
    borderRadius: 28,
    padding: 24,
    backgroundColor: '#151f30',
    borderWidth: 1,
    borderColor: palette.border,
  },
  heroGlow: {
    position: 'absolute',
    top: -20,
    right: -10,
    width: 170,
    height: 170,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 116, 92, 0.16)',
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  heroEyebrow: {
    color: palette.textMuted,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  heroTitle: {
    marginTop: 8,
    color: palette.textPrimary,
    fontSize: 28,
    fontWeight: '800',
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 116, 92, 0.2)',
  },
  heroBadgeText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  heroDescription: {
    marginTop: 18,
    color: palette.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  heroFooter: {
    marginTop: 24,
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  statValue: {
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    marginTop: 4,
    color: palette.textMuted,
    fontSize: 12,
  },
  draftPreviewList: {
    gap: 12,
  },
  draftPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    padding: 14,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  draftPreviewPoster: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  draftPreviewBody: {
    flex: 1,
    gap: 6,
  },
  draftPreviewTitle: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  draftPreviewMeta: {
    color: palette.textMuted,
    fontSize: 12,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  quickCard: {
    width: '47%',
    borderRadius: 24,
    padding: 16,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  quickIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: {
    marginTop: 14,
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  quickDescription: {
    marginTop: 6,
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  feedList: {
    gap: 14,
  },
});
