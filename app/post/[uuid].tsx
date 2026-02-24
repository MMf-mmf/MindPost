import React, { useEffect, useState, useCallback } from 'react';
import { View, ActivityIndicator, Alert, Linking, ScrollView, Image, TouchableOpacity, Platform } from 'react-native'; // Added Image, TouchableOpacity, Platform
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { format } from 'date-fns';
import * as ImagePicker from 'expo-image-picker'; // Added ImagePicker

import { Post, ImageFile, PostImage, UpdatePostData } from '@/lib/api/posts'; // Added ImageFile, PostImage, UpdatePostData
import { API_BASE_URL } from '@/lib/api/client'; // Added API_BASE_URL
import { TwitterConnectionStatus, getTwitterConnectionStatus } from '@/lib/api/twitter';
import { useThemeColor } from '@/hooks/useThemeColor';
import { usePostsStore } from '@/lib/store/posts-store';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Button } from '@/components/catalyst/Button'; // Import Catalyst Button
import { Text } from '@/components/catalyst/Text'; // Import Catalyst Text
import { Textarea } from '@/components/catalyst/Textarea'; // Import Catalyst Textarea
import { Badge } from '@/components/catalyst/Badge'; // Import Catalyst Badge
import { Link } from '@/components/catalyst/Link'; // Import Catalyst Link

