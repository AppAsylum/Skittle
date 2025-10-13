import React from "react";
import { Image, ImageStyle, StyleProp, StyleSheet } from "react-native";


type IconName =
  | "arrowLeft"
  | "call"
  | "camera"
  | "comment"
  | "delete"
  | "edit"
  | "heart"
  | "home"
  | "image"
  | "location"
  | "lock"
  | "logout"
  | "mail"
  | "plus"
  | "search"
  | "send"
  | "share"
  | "threeDotsCircle"
  | "threeDotsHorizontal"
  | "user"
  | "video";

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ImageStyle>;
};


const icons: Record<IconName, any> = {
  arrowLeft: require("../iconImages/arrowLeft.png"),
  call: require("../iconImages/call.png"),
  camera: require("../iconImages/camera.png"),
  comment: require("../iconImages/comment.png"),
  delete: require("../iconImages/delete.png"),
  edit: require("../iconImages/edit.png"),
  heart: require("../iconImages/heart.png"),
  home: require("../iconImages/home.png"),
  image: require("../iconImages/image.png"),
  location: require("../iconImages/location.png"),
  lock: require("../iconImages/lock.png"),
  logout: require("../iconImages/logout.png"),
  mail: require("../iconImages/mail.png"),
  plus: require("../iconImages/plus.png"),
  search: require("../iconImages/search.png"),
  send: require("../iconImages/send.png"),
  share: require("../iconImages/share.png"),
  threeDotsCircle: require("../iconImages/threeDotsCircle.png"),
  threeDotsHorizontal: require("../iconImages/threeDotsHorizontal.png"),
  user: require("../iconImages/user.png"),
  video: require("../iconImages/video.png"),
};

const Icon: React.FC<IconProps> = ({ name, size , color, style }) => {
  return (
    <Image
      source={icons[name]}
      style={[
        styles.icon,
        { width: size, height: size, tintColor: color } as ImageStyle,
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  icon: {
    resizeMode: "contain",
  },
});

export default Icon;
