import React from 'react';
import { View, Text, StyleSheet, ScrollView, ImageBackground, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getImageUrl } from '../utils/imageUtils';
import { useNavigation } from '@react-navigation/native';
import { useMyList, useToggleMyList } from '../hooks/useMyList';
import { useContinueWatching } from '../hooks/useContinueWatching';
import { COLORS } from '../theme';
import { NativeStackScreenProps, NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import SimilarMovies from '../components/SimilarMovies';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

const DetailScreen = ({ route }: Props) => {
  const { media } = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const { data: userList = [] } = useMyList();
  const { mutate: toggleMyList, isPending } = useToggleMyList();
  const { data: watchList = [] } = useContinueWatching();

  const isInList = userList.some((m) => m.id === media.id);
  const watchItem = watchList.find((m) => m.id === media.id);
  const isWatching = (watchItem?.progress || 0) > 0;

  const handleMyListPress = () => {
    toggleMyList({ media, isAdding: !isInList });
  };

  return (
    <ScrollView style={styles.container} bounces={false}>
      <View style={styles.imageContainer}>
        <ImageBackground
          source={{ uri: getImageUrl(media.poster_path) }}
          style={styles.image}
        >
          <LinearGradient
            colors={[COLORS.overlay, COLORS.transparent, COLORS.background]}
            style={styles.gradient}
          />
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={28} color={COLORS.text} />
          </TouchableOpacity>
        </ImageBackground>
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.title}>{media.title}</Text>
        
        <View style={styles.metaData}>
          <Text style={styles.rating}>⭐ {media.vote_average || 'N/A'}</Text>
          <Text style={styles.genres}>
            {media.genres?.join(' • ') || 'Drama'}
          </Text>
        </View>

        <TouchableOpacity style={styles.playButton} onPress={() => navigation.navigate('Player', { videoId: media.id, media, startSeconds: watchItem?.progress || 0 })}>
          <Ionicons name="play" size={24} color={COLORS.background} />
          <Text style={styles.playText}>{isWatching ? 'Resume' : 'Play'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.myListButton} onPress={handleMyListPress} disabled={isPending}>
          {isPending ? (
            <ActivityIndicator size="small" color={COLORS.text} style={{ marginRight: 8 }} />
          ) : (
            <Ionicons name={isInList ? "checkmark" : "add"} size={24} color={COLORS.text} />
          )}
          <Text style={styles.myListText}>{isInList ? 'Remove from My List' : 'Add to My List'}</Text>
        </TouchableOpacity>

        <Text style={styles.overviewTitle}>Overview</Text>
        <Text style={styles.overview}>{media.overview || 'No overview available.'}</Text>
      </View>

      <SimilarMovies media={media} />

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  imageContainer: {
    height: 400,
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.overlay,
    borderRadius: 22,
  },
  contentContainer: {
    padding: 16,
    marginTop: -20,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  metaData: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  rating: {
    color: '#46d369',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 15,
  },
  genres: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  playButton: {
    backgroundColor: COLORS.text,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 4,
    marginBottom: 12,
  },
  playText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  myListButton: {
    backgroundColor: COLORS.surfaceLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 4,
    marginBottom: 20,
  },
  myListText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  overviewTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  overview: {
    color: COLORS.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
});

export default DetailScreen;
