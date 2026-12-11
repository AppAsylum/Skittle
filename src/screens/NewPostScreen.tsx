import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import Screen from '../components/Screen';
import Header from '../components/Header';
import Avatar from '../components/Avatar';
import Button from '../components/ui/Button';
import PressableScale from '../components/ui/PressableScale';
import { animateLayout, FadeIn, PopIn } from '../components/ui/Motion';
import { useMe, useStore } from '../store/useStore';
import { imageSource } from '../utils/media';
import { pickPhoto } from '../utils/pickPhoto';
import { COLORS, RADIUS, SPACING, TYPE } from '../theme';
import { RootStack } from '../navigation/types';

const MAX = 500;

const NewPostScreen = () => {
  const { params } = useRoute<RouteProp<RootStack, 'NewPost'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStack>>();
  const { width } = useWindowDimensions();
  const me = useMe();
  const editing = useStore(s =>
    params?.editId ? s.posts.find(p => p.id === params.editId) : undefined,
  );
  const createPost = useStore(s => s.createPost);
  const updatePost = useStore(s => s.updatePost);

  const [body, setBody] = useState(editing?.body ?? '');
  const [image, setImage] = useState<string | null>(editing?.image ?? null);
  const [posting, setPosting] = useState(false);

  const previewW = width - SPACING.md * 2;
  const canPost = (body.trim().length > 0 || !!image) && !posting;

  const add = async (source: 'library' | 'camera') => {
    const uri = await pickPhoto(source);
    if (uri) {
      animateLayout();
      setImage(uri);
    }
  };

  const submit = () => {
    if (!canPost) {
      return;
    }
    setPosting(true);
    setTimeout(() => {
      if (editing) {
        updatePost(editing.id, { body, image });
        nav.goBack();
      } else {
        const id = createPost({ body, image });
        nav.replace('PostDetails', { id });
      }
    }, 900);
  };

  return (
    <Screen bottom>
      <View style={{ paddingHorizontal: SPACING.md }}>
        <Header title={editing ? 'Edit Post' : 'Create Post'} />
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <FadeIn style={styles.user}>
            <Avatar image={me?.image} size={50} />
            <View>
              <Text style={styles.name}>{me?.name}</Text>
              <Text style={TYPE.small}>Public</Text>
            </View>
          </FadeIn>

          <FadeIn delay={80}>
            <TextInput
              value={body}
              onChangeText={t => setBody(t.slice(0, MAX))}
              placeholder="What’s on your mind?"
              placeholderTextColor={COLORS.textLight}
              selectionColor={COLORS.primary}
              multiline
              autoFocus={!editing}
              style={styles.editor}
            />
            <Text
              style={[
                TYPE.small,
                styles.counter,
                body.length > MAX - 40 && { color: COLORS.rose },
              ]}
            >
              {body.length}/{MAX}
            </Text>
          </FadeIn>

          {image ? (
            <PopIn style={{ marginTop: SPACING.sm }}>
              <Image
                source={imageSource(image)!}
                style={{
                  width: previewW,
                  height: previewW * 0.8,
                  borderRadius: RADIUS.xl,
                }}
                resizeMode="cover"
              />
              <PressableScale
                onPress={() => {
                  animateLayout();
                  setImage(null);
                }}
                style={styles.remove}
                scaleTo={0.85}
              >
                <Ionicons name="trash-outline" size={20} color={COLORS.white} />
              </PressableScale>
            </PopIn>
          ) : null}

          <FadeIn delay={160} style={styles.media}>
            <Text style={styles.mediaText}>Add to your post</Text>
            <View style={styles.mediaIcons}>
              <PressableScale
                onPress={() => add('library')}
                style={styles.mediaBtn}
                scaleTo={0.85}
              >
                <Ionicons
                  name="image-outline"
                  size={26}
                  color={COLORS.primaryDark}
                />
              </PressableScale>
              <PressableScale
                onPress={() => add('camera')}
                style={styles.mediaBtn}
                scaleTo={0.85}
              >
                <Ionicons
                  name="camera-outline"
                  size={26}
                  color={COLORS.primaryDark}
                />
              </PressableScale>
            </View>
          </FadeIn>
        </ScrollView>
        <View style={styles.footer}>
          <Button
            title={editing ? 'Update' : 'Post'}
            onPress={submit}
            loading={posting}
            disabled={!canPost}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
};

export default NewPostScreen;

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.lg },
  user: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: SPACING.md,
  },
  name: { fontSize: 17, fontWeight: '700', color: COLORS.textDark },
  editor: {
    minHeight: 160,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xxl,
    borderCurve: 'continuous',
    padding: 16,
    paddingTop: 16,
    fontSize: 17,
    lineHeight: 24,
    color: COLORS.textDark,
    textAlignVertical: 'top',
  },
  counter: { alignSelf: 'flex-end', marginTop: 6, marginRight: 6 },
  remove: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  media: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xl,
    borderCurve: 'continuous',
    padding: 12,
    paddingHorizontal: 18,
    marginTop: SPACING.md,
  },
  mediaText: { fontSize: 16, fontWeight: '600', color: COLORS.textDark },
  mediaIcons: { flexDirection: 'row', gap: 12 },
  mediaBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.sm,
  },
});
