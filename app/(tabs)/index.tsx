import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, Alert } from 'react-native'; // Added Alert
import { format } from 'date-fns';
import { router, useFocusEffect } from 'expo-router'; // Added useFocusEffect

import { ThemedText } from '@/components/ThemedText'; // Keep for now
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useRecording } from '@/lib/hooks/useRecording';
import { AudioWaveform } from '@/components/audio/AudioWaveform';
import { SaveButton } from '@/components/audio/SaveButton'; // Already uses Catalyst Button internally
import { Button } from '@/components/catalyst/Button'; // Import Catalyst Button
import { Heading } from '@/components/catalyst/Heading'; // Import Heading
import { Text as CatalystText } from '@/components/catalyst/Text'; // Import Catalyst Text

export default function RecordScreen() {
  const {
    isRecording,
    recordingDuration,
    recordingUri,
    isPlaying,
    audioLevel,
    startRecording,
    stopRecording,
    playRecording,
    stopPlaying,
    saveRecording,
    discardRecording,
  } = useRecording();
  
  const [isSaving, setIsSaving] = useState(false);
  
  // Reset isSaving state when the screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // Reset saving state when screen is focused
      setIsSaving(false);
      
      return () => {
        // Cleanup function when screen loses focus
      };
    }, [])
  );
  
  // Additional cleanup effect when component unmounts
  useEffect(() => {
    return () => {
      // Reset saving state when component unmounts
      setIsSaving(false);
    };
  }, []);
  
  const primaryColor = useThemeColor({ light: '#007AFF', dark: '#0A84FF' }, 'tint');
  const dangerColor = '#FF3B30';
  
  // Format recording duration as mm:ss
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  
  const handleRecordPress = async () => {
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };
  
  const handlePlayPress = async () => {
    if (isPlaying) {
      await stopPlaying();
    } else {
      await playRecording();
    }
  };
  
  const handleSavePress = async () => {
    try {
      setIsSaving(true);
      const result = await saveRecording();
      // Navigate to the Mind Post detail page
      router.push(`/brain-dump/${result.id}`);
    } catch (error: any) { // Added type annotation
      console.error('Error saving recording:', error);
      // Display the error message from the hook/API call
      Alert.alert(
        "Error Saving Recording",
        error.message || "An unknown error occurred while saving." // Use the error message directly
      );
      setIsSaving(false); // Ensure loading state is reset on error
    }
    // No need to reset isSaving here as the component will unmount
    // or lose focus when navigating, triggering our cleanup
  };
  
  const handleDiscardPress = async () => {
    await discardRecording();
  };
  
  return (
    <ThemedView style={styles.container}>
      {/* Use Catalyst Heading and Text */}
      <View style={styles.header}>
        <Heading>Record</Heading>
        <CatalystText className="mt-1"> {/* Use Catalyst Text and add margin */}
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </CatalystText>
      </View>

      <View style={styles.recordingContainer}>
        <View style={styles.contentContainer}>
          <View style={[
            styles.waveformPlaceholder,
            { height: isRecording ? 116 : 0 } // Dynamic height
          ]}>
            <AudioWaveform 
              isRecording={isRecording} 
              primaryColor={primaryColor}
              audioLevel={audioLevel}
            />
          </View>
        </View>
        
        <View style={styles.recordingStatusContainer}>
          {/* Replace ThemedText with CatalystText */}
          {isRecording ? (
            <CatalystText className="text-lg font-semibold mb-1 text-red-600 dark:text-red-500">
              Recording
            </CatalystText>
          ) : recordingUri ? (
            <CatalystText className="text-lg font-semibold mb-1 text-zinc-900 dark:text-white">
              {isPlaying ? 'Playing' : 'Ready to save'}
            </CatalystText>
          ) : (
            <CatalystText className="text-lg text-center mb-1"> {/* Default CatalystText color */}
              Tap the microphone to start recording
            </CatalystText>
          )}
          {(isRecording || recordingUri) && (
            // Use CatalystText but override size/weight significantly for duration
            <CatalystText className="text-5xl font-bold text-zinc-900 dark:text-white text-center" 
                         style={{ marginBottom: 10, height: 60 }}>
              {formatDuration(recordingDuration)}
            </CatalystText>
          )}
        </View>

        {/* Replace Record TouchableOpacity with Catalyst Button */}
        <Button
          variant="solid"
          color={isRecording ? 'red' : 'blue'} // Use Catalyst colors
          onPress={handleRecordPress}
          disabled={isSaving}
          className="w-20 h-20 rounded-full items-center justify-center mb-10" // Increased vertical spacing
        >
          <IconSymbol
            size={32}
            name={isRecording ? 'stop.fill' : 'mic.fill'}
            color="#fff"
          />
        </Button>

        {recordingUri && !isRecording && (
          <View style={styles.actionsContainer}>
            <View style={styles.actionButtons}>
              {/* Replace Play TouchableOpacity with Catalyst Button */}
              <Button
                variant="solid"
                color="blue"
                onPress={handlePlayPress}
                disabled={isSaving}
                className="w-[60px] h-[60px] rounded-full items-center justify-center mx-5" // Increased size and spacing
              >
                <IconSymbol
                  size={24}
                  name={isPlaying ? 'pause.fill' : 'play.fill'}
                  color="#fff"
                />
              </Button>

              {/* Replace Discard TouchableOpacity with Catalyst Button */}
              <Button
                variant="solid"
                color="red"
                onPress={handleDiscardPress}
                disabled={isSaving}
                className="w-[60px] h-[60px] rounded-full items-center justify-center mx-5" // Increased size and spacing
              >
                <IconSymbol size={24} name="trash.fill" color="#fff" />
              </Button>
            </View>

            <View style={styles.saveButtonContainer}>
              <Button
                variant="solid"
                color="green"
                onPress={handleSavePress}
                disabled={isSaving}
                className="px-8 py-3 rounded-full"
              >
                {isSaving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  "Submit and Transcribe"
                )}
              </Button>
            </View>
          </View>
        )}
      </View>

      {/* Use Catalyst Heading and Text for Info section */}
      <View style={styles.infoContainer}>
        <Heading className="text-lg mb-2">What is a Mind Post?</Heading>
        <CatalystText className="mb-2">
          A Mind Post is a quick recording of your thoughts, ideas, or reminders. Just tap the
          microphone button and start speaking. Your recording will be transcribed automatically.
        </CatalystText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 44, // Keep safe area padding
  },
  header: {
    marginBottom: 32,
    // paddingTop: 44, // Moved to container
  },
  // Removed dateText style (handled by CatalystText)
  recordingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    width: '100%',
  },
  contentContainer: {
    width: '100%',
    position: 'relative',
  },
  waveformPlaceholder: {
    width: '100%',
    marginBottom: 16,
  },
  recordingStatusContainer: {
    alignItems: 'center',
    marginBottom: 24,
    minHeight: 88, // Keep minHeight for layout stability
  },
  // Removed recordingText, instructionText, durationText styles
  // Removed recordButton style (handled by Button className)
  actionsContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30, // Increased spacing between action buttons and save button
  },
  saveButtonContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10, // Additional spacing
  },
  // Removed actionButton style (handled by Button className)
  // Removed saveButton, saveButtonText styles (handled by SaveButton internally)
  infoContainer: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0', // Keep border for now, or use Catalyst border classes
    // Example: border border-zinc-950/10 dark:border-white/10
  },
  // Removed infoTitle, infoText styles (handled by Heading/CatalystText)
});
