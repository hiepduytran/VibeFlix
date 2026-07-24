import React from 'react';
import { TouchableOpacity, Image, StyleSheet, View, StyleProp, ViewStyle } from 'react-native';
import { getImageUrl } from '../utils/imageUtils';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../theme';
import { Media, RootStackParamList } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

interface MediaCardProps {
  item: Media;
  width?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

const MediaCard = ({ item, width = 160, height = 90, style }: MediaCardProps) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const hasProgress = item.progress && item.duration;
  const progressPercentage = hasProgress ? ((item.progress || 0) / (item.duration || 1)) * 100 : 0;

  return (
    <TouchableOpacity 
      style={[styles.container, { width, height }, style]} 
      onPress={() => navigation.push('Detail', { media: item })}
    >
      <Image
        source={{ uri: getImageUrl(item.poster_path) }}
        style={styles.image}
        resizeMode="cover"
      />
      {hasProgress ? (
        <View style={styles.progressBackground}>
          <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 10,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 4,
  },
  progressBackground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
});

export default MediaCard;