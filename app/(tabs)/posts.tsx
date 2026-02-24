import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, FlatList, View, ActivityIndicator, Pressable } from 'react-native'; // Removed TouchableOpacity, added Pressable
import { format } from 'date-fns';
import { useRouter, useFocusEffect } from 'expo-router';

import { ThemedView } from '@/components/ThemedView'; // Keep ThemedView
import { usePostsStore } from '@/lib/store/posts-store';
import { Post } from '@/lib/api/posts';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Heading } from '@/components/catalyst/Heading'; // Import Heading
import { Text as CatalystText } from '@/components/catalyst/Text'; // Import Catalyst Text
import { Badge } from '@/components/catalyst/Badge'; // Import Badge

export default function PostsScreen() {
  const { posts, isLoading, error, fetchPosts, totalCount, currentPage, hasNextPage } = usePostsStore();
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  
  const primaryColor = useThemeColor({ light: '#007AFF', dark: '#0A84FF' }, 'tint');
  
  // Initial data load
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);
  
  // Refresh data when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Fetch first page of posts when screen is focused
      fetchPosts(1);
    }, [fetchPosts])
  );
  
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchPosts(1);
    setRefreshing(false);
  };
  
  const handleLoadMore = () => {
    if (hasNextPage && !isLoading) {
      fetchPosts(currentPage + 1);
    }
  };
  
  const handlePostPress = (post: Post) => {
    router.push(`/post/${post.id}`); 
  };
  
  // const handleCreatePost = () => {
  //   // Navigate to create post screen
  //   // This will be implemented in a future step
  //   console.log('Navigate to create post');
  // };
  
  const renderPostItem = ({ item }: { item: Post }) => {
    const date = new Date(item.created_at);
    const formattedDate = format(date, 'MMM d, yyyy h:mm a');

    // Replace TouchableOpacity with Pressable and apply styles via className
    return (
      <Pressable
        className="p-4 rounded-lg mb-3 border border-zinc-950/10 dark:border-white/10 bg-white dark:bg-zinc-900 active:bg-zinc-50 dark:active:bg-zinc-800/50" // Card styling
        onPress={() => handlePostPress(item)}
      >
        <View style={styles.postHeader}>
          {/* Use CatalystText for date */}
          <CatalystText className="text-sm font-medium text-zinc-900 dark:text-white">
            {formattedDate}
          </CatalystText>
          {/* Use Catalyst Badge for status */}
          <Badge color={item.status === 'posted' ? 'green' : 'yellow'}>
            {item.status === 'posted' ? 'Posted' : 'Draft'}
          </Badge>
        </View>

        {/* Use CatalystText for content */}
        <CatalystText numberOfLines={3} className="mt-1">
          {item.content}
        </CatalystText>

        {item.post_type === 'twitter' && (
          <View style={styles.platformContainer}>
            <IconSymbol size={16} name="bird" color="#1DA1F2" />
             {/* Use CatalystText for platform */}
            <CatalystText className="ml-1 text-sm text-sky-600 dark:text-sky-400">Twitter</CatalystText>
          </View>
        )}
      </Pressable>
    );
  };
  
  const renderEmptyList = () => {
    if (isLoading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={primaryColor} />
          {/* Use CatalystText */}
          <CatalystText className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">Loading posts...</CatalystText>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <IconSymbol size={64} name="doc.text" color="#999" />
         {/* Use CatalystText */}
        <CatalystText className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">No posts yet</CatalystText>
        <CatalystText className="mt-1 text-center mb-6">
          Create your first post from your mind posts
        </CatalystText>
        {/* <TouchableOpacity // Keep commented out
          style={[styles.createButton, { backgroundColor: primaryColor }]}
          onPress={handleCreatePost}
        >
          <ThemedText style={styles.createButtonText}>Create Post</ThemedText>
        </TouchableOpacity> */}
      </View>
    );
  };
  
  const renderFooter = () => {
    if (!hasNextPage) return null;
    
    return (
      <View style={styles.footerContainer}>
        <ActivityIndicator size="small" color={primaryColor} />
      </View>
    );
  };
  
  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
         {/* Use Heading */}
        <Heading>Posts</Heading>
        {/* <TouchableOpacity // Keep commented out
          style={[styles.headerButton, { backgroundColor: primaryColor }]} // Would replace with Catalyst Button if uncommented
          onPress={handleCreatePost}
        >
          <IconSymbol size={20} name="plus" color="#fff" />
          <ThemedText style={styles.headerButtonText}>New Post</ThemedText>
        </TouchableOpacity> */}
      </View>

      {error && (
        <View style={styles.errorContainer}>
           {/* Use CatalystText */}
          <CatalystText className="text-sm text-red-600 dark:text-red-500">{error}</CatalystText>
        </View>
      )}
      
      <FlatList
        data={posts}
        renderItem={renderPostItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={renderEmptyList}
        ListFooterComponent={renderFooter}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingTop: 44, // Keep safe area padding
  },
  // Removed headerButton, headerButtonText styles
  listContent: {
    flexGrow: 1, // Keep flexGrow
    paddingBottom: 16,
  },
  // Removed postItem style
  postHeader: {
    flexDirection: 'row', // Keep layout styles
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  // Removed postDate style
  // Removed statusBadge, statusText styles
  // Removed postContent style
  platformContainer: {
    flexDirection: 'row', // Keep layout styles
    alignItems: 'center',
    marginTop: 12,
  },
  // Removed platformText style
  emptyContainer: {
    flex: 1, // Keep layout styles
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  // Removed emptyText, emptySubtext styles
  // Removed createButton, createButtonText styles
  footerContainer: {
    paddingVertical: 16, // Keep layout styles
    alignItems: 'center',
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  // Removed errorText style
});
