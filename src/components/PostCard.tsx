import React from 'react';
import {
  ActionSheetIOS,
  Alert,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import Avatar from './Avatar';
import PostImage from './PostImage';
import PressableScale from './ui/PressableScale';
import { animateLayout, Bump, FadeIn, stagger } from './ui/Motion';
import { Post } from '../data/types';
import { useStore } from '../store/useStore';
import { timeAgo } from '../utils/media';
import { COLORS, RADIUS, SHADOW, SPACING, TYPE } from '../theme';
import { RootStack } from '../navigation/types';

type Props = { post: Post; index?: number; detail?: boolean };

const CARD_PAD = SPACING.sm;

const PostCard = ({ post, index = 0, detail }: Props) => {
  const nav = useNavigation<NativeStackNavigationProp<RootStack>>();
  const { width } = useWindowDimensions();
  const author = useStore(s => s.users[post.userId]);
  const meId = useStore(s => s.meId);
  const toggleLike = useStore(s => s.toggleLike);
  const deletePost = useStore(s => s.deletePost);
  const liked = !!meId && post.likes.includes(meId);
  const mine = post.userId === meId;
  const imageWidth = width - SPACING.md * 2 - CARD_PAD * 2;

  const open = () => !detail && nav.navigate('PostDetails', { id: post.id });
  const openAuthor = () =>
    mine
      ? nav.navigate('Profile', {})
      : nav.navigate('Profile', { userId: post.userId });

  const like = () => toggleLike(post.id);
  const likeOnly = () => {
    if (!liked) {
      toggleLike(post.id);
    }
  };

  const share = () =>
    Share.share({
      message: `${author?.name ?? 'Someone'} on Skittle: “${post.body}”`,
    }).catch(() => {});

  const remove = () =>
    Alert.alert('Delete post?', 'This can’t be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          animateLayout();
          deletePost(post.id);
          if (detail) {
            nav.goBack();
          }
        },
      },
    ]);

  const menu = () => {
    const edit = () => nav.navigate('NewPost', { editId: post.id });
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Edit post', 'Delete post', 'Cancel'],
          destructiveButtonIndex: 1,
          cancelButtonIndex: 2,
        },
        i => (i === 0 ? edit() : i === 1 ? remove() : undefined),
      );
    } else {
      Alert.alert('Post', undefined, [
        { text: 'Edit post', onPress: edit },
        { text: 'Delete post', style: 'destructive', onPress: remove },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  return (
    <FadeIn delay={stagger(index, 70)} style={[styles.card, SHADOW.card]}>
      <View style={styles.head}>
        <Pressable onPress={openAuthor} style={styles.author}>
          <Avatar image={author?.image} size={44} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>
              {author?.name ?? 'Unknown'}
            </Text>
            <Text style={TYPE.small}>{timeAgo(post.createdAt)}</Text>
          </View>
        </Pressable>
        {mine ? (
          <Pressable onPress={menu} hitSlop={10} style={styles.more}>
            <Ionicons
              name="ellipsis-horizontal"
              size={20}
              color={COLORS.text}
            />
          </Pressable>
        ) : null}
      </View>

      {post.body ? (
        <Pressable onPress={open}>
          <Text style={styles.body} numberOfLines={detail ? undefined : 6}>
            {post.body}
          </Text>
        </Pressable>
      ) : null}

      {post.image ? (
        <View style={{ marginTop: SPACING.sm }}>
          <PostImage
            image={post.image}
            width={imageWidth}
            onDoubleTap={likeOnly}
            onPress={detail ? undefined : open}
          />
        </View>
      ) : null}

      <View style={styles.actions}>
        <PressableScale
          onPress={like}
          style={styles.action}
          scaleTo={0.85}
          hitSlop={6}
        >
          <Bump trigger={liked} to={1.35}>
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={24}
              color={liked ? COLORS.rose : COLORS.text}
            />
          </Bump>
          <Text style={[styles.count, liked && { color: COLORS.rose }]}>
            {post.likes.length}
          </Text>
        </PressableScale>
        <PressableScale
          onPress={open}
          style={styles.action}
          scaleTo={0.85}
          hitSlop={6}
        >
          <Ionicons name="chatbubble-outline" size={22} color={COLORS.text} />
          <Text style={styles.count}>{post.comments.length}</Text>
        </PressableScale>
        <PressableScale
          onPress={share}
          style={styles.action}
          scaleTo={0.85}
          hitSlop={6}
        >
          <Ionicons name="paper-plane-outline" size={22} color={COLORS.text} />
        </PressableScale>
      </View>
    </FadeIn>
  );
};

export default PostCard;

const styles = StyleSheet.create({
  card: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    padding: CARD_PAD,
    paddingTop: 14,
    borderRadius: RADIUS.xxl + 4,
    borderCurve: 'continuous',
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.border,
  },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 2 },
  author: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontSize: 16, fontWeight: '600', color: COLORS.textDark },
  more: { padding: 6 },
  body: {
    ...TYPE.body,
    color: COLORS.textDark,
    marginTop: SPACING.sm,
    paddingHorizontal: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
    marginTop: 14,
    paddingHorizontal: 6,
    paddingBottom: 4,
  },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { fontSize: 14, fontWeight: '600', color: COLORS.text },
});
