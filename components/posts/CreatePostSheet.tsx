import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  // StyleSheet, // Removed
  Modal,
  TouchableOpacity, // Keep for option cards for now
  ActivityIndicator,
  Alert,
  Animated,
  TextInput, // Keep ref type for now
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  EmitterSubscription,
  Image, // Added for image display
  TouchableOpacity as RNTouchableOpacity, // Renamed to avoid conflict if needed later
  SafeAreaView, // Added SafeAreaView
} from 'react-native';
import { router } from 'expo-router';
import clsx from 'clsx'; // Added for conditional classes
import * as ImagePicker from 'expo-image-picker'; // Added ImagePicker
// import { ThemedText } from '@/components/ThemedText'; // Removed
// import { ThemedView } from '@/components/ThemedView'; // Removed
import { IconSymbol } from '@/components/ui/IconSymbol';
import { AnimatedEllipsis } from '@/components/ui/AnimatedEllipsis';
import { Button } from '@/components/catalyst/Button'; // Added
import { Text } from '@/components/catalyst/Text'; // Added
import { Heading } from '@/components/catalyst/Heading'; // Added
import { Textarea } from '@/components/catalyst/Textarea'; // Added
import { Field, Label } from '@/components/catalyst/Fieldset'; // Added
import { useThemeColor } from '@/hooks/useThemeColor';
import { usePostsStore } from '@/lib/store/posts-store';
import { ImageFile } from '@/lib/api/posts'; // Added ImageFile type

// Constants
const IS_X_SUBSCRIBER = false;
const MAX_TWITTER_CHARS = 280;
const MIN_CHARS_DEFAULT = 25; // Define minimum characters

// Define the possible length types
type PostLengthType = 'short' | 'medium' | 'long';

interface CreatePostSheetProps {
  brainDumpId: string;
  isVisible: boolean;
  onClose: () => void;
  lengthType: PostLengthType; // Add lengthType prop
  initialTranscription: string; // Add initialTranscription prop
}

export const CreatePostSheet: React.FC<CreatePostSheetProps> = ({
  brainDumpId,
  isVisible,
  onClose,
  lengthType, // Destructure new prop
  initialTranscription, // Destructure new prop
}) => {
  const [selectedContent, setSelectedContent] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const inputRef = useRef<TextInput>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedOptions, setGeneratedOptions] = useState<string[]>([]);
  const [selectedImages, setSelectedImages] = useState<ImageFile[]>([]); // State for selected images
  // Removed status state
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const {
    generatedPosts,
    generatePostFromBrainDumps,
    createPost,
    error,
    clearError
  } = usePostsStore();
  
  const primaryColor = useThemeColor({ light: '#007AFF', dark: '#0A84FF' }, 'tint');
  const dangerColor = useThemeColor({}, 'destructive'); // Use theme color
  const textColor = useThemeColor({}, 'text'); // Added for button text
  const cardBackgroundColor = useThemeColor({}, 'cardBackground'); // Added for image previews
  const borderColor = useThemeColor({}, 'border'); // Added for image previews

  // Request permissions on component mount (similar to PostDetailScreen)
  useEffect(() => {
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
        }
      }
    })();
  }, []); // Empty dependency array ensures it runs once on mount

  // Keyboard handling
  useEffect(() => {
    const keyboardDidShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => {
        setIsKeyboardVisible(true);
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, Platform.OS === 'ios' ? 100 : 250);
      }
    );

    const keyboardDidHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidShow.remove();
      keyboardDidHide.remove();
    };
  }, []);

  // State management and content generation
  // Handle visibility and content initialization
  useEffect(() => {
    if (isVisible) {
      fadeAnim.setValue(0);
      setSelectedImages([]); // Reset images when sheet becomes visible
      generateContent();
    } else {
      setSelectedContent('');
      setGeneratedOptions([]);
      setSelectedImages([]); // Also reset images on close
      clearError();
    }
  }, [isVisible]); // Removed generateContent from deps, called manually

  // Handle generated posts updates
  useEffect(() => {
    if (generatedPosts.length > 0) {
      const options = generatedPosts
        .filter(post => post?.content)
        .map(post => post.content);

      if (options.length > 0) {
        setGeneratedOptions(options);
        const firstPost = generatedPosts[0];
        setSelectedContent(firstPost.content);
        
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
        
        if (!IS_X_SUBSCRIBER && firstPost.character_count > MAX_TWITTER_CHARS) {
          Alert.alert(
            'Character Limit Warning', 
            'The selected content exceeds the character limit for non-subscribers.'
          );
        }
      }
    }
  }, [generatedPosts]);

  const handleContentSelect = (content: string) => {
    setSelectedContent(content);
  };

  const handleEditPress = () => {
    inputRef.current?.focus();
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };
  const generateContent = async () => {
    setIsLoading(true);
    setSelectedImages([]); // Reset images when generating new content

    // Calculate character limits based on selected type
    const minChars = MIN_CHARS_DEFAULT;
    let maxChars: number;
    const transcriptLength = initialTranscription?.length || MAX_TWITTER_CHARS; // Fallback if transcription is empty

    switch (lengthType) {
      case 'short':
        maxChars = MAX_TWITTER_CHARS;
        break;
      case 'medium':
        maxChars = transcriptLength > minChars ? transcriptLength : MAX_TWITTER_CHARS; // Ensure max is at least min
        break;
      case 'long':
        maxChars = transcriptLength > minChars ? transcriptLength * 2 : MAX_TWITTER_CHARS * 2; // Ensure max is at least min * 2
        break;
      default:
        maxChars = MAX_TWITTER_CHARS; // Default to short if type is unexpected
    }

    // Ensure maxChars is at least minChars
    if (maxChars < minChars) {
      maxChars = minChars;
    }


    try {
       // Pass calculated limits to the store action
       await generatePostFromBrainDumps([brainDumpId], minChars, maxChars);
     } catch (error: any) { // Added type annotation
       console.error('Generation error:', error);
       // Use the specific error message from the API layer
       Alert.alert('Error Generating Content', error.message || 'Failed to generate post content. Please try again.');
     } finally {
       setIsLoading(false);
  }
};

