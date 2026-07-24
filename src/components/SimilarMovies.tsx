import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, useWindowDimensions } from 'react-native';
import MediaCard from './MediaCard';
import { COLORS } from '../theme';
import { Media } from '../types';
import { useVideosByGenre } from '../hooks/useVideos';

interface SimilarMoviesProps {
  media: Media;
}

const SimilarMovies = ({ media }: SimilarMoviesProps) => {
  const { width } = useWindowDimensions();
  const primaryGenre = media.genres?.[0] || 'Action';
  const { data: similarVideos = [], isLoading: isLoadingSimilar } = useVideosByGenre(primaryGenre);
  
  // Filter out the current movie and limit to a reasonable number (e.g. 9)
  const similarMoviesList = similarVideos.filter((m: Media) => m.id !== media.id).slice(0, 9);
  const cardWidth = Math.floor((width - 32 - 12) / 2); // 2 columns, 12 gap

  if (!isLoadingSimilar && similarMoviesList.length === 0) {
    return null;
  }

  return (
    <View style={styles.similarContainer}>
      <View style={styles.similarHeader}>
        <View style={styles.redLine} />
        <Text style={styles.similarTitle}>MORE LIKE THIS</Text>
      </View>

      {isLoadingSimilar ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
      ) : (
        <View style={styles.gridContainer}>
          {similarMoviesList.map((item) => (
            <View key={item.id} style={{ marginBottom: 15, width: cardWidth }}>
              <MediaCard 
                item={item} 
                width={cardWidth} 
                height={cardWidth * (9/16)} 
                style={{ marginRight: 0 }}
              />
              <Text style={styles.similarMovieTitle} numberOfLines={1}>{item.title}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  similarContainer: {
    marginTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  similarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  redLine: {
    width: 4,
    height: 18,
    backgroundColor: COLORS.primary,
    marginRight: 10,
    borderRadius: 2,
  },
  similarTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 12,
  },
  similarMovieTitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 6,
    fontWeight: '500',
  }
});

export default SimilarMovies;
