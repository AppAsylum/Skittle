import React, { useMemo } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import Screen from '../components/Screen';
import Header from '../components/Header';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import EmptyState from '../components/EmptyState';
import Button from '../components/ui/Button';
import PressableScale from '../components/ui/PressableScale';
import { Bump, FadeIn, PopIn } from '../components/ui/Motion';
import { useStore } from '../store/useStore';
import { COLORS, RADIUS, SPACING, TYPE } from '../theme';
import { RootStack } from '../navigation/types';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const Info = ({ icon, text }: { icon: IconName; text?: string }) =>
  text ? (
    <View style={styles.info}>
      <Ionicons name={icon} size={18} color={COLORS.textLight} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  ) : null;

const ProfileScreen = () => {
  const { params } = useRoute<RouteProp<RootStack, 'Profile'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStack>>();
  const meId = useStore(s => s.meId);
  const userId = params?.userId ?? meId!;
  const user = useStore(s => s.users[userId]);
  const posts = useStore(s => s.posts);
  const following = useStore(s => s.following);
  const toggleFollow = useStore(s => s.toggleFollow);
  const signOut = useStore(s => s.signOut);
  const own = userId === meId;
  const isFollowing = following.includes(userId);

  const mine = useMemo(
    () =>
      posts
        .filter(p => p.userId === userId)
        .sort((a, b) => b.createdAt - a.createdAt),
    [posts, userId],
  );
  const likes = mine.reduce((n, p) => n + p.likes.length, 0);
  // Followers are made up for the demo: stable per person, plus you.
  const followers = own
    ? 2
    : 120 + ((userId.charCodeAt(1) * 37) % 900) + (isFollowing ? 1 : 0);

  const logout = () =>
    Alert.alert(
      'Log out?',
      'You can log back in with the same email and password.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log out', style: 'destructive', onPress: signOut },
      ],
    );

  if (!user) {
    return null;
  }

  const header = (
    <View>
      <View style={{ paddingHorizontal: SPACING.md }}>
        <Header
          title={own ? 'Profile' : ''}
          right={
            own ? (
              <PressableScale
                onPress={logout}
                style={styles.logout}
                scaleTo={0.85}
              >
                <Ionicons
                  name="log-out-outline"
                  size={22}
                  color={COLORS.rose}
                />
              </PressableScale>
            ) : null
          }
        />
      </View>
      <View style={styles.top}>
        <PopIn>
          <Avatar image={user.image} size={124} />
          {own ? (
            <PressableScale
              onPress={() => nav.navigate('EditProfile')}
              style={styles.edit}
              scaleTo={0.85}
            >
              <Ionicons name="pencil" size={18} color={COLORS.textDark} />
            </PressableScale>
          ) : null}
        </PopIn>
        <FadeIn delay={80} style={{ alignItems: 'center' }}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={TYPE.body}>
            {user.address || (own ? 'Add your location' : '')}
          </Text>
        </FadeIn>

        <FadeIn delay={140} style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{mine.length}</Text>
            <Text style={TYPE.small}>Posts</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Bump trigger={followers}>
              <Text style={styles.statNum}>{followers}</Text>
            </Bump>
            <Text style={TYPE.small}>Followers</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>{likes}</Text>
            <Text style={TYPE.small}>Likes</Text>
          </View>
        </FadeIn>

        <FadeIn delay={200} style={styles.infos}>
          {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}
          <Info icon="mail-outline" text={user.email} />
          <Info icon="call-outline" text={user.phone} />
        </FadeIn>

        {!own ? (
          <FadeIn delay={240} style={{ alignSelf: 'stretch' }}>
            <Button
              title={isFollowing ? 'Following' : 'Follow'}
              icon={isFollowing ? 'checkmark' : 'person-add-outline'}
              variant={isFollowing ? 'ghost' : 'primary'}
              onPress={() => toggleFollow(userId)}
              style={{ height: 50 }}
            />
          </FadeIn>
        ) : null}
      </View>
      <Text style={[TYPE.heading, styles.section]}>
        {own ? 'Your posts' : 'Posts'}
      </Text>
    </View>
  );

  return (
    <Screen>
      <FlatList
        data={mine}
        keyExtractor={p => p.id}
        renderItem={({ item, index }) => <PostCard post={item} index={index} />}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="images-outline"
            title={own ? 'No posts yet' : 'Nothing posted yet'}
            text={own ? 'Share your first thought or photo.' : undefined}
          >
            {own ? (
              <Button
                title="Create a post"
                icon="add"
                onPress={() => nav.navigate('NewPost')}
                style={styles.cta}
              />
            ) : null}
          </EmptyState>
        }
      />
    </Screen>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  logout: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.sm,
    backgroundColor: '#FDECEC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  top: { alignItems: 'center', gap: 14, paddingHorizontal: SPACING.md },
  edit: {
    position: 'absolute',
    bottom: -4,
    right: -10,
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  name: { fontSize: 26, fontWeight: '700', color: COLORS.textDark },
  stats: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    paddingVertical: 14,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statNum: { fontSize: 20, fontWeight: '800', color: COLORS.textDark },
  divider: { width: 1, backgroundColor: COLORS.border },
  infos: { alignSelf: 'stretch', gap: 10 },
  bio: { ...TYPE.body, color: COLORS.textDark, textAlign: 'center' },
  info: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoText: { fontSize: 15, color: COLORS.text },
  section: {
    marginHorizontal: SPACING.md,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  cta: {
    marginTop: SPACING.md,
    height: 50,
    alignSelf: 'stretch',
    paddingHorizontal: 28,
  },
});
