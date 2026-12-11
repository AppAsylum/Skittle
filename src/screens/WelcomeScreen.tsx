import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Screen from '../components/Screen';
import Button from '../components/ui/Button';
import { FadeIn, Float } from '../components/ui/Motion';
import { COLORS, SPACING, TYPE } from '../theme';
import { RootStack } from '../navigation/types';

const ART = require('../assets/images/welcome.png');

const WelcomeScreen = () => {
  const nav = useNavigation<NativeStackNavigationProp<RootStack>>();
  const { width } = useWindowDimensions();
  const artW = Math.min(width * 0.82, 360);
  const artH = artW * (500 / 462);

  return (
    <Screen bottom style={styles.page}>
      <View style={styles.center}>
        <FadeIn from={30} duration={600}>
          <Float distance={10}>
            <Image
              source={ART}
              style={{ width: artW, height: artH }}
              resizeMode="contain"
            />
          </Float>
        </FadeIn>
        <FadeIn delay={200} style={styles.texts}>
          <Text style={TYPE.display}>Skittle!</Text>
          <Text style={styles.punchline}>
            Where every thought finds a home and every image tells a story.
          </Text>
        </FadeIn>
      </View>

      <FadeIn delay={380} style={styles.footer}>
        <Button
          title="Getting Started"
          onPress={() => nav.navigate('SignUp')}
        />
        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Already have an account?</Text>
          <Pressable onPress={() => nav.navigate('Login')} hitSlop={8}>
            <Text style={[styles.loginText, styles.link]}>Login</Text>
          </Pressable>
        </View>
      </FadeIn>
    </Screen>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  page: { paddingHorizontal: SPACING.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  texts: { alignItems: 'center', gap: 12, marginTop: SPACING.lg },
  punchline: {
    ...TYPE.body,
    textAlign: 'center',
    paddingHorizontal: 24,
    fontSize: 16,
  },
  footer: { gap: 18, paddingBottom: SPACING.md },
  loginRow: { flexDirection: 'row', justifyContent: 'center', gap: 5 },
  loginText: { fontSize: 15, color: COLORS.text },
  link: { color: COLORS.primaryDark, fontWeight: '700' },
});
