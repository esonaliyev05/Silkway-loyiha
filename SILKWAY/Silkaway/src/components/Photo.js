import { useState } from 'react';
import { Animated, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { imageUrl } from '../config';
import { colors } from '../theme';
import { timing, useValue } from './motion';

/** Rasm yuklangach yumshoq paydo bo'ladi; bo'lmasa yoki ochilmasa, o'rniga belgi chiqadi */
const Photo = ({ uri: source, style }) => {
  const uri = imageUrl(source);
  const [failed, setFailed] = useState(null);
  const opacity = useValue(0);
  return (
    <View style={[{ backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}>
      {uri && failed !== uri ? (
        <Animated.Image
          source={{ uri }}
          onLoad={() => timing(opacity, 1, { duration: 260 }).start()}
          onError={() => setFailed(uri)}
          resizeMode="cover"
          style={{ width: '100%', height: '100%', opacity }}
        />
      ) : (
        <Feather name="image" size={24} color={colors.faint} />
      )}
    </View>
  );
};

export default Photo;
