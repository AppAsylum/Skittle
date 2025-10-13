import { StatusBar, StyleSheet, Text, View, TextStyle, Pressable, Alert } from 'react-native'
import React, { useRef, useState } from 'react'
import ScreenWrapper from '../components/ScreenWrapper'
import BackButton from '../components/BackButton'
import { hp, wp } from '../helpers/common'
import { theme } from '../constants/theme'
import Input from '../components/Input'
import Icon from '../assets/icons/Icon'
import Button from '../components/Button'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { RootStackParamList } from '../navigations/navigation'



const LoginScreen = () => {
  const emailRef = useRef("");
  const passwordRef = useRef("");
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const setAuth = auth?.setAuth;

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const onSubmit = async () => {
    if (!emailRef.current || !passwordRef.current) {
      Alert.alert('Login', 'Please fill all the fields!');
      return;
    }

    let email = emailRef.current.trim();
    let password = passwordRef.current.trim();
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);
    console.log('error', error);

    if (error) {
      Alert.alert('Login', error.message);
    } else if (data?.user) {
      // ✅ login successful
      // update your auth context if you want
      setAuth?.(data.user);

      // navigate to HomeScreen
      navigation.replace('HomeScreen');
    }
  };
  return (
    <ScreenWrapper bg='white'>
      <StatusBar barStyle={'dark-content'}/>
      <View style={styles.container}>
        <BackButton />

        {/* Welcome */}
        <View>
          <Text style={styles.welcomeText}>Hey,</Text>
          <Text style={styles.welcomeText}>Welcome Back</Text>
        </View>

        {/* form */}
          <View style={styles.form}>
            <Text style={{fontSize: hp(1.5), color: theme.colors.text}}>
              Please login to continue
            </Text>
            <Input 
            icon={<Icon name='mail' size={26} color={theme.colors.text}/>}
            placeholder='Enter your email'
            onChangeText={value=>{emailRef.current = value}}
            />
            <Input 
            icon={<Icon name='lock' size={26} color={theme.colors.text}/>}
            placeholder='Enter your password'
            secureTextEntry
            onChangeText={value=>{passwordRef.current = value}}
            />
            <Text style={styles.forgotPassword}>
              Forgot Password?
            </Text>
            {/* button */}
            <Button title={'Login'} loading={loading} onPress={onSubmit}/>
          </View>

          {/* footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Don't have an account?
            </Text>
            <Pressable onPress={()=>{navigation.navigate('SignUpScreen')}}>
              <Text style={[styles.footerText, {color: theme.colors.primaryDark, fontWeight: theme.fonts.semibold as TextStyle["fontWeight"]}]}>Sign up</Text>
            </Pressable>
          </View>
      </View>
    </ScreenWrapper>
  )
}

export default LoginScreen;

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