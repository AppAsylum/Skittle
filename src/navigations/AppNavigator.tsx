import { StyleSheet } from 'react-native';
import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from '../screens/WelcomeScreen';
import SignUpScreen from '../screens/SignUpScreen';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import NotificationScreen from '../screens/NotificationScreen';
import ProfileScreen from '../screens/ProfileScreen';
import NewPostScreen from '../screens/NewPostScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import Layout from '../screens/Layout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { getUserData } from '../services/userService';
import { RootStackParamList } from './navigation';


const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { setUserData, setAuth } = useAuth();

  const fetchAndSetUserData = async (user: User | null) => {
    if (!user) {
      setAuth(null);
      setUserData(null);
      return;
    }

    // Set basic auth info immediately
    setAuth(user);
    setUserData(user);

    try {
      const res = await getUserData({ userId: user.id });
      if (res.success) {
        setUserData({ ...user, ...res.data });
      } else {
        console.log('No profile found, using auth user only:', res.msg);
        setUserData(user);
      }
    } catch (err) {
      console.log('Profile fetch error:', err);
      setUserData(user);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      await fetchAndSetUserData(session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event: AuthChangeEvent, session: Session | null) => {
        await fetchAndSetUserData(session?.user ?? null);
        console.log('session user', session?.user?.id);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Layout" component={Layout} />
      <Stack.Screen name="WelcomeScreen" component={WelcomeScreen} />
      <Stack.Screen name="SignUpScreen" component={SignUpScreen} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
      <Stack.Screen name="NewPostScreen" component={NewPostScreen} />
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;

const styles = StyleSheet.create({});
