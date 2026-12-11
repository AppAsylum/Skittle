import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import Screen from '../components/Screen';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import PostSkeleton from '../components/PostSkeleton';
import EmptyState from '../components/EmptyState';
import PressableScale from '../components/ui/PressableScale';
import { Bump, FadeIn, PopIn, stagger } from '../components/ui/Motion';
import { useMe, useStore } from '../store/useStore';
import { COLORS, SPACING, TYPE } from '../theme';
import { RootStack } from '../navigation/types';

const PAGE = 4;
let loadedOnce = false; // skeletons only on the first visit per launch

const HomeScreen = () => {
  const nav = useNavigation<NativeStackNavigationProp<RootStack>>();
  const me = useMe();
  const users = useStore(s => s.users);
  const posts = useStore(s => s.posts);
  const following = useStore(s => s.following);
  const unread = useStore(s => s.notifications.filter(n => !n.read).length);

  const [tab, setTab] = useState<'all' | 'following'>('all');
  const [loading, setLoading] = useState(!loadedOnce);
  const [refreshing, setRefreshing] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (loading) {
      const t = setTimeout(() => {
        loadedOnce = true;
        setLoading(false);
      }, 1100);
      return () => clearTimeout(t);
    }
  }, [loading]);

  const feed = useMemo(() => {
    const list =
      tab === 'following'
        ? posts.filter(p => following.includes(p.userId) || p.userId === me?.id)
        : posts;
    return [...list].sort((a, b) => b.createdAt - a.createdAt);
  }, [posts, tab, following, me?.id]);

  const shown = feed.slice(0, limit);
  const hasMore = limit < feed.length;

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setLimit(PAGE);
      setRefreshing(false);
    }, 1000);
  }, []);

  const loadMore = () => {
    if (!hasMore || loadingMore || loading) {
      return;
    }
    setLoadingMore(true);
    setTimeout(() => {
      setLimit(l => l + PAGE);
      setLoadingMore(false);
    }, 800);
  };

  const people = Object.values(users).filter(
    u => u.id !== me?.id && !u.id.startsWith('me'),
  );

  const header = (
    <View>
      <FadeIn>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stories}
        >
          <Pressable
            onPress={() => nav.navigate('NewPost')}
            style={styles.story}
          >
            <View>
              <Avatar image={me?.image} size={60} />
              <View style={styles.storyPlus}>
                <Ionicons name="add" size={16} color={COLORS.white} />
              </View>
            </View>
            <Text style={styles.storyName}>New post</Text>
          </Pressable>
          {people.map((u, i) => (
            <PopIn key={u.id} delay={stagger(i, 60)}>
              <Pressable
                onPress={() => nav.navigate('Profile', { userId: u.id })}
                style={styles.story}
              >
                <Avatar
                  image={u.image}
                  size={60}
                  ring={following.includes(u.id)}
                />
                <Text style={styles.storyName} numberOfLines={1}>
                  {u.name.split(' ')[0]}
                </Text>
              </Pressable>
            </PopIn>
          ))}
        </ScrollView>
      </FadeIn>
      <View style={styles.tabs}>
        {(['all', 'following'] as const).map(t => (
          <Pressable
            key={t}
            onPress={() => {
              setTab(t);
              setLimit(PAGE);
            }}
            style={[styles.tab, tab === t && styles.tabOn]}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextOn]}>
              {t === 'all' ? 'For you' : 'Following'}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <Screen>
      <View style={styles.topBar}>
        <Text style={styles.title}>Skittle</Text>
        <View style={styles.icons}>
          <PressableScale
            onPress={() => nav.navigate('Notifications')}
            hitSlop={6}
          >
            <Bump trigger={unread}>
              <Ionicons name="heart-outline" size={27} color={COLORS.text} />
            </Bump>
            {unread > 0 ? (
              <PopIn style={styles.badge} key={unread}>
                <Text style={styles.badgeText}>
                  {unread > 9 ? '9+' : unread}
                </Text>
              </PopIn>
            ) : null}
          </PressableScale>
          <PressableScale onPress={() => nav.navigate('NewPost')} hitSlop={6}>
            <Ionicons name="add-circle-outline" size={28} color={COLORS.text} />
          </PressableScale>
          <PressableScale onPress={() => nav.navigate('Profile', {})}>
            <Avatar image={me?.image} size={36} />
          </PressableScale>
        </View>
      </View>

      {loading ? (
        <View>
          {header}
          <PostSkeleton />
          <PostSkeleton image={false} />
        </View>
      ) : (
        <FlatList
          data={shown}
          keyExtractor={p => p.id}
          renderItem={({ item, index }) => (
            <PostCard post={item} index={index % PAGE} />
          )}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title="Nothing here yet"
              text="Follow people to see their posts here."
            />
          }
          ListFooterComponent={
            feed.length === 0 ? undefined : hasMore ? (
              <ActivityIndicator
                color={COLORS.primary}
                style={{ marginVertical: 24 }}
              />
            ) : (
              <Text style={styles.end}>You’re all caught up ✨</Text>
            )
          }
        />
      )}
    </Screen>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingBottom: 10,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.textDark,
    letterSpacing: -0.5,
  },
  icons: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  badge: {
    position: 'absolute',
    top: -4,
    right: -7,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: COLORS.rose,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  badgeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  stories: { paddingHorizontal: SPACING.md, gap: 14, paddingVertical: 6 },
  story: { alignItems: 'center', width: 70, gap: 6 },
  storyPlus: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 24,
    height: 24,
    borderRadius: 9,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  storyName: { fontSize: 12, color: COLORS.text, fontWeight: '500' },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
  },
  tabOn: { backgroundColor: COLORS.primary },
  tabText: { ...TYPE.label, color: COLORS.text },
  tabTextOn: { color: COLORS.white },
  end: { textAlign: 'center', color: COLORS.textLight, marginVertical: 24 },
});