export default function PostDetailScreen() {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const router = useRouter();
  const { 
    fetchPost, 
    currentPost, 
    updatePost: storeUpdatePost, 
    deletePost: storeDeletePost, 
    isLoading: storeLoading, 
    error: storeError 
  } = usePostsStore();

  const [twitterStatus, setTwitterStatus] = useState<TwitterConnectionStatus | null>(null);
  const [isLocalLoading, setIsLocalLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState('');
  const [selectedImages, setSelectedImages] = useState<ImageFile[]>([]); // State for *newly* selected images
  const [keptImageIds, setKeptImageIds] = useState<string[]>([]); // State for IDs of *existing* images to keep

  // Get theme colors
  const primaryColor = useThemeColor({}, 'tint');
  const destructiveColor = useThemeColor({}, 'destructive');
  const cardBackgroundColor = useThemeColor({}, 'cardBackground');
  const borderColor = useThemeColor({}, 'border');
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'icon'); // Using 'icon' for secondary text

  // Request permissions on component mount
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

  const fetchData = useCallback(async () => {
    if (!uuid) {
      setLocalError('Post ID not found.'); // Changed UUID to ID for clarity
      setIsLocalLoading(false);
      return;
    }

    setIsLocalLoading(true);
    setLocalError(null);
    setSelectedImages([]); // Clear selected images on new fetch
    try {
      // Fetch post using the store's method
      await fetchPost(uuid);

      // Fetch Twitter status separately
      const twitterData = await getTwitterConnectionStatus();
      setTwitterStatus(twitterData);
    } catch (err: any) {
      setLocalError(err.message || 'Failed to load data.');
      console.error("Fetch error:", err);
    } finally {
      setIsLocalLoading(false);
    }
  }, [uuid, fetchPost]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePublish = async () => {
    if (!currentPost || !currentPost.id) return;

    // Check connection status *before* attempting to publish
    if (!twitterStatus?.connected) {
      Alert.alert(
        'Twitter Not Connected',
        'Please connect your Twitter/X account in settings before publishing.'
      );
      return; // Stop the function here
    }

    setIsActionLoading(true);
    try {
      // Use store's updatePost method (using post.id)
      // Publishing via PATCH doesn't send media_files according to docs, backend uses existing ones
      const updatedPost = await storeUpdatePost(currentPost.id, { status: 'posted' }); 
      
      // Check if the backend sent a detail message (e.g., publish failed, saved as draft)
      if (updatedPost.detail) {
        Alert.alert('Info', updatedPost.detail); // Show the specific message
      } else {
        // True success
        Alert.alert('Success', 'Post published successfully!');
      }
    } catch (err: any) {
      // Error message from API layer already includes backend 'detail' if available
      Alert.alert('Error', err.message || 'Failed to publish post.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleEdit = () => {
    if (!currentPost) return;
    setEditedContent(currentPost.content); // Load current content into editor
    setSelectedImages([]); // Clear any newly selected images from previous edits
    setKeptImageIds(currentPost.images?.map(img => img.id) || []); // Initialize with all existing image IDs
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedImages([]); // Clear newly selected images on cancel
    setKeptImageIds([]); // Clear the list of kept IDs (will be re-initialized if edit is clicked again)
    // No need to reset editedContent, handleEdit will overwrite it
  };

  // --- START: Image Picker Logic (Moved to component scope) ---
  const pickImage = async () => {
    // Calculate current total based on kept existing + newly selected
    const currentTotalImages = keptImageIds.length + selectedImages.length;
    if (currentTotalImages >= 4) {
      Alert.alert('Limit Reached', 'You can only have up to 4 images per post.');
      return;
    }

    // Calculate remaining slots for the picker
    const remainingSlots = 4 - currentTotalImages;
    if (remainingSlots <= 0) {
      // Should ideally not happen due to the check above, but good safeguard
      Alert.alert('Limit Reached', 'You cannot add more images.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: remainingSlots, // Limit selection to available slots
      quality: 1,
    });

      if (!result.canceled && result.assets) {
        const newFiles: ImageFile[] = result.assets.map(asset => ({
          uri: asset.uri,
          // Ensure type is provided, default if missing (shouldn't happen often)
          type: asset.mimeType || 'image/jpeg', 
          // Ensure name is provided, generate if missing
          name: asset.fileName || `image_${Date.now()}.${asset.uri.split('.').pop()}`, 
        }));

        // Correctly append only the new files to the previous state and enforce the overall limit of 4 (considering kept images)
        setSelectedImages(prevSelected => [...prevSelected, ...newFiles].slice(0, 4 - keptImageIds.length));
      }
    };

    const removeSelectedImage = (uriToRemove: string) => {
      setSelectedImages(prev => prev.filter(img => img.uri !== uriToRemove));
    };

    // Function to remove an *existing* image by ID during edit
    const removeExistingImage = (idToRemove: string) => {
      setKeptImageIds(prev => prev.filter(id => id !== idToRemove));
    };
  // --- END: Image Picker Logic ---

  const handleSaveEdit = async () => {
    if (!currentPost || !currentPost.id) return;

    setIsActionLoading(true);
    try {
      // Prepare data for update, including content, kept image IDs, and new files
      const updateData: UpdatePostData = {
        content: editedContent,
        image_ids: keptImageIds, // Send the list of IDs to keep
        // Only send media_files if there are new ones selected
        ...(selectedImages.length > 0 && { media_files: selectedImages }),
      };

      // Use store's updatePost method (using post.id)
      await storeUpdatePost(currentPost.id, updateData);
      setIsEditing(false); // Exit editing mode
      setSelectedImages([]); // Clear selected images after successful save
      // Optionally add a success toast/message here
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save changes.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDelete = () => {
    if (!currentPost || !currentPost.id) return; // Added check for id
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsActionLoading(true);
            try {
              // Use store's deletePost method (using post.id)
              await storeDeletePost(currentPost.id);
              Alert.alert('Success', 'Post deleted successfully.');
              router.back(); // Go back to the posts list
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to delete post.');
            } finally {
              setIsActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const openLink = async (url: string) => {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Error', `Cannot open URL: ${url}`);
    }
  };

  const handleViewOnTwitter = () => {
    if (currentPost?.status === 'posted' && currentPost.post_id && twitterStatus?.connected && twitterStatus.twitter_username) {
      const url = `https://x.com/${twitterStatus.twitter_username}/status/${currentPost.post_id}`;
      openLink(url);
    } else {
      Alert.alert('Info', 'Post not published to Twitter or Twitter account not connected.');
    }
  };

  const handleViewOriginalBrainDump = () => {
    if (currentPost?.brain_dump_uuid) {
      router.push(`/brain-dump/${currentPost.brain_dump_uuid}`);
    } else {
      Alert.alert('Info', 'Original Brain Dump link not available.');
    }
  };

  // Loading State
  const isLoading = isLocalLoading || storeLoading;
  const error = localError || storeError;

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center" style={{ backgroundColor }}>
        <ActivityIndicator size="large" color={primaryColor} />
      </View>
    );
  }

  // Error State
  if (error) {
    return (
      <View className="flex-1 justify-center items-center p-4" style={{ backgroundColor }}>
        <Text className="text-center mb-4" style={{ color: destructiveColor }}>Error: {error}</Text>
        <Button color="dark/zinc" onPress={fetchData}>
          Retry
        </Button>
      </View>
    );
  }

  // Not Found State
  if (!currentPost) {
    return (
      <View className="flex-1 justify-center items-center" style={{ backgroundColor }}>
        <Text style={{ color: textColor }}>Post not found.</Text>
      </View>
    );
  }

  const formattedDate = format(new Date(currentPost.created_at), 'MMM d, yyyy h:mm a');

  // Main Content
  return (
    <View className="flex-1" style={{ backgroundColor }}>
      <Stack.Screen options={{
        title: 'Post Detail',
        headerBackTitle: 'Posts'
      }} />
      <ScrollView contentContainerClassName="p-4 flex-grow">
        {/* Content Card */}
        <View className="p-4 rounded-lg border mb-5" style={{ backgroundColor: cardBackgroundColor, borderColor }}>
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-sm" style={{ color: secondaryTextColor }}>
              {formattedDate}
            </Text>
            <Badge color={currentPost.status === 'posted' ? 'green' : 'yellow'}>
              {currentPost.status === 'posted' ? 'Posted' : 'Draft'}
            </Badge>
          </View>

          {isEditing ? (
            <Textarea
              value={editedContent}
              onChangeText={setEditedContent}
              className="text-base leading-relaxed mb-4 h-40" // Added h-40 for initial height
              style={{ color: textColor, borderColor: borderColor, backgroundColor: backgroundColor }} // Basic styling
              autoFocus // Focus the textarea when it appears
            />
          ) : (
            <Text className="text-base leading-relaxed mb-4" style={{ color: textColor }}>{currentPost.content}</Text>
          )}

          {currentPost.post_type === 'twitter' && (
            <View className="flex-row items-center mt-2 opacity-70">
              <IconSymbol size={16} name="bird" color="#1DA1F2" />
              <Text className="text-sm ml-1.5" style={{ color: '#1DA1F2' }}>Twitter Post</Text>
            </View>
          )}

          {/* --- START: Image Display (Existing) --- */}
          {currentPost.images && currentPost.images.length > 0 && !isEditing && (
            <View className="mt-4">
              <Text className="text-sm font-medium mb-2" style={{ color: textColor }}>Attached Images:</Text>
              <View className="flex-row flex-wrap gap-2">
                {currentPost.images.map((img) => {
                  // Check if img.image is already an absolute URL
                  const imageUrl = img.image.startsWith('http://') || img.image.startsWith('https://')
                    ? img.image
                    : `${API_BASE_URL}${img.image}`;
                  // console.log('Displaying existing image with URI:', imageUrl); // Removed log
                  return (
                    <Image
                      key={img.id}
                      source={{ uri: imageUrl }}
                      className="w-20 h-20 rounded"
                      resizeMode="cover"
                    />
                  );
                })}
              </View>
            </View>
          )}
          {/* --- END: Image Display (Existing) --- */}

          {/* --- START: Image Selection/Display (Editing) --- */}
          {isEditing && currentPost.status === 'draft' && (
            <View className="mt-4">
              <Text className="text-sm font-medium mb-2" style={{ color: textColor }}>Manage Images (Max 4 total):</Text>
              {/* Display Existing Images (now removable) */}
              {currentPost.images && currentPost.images.length > 0 && (
                 <View className="flex-row flex-wrap gap-2 mb-2">
                  {currentPost.images
                    .filter(img => keptImageIds.includes(img.id)) // Only show images marked to be kept
                    .map((img) => {
                      // Check if img.image is already an absolute URL
                      const imageUrl = img.image.startsWith('http://') || img.image.startsWith('https://')
                        ? img.image
                        : `${API_BASE_URL}${img.image}`;
                      return (
                        <View key={`existing-${img.id}`} className="relative">
                          <Image
                            source={{ uri: imageUrl }}
                            className="w-16 h-16 rounded" // No longer dimmed
                            resizeMode="cover"
                          />
                          <TouchableOpacity
                            onPress={() => removeExistingImage(img.id)} // Call remove function for existing images
                            className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5"
                            style={{ backgroundColor: destructiveColor }}
                          >
                            <IconSymbol name="xmark" size={12} color="white" />
                          </TouchableOpacity>
                        </View>
                    );
                  })}
                </View>
              )}
              {/* Display Newly Selected Images (removable) */}
              <View className="flex-row flex-wrap gap-2 mb-2">
                {selectedImages.map((img) => (
                  <View key={img.uri} className="relative">
                    <Image
                      source={{ uri: img.uri }}
                      className="w-16 h-16 rounded"
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      onPress={() => removeSelectedImage(img.uri)}
                      className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5"
                      style={{ backgroundColor: destructiveColor }}
                    >
                      <IconSymbol name="xmark" size={12} color="white" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              {/* Add Image Button - Condition based on kept + selected */}
              {keptImageIds.length + selectedImages.length < 4 && (
                          <Button color="blue" onPress={pickImage} className="mt-2 self-start">
                             <View className="flex-row items-center justify-center">
                               <IconSymbol name="plus" color={textColor} />
                               <Text className="ml-2" style={{ color: 'white' }}>Add Images</Text>
                             </View>
                           </Button>
              )}
            </View>
          )}
          {/* --- END: Image Selection/Display (Editing) --- */}

        </View>

        {/* Action Buttons */}
        <View className="flex-row justify-around mb-5 space-x-2">
          {currentPost.status === 'draft' && (
            <>
              <Button
                color="blue" // Use Catalyst blue for primary action
                onPress={handlePublish}
                disabled={isActionLoading} // Only disable while loading
                className="flex-1"
              >
                {isActionLoading && !isEditing ? <ActivityIndicator color="white" /> : <Text style={{ color: 'white' }}>Publish</Text>}
              </Button>
              {isEditing ? (
                <>
                  <Button
                    color="green" // Save button
                    onPress={handleSaveEdit}
                    disabled={isActionLoading}
                    className="flex-1"
                  >
                    {isActionLoading ? <ActivityIndicator color="white" /> : <Text style={{ color: 'white' }}>Save</Text>}
                  </Button>
                  <Button
                    color="zinc" // Cancel button - Use zinc like original Edit button
                    onPress={handleCancelEdit}
                    disabled={isActionLoading} // Don't disable cancel while saving
                    className="flex-1"
                  >
                    <Text style={{ color: 'white' }}>Cancel</Text>
                  </Button>
                </>
              ) : (
                <Button
                  color="zinc" // Edit button
                  onPress={handleEdit}
                  disabled={isActionLoading}
                    className="flex-1"
                  >
                    <Text style={{ color: 'white' }}>Edit</Text>
                  </Button>
                )}
            </>
          )}
          {/* Delete button is always shown, but outside the draft-specific block */}
          <Button
            color="red" // Use Catalyst red for destructive action
            onPress={handleDelete}
            disabled={isActionLoading} // Disable delete while any action is loading
            className="flex-1"
          >
            {isActionLoading && !isEditing ? <ActivityIndicator color="white" /> : <Text style={{ color: 'white' }}>Delete</Text>}
          </Button>
        </View>

        {/* Links */}
        <View className="mt-2 space-y-3 items-start">
          {currentPost.status === 'posted' && currentPost.post_id && twitterStatus?.connected && (
            <Link onPress={handleViewOnTwitter}>
              <IconSymbol name="link" size={18} color={primaryColor} />
              <Text className="ml-2 underline" style={{ color: primaryColor }}>View on Twitter</Text>
            </Link>
          )}
          {currentPost.brain_dump_uuid && (
             <Link onPress={handleViewOriginalBrainDump}>
              <IconSymbol name="doc.text" size={18} color={primaryColor} />
              <Text className="ml-2 underline" style={{ color: primaryColor }}>View Original BrainDump</Text>
            </Link>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
