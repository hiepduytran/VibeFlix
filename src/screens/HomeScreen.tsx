import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, Text, RefreshControl, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTrendingVideos, useComedyVideos, useActionVideos, useVideosByGenre } from '../hooks/useVideos';
import { useContinueWatching } from '../hooks/useContinueWatching';
import HeroBanner from '../components/HeroBanner';
import MediaRow from '../components/MediaRow';
import { COLORS } from '../theme';

const GENRES = ['Horror', 'Sci-Fi', 'Romance', 'Animation', 'Drama', 'Thriller', 'Family'];

const HomeScreen = () => {
  const { data: trending, isLoading: isLoadingTrending, error: errorTrending, refetch: refetchTrending } = useTrendingVideos();
  const { data: comedyVideos, isLoading: isLoadingComedy, refetch: refetchComedy } = useComedyVideos();
  const { data: actionVideos, isLoading: isLoadingAction, refetch: refetchAction } = useActionVideos();

  const [selectedGenre, setSelectedGenre] = useState(GENRES[0]);
  const { data: genreVideos, isLoading: isLoadingGenre, refetch: refetchGenre } = useVideosByGenre(selectedGenre);

  const { data: continueWatchingList = [], refetch: refetchContinueWatching } = useContinueWatching();

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refetchTrending(),
      refetchComedy(),
      refetchAction(),
      refetchGenre(),
      refetchContinueWatching()
    ]);
    setRefreshing(false);
  }, [refetchTrending, refetchComedy, refetchAction, refetchGenre, refetchContinueWatching]);

  const isLoading = isLoadingTrending || isLoadingComedy || isLoadingAction;

  if (isLoading && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (errorTrending) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Failed to load movies. Please check your API.</Text>
      </View>
    );
  }

  const featuredVideo = trending?.[0];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      {/* Custom Refresh Indicator: Chỉ hiển thị thủ công trên iOS để né bug */}
      {Platform.OS === 'ios' && refreshing && (
        <View style={styles.customRefreshContainer}>
          <View style={styles.customRefreshSpinner}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        </View>
      )}

      <ScrollView 
        bounces={true} 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            tintColor="transparent"
            colors={Platform.OS === 'android' ? [COLORS.primary] : [COLORS.transparent]}
            progressBackgroundColor={Platform.OS === 'android' ? COLORS.surface : undefined}
          />
        }
      >
        <HeroBanner media={featuredVideo} />
        
        <View style={styles.rowsContainer}>
          {continueWatchingList.length > 0 && (
            <MediaRow title="Continue Watching" data={continueWatchingList || []} />
          )}

          <MediaRow title="Trending Now" data={trending || []} />
          
          <View style={styles.genreSection}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              contentContainerStyle={styles.genreBar}
            >
              {GENRES.map((genre) => (
                <TouchableOpacity 
                  key={genre} 
                  style={[styles.genreChip, selectedGenre === genre && styles.genreChipActive]}
                  onPress={() => setSelectedGenre(genre)}
                >
                  <Text style={[styles.genreText, selectedGenre === genre && styles.genreTextActive]}>
                    {genre}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            {isLoadingGenre ? (
              <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 20 }} />
            ) : genreVideos && genreVideos.length > 0 ? (
              <MediaRow title={`${selectedGenre} Movies`} data={genreVideos || []} />
            ) : (
              <View style={styles.emptyGenreContainer}>
                <Text style={styles.emptyGenreText}>No movies in the {selectedGenre} category.</Text>
              </View>
            )}
          </View>

          <MediaRow title="Action Movies" data={actionVideos || []} />
          <MediaRow title="Comedy Movies" data={comedyVideos || []} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowsContainer: {
    paddingTop: 10, 
    paddingBottom: 20,
    zIndex: 2,
  },
  customRefreshContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
  },
  customRefreshSpinner: {
    backgroundColor: COLORS.surface,
    padding: 8,
    borderRadius: 20,
    shadowColor: COLORS.background,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 5,
  },
  errorText: {
    color: COLORS.text,
    fontSize: 18,
  },
  genreSection: {
    marginTop: 10,
    marginBottom: 5,
  },
  genreBar: {
    paddingHorizontal: 16,
    paddingBottom: 15,
  },
  genreChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceHighlight,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.surfaceHighlight,
  },
  genreChipActive: {
    backgroundColor: COLORS.transparent,
    borderColor: COLORS.primary,
  },
  genreText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '500',
  },
  genreTextActive: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  emptyGenreContainer: {
    paddingHorizontal: 16,
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyGenreText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontStyle: 'italic',
  }
});

export default HomeScreen;