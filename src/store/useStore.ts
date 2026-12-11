import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { buildSeedPosts, SEED_USERS } from '../data/seed';
import { Notification, Post, User } from '../data/types';

type Account = { password: string; userId: string };

type State = {
  hasOnboarded: boolean;
  meId: string | null;
  accounts: Record<string, Account>; // by lower-case email
  users: Record<string, User>;
  posts: Post[];
  following: string[];
  notifications: Notification[];

  finishOnboarding: () => void;
  signUp: (p: {
    name: string;
    email: string;
    password: string;
  }) => string | null;
  signIn: (p: { email: string; password: string }) => string | null;
  signOut: () => void;
  updateProfile: (p: Partial<User>) => void;
  createPost: (p: { body: string; image?: string | null }) => string;
  updatePost: (id: string, p: { body: string; image?: string | null }) => void;
  deletePost: (id: string) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  deleteComment: (postId: string, commentId: string) => void;
  toggleFollow: (userId: string) => void;
  markNotificationsRead: () => void;
  resetDemo: () => void;
};

const byId = (list: User[]) => Object.fromEntries(list.map(u => [u.id, u]));
const uid = (p: string) =>
  `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

const REPLIES = [
  'Love this! 🙌',
  'This is so good',
  'Okay this made my day 😄',
  'Need more of this on my feed',
  'Where is this?? 😍',
  'Big fan of this post',
];

const initial = () => ({
  hasOnboarded: false,
  meId: null as string | null,
  accounts: {} as Record<string, Account>,
  users: byId(SEED_USERS),
  posts: buildSeedPosts(),
  following: ['u1', 'u2', 'u7'],
  notifications: [] as Notification[],
});

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const notify = (n: Omit<Notification, 'id' | 'createdAt' | 'read'>) =>
        set(s => ({
          notifications: [
            { ...n, id: uid('n'), createdAt: Date.now(), read: false },
            ...s.notifications,
          ],
        }));

      // Other people react to new posts a few seconds later, so the app feels lived in.
      const simulateReactions = (postId: string) => {
        const others = SEED_USERS.map(u => u.id).sort(
          () => Math.random() - 0.5,
        );
        others.slice(0, 3).forEach((actorId, i) =>
          setTimeout(() => {
            const post = get().posts.find(p => p.id === postId);
            if (!post || post.likes.includes(actorId)) {
              return;
            }
            set(s => ({
              posts: s.posts.map(p =>
                p.id === postId ? { ...p, likes: [...p.likes, actorId] } : p,
              ),
            }));
            notify({ type: 'like', actorId, postId });
          }, 4000 + i * 3500),
        );
        setTimeout(() => {
          const actorId = others[3];
          if (!get().posts.some(p => p.id === postId)) {
            return;
          }
          const comment = {
            id: uid('c'),
            userId: actorId,
            text: pick(REPLIES),
            createdAt: Date.now(),
          };
          set(s => ({
            posts: s.posts.map(p =>
              p.id === postId
                ? { ...p, comments: [...p.comments, comment] }
                : p,
            ),
          }));
          notify({ type: 'comment', actorId, postId });
        }, 9000);
      };

      return {
        ...initial(),

        finishOnboarding: () => set({ hasOnboarded: true }),

        signUp: ({ name, email, password }) => {
          const key = email.trim().toLowerCase();
          if (get().accounts[key]) {
            return 'An account with this email already exists. Log in instead.';
          }
          const id = uid('me');
          const user: User = {
            id,
            name: name.trim(),
            email: key,
            image: null,
            bio: '',
            address: '',
            phone: '',
          };
          set(s => ({
            accounts: { ...s.accounts, [key]: { password, userId: id } },
            users: { ...s.users, [id]: user },
            meId: id,
            hasOnboarded: true,
          }));
          // A couple of people follow you straight away.
          setTimeout(() => notify({ type: 'follow', actorId: 'u7' }), 3000);
          setTimeout(() => notify({ type: 'follow', actorId: 'u2' }), 6000);
          return null;
        },

        signIn: ({ email, password }) => {
          const acc = get().accounts[email.trim().toLowerCase()];
          if (!acc) {
            return 'No account with that email. Sign up first.';
          }
          if (acc.password !== password) {
            return 'That password isn’t right.';
          }
          set({ meId: acc.userId, hasOnboarded: true });
          return null;
        },

        signOut: () => set({ meId: null }),

        updateProfile: p => {
          const me = get().meId;
          if (!me) {
            return;
          }
          set(s => ({ users: { ...s.users, [me]: { ...s.users[me], ...p } } }));
        },

        createPost: ({ body, image }) => {
          const me = get().meId!;
          const id = uid('p');
          const post: Post = {
            id,
            userId: me,
            body: body.trim(),
            image: image ?? null,
            createdAt: Date.now(),
            likes: [],
            comments: [],
          };
          set(s => ({ posts: [post, ...s.posts] }));
          simulateReactions(id);
          return id;
        },

        updatePost: (id, { body, image }) =>
          set(s => ({
            posts: s.posts.map(p =>
              p.id === id
                ? { ...p, body: body.trim(), image: image ?? null }
                : p,
            ),
          })),

        deletePost: id =>
          set(s => ({
            posts: s.posts.filter(p => p.id !== id),
            notifications: s.notifications.filter(n => n.postId !== id),
          })),

        toggleLike: postId => {
          const me = get().meId;
          if (!me) {
            return;
          }
          set(s => ({
            posts: s.posts.map(p =>
              p.id !== postId
                ? p
                : {
                    ...p,
                    likes: p.likes.includes(me)
                      ? p.likes.filter(x => x !== me)
                      : [...p.likes, me],
                  },
            ),
          }));
        },

        addComment: (postId, text) => {
          const me = get().meId;
          if (!me || !text.trim()) {
            return;
          }
          const comment = {
            id: uid('c'),
            userId: me,
            text: text.trim(),
            createdAt: Date.now(),
          };
          set(s => ({
            posts: s.posts.map(p =>
              p.id === postId
                ? { ...p, comments: [...p.comments, comment] }
                : p,
            ),
          }));
        },

        deleteComment: (postId, commentId) =>
          set(s => ({
            posts: s.posts.map(p =>
              p.id === postId
                ? { ...p, comments: p.comments.filter(c => c.id !== commentId) }
                : p,
            ),
          })),

        toggleFollow: userId =>
          set(s => ({
            following: s.following.includes(userId)
              ? s.following.filter(x => x !== userId)
              : [...s.following, userId],
          })),

        markNotificationsRead: () =>
          set(s => ({
            notifications: s.notifications.map(n =>
              n.read ? n : { ...n, read: true },
            ),
          })),

        resetDemo: () => set(initial()),
      };
    },
    {
      name: 'skittle',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({
        hasOnboarded,
        meId,
        accounts,
        users,
        posts,
        following,
        notifications,
      }) => ({
        hasOnboarded,
        meId,
        accounts,
        users,
        posts,
        following,
        notifications,
      }),
    },
  ),
);

export const useMe = () => useStore(s => (s.meId ? s.users[s.meId] : null));
