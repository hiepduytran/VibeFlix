import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import MediaCard from './MediaCard';
import { COLORS } from '../theme';
import { Media } from '../types';

interface MediaRowProps {
  title: string;
  data: Media[];
}

const MediaRow = ({ title, data }: MediaRowProps) => {
  if (!data || data.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <MediaCard item={item} />
        )}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 35, // Tăng khoảng cách giữa các hàng phim (block) để thoáng hơn
  },
  title: {
    color: COLORS.text,
    fontSize: 20, // Làm to tiêu đề block lên một chút
    fontWeight: 'bold',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  listContainer: {
    paddingHorizontal: 16,
  }
});

export default MediaRow;