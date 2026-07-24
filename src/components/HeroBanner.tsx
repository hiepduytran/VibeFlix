import React from 'react';
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getImageUrl } from '../utils/imageUtils';
import { useNavigation } from '@react-navigation/native';
import { useMyList, useToggleMyList } from '../hooks/useMyList';
import { useContinueWatching } from '../hooks/useContinueWatching';
import { COLORS } from '../theme';
import { Media, RootStackParamList } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

interface HeroBannerProps {
  media?: Media;
}

const HeroBanner = ({ media }: HeroBannerProps) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data: userList = [] } = useMyList();
  const { mutate: toggleMyList, isPending } = useToggleMyList();
  const { data: watchList = [] } = useContinueWatching();

  if (!media) return <View style={styles.container} />;

  const isInList = userList.some((m) => m.id === media.id);
  const watchItem = watchList.find((m) => m.id === media.id);
  const isWatching = (watchItem?.progress || 0) > 0;

  const handleMyListPress = () => {
    toggleMyList({ media, isAdding: !isInList });
  };

  const handleInfoPress = () => {
    navigation.navigate('Detail', { media });
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: getImageUrl(media.poster_path) }}
        style={styles.imageBackground}
      >
        <LinearGradient
          colors={[COLORS.transparent, COLORS.overlayHeavy, COLORS.background]}
          style={styles.gradient}
        />
        
        <View style={styles.contentContainer}>
          <Text style={styles.title}>{media.title}</Text>
          <Text style={styles.genres}>
            {media.genres?.join(' • ') || 'Drama • Thriller'}
          </Text>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity style={styles.myListButton} onPress={handleMyListPress} disabled={isPending}>
              {isPending ? (
                 <ActivityIndicator size="small" color={COLORS.text} />
              ) : (
                 <Ionicons name={isInList ? "checkmark" : "add"} size={24} color={COLORS.text} />
              )}
              <Text style={styles.myListText}>My List</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.playButton} onPress={() => navigation.navigate('Player', { videoId: media.id, media, startSeconds: watchItem?.progress || 0 })}>
              <Ionicons name="play" size={24} color={COLORS.background} />
              <Text style={styles.playText}>{isWatching ? 'Resume' : 'Play'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.infoButton} onPress={handleInfoPress}>
              <Ionicons name="information-circle-outline" size={24} color={COLORS.text} />
              <Text style={styles.infoText}>Info</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 550,
    width: '100%',
  },
  imageBackground: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 250,
  },
  contentContainer: {
    alignItems: 'center',
    paddingBottom: 30, // Tăng khoảng cách đáy để nút bấm không bị sát với block dưới
    zIndex: 1,
  },
  title: {
    color: COLORS.text,
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  genres: {
    color: COLORS.text,
    fontSize: 14,
    marginBottom: 20,
  },
  buttonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingHorizontal: 30,
  },
  playButton: {
    backgroundColor: COLORS.text,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 4,
  },
  playText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  myListButton: {
    alignItems: 'center',
  },
  myListText: {
    color: COLORS.text,
    fontSize: 12,
    marginTop: 4,
  },
  infoButton: {
    alignItems: 'center',
  },
  infoText: {
    color: COLORS.text,
    fontSize: 12,
    marginTop: 4,
  },
});

export default HeroBanner;