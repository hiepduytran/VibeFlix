import { RootStackParamList, Media } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSearchVideos } from '../hooks/useVideos';
import { Image, TouchableOpacity } from 'react-native';
import { COLORS } from '../theme';

const SearchScreen = () => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);
    return () => clearTimeout(handler);
  }, [query]);

  const { data: results, isLoading } = useSearchVideos(debouncedQuery);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchBarContainer}>
        <Ionicons name="search" size={20} color={COLORS.textSecondary} style={styles.icon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for a show, movie, genre, e.t.c."
          placeholderTextColor={COLORS.textSecondary}
          value={query}
          onChangeText={setQuery}
          autoFocus={true}
        />
        {query.length > 0 && (
          <Ionicons 
            name="close-circle" 
            size={20} 
            color={COLORS.textSecondary} 
            style={styles.clearIcon} 
            onPress={() => setQuery('')}
          />
        )}
      </View>

      {isLoading && debouncedQuery.length > 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={results || []}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={[styles.listContainer, { flexGrow: 1 }]}
          ListEmptyComponent={
            debouncedQuery.length > 0 ? (
              <View style={styles.center}>
                <Text style={styles.emptyText}>No results found for "{debouncedQuery}"</Text>
              </View>
            ) : (
              <View style={styles.center}>
                <Text style={styles.emptyText}>Find your favorite movies and shows.</Text>
              </View>
            )
          }
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.searchResultItem}
              onPress={() => navigation.navigate('Detail', { media: item })}
            >
              <Image 
                source={{ uri: item.backdrop_path || item.poster_path }} 
                style={styles.resultImage} 
              />
              <Text style={styles.resultTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <Ionicons name="play-circle-outline" size={32} color={COLORS.text} style={styles.playIcon} />
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    margin: 16,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  icon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    paddingVertical: 12,
  },
  clearIcon: {
    marginLeft: 8,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 0,
  },
  listContainer: {
    paddingHorizontal: 0,
    paddingBottom: 20,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginBottom: 2, // Tạo đường nét mảnh giữa các kết quả
  },
  resultImage: {
    width: 140,
    height: 80,
    resizeMode: 'cover',
  },
  resultTitle: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 15,
    marginRight: 10,
  },
  playIcon: {
    paddingHorizontal: 15,
  }
});

export default SearchScreen;