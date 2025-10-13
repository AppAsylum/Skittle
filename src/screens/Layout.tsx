import { Pressable, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native'
import ScreenWrapper from '../components/ScreenWrapper';

const Layout = () => {
    const navigation = useNavigation<any>();
    return (
        <ScreenWrapper>
      <Pressable onPress={() => navigation.navigate('WelcomeScreen')} style={styles.button}>
        <Text>Continue</Text>
      </Pressable>
      </ScreenWrapper>
    );
}
export default Layout

const styles = StyleSheet.create({
    button: {
        alignSelf: 'center'
    }
})