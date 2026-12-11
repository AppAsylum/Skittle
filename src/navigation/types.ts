export type RootStack = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  Home: undefined;
  PostDetails: { id: string; focusComment?: boolean };
  NewPost: { editId?: string } | undefined;
  Profile: { userId?: string };
  EditProfile: undefined;
  Notifications: undefined;
};
