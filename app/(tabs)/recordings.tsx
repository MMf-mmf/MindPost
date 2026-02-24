import React, { useEffect, useState } from 'react';
import { FlatList, View, ActivityIndicator, Pressable } from 'react-native'; // StyleSheet removed
import { router } from 'expo-router';
import { format } from 'date-fns';

import { ThemedView } from '@/components/ThemedView'; // Keep ThemedView for overall screen background
import { useBrainDumpsStore } from '@/lib/store/brain-dumps-store';
import { BrainDump } from '@/lib/api/brain-dumps';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Heading } from '@/components/catalyst/Heading'; // Import Heading
import { Text as CatalystText } from '@/components/catalyst/Text'; // Import Catalyst Text
import { Badge } from '@/components/catalyst/Badge'; // Import Badge

export default function RecordingsScreen() {
  const { brainDumps, isLoading, error, fetchBrainDumps, totalCount, currentPage, hasNextPage } = useBrainDumpsStore();
  const [refreshing, setRefreshing] = useState(false);

  const primaryColor = useThemeColor({ light: '#007AFF', dark: '#0A84FF' }, 'tint');

  useEffect(() => {
    fetchBrainDumps();
  }, [fetchBrainDumps]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchBrainDumps(1);
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isLoading) {
      fetchBrainDumps(currentPage + 1);
    }
  };

  const handleBrainDumpPress = (brainDump: BrainDump) => {
    router.push(`/brain-dump/${brainDump.id}`);
  };

  const renderBrainDumpItem = ({ item }: { item: BrainDump }) => {
    const date = new Date(item.created_at);
    const formattedDate = format(date, 'MMM d, yyyy h:mm a');

    return (
      <Pressable
        // Fixed duplicated className
        className="p-4 rounded-lg mb-3 border border-zinc-950/10 dark:border-white/10 bg-white dark:bg-zinc-900 active:bg-zinc-100 dark:active:bg-zinc-800"
        onPress={() => handleBrainDumpPress(item)}
      >
        {/* style={styles.brainDumpHeader} removed */}
        <View className="flex-row justify-between items-center mb-2">
          <CatalystText className="text-sm font-medium text-zinc-900 dark:text-white">
            {formattedDate}
          </CatalystText>
          {item.edited && (
            <Badge color="zinc" className="text-xs">Edited</Badge>
          )}
        </View>

        <CatalystText numberOfLines={2} className="mt-1 text-zinc-600 dark:text-zinc-400"> {/* Added text color */}
          {item.transcription ? item.transcription : (<CatalystText className="italic text-zinc-500 dark:text-zinc-500">No transcription available</CatalystText>)} {/* Added text color */}
        </CatalystText>
      </Pressable>
    );
  };

  // Define renderEmptyList and renderFooter *inside* the RecordingsScreen component scope
  const renderEmptyList = () => {
    if (isLoading) {
      return (
        // Replace style={styles.emptyContainer} with Tailwind
        <View className="flex-1 justify-center items-center p-8">
          <ActivityIndicator size="large" color={primaryColor} />
          <CatalystText className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">Loading mind posts...</CatalystText>
        </View>
      );
    }

    return (
      // Replace style={styles.emptyContainer} with Tailwind
      <View className="flex-1 justify-center items-center p-8">
        <IconSymbol size={64} name="mic.slash" color="#999" />
        <CatalystText className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">No recordings yet</CatalystText>
        <CatalystText className="mt-1 text-center text-zinc-600 dark:text-zinc-400"> {/* Added text color */}
          Tap the Record tab to create your first mind post
        </CatalystText>
      </View>
    );
  };

  const renderFooter = () => {
    if (!hasNextPage) return null;

    return (
      // Replace style={styles.footerContainer} with Tailwind
      <View className="py-4 items-center">
        <ActivityIndicator size="small" color={primaryColor} />
      </View>
    );
  };
  // End of helper function definitions inside component

  return (
    // Replace style={styles.container} with Tailwind classes
    <ThemedView className="flex-1 p-4 pt-16"> {/* Added pt-16 for safe area approx */}
      {/* Replace style={styles.header} with Tailwind classes */}
      <View className="flex-row justify-between items-center mb-4">
        <Heading>Recordings</Heading>
        {totalCount > 0 && (
          <CatalystText className="text-zinc-500 dark:text-zinc-400">{totalCount} total</CatalystText>
        )}
      </View>

      {error && (
        // Replace style={styles.errorContainer} with Tailwind classes
        <View className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg mb-4 border border-red-200 dark:border-red-800/30">
          <CatalystText className="text-sm text-red-700 dark:text-red-400">{error}</CatalystText>
        </View>
      )}

      <FlatList
        data={brainDumps}
        renderItem={renderBrainDumpItem}
        keyExtractor={(item) => item.id}
        // Removed contentContainerStyle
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
