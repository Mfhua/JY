import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenShell } from '@/components/screen-shell';
import { SectionHeader } from '@/components/section-header';
import { palette } from '@/constants/palette';
import { draftProjects } from '@/data/mock';

/** 草稿页模拟项目管理能力，后续可替换为真实项目列表接口。 */
export default function DraftsScreen() {
  return (
    <ScreenShell
      subtitle="用前端先把项目管理、草稿状态和继续编辑流程串起来。"
      title="草稿箱">
      <SectionHeader actionLabel="最近编辑" title="我的项目" />
      <View style={styles.draftList}>
        {draftProjects.map((item) => (
          <Pressable key={item.title} onPress={() => router.push('/editor')} style={styles.draftCard}>
            <View style={[styles.cover, { backgroundColor: item.tint }]}>
              <Ionicons color={palette.textPrimary} name="play" size={22} />
            </View>
            <View style={styles.content}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{item.title}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.status}</Text>
                </View>
              </View>
              <Text style={styles.detail}>{item.detail}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.meta}>{item.updatedAt}</Text>
                <Text style={styles.meta}>{item.duration}</Text>
              </View>
            </View>
          </Pressable>
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  draftList: {
    gap: 14,
  },
  draftCard: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: 24,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  cover: {
    width: 84,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,116,92,0.16)',
  },
  badgeText: {
    color: palette.accentStrong,
    fontSize: 11,
    fontWeight: '700',
  },
  detail: {
    color: palette.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meta: {
    color: palette.textMuted,
    fontSize: 12,
  },
});
