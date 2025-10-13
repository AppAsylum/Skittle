import { Pressable, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import Icon from '../assets/icons/Icon'
import { theme } from '../constants/theme'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'


type BackButtonProps = {
    size?: number;
  };

type NavigationProp = NativeStackNavigationProp<any>;

const BackButton: React.FC<BackButtonProps> = ({size=26}) => {
    const navigation = useNavigation<NavigationProp>();

  return (
    <Pressable onPress={()=>{navigation.pop()}} style={styles.button}>
      <Icon name='arrowLeft' size={size}  color={theme.colors.text}/>
    </Pressable>
  )
}

export default BackButton

const styles = StyleSheet.create({
    button: {
        alignSelf: 'flex-start',
        padding: 5,
        borderRadius: theme.radius.sm,
        backgroundColor: 'rgba(0,0,0,0.07)'
    }
})