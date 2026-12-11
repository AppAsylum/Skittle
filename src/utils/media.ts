import { ImageSourcePropType } from 'react-native';

// Bundled sample photos, all free to use under the Unsplash License
// (https://unsplash.com/license). Unsplash photo IDs are noted for each.
const BUNDLED: Record<string, ImageSourcePropType> = {
  a1: require('../assets/images/avatars/a1.jpg'), // v9tBjeSX6oU
  a2: require('../assets/images/avatars/a2.jpg'), // N8lRH2uxih4
  a3: require('../assets/images/avatars/a3.jpg'), // HVbaH3p9B8k
  a4: require('../assets/images/avatars/a4.jpg'), // AJ66j-TX_Ks
  a5: require('../assets/images/avatars/a5.jpg'), // gqCTggvUhZg
  a6: require('../assets/images/avatars/a6.jpg'), // 4HNK1yce-Vg
  a7: require('../assets/images/avatars/a7.jpg'), // nkRvJgdnc5c
  a8: require('../assets/images/avatars/a8.jpg'), // dZQR7xy_Kic
  p1: require('../assets/images/posts/p1.jpg'), // UVvHl7HuUdo: latte art
  p2: require('../assets/images/posts/p2.jpg'), // B6fDly5-7Zg: beach at sunset
  p3: require('../assets/images/posts/p3.jpg'), // s_312j8sJrA: risotto dinner
  p4: require('../assets/images/posts/p4.jpg'), // mYtL05HFNG8: Shibuya at night
  p5: require('../assets/images/posts/p5.jpg'), // KQfnI41ypkM: corgi in the park
  p6: require('../assets/images/posts/p6.jpg'), // NobyX_K-H6E: Lago di Braies
  p7: require('../assets/images/posts/p7.jpg'), // rcJcJ9urV7c: desk with plants
  p8: require('../assets/images/posts/p8.jpg'), // rUv_3KhKVp0: guitar outdoors
};

const DEFAULT_USER = require('../assets/images/defaultUser.png');

// Images are stored as either a bundled key ('p1') or a file URI picked from
// the photo library.
export const imageSource = (
  key?: string | null,
): ImageSourcePropType | null => {
  if (!key) {
    return null;
  }
  return BUNDLED[key] ?? { uri: key };
};

export const avatarSource = (key?: string | null) =>
  imageSource(key) ?? DEFAULT_USER;

export const timeAgo = (ts: number, now = Date.now()) => {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 45) {
    return 'just now';
  }
  const m = Math.round(s / 60);
  if (m < 60) {
    return `${m}m`;
  }
  const h = Math.round(m / 60);
  if (h < 24) {
    return `${h}h`;
  }
  const d = Math.round(h / 24);
  if (d < 7) {
    return `${d}d`;
  }
  return new Date(ts).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
};
