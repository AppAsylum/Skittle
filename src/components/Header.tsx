import { StyleSheet, Text, TextStyle, View } from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import BackButton from './BackButton';
import { hp } from '../helpers/common';
import { theme } from '../constants/theme';
import { RootStackParamList } from '../navigations/navigation';

type HeaderProps = {
    title?: string;
    showBackButton?: boolean;
    mb?: number;
};

const Header = ({title, showBackButton = true, mb = 10}: HeaderProps) => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <View style={[styles.container, { marginBottom: mb }]}>
  {
    showBackButton && (
      <View style={styles.backButton}>
        <BackButton />
      </View>
    )
  }
  <Text style={styles.title}>{title || ""}</Text>
</View>

  )
}

export default Header

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: "center",
        marginTop: 5,
        gap: 10
    },
    backButton: {
        position: 'absolute',
        left: 0,
    },
    title: {
        fontSize: hp(2.7),
        fontWeight: theme.fonts.semibold as TextStyle["fontWeight"],
        color: theme.colors.textDark
    }
})