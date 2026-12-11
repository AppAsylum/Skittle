import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import Screen from '../components/Screen';
import Header from '../components/Header';
import Avatar from '../components/Avatar';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import PressableScale from '../components/ui/PressableScale';
import { FadeIn, PopIn } from '../components/ui/Motion';
import { useMe, useStore } from '../store/useStore';
import { pickPhoto } from '../utils/pickPhoto';
import { COLORS, SPACING, TYPE } from '../theme';

const EditProfileScreen = () => {
  const nav = useNavigation();
  const me = useMe();
  const updateProfile = useStore(s => s.updateProfile);
  const [name, setName] = useState(me?.name ?? '');
  const [phone, setPhone] = useState(me?.phone ?? '');
  const [address, setAddress] = useState(me?.address ?? '');
  const [bio, setBio] = useState(me?.bio ?? '');
  const [image, setImage] = useState(me?.image ?? null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const changePhoto = async () => {
    const uri = await pickPhoto('library');
    if (uri) {
      setImage(uri);
    }
  };

  const save = () => {
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    setError(null);
    setSaving(true);
    setTimeout(() => {
      updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        bio: bio.trim(),
        image,
      });
      nav.goBack();
    }, 800);
  };

  return (
    <Screen bottom>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Header title="Edit Profile" />
          <PopIn style={styles.avatar} key={image ?? 'none'}>
            <Avatar image={image} size={124} />
            <PressableScale
              onPress={changePhoto}
              style={styles.camera}
              scaleTo={0.85}
            >
              <Ionicons
                name="camera-outline"
                size={20}
                color={COLORS.textDark}
              />
            </PressableScale>
          </PopIn>
          <FadeIn delay={80} style={styles.form}>
            <Text style={TYPE.body}>Please fill your profile details</Text>
            <Input
              icon="person-outline"
              placeholder="Enter your name"
              value={name}
              onChangeText={setName}
              error={error}
            />
            <Input
              icon="call-outline"
              placeholder="Enter your phone number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            <Input
              icon="location-outline"
              placeholder="Enter your address"
              value={address}
              onChangeText={setAddress}
            />
            <Input
              placeholder="Enter your bio"
              value={bio}
              onChangeText={t => setBio(t.slice(0, 160))}
              multiline
            />
            <Button title="Update" onPress={save} loading={saving} />
          </FadeIn>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.xl },
  avatar: { alignSelf: 'center', marginTop: SPACING.sm },
  camera: {
    position: 'absolute',
    bottom: -4,
    right: -10,
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  form: { gap: 16, marginTop: SPACING.xl },
});
