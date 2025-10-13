import { Alert, StyleSheet, Text, View, Button, TextStyle, Pressable, FlatList } from 'react-native'
import React, { useEffect, useState } from 'react'
import ScreenWrapper from '../components/ScreenWrapper'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { hp, wp } from '../helpers/common'
import { theme } from '../constants/theme'
import Icon from '../assets/icons/Icon'
import Avatar from '../components/Avatar'
import { RootStackParamList } from '../navigations/navigation'
import { fetchPosts } from '../services/postService'
import PostCard from '../components/PostCard'


var limit = 0;
const HomeScreen = () => {

  const authContext = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [posts, setPosts] = useState([]);

  useEffect(()=> {
    getPosts();
  },[])

  const getPosts = async ()=> {
    
    limit = limit + 10;

    console.log('fetching post: ', limit);
    let res = await fetchPosts(limit);
    if(res.success) {
      setPosts(res.data);
    }
  }

 


  return (
    <ScreenWrapper bg='white'>
      <View style={styles.container}>
        {/* header */}
        <View style={styles.header}>
          <Text style={styles.title}>Skittle</Text>
          <View style={styles.icons}>
            <Pressable onPress={() => navigation.navigate("NotificationScreen")}>
              <Icon name='heart' size={hp(3.2)} color={theme.colors.text} />
            </Pressable>
            <Pressable onPress={() => navigation.navigate("NewPostScreen")}>
              <Icon name='plus' size={hp(3.2)} color={theme.colors.text} />
            </Pressable>
            <Pressable onPress={() => navigation.navigate("ProfileScreen")}>
              <Avatar
                uri={authContext?.user?.image}
                size={hp(4.3)}
                rounded={theme.radius.sm}
                style={{ borderWidth: 2, borderColor: theme.colors.darkLight }}
              />

            </Pressable>
          </View>
        </View>

        {/* post */}
        <FlatList 
          data={posts}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listStyle}
          keyExtractor={(item: { id: string | number }) => item.id.toString()}
          renderItem={({ item }) => (
            <PostCard
              item={item}
              currentUser={authContext?.user}
              router={navigation}
            />
          )}



        />
    
      </View>
      {/* <Button title='logout' onPress={onLogout} /> */}
    </ScreenWrapper>
  )
}

export default HomeScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingHorizontal: wp(4)
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginHorizontal: wp(4),
  },
  title: {
    color: theme.colors.text,
    fontSize: hp(3.2),
    fontWeight: theme.fonts.bold as TextStyle["fontWeight"],
  },
  avatarImages: {
    height: hp(4.3),
    width: hp(4.3),
    borderRadius: theme.radius.sm,
    borderCurve: 'continuous',
    borderColor: theme.colors.gray,
    borderWidth: 3
  },
  icons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18
  },
  listStyle: {
    paddingTop: 20,
    paddingHorizontal: wp(4)
  },
  noPosts: {
    fontSize: hp(2),
    textAlign: 'center',
    color: theme.colors.text
  },
  pill: {
    position: 'absolute',
    right: -10,
    top: -4,
    height: hp(2.2),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: theme.colors.roseLight
  },
  pillText: {
    color: 'white',
    fontSize: hp(1.2),
    fontWeight: theme.fonts.bold as TextStyle["fontWeight"]
  }
})