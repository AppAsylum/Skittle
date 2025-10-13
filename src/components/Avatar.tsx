import { View } from 'react-native'
import React from 'react'
import { hp } from '../helpers/common'
import { theme } from '../constants/theme'
import FastImage, { Source } from 'react-native-fast-image'
import { getUserImageSrc } from '../services/imageService'

// Local default avatar
const avatarDefault: Source = require('../assets/images/defaultUser.png')

type AvatarProps = {
    uri?: string;
    size?: number;
    rounded?: number;
    style?: object;
    borderCurve?: 'continuous' | 'circular';
    borderWidth?: number;
    borderColor?: string;
};

const Avatar = ({
    uri,
    size = hp(4.5),
    rounded = theme.radius.md,
    style = {},
    borderCurve = 'circular',
    borderWidth = 1,
    borderColor = theme.colors.darkLight,
}: AvatarProps) => {
    
    // Decide the correct image source
    const getImageSource = () => {
        if (!uri || uri.trim() === '') {
            // Fallback to default avatar
            return avatarDefault;
        }
        
        if (uri.startsWith('file://') || uri.startsWith('content://') || uri.startsWith('/')) {
            return { uri };
        }
        
        if (uri.startsWith('http')) {
            return { uri };
        }
        
        // Otherwise, treat as Supabase storage key
        return getUserImageSrc(uri);
    };

    const imageSource = getImageSource();

    return (
        <View
            style={[
                {
                    height: size,
                    width: size,
                    borderRadius: rounded,
                    borderWidth,
                    borderColor,
                    borderCurve,
                    overflow: 'hidden',
                },
                style,
            ]}
        >
            <FastImage
                source={imageSource}
                style={{ height: '100%', width: '100%' }}
                resizeMode={FastImage.resizeMode.cover}
                onError={() => {
                    console.log('⚠️ Avatar image failed to load, falling back to default.');
                }}
            />
        </View>
    );
};

export default Avatar;
