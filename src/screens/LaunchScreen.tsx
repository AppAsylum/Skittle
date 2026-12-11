import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { COLORS } from '../theme';

// Brief branded intro over the first screen: the bubble pops in, the name
// slides up, then the whole thing fades away.
const LaunchScreen = ({ onDone }: { onDone: () => void }) => {
  const pop = useRef(new Animated.Value(0)).current;
  const word = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(pop, {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.timing(word, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.delay(500),
      Animated.timing(fade, {
        toValue: 0,
        duration: 320,
        useNativeDriver: true,
      }),
    ]).start(onDone);
  }, [pop, word, fade, onDone]);

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.wrap, { opacity: fade }]}
    >
      <Animated.View
        style={[
          styles.bubble,
          {
            transform: [
              { scale: pop },
              {
                rotate: pop.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['-25deg', '0deg'],
                }),
              },
            ],
          },
        ]}
      >
        <Ionicons name="chatbubble-ellipses" size={54} color={COLORS.white} />
      </Animated.View>
      <Animated.View
        style={{
          opacity: word,
          transform: [
            {
              translateY: word.interpolate({
                inputRange: [0, 1],
                outputRange: [14, 0],
              }),
            },
          ],
        }}
      >
        <Text style={styles.name}>Skittle</Text>
      </Animated.View>
    </Animated.View>
  );
};

export default LaunchScreen;

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  bubble: {
    width: 104,
    height: 104,
    borderRadius: 34,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.45,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  name: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.textDark,
    letterSpacing: -0.5,
  },
});
