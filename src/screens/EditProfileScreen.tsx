// screens/EditProfileScreen.tsx
import { 
    Alert, 
    Pressable, 
    ScrollView, 
    StyleSheet, 
    Text, 
    View 
  } from 'react-native';
  import React, { useEffect, useState } from 'react';
  import ScreenWrapper from '../components/ScreenWrapper';
  import { hp, wp } from '../helpers/common';
  import { theme } from '../constants/theme';
  import Header from '../components/Header';
  import Avatar from '../components/Avatar';
  import { useAuth } from '../contexts/AuthContext';
  import Icon from '../assets/icons/Icon';
  import Input from '../components/Input';
  import Button from '../components/Button';
  import { updateUser } from '../services/userService';
  import { useNavigation } from '@react-navigation/native';
  import { NativeStackNavigationProp } from '@react-navigation/native-stack';
  import { RootStackParamList } from '../navigations/navigation';
  import { launchImageLibrary, ImageLibraryOptions } from 'react-native-image-picker';
  import { uploadFile, UploadResult, getUserImageSrc } from '../services/imageService';
  import { supabase } from '../lib/supabase';
  
  const EditProfileScreen = () => {
    const { user: currentUser, setUserData } = useAuth();
    const [loading, setLoading] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
    const [user, setUser] = useState({
      name: '',
      phoneNumber: '',
      image: null as string | null,
      bio: '',
      address: '',
    });
  
    const [initialValues, setInitialValues] = useState({
      name: '',
      phoneNumber: '',
      image: null as string | null,
      bio: '',
      address: '',
    });
  
    // Track selected image
    const [newImageUri, setNewImageUri] = useState<string | null>(null);
    const [newImageMimeType, setNewImageMimeType] = useState<string | null>(null);
  
    useEffect(() => {
      if (currentUser) {
        const userData = {
          name: currentUser.name || '',
          phoneNumber: currentUser.phoneNumber || '',
          image: currentUser.image || null,
          address: currentUser.address || '',
          bio: currentUser.bio || '',
        };
        setUser(userData);
        setInitialValues(userData);
      }
  
      // Test Supabase connection
      const testConnection = async () => {
        try {
          const { data, error } = await supabase.storage.listBuckets();
          if (error) {
            console.log('Supabase connection error:', error);
          } else {
            console.log('✅ Supabase connected, buckets:', data);
          }
        } catch (error) {
          console.log('❌ Supabase connection test failed:', error);
        }
      };
      testConnection();
    }, [currentUser]);
  
    useEffect(() => {
      const changed =
        Object.keys(user).some(
          (key) =>
            user[key as keyof typeof user] !==
            initialValues[key as keyof typeof initialValues]
        ) || newImageUri !== null;
  
      setHasChanges(changed);
    }, [user, initialValues, newImageUri]);
  
    // Decide which image to display
    const getDisplayImageUri = () => {
      if (newImageUri) return newImageUri;
  
      if (user.image) {
        if (user.image.startsWith('http')) {
          return user.image;
        }
        const imageSource = getUserImageSrc(user.image);
        return imageSource.uri || undefined;
      }
      return undefined;
    };
  
    const onPickImage = async () => {
      const options: ImageLibraryOptions = {
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 0.8,
        includeBase64: false,
      };
  
      try {
        launchImageLibrary(options, (response) => {
          if (response.didCancel) {
            console.log('User cancelled image picker');
            return;
          }
  
          if (response.errorMessage) {
            console.log('ImagePicker Error: ', response.errorMessage);
            Alert.alert('Error', 'Failed to pick image. Please try again.');
            return;
          }
  
          if (response.assets && response.assets[0]) {
            const selectedImage = response.assets[0];
            const imageUri = selectedImage.uri;
            const mimeType = selectedImage.type || 'image/jpeg';
  
            if (imageUri) {
              setNewImageUri(imageUri);
              setNewImageMimeType(mimeType);
              updateField('image', imageUri);
              console.log('Image selected:', imageUri, mimeType);
            }
          }
        });
      } catch (error) {
        console.error('Error picking image:', error);
        Alert.alert('Error', 'An error occurred while selecting the image.');
      }
    };
  
    const validateForm = () => {
      const errors: string[] = [];
  
      if (!user.name.trim()) errors.push('Name is required');
      if (!user.phoneNumber.trim()) {
        errors.push('Phone number is required');
      } else if (!/^\+?[\d\s-()]+$/.test(user.phoneNumber.trim())) {
        errors.push('Please enter a valid phone number');
      }
      if (!user.address.trim()) errors.push('Address is required');
      if (!user.bio.trim()) {
        errors.push('Bio is required');
      } else if (user.bio.trim().length > 500) {
        errors.push('Bio must be less than 500 characters');
      }
  
      return errors;
    };
  
    const onSubmit = async () => {
      const errors = validateForm();
      if (errors.length > 0) {
        Alert.alert('Validation Error', errors.join('\n'));
        return;
      }
  
      if (!currentUser?.id) {
        Alert.alert('Error', 'User not found. Please log in again.');
        return;
      }
  
      if (!hasChanges) {
        Alert.alert('No Changes', 'No changes were made to your profile.');
        return;
      }
  
      setLoading(true);
  
      try {
        let imageUrl = user.image;
  
        if (newImageUri) {
          console.log('=== STARTING IMAGE UPLOAD ===');
          console.log('New image URI:', newImageUri);
          console.log('MIME type:', newImageMimeType);
  
          const imageRes: UploadResult = await uploadFile(
            'profiles',
            newImageUri,
            newImageMimeType || 'image/jpeg'
          );
  
          console.log('Upload result:', imageRes);
  
          if (imageRes.success) {
            imageUrl = imageRes.data;
            console.log('✅ Image uploaded successfully to:', imageUrl);
          } else {
            console.log('❌ Image upload failed:', imageRes.msg);
            Alert.alert(
              'Image Upload Failed',
              `Failed to upload image: ${imageRes.msg}\n\nWould you like to continue saving other changes?`,
              [
                { text: 'Cancel', style: 'cancel', onPress: () => setLoading(false) },
                { text: 'Continue', onPress: () => {} },
              ]
            );
            imageUrl = initialValues.image;
          }
        }
  
        const userData = {
          name: user.name.trim(),
          image: imageUrl,
          address: user.address.trim(),
          bio: user.bio.trim(),
          phoneNumber: user.phoneNumber.trim(),
          email: currentUser.email,
        };
  
        console.log('Updating user with data:', userData);
  
        const res = await updateUser({ userId: currentUser.id }, userData);
  
        if (res.success) {
          setUserData({
            ...currentUser,
            ...userData,
            email: currentUser.email,
          });
  
          setUser((prev) => ({ ...prev, image: imageUrl }));
  
          setNewImageUri(null);
          setNewImageMimeType(null);
  
          setInitialValues((prev) => ({ ...prev, image: imageUrl }));
  
          Alert.alert('Success', 'Profile updated successfully!', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        } else {
          Alert.alert('Error', res.msg || 'Failed to update profile');
        }
      } catch (error) {
        console.error('Update error:', error);
        Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      } finally {
        setLoading(false);
      }
    };
  
    const updateField = (field: keyof typeof user, value: any) => {
      setUser((prev) => ({ ...prev, [field]: value }));
    };
  
    return (
      <ScreenWrapper bg="white">
        <View style={styles.container}>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
            <Header title="Edit Profile" />
  
            <View style={styles.form}>
              <View style={styles.avatarContainer}>
                <Avatar
                  uri={getDisplayImageUri()}
                  size={hp(14)}
                  rounded={theme.radius.xxl * 1.8}
                  borderCurve="continuous"
                  borderWidth={1}
                  borderColor={theme.colors.darkLight}
                />
                <Pressable style={styles.cameraIcon} onPress={onPickImage}>
                  <Icon name="camera" size={20} color={theme.colors.text} />
                </Pressable>
              </View>
  
              <Text style={styles.instructionText}>
                Please fill your profile details
              </Text>
  
              <Input
                icon={<Icon name="user" size={20} color={theme.colors.text} />}
                placeholder="Enter your name"
                value={user.name}
                onChangeText={(value) => updateField('name', value)}
                maxLength={50}
              />
  
              <Input
                icon={<Icon name="call" size={20} color={theme.colors.text} />}
                placeholder="Enter your phone number"
                value={user.phoneNumber}
                onChangeText={(value) => updateField('phoneNumber', value)}
                keyboardType="phone-pad"
                maxLength={20}
              />
  
              <Input
                icon={<Icon name="location" size={20} color={theme.colors.text} />}
                placeholder="Enter your address"
                value={user.address}
                onChangeText={(value) => updateField('address', value)}
                maxLength={100}
              />
  
              <View style={styles.bioContainer}>
                <Input
                  placeholder="Tell us about yourself..."
                  value={user.bio}
                  multiline={true}
                  containerStyles={styles.bio}
                  onChangeText={(value) => updateField('bio', value)}
                  maxLength={500}
                />
                <Text style={styles.characterCount}>{user.bio.length}/500</Text>
              </View>
  
              <Button
                title={hasChanges ? 'Update Profile' : 'No Changes'}
                loading={loading}
                onPress={onSubmit}
              />
            </View>
          </ScrollView>
        </View>
      </ScreenWrapper>
    );
  };
  
  export default EditProfileScreen;
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: wp(4),
    },
    avatarContainer: {
      height: hp(14),
      width: hp(14),
      alignSelf: 'center',
    },
    cameraIcon: {
      position: 'absolute',
      bottom: 0,
      right: -10,
      padding: 8,
      borderRadius: 50,
      backgroundColor: 'white',
      shadowColor: theme.colors.textLight,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 5,
      elevation: 7,
    },
    form: {
      gap: 18,
      marginTop: 20,
      paddingBottom: 40,
    },
    instructionText: {
      textAlign: 'center',
      color: theme.colors.textLight,
      fontSize: hp(1.8),
    },
    bioContainer: {
      gap: 5,
    },
    bio: {
      flexDirection: 'row',
      height: hp(15),
      alignItems: 'flex-start',
      paddingVertical: 15,
    },
    characterCount: {
      textAlign: 'right',
      color: theme.colors.textLight,
      fontSize: hp(1.4),
    },
  });
  