import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, ActivityIndicator, useWindowDimensions } from 'react-native';
import YoutubePlayer, { YoutubeIframeRef } from 'react-native-youtube-iframe';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useUpdateContinueWatching, useRemoveContinueWatching } from '../hooks/useContinueWatching';
import { COLORS } from '../theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Player'>;

const PlayerScreen = ({ route }: Props) => {
  const navigation = useNavigation();
  const { videoId, media, startSeconds = 0 } = route.params; 
  const { width, height } = useWindowDimensions();
  
  const [isReady, setIsReady] = useState(false);
  const playerRef = useRef<YoutubeIframeRef>(null);

  const { mutate: updateWatching } = useUpdateContinueWatching();
  const { mutate: removeWatching } = useRemoveContinueWatching();

  useEffect(() => {
    async function lockOrientation() {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    }
    lockOrientation();

    return () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, []);

  const saveProgressAndClose = async () => {
    try {
      if (media && playerRef.current) {
        const currentTime = await playerRef.current.getCurrentTime();
        const duration = await playerRef.current.getDuration();
        
        if (currentTime > 0 && duration > 0) {
          if (duration - currentTime < 10) {
            removeWatching(media.id);
          } else {
            updateWatching({ media, progress: currentTime, duration });
          }
        }
      }
    } catch (e) {
      console.log('Error saving progress', e);
    }
  };

  const handleClose = async () => {
    await saveProgressAndClose();
    await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    navigation.goBack();
  };

  const onStateChange = useCallback((state: string) => {
    if (state === 'ended') {
      if (media) removeWatching(media.id);
      handleClose();
    }
  }, [media]);

  const handleReady = () => {
    setIsReady(true);
    if (startSeconds > 0) {
      playerRef.current?.seekTo(Math.floor(startSeconds), true);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      {!isReady && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      <View style={styles.videoWrapper}>
        <YoutubePlayer
          ref={playerRef}
          height={height}
          width={width}
          videoId={videoId}
          onChangeState={onStateChange}
          onReady={handleReady}
          initialPlayerParams={{
            controls: 1, 
            modestbranding: 1, 
            rel: 0, 
            iv_load_policy: 3, 
          }}
        />
      </View>

      <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
        <Ionicons name="close" size={32} color={COLORS.text} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  videoWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    zIndex: 10,
    backgroundColor: COLORS.overlayDark,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
  }
});

export default PlayerScreen;