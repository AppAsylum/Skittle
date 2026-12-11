import { useStore } from '../src/store/useStore';

jest.useFakeTimers();

beforeEach(() => useStore.getState().resetDemo());

test('sign up, then sign out and back in', () => {
  const s = useStore.getState();
  expect(
    s.signUp({
      name: 'Ada Lovelace',
      email: 'Ada@Example.com',
      password: 'secret1',
    }),
  ).toBeNull();
  expect(useStore.getState().meId).toBeTruthy();
  expect(
    s.signUp({ name: 'Ada', email: 'ada@example.com', password: 'x12345' }),
  ).toMatch(/already exists/);
  useStore.getState().signOut();
  expect(
    useStore
      .getState()
      .signIn({ email: 'ada@example.com', password: 'wrong!!' }),
  ).toMatch(/password/);
  expect(
    useStore
      .getState()
      .signIn({ email: 'ada@example.com', password: 'secret1' }),
  ).toBeNull();
});

test('post, like, comment, get reactions, delete', () => {
  useStore
    .getState()
    .signUp({ name: 'Ada', email: 'a@b.co', password: 'secret1' });
  const id = useStore.getState().createPost({ body: 'Hello Skittle' });
  const find = () => useStore.getState().posts.find(p => p.id === id)!;
  expect(find().body).toBe('Hello Skittle');

  useStore.getState().toggleLike(id);
  expect(find().likes).toContain(useStore.getState().meId);
  useStore.getState().toggleLike(id);
  expect(find().likes).not.toContain(useStore.getState().meId);

  useStore.getState().addComment(id, 'First!');
  expect(find().comments.map(c => c.text)).toEqual(['First!']);

  jest.advanceTimersByTime(12000);
  expect(find().likes.length).toBe(3);
  expect(find().comments.length).toBe(2);
  expect(
    useStore
      .getState()
      .notifications.some(n => n.postId === id && n.type === 'comment'),
  ).toBe(true);

  useStore.getState().deletePost(id);
  expect(useStore.getState().posts.find(p => p.id === id)).toBeUndefined();
  expect(useStore.getState().notifications.some(n => n.postId === id)).toBe(
    false,
  );
});