// --- START: Image Picker Logic (Adapted from PostDetailScreen) ---
const pickImage = async () => {
  const currentTotalImages = selectedImages.length;
  if (currentTotalImages >= 4) {
    Alert.alert('Limit Reached', 'You can only have up to 4 images per post.');
    return;
  }

  const remainingSlots = 4 - currentTotalImages;
  if (remainingSlots <= 0) {
    Alert.alert('Limit Reached', 'You cannot add more images.');
    return;
  }

  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsMultipleSelection: true,
    selectionLimit: remainingSlots,
    quality: 1,
  });

  if (!result.canceled && result.assets) {
    const newFiles: ImageFile[] = result.assets.map(asset => ({
      uri: asset.uri,
      type: asset.mimeType || 'image/jpeg',
      name: asset.fileName || `image_${Date.now()}.${asset.uri.split('.').pop()}`,
    }));

    // Correctly append only the new files to the previous state and enforce the overall limit of 4
    setSelectedImages(prevSelected => [...prevSelected, ...newFiles].slice(0, 4));
  }
};

const removeSelectedImage = (uriToRemove: string) => {
  setSelectedImages(prev => prev.filter(img => img.uri !== uriToRemove));
};
// --- END: Image Picker Logic ---


// Extracted core post creation logic
const proceedWithPost = async (postStatus: 'draft' | 'posted') => {
  setIsLoading(true);
  try {
    const newPost = await createPost({ // Capture the response
      content: selectedContent,
      brain_dump_uuids: [brainDumpId],
      post_type: 'twitter',
      status: postStatus,
      // Include selected images if any
      ...(selectedImages.length > 0 && { media_files: selectedImages }),
    });

    // Check if the backend sent a detail message (e.g., publish failed, saved as draft)
    if (newPost.detail) {
      Alert.alert('Info', newPost.detail); // Show the specific message from the backend
      onClose();
      router.push('/(tabs)/posts' as any); // Navigate to posts list (likely saved as draft)
    } else {
      // True success (no detail message)
      if (postStatus === 'posted') {
        Alert.alert('Success', 'Post published successfully!'); // Updated message for clarity
      } else {
         // Optionally show a confirmation for draft saving, or just navigate silently
         // Alert.alert('Success', 'Post saved as draft.'); 
      }
      onClose();
      router.push('/(tabs)/posts' as any);
    }

  } catch (error: any) { // Added type annotation for error
    console.error('Post creation error:', error); // Log the error for debugging
    // Use the error message thrown by the API layer (which includes backend 'detail' if available)
    Alert.alert('Error', error.message || 'Failed to create post. Please try again.');
  } finally {
    setIsLoading(false);
  }
};

