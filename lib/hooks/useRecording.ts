import { useState, useEffect } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { useBrainDumpsStore } from '../store/brain-dumps-store';

interface RecordingState {
  isRecording: boolean;
  recordingDuration: number;
  recordingUri: string | null;
  sound: Audio.Sound | null;
  isPlaying: boolean;
  audioLevel: number;
}

export const useRecording = () => {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [state, setState] = useState<RecordingState>({
    isRecording: false,
    recordingDuration: 0,
    recordingUri: null,
    sound: null,
    isPlaying: false,
    audioLevel: 0,
  });
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
  const createBrainDump = useBrainDumpsStore((state) => state.createBrainDump);

  // Clean up resources when component unmounts
  useEffect(() => {
    return () => {
      if (timer) clearInterval(timer);
      if (recording) recording.stopAndUnloadAsync();
      if (state.sound) state.sound.unloadAsync();
    };
  }, [recording, state.sound, timer]);

  // Request permissions for recording
  const requestPermissions = async (): Promise<boolean> => {
    try {
      const { granted } = await Audio.requestPermissionsAsync();
      
      if (granted) {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: false,
        });
      }
      
      return granted;
    } catch (error) {
      console.error('Error requesting audio recording permissions:', error);
      return false;
    }
  };

  // Start recording
  const startRecording = async (): Promise<void> => {
    try {
      const hasPermission = await requestPermissions();
      
      if (!hasPermission) {
        throw new Error('Permission to record audio was denied');
      }
      
      // Create new recording
      const { recording: newRecording } = await Audio.Recording.createAsync({
        ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
        isMeteringEnabled: true,
      });

      // Monitor audio levels
      newRecording.setProgressUpdateInterval(100); // Update every 100ms
      newRecording.setOnRecordingStatusUpdate((status) => {
        if (status.isRecording && typeof status.metering === 'number') {
          // Convert dB to a normalized value between 0 and 1
          // metering is in dB, typically between -160 and 0
          const normalizedLevel = Math.pow(10, status.metering / 20); // Convert dB to linear
          setState(prev => ({
            ...prev,
            audioLevel: normalizedLevel,
          }));
        }
      });
      
      setRecording(newRecording);
      
      // Start timer for recording duration
      const newTimer = setInterval(() => {
        setState((prev) => ({
          ...prev,
          recordingDuration: prev.recordingDuration + 1,
        }));
      }, 1000);
      
      setTimer(newTimer);
      
      setState((prev) => ({
        ...prev,
        isRecording: true,
        recordingDuration: 0,
      }));
    } catch (error) {
      console.error('Error starting recording:', error);
      throw error;
    }
  };

  // Stop recording
  const stopRecording = async (): Promise<string | null> => {
    try {
      if (!recording) {
        return null;
      }
      
      // Stop recording
      await recording.stopAndUnloadAsync();
      
      // Stop timer
      if (timer) {
        clearInterval(timer);
        setTimer(null);
      }
      
      // Get recording URI
      const uri = recording.getURI();
      
      if (!uri) {
        throw new Error('Failed to get recording URI');
      }
      
      setRecording(null);
      setState((prev) => ({
        ...prev,
        isRecording: false,
        recordingUri: uri,
      }));
      
      return uri;
    } catch (error) {
      console.error('Error stopping recording:', error);
      throw error;
    }
  };

  // Play recorded audio
  const playRecording = async (): Promise<void> => {
    try {
      if (!state.recordingUri) {
        throw new Error('No recording to play');
      }

      // Set audio mode for playback
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: false,
      });
      
      // If sound is already loaded, play it
      if (state.sound) {
        await state.sound.playFromPositionAsync(0);
      } else {
        // Load and play sound
        const { sound } = await Audio.Sound.createAsync(
          { uri: state.recordingUri },
          { 
            shouldPlay: true,
            volume: 1.0,
            rate: 1.0,
            shouldCorrectPitch: true,
            progressUpdateIntervalMillis: 100,
          },
          null,
          true // Download first
        );
        
        // Set up sound finished callback
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            setState((prev) => ({
              ...prev,
              isPlaying: false,
            }));
          }
        });
        
        setState((prev) => ({
          ...prev,
          sound,
          isPlaying: true,
        }));
      }
    } catch (error) {
      console.error('Error playing recording:', error);
      throw error;
    }
  };

  // Stop playing
  const stopPlaying = async (): Promise<void> => {
    try {
      if (state.sound) {
        await state.sound.stopAsync();
        await state.sound.unloadAsync();

        // Reset audio mode to prepare for recording
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: false,
        });

        setState((prev) => ({
          ...prev,
          isPlaying: false,
          sound: null,
        }));
      }
    } catch (error) {
      console.error('Error stopping playback:', error);
      throw error;
    }
  };

  // Save recording to server
  const saveRecording = async () => {
    try {
      if (!state.recordingUri) {
        throw new Error('No recording to save');
      }
      
      // Get file info
      const fileInfo = await FileSystem.getInfoAsync(state.recordingUri);
      
      if (!fileInfo.exists) {
        throw new Error('Recording file does not exist');
      }
      
      // Create file object for upload
      const audioFile = {
        uri: state.recordingUri,
        type: 'audio/m4a',
        name: 'recording.m4a',
      };
      
      // Upload to server and get the result
      const result = await createBrainDump(audioFile);
      
      // Reset recording state
      setState((prev) => ({
        ...prev,
        recordingUri: null,
        sound: null,
      }));

      return result;
    } catch (error) {
      console.error('Error saving recording:', error);
      throw error;
    }
  };

  // Discard recording
  const discardRecording = async (): Promise<void> => {
    try {
      if (state.recordingUri) {
        // Delete file
        await FileSystem.deleteAsync(state.recordingUri);
      }
      
      if (state.sound) {
        await state.sound.unloadAsync();
      }
      
      // Reset recording state
      setState({
        isRecording: false,
        recordingDuration: 0,
        recordingUri: null,
        sound: null,
        isPlaying: false,
        audioLevel: 0,
      });
    } catch (error) {
      console.error('Error discarding recording:', error);
      throw error;
    }
  };

  return {
    ...state,
    startRecording,
    stopRecording,
    playRecording,
    stopPlaying,
    saveRecording,
    discardRecording,
  };
};
