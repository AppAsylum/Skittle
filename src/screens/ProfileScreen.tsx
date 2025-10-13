import { Alert, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import ScreenWrapper from '../components/ScreenWrapper';
import { useAuth } from '../contexts/AuthContext';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Header from '../components/Header';
import { hp, wp } from '../helpers/common';
import Icon from '../assets/icons/Icon';
import { theme } from '../constants/theme';
import { supabase } from '../lib/supabase';
import Avatar from '../components/Avatar'; // Use the updated Avatar component
import { RootStackParamList } from '../navigations/navigation';
import { getUserData } from '../services/userService';

const ProfileScreen = () => {
  const { user, setAuth, updateUserData } = useAuth();
  const [refreshing, setRefreshing] = React.useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useFocusEffect(
    React.useCallback(() => {
      if (user?.id) {
        refreshUserData();
      }
    }, [user?.id])
  );

  const refreshUserData = async () => {
    if (!user?.id) return;
    setRefreshing(true);
    try {
      const res = await getUserData({ userId: user.id });
      if (res.success && res.data) {
        updateUserData(res.data);
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        Alert.alert('Logout Error', 'Failed to sign out. Please try again.');
        return;
      }
      setAuth(null);
      navigation.reset({ index: 0, routes: [{ name: 'WelcomeScreen' }] });
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'An unexpected error occurred during logout.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', onPress: onLogout, style: 'destructive' },
    ]);
  };

  if (!user) {
    return (
      <ScreenWrapper bg="white">
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper bg="white">
      <UserHeader user={user} navigation={navigation} handleLogout={handleLogout} />
    </ScreenWrapper>
  );
};

const UserHeader = ({ user, navigation, handleLogout }: { user: any; navigation: any; handleLogout: () => void }) => {
  return (
    <View style={{ flex: 1, backgroundColor: 'white', paddingHorizontal: wp(4) }}>
      {/* Header */}
      <View>
        <Header title="Profile" mb={30} />
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="logout" color={theme.colors.rose} size={24} />
        </TouchableOpacity>
      </View>

      {/* Profile Content */}
      <View style={styles.container}>
        <View style={{ gap: 15 }}>
          {/* Avatar with same styling as EditProfileScreen */}
          <View style={styles.avatarContainer}>
            <Avatar 
              uri={user?.image}
              size={hp(12)}
              rounded={theme.radius.xxl * 1.8}
              borderCurve='continuous'
              borderWidth={1}
              borderColor={theme.colors.darkLight}
            />
            <Pressable style={styles.editIcon} onPress={() => navigation.navigate('EditProfileScreen')}>
              <Icon name="edit" size={20} color={theme.colors.text} style={{position: 'relative', left: 2}}/>
            </Pressable>
          </View>

          {/* Name + Address */}
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={styles.userName}>
              {user && (user.name || user.user_metadata?.name || user.email?.split('@')[0] || 'User')}
            </Text>
            <Text style={styles.infoText}>{user?.address}</Text>
          </View>

          {/* Contact Info */}
          <View style={{ gap: 10 }}>
            <View style={styles.info}>
              <Icon name="mail" size={20} color={theme.colors.text} />
              <Text style={styles.infoText}>{user?.email}</Text>
            </View>
          </View>

          {user?.phoneNumber && (
            <View style={{ gap: 10 }}>
              <View style={styles.info}>
                <Icon name="call" size={20} color={theme.colors.text} />
                <Text style={styles.infoText}>{user.phoneNumber}</Text>
              </View>
            </View>
          )}

          {user?.bio && <Text style={styles.infoText}>{user.bio}</Text>}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  avatarContainer: { 
    height: hp(12), 
    width: hp(12), 
    alignSelf: 'center' 
  },
  editIcon: {
    position: 'absolute',
        bottom: 0,
        right: -12,
        padding: 7,
        borderRadius: 50,
        backgroundColor: 'white',
        shadowColor: theme.colors.textLight,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 5,
        elevation: 7
  },
  userName: { 
    fontSize: hp(3), 
    fontWeight: '500', 
    color: theme.colors.textDark 
  },
  info: {
     flexDirection: 'row', 
     alignItems: 'center', 
     gap: 10 
    },
  infoText: { 
    fontSize: hp(1.6), 
    fontWeight: '500', 
    color: theme.colors.textLight 
  },
  logoutButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    padding: 5,
    backgroundColor: '#fee2e2',
    borderRadius: theme.radius.sm,
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: hp(2), color: theme.colors.textLight },
});

export default ProfileScreen;