const handleCreatePost = async (postStatus: 'draft' | 'posted') => {
  if (!selectedContent.trim()) {
    Alert.alert('Error', 'Please select or enter content for your post');
    return;
  }

  // Check character limit and subscription status
  if (!IS_X_SUBSCRIBER && selectedContent.length > MAX_TWITTER_CHARS) {
    Alert.alert(
      'Confirm Paid Account',
      `This post contains ${selectedContent.length} characters which is above the limit for a free X account. Please confirm that your account is a paid account.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: () => proceedWithPost(postStatus), // Proceed only if confirmed
          style: 'default',
        },
      ],
      { cancelable: false } // Prevent dismissing by tapping outside
    );
  } else {
    // If within limit or user is a subscriber, proceed directly
    proceedWithPost(postStatus);
  }
};


  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      {/* Use SafeAreaView for notch/status bar handling */}
      <SafeAreaView className="flex-1 bg-white dark:bg-zinc-900">
        {/* Header Section - Stays outside KAV */}
        <View className="flex-row justify-between items-center px-4 py-3 border-b border-gray-200 dark:border-white/5 z-10">
            {/* Close Button - Changed plain to variant="plain" */}
            <Button variant="plain" onPress={onClose} className="p-2 -m-2"> 
              <IconSymbol size={28} name="xmark" color={primaryColor} />
            </Button>
            
            {/* Title - Added light mode text color */}
            <Heading className="text-black dark:text-white text-lg font-semibold">Create Post</Heading> 
            
            {/* Placeholder for spacing */}
            <View className="w-10 h-10" /> 
        </View>

        {/* KAV wraps the content area that needs adjustment */}
        <KeyboardAvoidingView
          className="flex-1" // KAV takes flex-1 now
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          // Removed keyboardVerticalOffset
        >
          {/* Main Content Area */}
          <View className="flex-1">
            <ScrollView
              ref={scrollViewRef}
              className="flex-1" // ScrollView takes flex-1
              // Replaced contentContainerStyle with className and clsx
              contentContainerClassName={clsx(
                "p-4", // Base padding
                Platform.OS === 'ios' ? 'pb-8' : 'pb-4', // Default bottom padding
                // Reduced keyboard padding to bring input closer to keyboard
                isKeyboardVisible && (Platform.OS === 'ios' ? 'pb-20' : 'pb-16') 
              )}
              bounces={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
            >
              {isLoading ? (
                // Loading State - Replaced styles with Tailwind
                <View className="flex-1 justify-center items-center min-h-[200px]">
                  <View className="items-center">
                    <IconSymbol size={32} name="wand.and.stars" color={primaryColor} />
                    <View className="flex-row items-center mt-4">
                      {/* Added light mode text color */}
                      <Text className="text-base text-black dark:text-white">
                        {selectedContent ? 'Creating post' : 'Generating post'}
                      </Text>
                      <AnimatedEllipsis dotColor={primaryColor} />
                    </View>
                  </View>
                </View>
              ) : error ? (
                // Error State - Replaced styles with Tailwind and components
                <View className="flex-1 justify-center items-center p-8 min-h-[200px]">
                  <IconSymbol size={48} name="exclamationmark.triangle" color={dangerColor} />
                  {/* Added light mode text color */}
                  <Text className="text-base text-center my-4 text-black dark:text-white">{error}</Text>
                  {/* Replaced TouchableOpacity with Button */}
                  <Button 
                    color="blue" // Using primary color theme
                    onPress={generateContent}
                  >
                    Retry
                  </Button>
                </View>
              ) : generatedOptions.length > 0 ? (
                <View>
                  {/* Options List - Replaced styles with Tailwind */}
                  <Animated.View
                    className="mb-6" // Replaced styles.optionsContainer
                    style={[{ opacity: fadeAnim }]} // Keep opacity animation
                  >
                    {generatedOptions.map((content, index) => (
                      // Option Card - Replaced styles with Tailwind and clsx
                      <TouchableOpacity
                        key={index}
                        className={clsx(
                          // Added light mode bg and border
                          "p-4 rounded-xl mb-4 border bg-gray-100 dark:bg-zinc-800/50", 
                          "border-gray-200 dark:border-zinc-700", // Default border
                          // Increased selected background opacity & added light mode bg/border
                          selectedContent === content && "border-blue-500 dark:border-blue-400 bg-blue-100 dark:bg-blue-400/20" 
                        )}
                        onPress={() => handleContentSelect(content)}
                      >
                        {/* Added light mode text color */}
                        <Text 
                          className={clsx(
                            "text-base leading-snug text-black dark:text-zinc-100", // Added light mode text
                            selectedContent === content && "text-blue-600 dark:text-blue-300" // Selected styles
                          )}
                          numberOfLines={3}
                        >
                          {content}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </Animated.View>

                  {/* Edit Section - Replaced styles, ThemedText, TouchableOpacity, TextInput */}
                  <Animated.View 
                    className="mb-4" // Replaced styles.editContainer
                    style={[{ opacity: fadeAnim }]} // Keep opacity animation
                  >
                    <Field>
                      {/* Added light mode text color */}
                      <Label className="text-sm font-medium text-black dark:text-zinc-200 mb-2">Edit Post</Label> 
                      {/* Replaced TextInput with Textarea and applied styles */}
                      <Textarea
                        ref={inputRef}
                        // Added light mode bg, border, text, placeholder
                        className={clsx(
                          "w-full min-h-[120px] rounded-xl border bg-gray-100 dark:bg-zinc-800/50 p-4 text-base leading-relaxed text-black dark:text-zinc-100 placeholder:text-gray-500 dark:placeholder:text-zinc-400", 
                          selectedContent.length > MAX_TWITTER_CHARS 
                            ? "border-red-500 dark:border-red-400" // Danger border
                            : selectedContent.trim() 
                              ? "border-blue-500 dark:border-blue-400" // Primary border
                              : "border-gray-200 dark:border-zinc-700" // Default border
                        )}
                        value={selectedContent}
                        onChangeText={setSelectedContent}
                        // maxLength removed to allow typing beyond limit
                        placeholder="Edit your post here..."
                        placeholderTextColor="#999" // Keep explicit placeholder color for consistency
                        selectionColor={primaryColor} // Keep explicit selection color
                        keyboardAppearance="dark" // Keep dark keyboard
                        // Note: onPress and activeOpacity were on the TouchableOpacity wrapper, 
                        // Textarea doesn't directly support onPress. handleEditPress logic might need adjustment
                        // if direct interaction with the Textarea itself is needed beyond focusing.
                        // For now, focusing is handled by handleEditPress via the ref.
                      />
                    </Field>
                  </Animated.View>

                  {/* --- START: Image Selection/Display --- */}
                  <Animated.View
                    className="mb-6" // Added margin bottom
                    style={[{ opacity: fadeAnim }]} // Keep opacity animation
                  >
                    <Label className="text-sm font-medium text-black dark:text-zinc-200 mb-2">Attach Images (Max 4)</Label>
                    {/* Display Newly Selected Images (removable) */}
                    <View className="flex-row flex-wrap gap-2 mb-2">
                      {selectedImages.map((img) => (
                        <View key={img.uri} className="relative">
                          <Image
                            source={{ uri: img.uri }}
                            className="w-16 h-16 rounded border" // Added border
                            style={{ borderColor }} // Use theme border color
                            resizeMode="cover"
                          />
                          <RNTouchableOpacity // Use renamed import
                            onPress={() => removeSelectedImage(img.uri)}
                            className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5"
                            style={{ backgroundColor: dangerColor }} // Use theme danger color
                          >
                            <IconSymbol name="xmark" size={12} color="white" />
                          </RNTouchableOpacity>
                        </View>
                      ))}
                    </View>
                    {/* Add Image Button */}
                    {selectedImages.length < 4 && (
                      <Button color="blue" onPress={pickImage} className="mt-2 self-start">
                        <View className="flex-row items-center justify-center">
                          <IconSymbol name="plus" color={textColor} />
                          <Text className="ml-2" style={{ color: 'white' }}>Add Images</Text>
                        </View>
                      </Button>
                    )}
                  </Animated.View>
                  {/* --- END: Image Selection/Display --- */}


                  {/* Actions Container - Replaced styles */}
                  <View className="mt-6 pb-6">
                    {/* Character Count - Replaced styles and ThemedText */}
                    <View className="items-center mb-4">
                      <Text 
                        className={clsx(
                          "text-sm", // Base style
                          selectedContent.length > MAX_TWITTER_CHARS 
                            ? "text-red-600 dark:text-red-400" // Danger color
                            : "text-zinc-500 dark:text-zinc-400" // Default color (styles.characterCountText)
                        )}
                      >
                        {selectedContent.length}
                      </Text>
                    </View>
                    
                    {/* Status Toggle - Replaced styles, TouchableOpacity, ThemedText */}
                    <View className="flex-row justify-between px-1"> 
                      {/* Save as Draft Button */}
                      <Button
                        variant="outline" // Replaced style={styles.statusButton}
                        className="flex-1 mx-1" // Added flex-1 and margin
                        onPress={() => handleCreatePost('draft')}
                        disabled={isLoading || !selectedContent.trim()}
                      >
                        {/* Replaced ThemedText */}
                        Save as Draft 
                      </Button>
                      
                      {/* Post to Twitter Button */}
                      <Button
                        variant="outline" // Replaced style={styles.statusButton}
                        className="flex-1 mx-1" // Added flex-1 and margin
                        onPress={() => handleCreatePost('posted')}
                        disabled={isLoading || !selectedContent.trim()}
                      >
                        {/* Replaced ThemedText */}
                        Post to Twitter
                      </Button>
                    </View>
                  </View>
                </View>
              ) : null}
            </ScrollView>
          </View>
          {/* Removed duplicated ScrollView and View closing tags */}
        </KeyboardAvoidingView>
      </SafeAreaView> {/* End SafeAreaView */}
    </Modal>
  );
};

// Removed StyleSheet.create block
