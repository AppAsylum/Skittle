export type User = {
  id: string;
  name: string;
  email?: string;
  image?: string | null;
  bio?: string;
  address?: string;
  phone?: string;
};

export type Comment = {
  id: string;
  userId: string;
  text: string;
  createdAt: number;
};

export type Post = {
  id: string;
  userId: string;
  body: string;
  image?: string | null;
  createdAt: number;
  likes: string[]; // ids of users who liked it
  comments: Comment[];
};

export type Notification = {
  id: string;
  type: 'like' | 'comment' | 'follow';
  actorId: string;
  postId?: string;
  createdAt: number;
  read: boolean;
};
