import React, { useEffect } from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import Screen from '../components/Screen';
import Header from '../components/Header';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import PressableScale from '../components/ui/PressableScale';
import { FadeIn, stagger } from '../components/ui/Motion';
import { useStore } from '../store/useStore';
import { imageSource, timeAgo } from '../utils/media';
import { COLORS, RADIUS, SPACING, TYPE } from '../theme';
import { RootStack } from '../navigation/types';

const ICON = {
  like: { name: 'heart', color: COLORS.rose },
  comment: { name: 'chatbubble', color: COLORS.primary },
  follow: { name: 'person-add', color: '#3B82F6' },
} as const;

const TEXT = {
  like: 'liked your post',
  comment: 'commented on your post',
  follow: 'started following you',
};

const NotificationsScreen = () => {
  const nav = useNavigation<NativeStackNavigationProp<RootStack>>();
  const notifications = useStore(s => s.notifications);
  const users = useStore(s => s.users);
  const posts = useStore(s => s.posts);
  const markRead = useStore(s => s.markNotificationsRead);

  // Mark everything read when leaving, so new ones stay highlighted while you look.
  useEffect(() => () => markRead(), [markRead]);

  return (
    <Screen>
      <View style={{ paddingHorizontal: SPACING.md }}>
        <Header title="Notifications" />
      </View>
      <FlatList
        data={notifications}
        keyExtractor={n => n.id}
        contentContainerStyle={{
          paddingHorizontal: SPACING.md,
          paddingBottom: 40,
        }}
        ListEmptyComponent={
          <EmptyState
            icon="notifications-outline"
            title="No notifications yet"
            text="When people like or comment on your posts, you’ll see it here. Try posting something!"
          />
        }
        renderItem={({ item, index }) => {
          const actor = users[item.actorId];
          const post = item.postId
            ? posts.find(p => p.id === item.postId)
            : undefined;
          const thumb = post?.image ? imageSource(post.image) : null;
          const icon = ICON[item.type];
          return (
            <FadeIn delay={stagger(index)}>
              <PressableScale
                scaleTo={0.98}
                onPress={() =>
                  item.type === 'follow'
                    ? nav.navigate('Profile', { userId: item.actorId })
                    : post && nav.navigate('PostDetails', { id: post.id })
                }
                style={[styles.row, !item.read && styles.unread]}
              >
                <View>
                  <Avatar image={actor?.image} size={48} />
                  <View style={[styles.icon, { backgroundColor: icon.color }]}>
                    <Ionicons name={icon.name} size={11} color={COLORS.white} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.text}>
                    <Text style={styles.name}>{actor?.name ?? 'Someone'}</Text>{' '}
                    {TEXT[item.type]}
                  </Text>
                  <Text style={TYPE.small}>{timeAgo(item.createdAt)}</Text>
                </View>
                {thumb ? <Image source={thumb} style={styles.thumb} /> : null}
              </PressableScale>
            </FadeIn>
          );
        }}
      />
    </Screen>
  );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RADIUS.xl,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    marginBottom: SPACING.xs,
    backgroundColor: COLORS.white,
  },
  unread: { backgroundColor: COLORS.primarySoft, borderColor: 'transparent' },
  icon: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 20,
    height: 20,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  text: { fontSize: 15, color: COLORS.text, lineHeight: 20 },
  name: { fontWeight: '700', color: COLORS.textDark },
  thumb: { width: 48, height: 48, borderRadius: 12 },
});
