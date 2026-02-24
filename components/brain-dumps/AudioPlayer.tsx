import React, { useState, useEffect, useRef } from 'react';
import { View, ActivityIndicator, Platform, Alert, Linking } from 'react-native';
import { Audio, AVPlaybackStatus } from 'expo-av';
import Slider from '@react-native-community/slider';
import * as FileSystem from 'expo-file-system';

import { IconSymbol } from '@/components/ui/IconSymbol';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Button } from '@/components/catalyst/Button'; // Import Catalyst Button
import { Text } from '@/components/catalyst/Text'; // Import Catalyst Text

interface AudioPlayerProps {
  uri: string;
}

export function AudioPlayer({ uri }: AudioPlayerProps) {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioFormat, setAudioFormat] = useState<string | null>(null);
  const [localUri, setLocalUri] = useState<string | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const mounted = useRef(true);

  const primaryColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'icon'); // Use icon color for secondary text
  const destructiveColor = useThemeColor({}, 'destructive');

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const detectAudioFormat = (uri: string): string => {
    if (!uri) return 'unknown';
    const lowerCaseUri = uri.toLowerCase();
    const isLocalFile = lowerCaseUri.startsWith('file:///');
    if (lowerCaseUri.endsWith('.mp3')) return 'mp3';
    if (lowerCaseUri.endsWith('.wav')) return 'wav';
    if (lowerCaseUri.endsWith('.m4a')) return 'm4a';
    if (lowerCaseUri.endsWith('.aac')) return 'aac';
    if (lowerCaseUri.endsWith('.webm')) return 'webm';
    if (lowerCaseUri.endsWith('.ogg')) return 'ogg';
    if (lowerCaseUri.endsWith('.mp4')) return 'mp4';
    const extensionMatch = lowerCaseUri.match(/\.(mp3|wav|m4a|aac|webm|ogg|mp4)[?#]/i);
    if (extensionMatch) return extensionMatch[1];
    if (lowerCaseUri.includes('audio/webm')) return 'webm';
    if (lowerCaseUri.includes('audio/mp3')) return 'mp3';
    if (lowerCaseUri.includes('audio/mpeg')) return 'mp3';
    if (lowerCaseUri.includes('audio/m4a')) return 'm4a';
    if (lowerCaseUri.includes('audio/mp4')) return 'm4a';
    if (lowerCaseUri.includes('audio/aac')) return 'aac';
    if (lowerCaseUri.includes('audio/ogg')) return 'ogg';
    if (lowerCaseUri.includes('.googleusercontent.com')) {
      if (lowerCaseUri.includes('content-type=audio/')) {
        const match = lowerCaseUri.match(/content-type=audio\/([^&]+)/);
        if (match && match[1]) return match[1];
      }
      const fileMatch = lowerCaseUri.match(/\/([^\/]+\.(mp3|wav|m4a|aac|webm|ogg))[\?&]/i);
      if (fileMatch && fileMatch[2]) return fileMatch[2];
    }
    if (lowerCaseUri.includes('.s3.amazonaws.com/')) {
      const fileMatch = lowerCaseUri.match(/\/([^\/]+\.(mp3|wav|m4a|aac|webm|ogg))[\?&]?/i);
      if (fileMatch && fileMatch[2]) return fileMatch[2];
    }
    if (lowerCaseUri.includes('blob:') || lowerCaseUri.includes('/api/recordings/')) {
      return 'browser-recording';
    }
    if (isLocalFile) {
      const filename = lowerCaseUri.split('/').pop() || '';
      if (filename.includes('temp_audio_')) {
        const extMatch = filename.match(/temp_audio_\d+\.(.+)$/);
        if (extMatch && extMatch[1]) return extMatch[1];
        return 'm4a';
      }
    }
    return 'unknown';
  };

  const downloadAudioToLocalStorage = async (remoteUri: string, format: string): Promise<string | null> => {
    try {
      if (remoteUri.startsWith('file:///')) {
        console.log('URI is already a local file, skipping download');
        return remoteUri;
      }
      const fileExtension = format !== 'unknown' && format !== 'browser-recording' ? format : 'mp3';
      const localUri = `${FileSystem.documentDirectory}temp_audio_${Date.now()}.${fileExtension}`;
      console.log(`Downloading audio file from ${remoteUri} to ${localUri}`);
      const downloadResult = await FileSystem.downloadAsync(remoteUri, localUri, { md5: false, cache: true });
      if (downloadResult.status === 200) {
        console.log('Successfully downloaded audio file locally');
        return localUri;
      } else {
        console.error('Failed to download audio file:', downloadResult);
        return null;
      }
    } catch (error) {
      console.error('Error downloading audio file:', error);
      return null;
    }
  };

  const loadSound = async () => {
    if (sound) return;
    setIsLoading(true);
    setError(null);
    setLoadingProgress(0);
    try {
      if (!uri) throw new Error('No audio URL provided');
      const format = detectAudioFormat(uri);
      setAudioFormat(format);
      console.log('Detected audio format:', format);
      const initialStatus = { shouldPlay: true, progressUpdateIntervalMillis: 300, volume: 1.0 };
      let sourceUri = uri;
      if (format === 'unknown' || format === 'browser-recording' || format === 'webm' || format === 'ogg') {
        setLoadingProgress(0.2);
        const downloadedUri = await downloadAudioToLocalStorage(uri, format);
        if (downloadedUri && mounted.current) {
          sourceUri = downloadedUri;
          setLocalUri(downloadedUri);
          console.log('Using downloaded local audio file:', downloadedUri);
        }
        if (format === 'browser-recording' || format === 'unknown') {
          setAudioFormat(format === 'browser-recording' ? 'Web Recording' : format);
        }
      }
      if (!mounted.current) return;
      setLoadingProgress(0.5);
      const { sound: newSound } = await Audio.Sound.createAsync({ uri: sourceUri }, initialStatus, onPlaybackStatusUpdate);
      if (!mounted.current) { newSound.unloadAsync(); return; }
      setSound(newSound);
      setIsPlaying(true);
      setLoadingProgress(0.8);
      const status = await newSound.getStatusAsync();
      if (status.isLoaded && mounted.current) {
        setDuration(status.durationMillis ? status.durationMillis / 1000 : 0);
        setLoadingProgress(1);
      }
    } catch (error) {
      console.error('Error loading sound:', error);
      if (!mounted.current) return;
      const format = audioFormat || detectAudioFormat(uri);
      if (format === 'webm' && Platform.OS === 'ios') {
        setError(`This audio format (${format}) is not fully supported on iOS. Please try on Android or use a different format.`);
      } else if (format === 'unknown' || format === 'browser-recording') {
        setError(`This audio format may not be supported on your device. Try opening it in a browser instead.`);
      } else if (error instanceof Error && error.message.includes('AVFoundationErrorDomain')) {
        setError(`Audio playback error: Format not supported by your device (${format})`);
      } else {
        setError(`Failed to load audio: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    } finally {
      if (mounted.current) setIsLoading(false);
    }
  };

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) {
      if (status.error) { console.error('Playback error:', status.error); setError(`Playback error: ${status.error}`); }
      return;
    }
    if (!mounted.current) return;
    setPosition(status.positionMillis / 1000);
    setIsPlaying(status.isPlaying);
    if (status.durationMillis && (duration === 0 || Math.abs(duration - status.durationMillis / 1000) > 1)) {
      setDuration(status.durationMillis / 1000);
    }
    if (status.didJustFinish) {
      setIsPlaying(false);
      sound?.setPositionAsync(0);
    }
  };

  const handlePlayPause = async () => {
    try {
      if (!sound) { await loadSound(); return; }
      if (isPlaying) { await sound.pauseAsync(); } else { await sound.playAsync(); }
    } catch (error) {
      console.error('Error playing/pausing:', error);
      setError(`Failed to play/pause audio: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleSeek = async (value: number) => {
    if (!sound) return;
    try { await sound.setPositionAsync(value * 1000); } catch (error) { console.error('Error seeking:', error); setError('Failed to seek'); }
  };

  const handleRetry = () => {
    setError(null);
    if (sound) { sound.unloadAsync(); setSound(null); }
    setIsPlaying(false); setPosition(0); setDuration(0); setLoadingProgress(0);
    loadSound();
  };

  const showFormatOptions = () => {
    const format = audioFormat || detectAudioFormat(uri);
    Alert.alert('Audio Format Options', `This audio file is in ${format.toUpperCase()} format which may have limited compatibility on your device.`,
      [{ text: 'Open in Browser', onPress: () => Linking.openURL(uri) }, { text: 'Cancel', style: 'cancel' }]
    );
  };

  useEffect(() => {
    async function setupAudio() {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false, staysActiveInBackground: true, playsInSilentModeIOS: true,
          shouldDuckAndroid: true, playThroughEarpieceAndroid: false,
          interruptionModeIOS: 1, interruptionModeAndroid: 1,
        });
      } catch (err) { console.error("Failed to set audio mode", err); }
    }
    setupAudio();
    return () => {
      mounted.current = false;
      if (sound) sound.unloadAsync();
      if (localUri && localUri !== uri) FileSystem.deleteAsync(localUri, { idempotent: true }).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (sound) {
      sound.unloadAsync(); setSound(null); setIsPlaying(false); setPosition(0); setDuration(0);
      setError(null); setAudioFormat(null); setLoadingProgress(0);
      if (localUri && localUri !== uri) { FileSystem.deleteAsync(localUri, { idempotent: true }).catch(() => {}); setLocalUri(null); }
    }
  }, [uri]);

  if (isLoading) {
    return (
      <View className="p-4 items-center justify-center">
        <ActivityIndicator size="large" color={primaryColor} />
        <Text className="mt-2 text-center text-sm" style={{ color: secondaryTextColor }}>
          Loading audio{loadingProgress > 0 ? ` (${Math.round(loadingProgress * 100)}%)` : '...'}
        </Text>
        {audioFormat && (
          <Text className="mt-1 text-center text-xs" style={{ color: secondaryTextColor }}>
            Format: {audioFormat === 'browser-recording' ? 'Web Recording' : audioFormat?.toUpperCase()}
          </Text>
        )}
      </View>
    );
  }

  if (error) {
    return (
      <View className="p-4 items-center">
        <Text className="text-center mb-4" style={{ color: destructiveColor }}>{error}</Text>
        <View className="flex-row justify-center items-center space-x-3">
          <Button color="blue" onPress={handleRetry}>
            Try Again
          </Button>
          <Button variant="outline" onPress={showFormatOptions}>
            More Options
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View className="p-4">
      {/* Play/Pause Button */}
      <Button
        color="blue" // Use primary color
        onPress={handlePlayPause}
        className="w-12 h-12 rounded-full items-center justify-center self-center mb-2" // Circular button
      >
        <IconSymbol
          size={24}
          name={isPlaying ? 'pause.fill' : 'play.fill'}
          color="white" // White icon on colored button
        />
      </Button>

      {/* Audio format indicator */}
      {audioFormat && (
        <Text className="text-xs text-center mb-3" style={{ color: secondaryTextColor }}>
          {audioFormat === 'browser-recording' ? 'Web Recording' : audioFormat.toUpperCase()}
          {localUri && localUri !== uri ? ' (local)' : ''}
        </Text>
      )}

      {/* Time and Slider */}
      <View className="flex-row items-center">
        <Text className="text-xs w-11 text-center" style={{ color: secondaryTextColor }}>{formatTime(position)}</Text>
        <Slider
          style={{ flex: 1, marginHorizontal: 8 }} // Use style for flex
          minimumValue={0}
          maximumValue={duration || 1}
          value={position}
          onSlidingComplete={handleSeek} // Use onSlidingComplete for performance
          minimumTrackTintColor={primaryColor}
          maximumTrackTintColor={secondaryTextColor} // Use secondary text color for max track
          thumbTintColor={primaryColor}
        />
        <Text className="text-xs w-11 text-center" style={{ color: secondaryTextColor }}>{formatTime(duration)}</Text>
      </View>
    </View>
  );
}
