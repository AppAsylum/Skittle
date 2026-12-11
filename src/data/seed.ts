import { Post, User } from './types';

// Sample people and posts. The original Supabase backend no longer exists,
// so the app runs on this data, saved on the phone.
export const SEED_USERS: User[] = [
  {
    id: 'u1',
    name: 'Sofia Marin',
    image: 'a1',
    address: 'Lisbon, Portugal',
    bio: 'Coffee first, then everything else ☕️',
  },
  {
    id: 'u2',
    name: 'Daniel Brooks',
    image: 'a2',
    address: 'Manchester, UK',
    bio: 'Product designer. Weekend guitarist.',
  },
  {
    id: 'u3',
    name: 'Priya Kapoor',
    image: 'a3',
    address: 'Pune, India',
    bio: 'Cooking my way through every cuisine.',
  },
  {
    id: 'u4',
    name: 'Omar Haddad',
    image: 'a4',
    address: 'Dubai, UAE',
    bio: 'Night walks and city lights.',
  },
  {
    id: 'u5',
    name: 'Leah Morgan',
    image: 'a5',
    address: 'Austin, USA',
    bio: 'Photographer. Black and white forever.',
  },
  {
    id: 'u6',
    name: 'Karim Aziz',
    image: 'a6',
    address: 'Casablanca, Morocco',
    bio: 'Remote worker, plant collector 🌿',
  },
  {
    id: 'u7',
    name: 'Emma Walsh',
    image: 'a7',
    address: 'Toronto, Canada',
    bio: 'Mum to one very dramatic corgi.',
  },
  {
    id: 'u8',
    name: 'Peter Lindqvist',
    image: 'a8',
    address: 'Stockholm, Sweden',
    bio: 'Hiking every lake I can find.',
  },
];

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

// [id, userId, minutes ago, body, image, liked by, comments: [userId, text, minutes ago]]
type Raw = [
  string,
  string,
  number,
  string,
  string | null,
  string[],
  [string, string, number][],
];

const RAW: Raw[] = [
  [
    's1',
    'u7',
    18,
    'Someone discovered the sprinklers today 🐶💦 Ten out of ten zoomies.',
    'p5',
    ['u1', 'u2', 'u3', 'u5', 'u6', 'u8'],
    [
      ['u1', 'The ears!! 😍', 12],
      ['u3', 'Best part of my day', 6],
    ],
  ],
  [
    's2',
    'u1',
    55,
    'Found a tiny café with the best flat white in Lisbon. Not telling anyone where it is.',
    'p1',
    ['u2', 'u4', 'u7'],
    [['u4', 'Gatekeeping coffee should be illegal', 40]],
  ],
  [
    's3',
    'u4',
    2 * 60 + 10,
    'Tokyo at 1am hits different.',
    'p4',
    ['u1', 'u5', 'u6', 'u8'],
    [
      ['u5', 'The colours here are unreal', 100],
      ['u2', 'Adding this to the list', 90],
    ],
  ],
  [
    's4',
    'u6',
    4 * 60,
    'New desk, new plants, same deadlines. At least it looks nice now.',
    'p7',
    ['u2', 'u3'],
    [['u2', 'Clean setup! What lamp is that?', 200]],
  ],
  [
    's5',
    'u2',
    6 * 60,
    'Two hours in the park, one new song. Will share when it stops sounding like a rough draft 🎸',
    'p8',
    ['u1', 'u6', 'u7', 'u8'],
    [],
  ],
  [
    's6',
    'u3',
    9 * 60,
    'Mushroom risotto tonight. 40 minutes of stirring and absolutely worth it.',
    'p3',
    ['u1', 'u4', 'u6', 'u7'],
    [
      ['u7', 'Recipe please!!', 500],
      ['u3', 'Posting it this weekend 🙌', 480],
    ],
  ],
  [
    's7',
    'u5',
    13 * 60,
    'Reminder that you don’t need a reason to go and watch the sunset. Just go.',
    'p2',
    ['u1', 'u2', 'u3', 'u4', 'u6', 'u7', 'u8'],
    [['u8', 'Needed this today', 700]],
  ],
  [
    's8',
    'u8',
    22 * 60,
    'Lago di Braies at 7am, before the crowds. Cold hands, full heart.',
    'p6',
    ['u1', 'u5', 'u7'],
    [['u5', 'That water colour 😮', 1200]],
  ],
  [
    's9',
    'u1',
    26 * 60,
    'Hot take: Sunday mornings are better than Saturday nights.',
    null,
    ['u3', 'u5'],
    [
      ['u2', 'Strongly agree', 1500],
      ['u4', 'Strongly disagree 😂', 1490],
    ],
  ],
  [
    's10',
    'u2',
    30 * 60,
    'Shipped the redesign today after three months. Time to sleep for a week.',
    null,
    ['u1', 'u3', 'u4', 'u6', 'u8'],
    [['u6', 'Congrats! 🎉', 1700]],
  ],
  [
    's11',
    'u7',
    36 * 60,
    'What’s one small thing that made your week better? Mine: a stranger paid for my coffee.',
    null,
    ['u1', 'u3', 'u8'],
    [['u3', 'My plants finally flowered', 2100]],
  ],
  [
    's12',
    'u4',
    2 * 24 * 60,
    'Booked a last-minute trip. No plan, just a backpack. Wish me luck.',
    null,
    ['u2', 'u5'],
    [],
  ],
];

export const buildSeedPosts = (now = Date.now()): Post[] =>
  RAW.map(([id, userId, ago, body, image, likes, comments]) => ({
    id,
    userId,
    body,
    image,
    createdAt: now - ago * MIN,
    likes,
    comments: comments.map(([cu, text, cAgo], i) => ({
      id: `${id}-c${i}`,
      userId: cu,
      text,
      createdAt: now - cAgo * MIN,
    })),
  }));

export { HOUR, MIN };
