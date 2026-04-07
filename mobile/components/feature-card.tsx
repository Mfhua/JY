import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';

type FeatureCardProps = {
  badge: string;
  title: string;
  description: string;
  meta: string;
  gradient: readonly [string, string] | string[];
  onPress?: () => void;
};

/** 内容卡片统一承载模板、推荐流和活动位等高密度信息。 */
export function FeatureCard({
  badge,
  title,
  description,
  meta,
  gradient,
  onPress,
}: FeatureCardProps) {
  return (
    <Pressable onPress={onPress}>
      <LinearGradient colors={gradient as [string, string]} style={styles.card}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <Text style={styles.meta}>{meta}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    padding: 20,
    minHeight: 170,
    justifyContent: 'flex-end',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  badge: {
    alignSelf: 'flex-start',
    marginBottom: 14,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  badgeText: {
    color: palette.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: palette.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  description: {
    marginTop: 8,
    color: 'rgba(247,250,252,0.88)',
    fontSize: 13,
    lineHeight: 20,
  },
  meta: {
    marginTop: 12,
    color: 'rgba(247,250,252,0.74)',
    fontSize: 12,
    fontWeight: '600',
  },
});
