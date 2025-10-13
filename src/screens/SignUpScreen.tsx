import { StatusBar, StyleSheet, Text, View, TextStyle, Pressable, Alert } from 'react-native'
import React, { useRef, useState } from 'react'
import ScreenWrapper from '../components/ScreenWrapper'
import BackButton from '../components/BackButton'
import { hp, wp } from '../helpers/common'
import { theme } from '../constants/theme'
import Input from '../components/Input'
import Icon from '../assets/icons/Icon'
import Button from '../components/Button'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
// import { createUser } from '../services/userService'
import { RootStackParamList } from '../navigations/navigation'



const SignUpScreen = () => {
  const nameRef = useRef("");
  const emailRef = useRef("");
  const passwordRef = useRef("");
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const setAuth = auth?.setAuth;


  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();


  const onSubmit = async () => {
    if (!nameRef.current || !emailRef.current || !passwordRef.current) {
      Alert.alert('Sign Up', 'Please fill all the fields!');
      return;
    }

    let name = nameRef.current.trim();
    let email = emailRef.current.trim();
    let password = passwordRef.current.trim();

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
      },
    });

    setLoading(false);

    if (error) {
      Alert.alert('Sign up', error.message);
    } else if (data?.user) {
      // 👇 Save the Supabase user in context, just like login
      setAuth?.(data.user);

      // go to HomeScreen
      navigation.replace('HomeScreen');
    }



  }


  return (
    <ScreenWrapper bg='white'>
      <StatusBar barStyle={'dark-content'} />
      <View style={styles.container}>
        <BackButton />

        {/* Welcome */}
        <View>
          <Text style={styles.welcomeText}>Let's,</Text>
          <Text style={styles.welcomeText}>Get Started</Text>
        </View>

        {/* form */}
        <View style={styles.form}>
          <Text style={{ fontSize: hp(1.5), color: theme.colors.text }}>
            Please fill the details to create an acccount
          </Text>
          <Input
            icon={<Icon name='user' size={26} color={theme.colors.text} />}
            placeholder='Enter your name'
            onChangeText={value => { nameRef.current = value }}
          />
          <Input
            icon={<Icon name='mail' size={26} color={theme.colors.text} />}
            placeholder='Enter your email'
            onChangeText={value => { emailRef.current = value }}
          />
          <Input
            icon={<Icon name='lock' size={26} color={theme.colors.text} />}
            placeholder='Enter your password'
            secureTextEntry
            onChangeText={value => { passwordRef.current = value }}
          />
          {/* button */}
          <Button title={'Sign up'} loading={loading} onPress={onSubmit} />
        </View>

        {/* footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Already have an account!
          </Text>
          <Pressable onPress={() => { navigation.navigate('LoginScreen') }}>
            <Text style={[styles.footerText, { color: theme.colors.primaryDark, fontWeight: theme.fonts.semibold as TextStyle["fontWeight"] }]}>Login</Text>
          </Pressable>
        </View>
      </View>
    </ScreenWrapper>
  )
}

export default SignUpScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 45,
    paddingHorizontal: wp(5)
  },
  welcomeText: {
    fontSize: hp(4),
    fontWeight: theme.fonts.semibold as TextStyle["fontWeight"],
    color: theme.colors.text
  },
  form: {
    gap: 25,
  },
  forgotPassword: {
    textAlign: 'right',
    fontWeight: theme.fonts.semibold as TextStyle["fontWeight"],
    color: theme.colors.text,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5
  },
  footerText: {
    textAlign: 'center',
    color: theme.colors.text,
    fontSize: hp(1.6)
  }
});

// if the sign-up succeeds, navigate straight to HomeScreen.