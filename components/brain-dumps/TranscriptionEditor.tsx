import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import debounce from 'lodash/debounce';

import { IconSymbol } from '@/components/ui/IconSymbol';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useBrainDumpsStore } from '@/lib/store/brain-dumps-store';
import { Button } from '@/components/catalyst/Button'; // Import Catalyst Button
import { Text } from '@/components/catalyst/Text'; // Import Catalyst Text
import { Textarea } from '@/components/catalyst/Textarea'; // Import Catalyst Textarea (assuming it exists)
import { Field, Label } from '@/components/catalyst/Fieldset'; // Import Fieldset components for structure

interface TranscriptionEditorProps {
  uuid: string;
  initialText: string;
}

export function TranscriptionEditor({ uuid, initialText }: TranscriptionEditorProps) {
  const [text, setText] = useState(initialText);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const { updateBrainDump } = useBrainDumpsStore();

  const primaryColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'icon');
  const borderColor = useThemeColor({}, 'border');
  const cardBackgroundColor = useThemeColor({}, 'cardBackground'); // Use card background for input

  const saveChanges = async (newText: string) => {
    setIsSaving(true);
    try {
      await updateBrainDump(uuid, { transcription: newText });
    } catch (error) {
      Alert.alert('Error', 'Failed to save changes');
      setText(initialText); // Revert on failure
    } finally {
      // Add a small delay before hiding saving indicator for better UX
      setTimeout(() => setIsSaving(false), 300);
    }
  };

  const debouncedSave = useRef(
    debounce((newText: string) => {
      // Only save if text actually changed
      if (newText !== initialText) {
        saveChanges(newText);
      }
    }, 1000) // 1 second debounce
  ).current;

  useEffect(() => {
    return () => {
      debouncedSave.cancel();
    };
  }, [debouncedSave]);

  const handleTextChange = (newText: string) => {
    setText(newText);
    debouncedSave(newText);
  };

  const handleEditPress = () => {
    inputRef.current?.focus();
  };

  return (
    <View>
      <Field>
        <View className="flex-row justify-between items-center mb-2">
          <Label>Transcription</Label>
          <View className="flex-row items-center">
            {isSaving && (
              <View className="flex-row items-center mr-2">
                <ActivityIndicator size="small" color={primaryColor} />
                <Text className="text-xs ml-1" style={{ color: secondaryTextColor }}>Saving...</Text>
              </View>
            )}
            <Button variant="outline" onPress={handleEditPress}>
              <IconSymbol size={16} name="pencil" color={primaryColor} />
              <Text className="ml-1">Edit</Text>
            </Button>
          </View>
        </View>
        {/* Use Catalyst Textarea or styled TextInput */}
        <Textarea
          ref={inputRef}
          value={text}
          onChangeText={handleTextChange}
          placeholder="Transcription text..."
          // Adjust rows or use className for height control if Textarea supports it
          // className="min-h-[150px]" // Example using Tailwind for min-height
          style={{ minHeight: 150, textAlignVertical: 'top' }} // Use style for minHeight and alignment
        />
      </Field>
      {text === initialText && !isSaving && (
        <Text className="text-sm text-center mt-2" style={{ color: secondaryTextColor }}>
          Tap Edit or start typing to make changes
        </Text>
      )}
    </View>
  );
}
