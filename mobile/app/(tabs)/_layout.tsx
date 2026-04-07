import React from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';

type IconProps = {
  color: string;
  focused: boolean;
};

/** 统一渲染底部导航图标，确保普通标签风格一致。 */
function TabIcon({
  color,
  focused,
  name,
}: IconProps & {
  name: React.ComponentProps<typeof Ionicons>['name'];
}) {
  return <Ionicons color={color} name={name} size={22} style={focused ? styles.iconFocused : undefined} />;
}

/** 中间的“开始创作”标签做成高亮按钮，贴近剪映入口感。 */
function CreateIcon({ focused }: IconProps) {
  return (
    <View style={[styles.createIcon, focused ? styles.createIconFocused : undefined]}>
      <MaterialCommunityIcons color={palette.textPrimary} name="plus" size={22} />
      <Text style={styles.createIconText}>创作</Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.textPrimary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
        sceneStyle: styles.scene,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: '首页',
          tabBarIcon: ({ color, focused }) => <TabIcon color={color} focused={focused} name="sparkles" />,
        }}
      />
      <Tabs.Screen
        name="templates"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: '创作',
          tabBarIcon: ({ color, focused }) => <CreateIcon color={color} focused={focused} />,
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="drafts"
        options={{
          title: '草稿',
          tabBarIcon: ({ color, focused }) => <TabIcon color={color} focused={focused} name="albums" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: '我的',
          tabBarIcon: ({ color, focused }) => <TabIcon color={color} focused={focused} name="person-circle" />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  scene: {
    backgroundColor: palette.background,
  },
  tabBar: {
    height: 76,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: '#0f1726',
    borderTopWidth: 0,
    elevation: 0,
  },
  tabBarItem: {
    paddingTop: 4,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  iconFocused: {
    transform: [{ translateY: -1 }],
  },
  createIcon: {
    minWidth: 74,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  createIconFocused: {
    backgroundColor: palette.accentStrong,
  },
  createIconText: {
    fontSize: 10,
    fontWeight: '700',
    color: palette.textPrimary,
  },
});
