import { useQuery } from '@tanstack/react-query';
import { getTrendingVideos, getActionVideos, getComedyVideos, getVideosByGenre, searchVideos } from '../api/kinocheckApi';

export const useTrendingVideos = () => {
  return useQuery({
    queryKey: ['trendingVideos'],
    queryFn: getTrendingVideos,
  });
};

export const useComedyVideos = () => {
  return useQuery({
    queryKey: ['comedyVideos'],
    queryFn: getComedyVideos,
  });
};

export const useActionVideos = () => {
  return useQuery({
    queryKey: ['actionVideos'],
    queryFn: getActionVideos,
  });
};

export const useVideosByGenre = (genre: string) => {
  return useQuery({
    queryKey: ['videosByGenre', genre],
    queryFn: () => getVideosByGenre(genre),
    enabled: !!genre,
  });
};

export const useSearchVideos = (query: string) => {
  return useQuery({
    queryKey: ['searchVideos', query],
    queryFn: () => searchVideos(query),
    enabled: !!query,
  });
};