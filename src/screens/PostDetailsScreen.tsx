import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import Screen from '../components/Screen';
import Header from '../components/Header';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import EmptyState from '../components/EmptyState';
import PressableScale from '../components/ui/PressableScale';
import { animateLayout, FadeIn } from '../components/ui/Motion';
import { useMe, useStore } from '../store/useStore';
import { timeAgo } from '../utils/media';
import { COLORS, RADIUS, SPACING, TYPE } from '../theme';
import { RootStack } from '../navigation/types';

const PostDetailsScreen = () => {
  const { params } = useRoute<RouteProp<RootStack, 'PostDetails'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStack>>();
  const insets = useSafeAreaInsets();
  const post = useStore(s => s.posts.find(p => p.id === params.id));
  const users = useStore(s => s.users);
  const addComment = useStore(s => s.addComment);
  const deleteComment = useStore(s => s.deleteComment);
  const me = useMe();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (params.focusComment) {
      setTimeout(() => input.current?.focus(), 400);
    }
  }, [params.focusComment]);

  if (!post) {
    return (
      <Screen style={{ paddingHorizontal: SPACING.md }}>
        <Header title="Post" />
        <EmptyState
          icon="trash-outline"
          title="Post removed"
          text="This post isn’t available any more."
        />
      </Screen>
    );
  }

  const send = () => {
    if (!text.trim() || sending) {
      return;
    }
    setSending(true);
    setTimeout(() => {
      animateLayout();
      addComment(post.id, text);
      setText('');
      setSending(false);
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 150);
    }, 450);
  };

  const confirmDelete = (commentId: string) =>
    Alert.alert('Delete comment?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          animateLayout();
          deleteComment(post.id, commentId);
        },
      },
    ]);

  return (
    <Screen>
      <View style={{ paddingHorizontal: SPACING.md }}>
        <Header title="Post" />
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scroll}
          contentContainerStyle={{ paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          <PostCard post={post} detail />
          <Text style={[TYPE.heading, styles.section]}>
            Comments <Text style={styles.count}>{post.comments.length}</Text>
          </Text>
          {post.comments.length === 0 ? (
            <EmptyState
              icon="chatbubbles-outline"
              title="No comments yet"
              text="Be the first to say something."
            />
          ) : (
            post.comments.map((c, i) => {
              const u = users[c.userId];
              const mine = c.userId === me?.id;
              return (
                <FadeIn
                  key={c.id}
                  delay={Math.min(i, 6) * 50}
                  style={styles.comment}
                >
                  <Pressable
                    onPress={() =>
                      nav.navigate('Profile', mine ? {} : { userId: c.userId })
                    }
                  >
                    <Avatar image={u?.image} size={38} />
                  </Pressable>
                  <View style={styles.bubble}>
                    <View style={styles.bubbleHead}>
                      <Text style={styles.cName}>{u?.name ?? 'Unknown'}</Text>
                      <Text style={TYPE.small}>{timeAgo(c.createdAt)}</Text>
                    </View>
                    <Text style={styles.cText}>{c.text}</Text>
                  </View>
                  {mine ? (
                    <Pressable
                      onPress={() => confirmDelete(c.id)}
                      hitSlop={8}
                      style={{ paddingTop: 10 }}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color={COLORS.rose}
                      />
                    </Pressable>
                  ) : null}
                </FadeIn>
              );
            })
          )}
        </ScrollView>

        <View
          style={[
            styles.composer,
            { paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          <Avatar image={me?.image} size={38} />
          <TextInput
            ref={input}
            value={text}
            onChangeText={setText}
            placeholder="Add a comment…"
            placeholderTextColor={COLORS.textLight}
            selectionColor={COLORS.primary}
            style={styles.input}
            multiline
          />
          <PressableScale
            onPress={send}
            disabled={!text.trim() || sending}
            style={styles.send}
            scaleTo={0.85}
          >
            <Ionicons
              name={sending ? 'ellipsis-horizontal' : 'send'}
              size={18}
              color={COLORS.white}
            />
          </PressableScale>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
};

export default PostDetailsScreen;

const styles = StyleSheet.create({
  section: { marginHorizontal: SPACING.md, marginBottom: SPACING.sm },
  count: { color: COLORS.textLight, fontWeight: '600' },
  comment: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  bubble: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
  },
  bubbleHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cName: { fontWeight: '700', color: COLORS.textDark },
  cText: { ...TYPE.body, color: COLORS.textDark, marginTop: 3 },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: SPACING.md,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 110,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    color: COLORS.textDark,
  },
  send: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
