import axios from 'axios';
import { Media } from '../types';

const BASE_URL = 'https://api.kinocheck.com';

const kinoClient = axios.create({
  baseURL: BASE_URL,
});

// Hàm map dữ liệu của KinoCheck về format chuẩn chung của App
const mapKinoCheckToAppFormat = (dataObj: Record<string, any>): Media[] => {
  // Lấy các keys là số (loại bỏ key _metadata)
  const items = Object.values(dataObj).filter((val: any) => val && val.id && val.youtube_video_id);
  
  return items.map((item: any) => ({
    id: item.youtube_video_id, // ID để truyền cho YoutubePlayer
    kinocheck_id: item.id,
    title: item.title,
    poster_path: item.youtube_thumbnail,
    backdrop_path: item.youtube_thumbnail,
    overview: `Watch the official trailer for ${item.title}.`,
    channel: 'KinoCheck',
    genres: item.genres || ['Movie'],
    vote_average: null,
  }));
};

export const getTrendingVideos = async (): Promise<Media[]> => {
  try {
    const res = await kinoClient.get('/trailers/trending', { params: { language: 'en' } });
    return mapKinoCheckToAppFormat(res.data);
  } catch (error) {
    if (error instanceof Error) console.error('KinoCheck Trending Error:', error.message);
    return [];
  }
};

export const getActionVideos = async (): Promise<Media[]> => {
  try {
    const res = await kinoClient.get('/trailers', { params: { genres: 'Action', language: 'en' } });
    return mapKinoCheckToAppFormat(res.data);
  } catch (error) {
    if (error instanceof Error) console.error('KinoCheck Action Error:', error.message);
    return [];
  }
};

export const getComedyVideos = async (): Promise<Media[]> => {
  try {
    const res = await kinoClient.get('/trailers', { params: { genres: 'Comedy', language: 'en' } });
    return mapKinoCheckToAppFormat(res.data);
  } catch (error) {
    if (error instanceof Error) console.error('KinoCheck Comedy Error:', error.message);
    return [];
  }
};

export const getVideosByGenre = async (genre: string): Promise<Media[]> => {
  try {
    const res = await kinoClient.get('/trailers', { params: { genres: genre, language: 'en' } });
    return mapKinoCheckToAppFormat(res.data);
  } catch (error) {
    if (error instanceof Error) console.error(`KinoCheck Genre (${genre}) Error:`, error.message);
    return [];
  }
};

export const searchVideos = async (query: string): Promise<Media[]> => {
  if (!query) return [];
  try {
    // KinoCheck không có API search trực tiếp, nên ta lấy 100 trailer mới nhất và filter theo tên
    const res = await kinoClient.get('/trailers/latest', { params: { limit: 100, language: 'en' } });
    const allVideos = mapKinoCheckToAppFormat(res.data);
    
    return allVideos.filter(video => 
      video.title.toLowerCase().includes(query.toLowerCase())
    );
  } catch (error) {
    if (error instanceof Error) console.error('KinoCheck Search Error:', error.message);
    return [];
  }
};

export default kinoClient;