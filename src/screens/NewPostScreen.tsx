import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  Pressable,
} from "react-native";
import React, { useRef, useState } from "react";
import ScreenWrapper from "../components/ScreenWrapper";
import Header from "../components/Header";
import { hp, wp } from "../helpers/common";
import { theme } from "../constants/theme";
import { useAuth } from "../contexts/AuthContext";
import Avatar from "../components/Avatar";
import RichTextEditor from "../components/RichTextEditor";
import { useNavigation } from "@react-navigation/native";
import Icon from "../assets/icons/Icon";
import Video, { ResizeMode } from "react-native-video";
import Button from "../components/Button";
import {
  Asset,
  ImageLibraryOptions,
  launchImageLibrary,
} from "react-native-image-picker";
import { getUserImageSrc, uploadFile } from "../services/imageService";
import { createOrUpdatePost } from "../services/postService";

// ----------------- Component -----------------
const NewPostScreen = () => {
  const { user } = useAuth();
  const [body, setBody] = useState("");
  const editorRef = useRef<any>(null);
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<Asset | null>(null);

  

  // Enhanced file type detection
  const getFileType = (asset: Asset | null): "image" | "video" | null => {
    if (!asset) return null;
    
    // Check both type and fileName for better detection
    if (asset.type) {
      if (asset.type.startsWith("video/")) return "video";
      if (asset.type.startsWith("image/")) return "image";
    }
    
    // Fallback to filename extension
    if (asset.fileName) {
      const ext = asset.fileName.toLowerCase();
      if (ext.includes('.mp4') || ext.includes('.mov') || ext.includes('.avi')) return "video";
      if (ext.includes('.jpg') || ext.includes('.png') || ext.includes('.jpeg')) return "image";
    }
    
    return null;
  };

  const getFileUri = (asset: Asset | null): string | null => {
    if (!asset) return null;
    return asset.uri || null;
  };

  // Enhanced onPick with better error handling and logging
  const onPick = async (isImage: boolean) => {
    const options: ImageLibraryOptions = {
      mediaType: isImage ? "photo" : "video",
      selectionLimit: 1,
      quality: 0.8,
      includeBase64: false,
    };

    try {
      launchImageLibrary(options, (response) => {
        console.log('Image picker response:', response); // Debug log
        
        if (response.didCancel) {
          console.log('User cancelled picker');
          return;
        }
        
        if (response.errorMessage) {
          console.log('Picker error:', response.errorMessage);
          Alert.alert("Error", response.errorMessage);
          return;
        }
        
        if (response.assets && response.assets[0]) {
          const selectedFile = response.assets[0];
          console.log('Selected file:', selectedFile); // Debug log
          console.log('File URI:', selectedFile.uri);
          console.log('File type:', selectedFile.type);
          console.log('File name:', selectedFile.fileName);
          setFile(selectedFile);
        }
      });
    } catch (error) {
      console.log('Launch image library error:', error);
      Alert.alert("Error", "Could not open media library.");
    }
  };

  // Enhanced submit with better validation and logging
  const onSubmit = async () => {
    if (!body?.trim() && !file) {
      Alert.alert("Post", "Please choose an image/video or add text.");
      return;
    }
  
    try {
      setLoading(true);
      
      console.log('=== STARTING POST SUBMISSION ===');
      console.log('File object:', file);
      console.log('File URI:', getFileUri(file));
      console.log('File type:', getFileType(file));
      console.log('Body content:', body?.trim());
      console.log('User ID:', user?.id);
  
      const post = {
        body: body?.trim() || "",
        user_id: user?.id,
        file,
        media_type: getFileType(file),
      };
  
      console.log('=== CALLING createOrUpdatePost ===');
      const res = await createOrUpdatePost(post);
      
      console.log('=== POST RESPONSE ===');
      console.log('Success:', res.success);
      console.log('Message:', res.msg);
      console.log('Data:', res.data);
  
      if (res.success) {
        setFile(null);
        setBody("");
        editorRef.current?.setContentHTML("");
        Alert.alert("Success", "Post created successfully!");
        navigation.goBack();
      } else {
        console.log('Post creation failed:', res);
        Alert.alert("Post Error", res.msg || "Could not create post.");
      }
    } catch (err: any) {
      console.log("=== SUBMIT ERROR ===");
      console.log("Error:", err);
      console.log("Error message:", err.message);
      console.log("Error stack:", err.stack);
      Alert.alert("Error", err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper bg="white">
      <View style={styles.container}>
        <Header title="Create Post" />
        <ScrollView contentContainerStyle={{ gap: 20 }}>
          {/* avatar */}
          <View style={styles.header}>
            <Avatar
              uri={getUserImageSrc(user?.image).uri}
              size={hp(6.5)}
              rounded={theme.radius.xl}
            />
            <View style={{ gap: 2 }}>
              <Text style={styles.username}>{user?.name}</Text>
              <Text style={styles.publicText}>Public</Text>
            </View>
          </View>

          {/* text editor */}
          <View style={styles.textEditor}>
            <RichTextEditor editorRef={editorRef} onChange={setBody} />
          </View>

          {/* preview file */}
          {file && (
            <View style={styles.file}>
              {getFileType(file) === "video" ? (
                <Video
                  source={{ uri: getFileUri(file) || "" }}
                  style={{ width: "100%", height: "100%" }}
                  controls
                  resizeMode={ResizeMode.COVER}
                  repeat
                />
              ) : (
                <Image
                  source={{ uri: getFileUri(file) || "" }}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="cover"
                />
              )}
              <Pressable style={styles.closeIcon} onPress={() => setFile(null)}>
                <Icon name="delete" size={20} color="white" />
              </Pressable>
            </View>
          )}

          {/* media buttons */}
          <View style={styles.media}>
            <Text style={styles.addImageText}>Add to your post</Text>
            <View style={styles.mediaIcons}>
              <TouchableOpacity onPress={() => onPick(true)}>
                <Icon name="image" size={25} color={theme.colors.dark} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onPick(false)}>
                <Icon name="video" size={33} color={theme.colors.dark} />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* post button */}
        <Button
          buttonStyle={{ height: hp(6.2) }}
          title="Post"
          loading={loading}
          hasShadow={false}
          onPress={onSubmit}
        />
      </View>
    </ScreenWrapper>
  );
};

export default NewPostScreen;

// ----------------- Styles -----------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 30,
    paddingHorizontal: wp(4),
    gap: 15,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  username: {
    fontSize: hp(2.2),
    fontWeight: theme.fonts.semibold as TextStyle["fontWeight"],
    color: theme.colors.text,
  },
  publicText: {
    fontSize: hp(1.7),
    fontWeight: theme.fonts.medium as TextStyle["fontWeight"],
    color: theme.colors.textLight,
  },
  textEditor: {},
  media: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1.5,
    padding: 12,
    paddingHorizontal: 18,
    borderRadius: theme.radius.xl,
    borderColor: theme.colors.gray,
  },
  mediaIcons: {
    flexDirection: "row",
    gap: 15,
    alignItems: "center",
  },
  file: {
    height: hp(30),
    width: "100%",
    borderRadius: theme.radius.xl,
    overflow: "hidden",
  },
  closeIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 7,
    borderRadius: 50,
    backgroundColor: "rgba(225,0,0,0.6)",
  },
  addImageText: {
    fontSize: hp(2),
    fontWeight: theme.fonts.medium as TextStyle["fontWeight"],
    color: theme.colors.text,
  },
});