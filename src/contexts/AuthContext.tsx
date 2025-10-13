import { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { getUserData } from "../services/userService";

type AuthContextType = {
  user: any;
  setAuth: (authUser: any) => void;
  setUserData: (userData: any) => void;
  updateUserData: (partial: any) => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);

  const setAuth = (authUser: any) => setUser(authUser);

  const setUserData = (userData: any) => {
    setUser((prev: any) => {
      // Always preserve email from previous state if it exists
      const preservedEmail = prev?.email || userData?.email;
      return { 
        ...prev, 
        ...userData,
        email: preservedEmail // Ensure email is never lost
      };
    });
  };

  const updateUserData = async (partial: any) => {
    if (!user?.id) {
      console.log("No user ID found, cannot update user data");
      return;
    }

    // Get current auth user to ensure we have the latest email
    const { data: { user: authUser } } = await supabase.auth.getUser();
    const currentEmail = authUser?.email || user?.email;

    try {
      let res = await getUserData({ userId: user.id });
      if (res.success) {
        setUser((prev: any) => ({
          ...res.data,
          email: currentEmail, // Always use email from auth
          id: user.id, // Ensure ID is preserved
          ...partial,
        }));
      } else {
        setUser((prev: any) => ({
          ...(prev || {}),
          ...(partial || {}),
          email: currentEmail, // Always use email from auth
          id: user.id, // Ensure ID is preserved
        }));
      }
    } catch (error) {
      console.error("Error updating user data:", error);
      setUser((prev: any) => ({
        ...(prev || {}),
        ...(partial || {}),
        email: currentEmail, // Always use email from auth
        id: user.id, // Ensure ID is preserved
      }));
    }
  };

  // Hydrate user when app starts
  useEffect(() => {
    const init = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (authUser) {
        const res = await getUserData({ userId: authUser.id });
        if (res.success) {
          setUser({
            ...res.data, // profile data from users table
            email: authUser.email, // email from auth (always preserve this)
            id: authUser.id, // ensure ID is from auth
          });
        } else {
          // If no profile data exists, just use auth user
          setUser({
            ...authUser,
            email: authUser.email,
          });
        }
      }
    };

    init();

    // Listen to auth state changes
    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const res = await getUserData({ userId: session.user.id });
          if (res.success) {
            setUser({
              ...res.data,
              email: session.user.email, // Always use email from auth
              id: session.user.id, // Always use ID from auth
            });
          } else {
            setUser({
              ...session.user,
              email: session.user.email,
            });
          }
        } else {
          setUser(null);
        }
      }
    );

    return () => subscription.subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setAuth, setUserData, updateUserData }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};