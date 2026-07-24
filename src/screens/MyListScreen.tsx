import { RootStackParamList, Media } from '../types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Dimensions, ActivityIndicator, RefreshControl, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { auth } from '../config/firebase';
import { signOut } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import { useMyList } from '../hooks/useMyList';

import { useDispatch } from 'react-redux';
import { clearActiveProfile } from '../store/slices/profileSlice';
import { COLORS } from '../theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 42) / 2; 

const MyListScreen = () => {
  const { data: movies = [], isLoading, isError, error, refetch } = useMyList();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refetch()
    ]);
    setRefreshing(false);
  }, [refetch]);

  const handleSwitchProfile = () => {
    dispatch(clearActiveProfile());
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Refresh Indicator: Chỉ dùng trên iOS để né bug native */}
      {Platform.OS === 'ios' && refreshing && (
        <View style={styles.customRefreshContainer}>
          <View style={styles.customRefreshSpinner}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        </View>
      )}

      <View style={styles.header}>
        <Text style={styles.title}>My List</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleSwitchProfile}>
          <Ionicons name="people-outline" size={24} color={COLORS.text} />
          <Text style={styles.logoutText}>Switch Profile</Text>
        </TouchableOpacity>
      </View>

      {isError ? (
        <View style={styles.emptyContainer}>
          <Text style={{color: COLORS.primary, fontSize: 16, textAlign: 'center', padding: 20, fontWeight: 'bold'}}>
            Connection Error: {error?.message}
          </Text>
        </View>
      ) : (
        <FlatList
          data={movies}
          numColumns={2}
          keyExtractor={(item) => item.id.toString()}
          alwaysBounceVertical={true} 
          contentContainerStyle={[styles.listContainer, { flexGrow: 1 }]} 
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh} 
              tintColor="transparent"
              colors={Platform.OS === 'android' ? [COLORS.primary] : [COLORS.transparent]}
              progressBackgroundColor={Platform.OS === 'android' ? COLORS.surface : undefined}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              {isLoading && !refreshing ? (
                <>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                  <Text style={{color: COLORS.textSecondary, marginTop: 10}}>Loading list...</Text>
                </>
              ) : (
                <Text style={styles.text}>No movies in your list yet.</Text>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.cardWrapper}
              onPress={() => navigation.navigate('Detail', { media: item })}
            >
              <Image 
                source={{ uri: item.backdrop_path || item.poster_path }} 
                style={styles.cardImage} 
              />
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.title}
              </Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    marginBottom: 20,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: 'bold',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutText: {
    color: COLORS.text,
    fontSize: 14,
    marginLeft: 5,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  cardWrapper: {
    width: CARD_WIDTH,
    marginBottom: 20,
    marginRight: 10,
  },
  cardImage: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 4,
    marginBottom: 8,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '500',
  }
});

export default MyListScreen;