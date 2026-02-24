import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView, // Added
  Platform, // Added
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/IconSymbol';
import { useBrainDumpsStore } from '@/lib/store/brain-dumps-store';
import { AudioPlayer } from '@/components/brain-dumps/AudioPlayer';
import { TranscriptionEditor } from '@/components/brain-dumps/TranscriptionEditor';
import { CreatePostSheet } from '@/components/posts/CreatePostSheet';
import {
  Dropdown,
  DropdownButton,
  DropdownItem,
  DropdownMenu,
} from '@/components/catalyst/Dropdown'; // Import Dropdown components
import { Button } from '@/components/catalyst/Button';
import { Text } from '@/components/catalyst/Text'; // Keep Text import
import { useThemeColor } from '@/hooks/useThemeColor'; // Re-import useThemeColor

// Define the possible length types
type PostLengthType = 'short' | 'medium' | 'long';

export default function BrainDumpDetailScreen() {
  const { uuid } = useLocalSearchParams();
  const router = useRouter();

  const { currentBrainDump, error, isLoading, fetchBrainDump, deleteBrainDump } = useBrainDumpsStore();

  const [isDeleting, setIsDeleting] = useState(false);
  const [isCreatePostVisible, setIsCreatePostVisible] = useState(false);
  const [selectedLengthType, setSelectedLengthType] = useState<PostLengthType>('short'); // Default to short

  // Get theme colors
  const primaryColor = useThemeColor({ light: '#007AFF', dark: '#0A84FF' }, 'tint');
  const destructiveColor = useThemeColor({ light: '#FF3B30', dark: '#FF453A' }, 'destructive');
  const textColor = useThemeColor({ light: '#000', dark: '#FFF' }, 'text');
  const secondaryTextColor = useThemeColor({}, 'icon'); // Use 'icon' color for secondary text
  const backgroundColor = useThemeColor({}, 'background'); // Use standard background
  const cardBackgroundColor = useThemeColor({}, 'cardBackground'); // Use correct name 'cardBackground'
  // Removed subtleBackgroundColor, will use backgroundColor directly
  const borderColor = useThemeColor({}, 'border');

  useEffect(() => {
    if (uuid) {
      fetchBrainDump(uuid as string);
    }
  }, [uuid, fetchBrainDump]);

  const handleClose = () => {
    router.back();
  };

  // Updated handler to accept length type
  const handleCreatePost = (lengthType: PostLengthType) => {
    setSelectedLengthType(lengthType);
    setIsCreatePostVisible(true);
  };

  const handleCloseCreatePost = () => {
    setIsCreatePostVisible(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Brain Dump',
      'Are you sure you want to delete this brain dump? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await deleteBrainDump(uuid as string);
              router.back();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete brain dump');
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  // Error State
  if (error) {
    return (
      <SafeAreaView className="flex-1" style={{ backgroundColor }}>
        <View className="flex-row justify-between items-center px-4 py-2 border-b" style={{ borderColor }}>
          <Button variant="plain" onPress={handleClose}>
            <IconSymbol size={28} name="xmark" color={textColor} />
          </Button>
        </View>
        <View className="flex-1 justify-center items-center p-8">
          <IconSymbol size={48} name="exclamationmark.triangle" color={destructiveColor} style={{ marginBottom: 16 }} />
          <Text className="text-center text-lg mb-6" style={{ color: textColor }}>{error}</Text>
          <Button color="dark/zinc" onPress={() => fetchBrainDump(uuid as string)}>
            Retry
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  // Loading State
  if (isLoading || !currentBrainDump) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center" style={{ backgroundColor }}>
        <ActivityIndicator size="large" color={primaryColor} />
      </SafeAreaView>
    );
  }

  // Main Content
  return (
    // Use a slightly off-white/black background for the page
    <SafeAreaView className="flex-1 bg-zinc-50 dark:bg-black"> 
      {/* Header - Keep background white/dark */}
      <View className="flex-row justify-between items-center px-4 py-2 border-b bg-white dark:bg-zinc-900" style={{ borderColor }}>
        <Button variant="plain" onPress={handleClose}>
          <IconSymbol size={28} name="xmark" color={textColor} />
        </Button>

        <View className="flex-row items-center space-x-2">
          {/* Replace Button with Dropdown */}
          <Dropdown>
            <DropdownButton color="blue">
              <View className="flex-row items-center justify-center">
              <IconSymbol size={20} name="wand.and.stars" color="white" style={{ marginRight: 2 }} />
              <Text style={{ color: 'white', fontWeight: 'bold', marginRight: 2, marginLeft: 2 }}>Generate Post</Text>
              <IconSymbol size={16} name="chevron.down" color="white" style={{ marginLeft: 2, opacity: 0.7 }} />
              </View>
            </DropdownButton>
            {/* Remove anchor prop */}
            <DropdownMenu>
              <DropdownItem onPress={() => handleCreatePost('short')}>
                {/* Remove DropdownLabel wrapper */}
                <Text className="text-sm text-zinc-900 dark:text-white">Short Post</Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400">25-280 chars</Text>
              </DropdownItem>
              <DropdownItem onPress={() => handleCreatePost('medium')}>
                {/* Remove DropdownLabel wrapper */}
                <Text className="text-sm text-zinc-900 dark:text-white">Medium Post</Text>
                 <Text className="text-xs text-zinc-500 dark:text-zinc-400">25 - Transcript Length</Text>
             </DropdownItem>
              <DropdownItem onPress={() => handleCreatePost('long')}>
                 {/* Remove DropdownLabel wrapper */}
                <Text className="text-sm text-zinc-900 dark:text-white">Long Post</Text>
                 <Text className="text-xs text-zinc-500 dark:text-zinc-400">25 - 2x Transcript Length</Text>
             </DropdownItem>
            </DropdownMenu>
          </Dropdown>

          <Button variant="plain" onPress={handleDelete} disabled={isDeleting}>
            {isDeleting ? (
              <ActivityIndicator size="small" color={destructiveColor} />
            ) : (
              <IconSymbol size={24} name="trash" color={destructiveColor} />
            )}
          </Button>
        </View>
      </View>

      {/* Wrap ScrollView with KeyboardAvoidingView */}
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Scrollable Content - Adjust padding and spacing */}
        <ScrollView
          className="flex-1"
          contentContainerClassName="p-6 space-y-8" // Increased padding and spacing
        >
        {/* Audio Player Section - Use classes for background, add border, remove shadow */}
        <View className="rounded-lg border border-zinc-200 dark:border-zinc-700/50 bg-white dark:bg-zinc-900 p-4">
          {currentBrainDump.recording ? (
            <AudioPlayer uri={currentBrainDump.recording} />
          ) : (
            <View className="items-center justify-center py-8">
              <Text style={{ color: secondaryTextColor }}>No recording available</Text>
            </View>
          )}
        </View>

        {/* Transcription Editor Section - Use classes for background, add border, remove shadow */}
        <View className="rounded-lg border border-zinc-200 dark:border-zinc-700/50 bg-white dark:bg-zinc-900 p-4 mt-4">
          <TranscriptionEditor
            uuid={currentBrainDump.id} // Correctly pass the uuid
            initialText={currentBrainDump.transcription}
          />
        </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Create Post Sheet (Modal) - Pass selectedLengthType */}
      <CreatePostSheet
        brainDumpId={uuid as string}
        isVisible={isCreatePostVisible}
        onClose={handleCloseCreatePost}
        lengthType={selectedLengthType} // Pass the selected type
        initialTranscription={currentBrainDump?.transcription || ''} // Pass transcription
      />
    </SafeAreaView>
  );
}
