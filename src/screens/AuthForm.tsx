import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Screen from '../components/Screen';
import { BackButton } from '../components/Header';
import Button from '../components/ui/Button';
import Input, { InputRef } from '../components/ui/Input';
import { FadeIn } from '../components/ui/Motion';
import { useStore } from '../store/useStore';
import { COLORS, SPACING, TYPE } from '../theme';
import { RootStack } from '../navigation/types';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Shared layout for Login and Sign up, matching the original Skittle screens.
const AuthForm = ({ mode }: { mode: 'login' | 'signup' }) => {
  const nav = useNavigation<NativeStackNavigationProp<RootStack>>();
  const signIn = useStore(s => s.signIn);
  const signUp = useStore(s => s.signUp);
  const signup = mode === 'signup';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<InputRef>(null);
  const passRef = useRef<InputRef>(null);

  const submit = () => {
    const e: Record<string, string | null> = {
      name: signup && name.trim().length < 2 ? 'Please enter your name.' : null,
      email: EMAIL.test(email.trim()) ? null : 'Enter a valid email address.',
      password: password.length < 6 ? 'Use at least 6 characters.' : null,
    };
    setErrors(e);
    setFormError(null);
    if (Object.values(e).some(Boolean)) {
      return;
    }
    setLoading(true);
    // Short pause so it feels like talking to a server.
    setTimeout(() => {
      const err = signup
        ? signUp({ name, email, password })
        : signIn({ email, password });
      setLoading(false);
      if (err) {
        setFormError(err);
      }
    }, 900);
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
          <BackButton />
          <FadeIn style={{ marginTop: SPACING.xl }}>
            <Text style={styles.big}>{signup ? 'Let’s' : 'Hey,'}</Text>
            <Text style={styles.big}>
              {signup ? 'Get Started' : 'Welcome Back'}
            </Text>
          </FadeIn>

          <FadeIn delay={120} style={styles.form}>
            <Text style={TYPE.body}>
              {signup
                ? 'Please fill the details to create an account'
                : 'Please login to continue'}
            </Text>
            {signup ? (
              <Input
                icon="person-outline"
                placeholder="Enter your name"
                value={name}
                onChangeText={setName}
                error={errors.name}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
              />
            ) : null}
            <Input
              ref={emailRef}
              icon="mail-outline"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              error={errors.email}
              returnKeyType="next"
              onSubmitEditing={() => passRef.current?.focus()}
            />
            <Input
              ref={passRef}
              icon="lock-closed-outline"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              password
              error={errors.password}
              returnKeyType="go"
              onSubmitEditing={submit}
            />
            {!signup ? (
              <Text
                style={styles.forgot}
                onPress={() =>
                  setFormError('Password reset isn’t available in the demo.')
                }
              >
                Forgot Password?
              </Text>
            ) : null}
            {formError ? (
              <FadeIn from={6} style={styles.banner}>
                <Text style={styles.bannerText}>{formError}</Text>
              </FadeIn>
            ) : null}
            <Button
              title={signup ? 'Sign up' : 'Login'}
              onPress={submit}
              loading={loading}
            />
          </FadeIn>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {signup ? 'Already have an account?' : 'Don’t have an account?'}
            </Text>
            <Pressable
              onPress={() => nav.replace(signup ? 'Login' : 'SignUp')}
              hitSlop={8}
            >
              <Text style={[styles.footerText, styles.link]}>
                {signup ? 'Login' : 'Sign up'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

export default AuthForm;

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  big: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.textDark,
    lineHeight: 42,
  },
  form: { gap: 18, marginTop: SPACING.xl },
  forgot: { alignSelf: 'flex-end', fontWeight: '600', color: COLORS.textDark },
  banner: { backgroundColor: '#FDECEC', borderRadius: 14, padding: 14 },
  bannerText: { color: COLORS.rose, fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
    marginTop: 'auto',
    paddingTop: SPACING.xl,
  },
  footerText: { fontSize: 15, color: COLORS.text },
  link: { color: COLORS.primaryDark, fontWeight: '700' },
});
