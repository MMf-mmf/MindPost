import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Keyboard,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  KeyboardEvent,
  Alert, // Added Alert import
} from 'react-native';
import { chatWithBrainDumps } from '../../lib/api/brain-dumps';
import { useThemeColor } from '../../hooks/useThemeColor';
import { IconSymbol } from '../ui/IconSymbol';
import { Heading } from '@/components/catalyst/Heading'; // Import Heading
import { Text as CatalystText } from '@/components/catalyst/Text'; // Import Catalyst Text
import { Textarea } from '@/components/catalyst/Textarea'; // Import Textarea
import { Button } from '@/components/catalyst/Button'; // Import Button

interface Message {
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // Removed error state: const [error, setError] = useState<string | null>(null);
  // Removed keyboardVisible state
  const scrollViewRef = useRef<ScrollView>(null);

  // Use specific colors for styling, potentially derived from useThemeColor or hardcoded Catalyst values
  const tintColor = useThemeColor({}, 'tint'); // Keep for loading indicator for now
  // Define background color variable for SafeAreaView based on theme
  const backgroundColor = useThemeColor({ light: 'white', dark: '#18181b' }, 'background'); // Match View className bg-white dark:bg-zinc-900
  const userBubbleBg = 'bg-blue-600 dark:bg-blue-500';
  const assistantBubbleBg = 'bg-zinc-100 dark:bg-zinc-800';
  const userTextColor = 'text-white'; // Ensure user messages are in white
  const assistantTextColor = 'text-zinc-900 dark:text-white';
  const timestampColor = 'text-white/70'; // For user messages
  const assistantTimestampColor = 'text-zinc-500 dark:text-zinc-400'; // For assistant messages

  // Removed Keyboard listeners useEffect

  const handleSend = useCallback(async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    // Removed: setError(null);
    Keyboard.dismiss();

    try {
      const response = await chatWithBrainDumps(userMessage.text);
      
      const assistantMessage: Message = {
        text: response.response,
        sender: 'assistant',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      scrollViewRef.current?.scrollToEnd({ animated: true });
    } catch (err: any) {
      // Use Alert for error feedback instead of inline message
      Alert.alert(
        "Chat Error",
        err.message || 'Failed to get response from the assistant.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [inputText, isLoading]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidView}
        // keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0} // Adjust offset as needed, especially for iOS header/tabbar
      >
        {/* Apply Catalyst background colors */}
        <View className="flex-1 bg-white dark:bg-zinc-900">
          {/* Header with Catalyst styling */}
          <View className="h-[60px] flex-row items-center justify-center px-4 border-b border-zinc-950/10 dark:border-white/10 bg-white dark:bg-zinc-900 z-10">
            <Heading className="text-lg">Chat with Your Brain</Heading>
          </View>

          <ScrollView
            ref={scrollViewRef}
            className="flex-1" // Take remaining space
            contentContainerStyle={[
              styles.messagesContent, // Keep padding
              messages.length === 0 && styles.emptyMessagesContent // Keep empty state styling
            ]}
            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.map((message, index) => (
              // Apply message bubble styling with NativeWind
              <View
                key={index}
                className={`max-w-[80%] my-1 py-2 px-3 rounded-xl ${
                  message.sender === 'user'
                    ? `self-end ${userBubbleBg}`
                    : `self-start ${assistantBubbleBg}`
                }`}
              >
                {/* Use CatalystText for message content */}
                <CatalystText
                  className={`text-base ${
                  message.sender === 'user' ? userTextColor : assistantTextColor
                  }`}
                  style={message.sender === 'user' ? { color: 'white' } : undefined}
                >
                  {message.text}
                </CatalystText>
                 {/* Use CatalystText for timestamp */}
                <CatalystText
                  className={`text-xs mt-1 text-right ${
                    message.sender === 'user' ? timestampColor : assistantTimestampColor
                  }`}
                >
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </CatalystText>
              </View>
            ))}
            {isLoading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={tintColor} />
              </View>
            )}
            {/* Removed inline error display block */}
          </ScrollView>

          {/* Input area with Catalyst styling */}
          {/* Removed conditional margin based on keyboardVisible */}
          <View
            className="flex-row items-center p-4 border-t border-zinc-950/10 dark:border-white/10 bg-zinc-50 dark:bg-zinc-800"
          >
            {/* Replace TextInput with Textarea */}
            <Textarea
              className="flex-1 mr-3 max-h-28" // Allow growth, add margin, limit height
              value={inputText}
              onChangeText={setInputText}
              placeholder="Chat with your brain..."
              // placeholderTextColor handled by Textarea component
              // multiline handled by Textarea component
              maxLength={1000}
              returnKeyType="send" // Keep return key behavior
              onSubmitEditing={handleSend} // Keep submit on return
              blurOnSubmit={false} // Keep blur behavior
            />
            {/* Replace TouchableOpacity with Button */}
            <Button
              variant="solid"
              color="blue" // Use Catalyst color
              onPress={handleSend}
              disabled={!inputText.trim() || isLoading}
              className="w-11 h-11 rounded-full items-center justify-center" // Circular button
            >
              <IconSymbol
                name="arrow.up"
                size={20}
                color="white"
                // Disabled state styling is handled by Button component's opacity
              />
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoidView: {
    flex: 1,
  },
  // container style handled by View className
  // header style handled by View className
  // headerTitle style handled by Heading className
  // messagesContainer style handled by ScrollView className
  messagesContent: { // Keep padding
    padding: 16,
    paddingBottom: 20,
  },
  emptyMessagesContent: { // Keep empty state flex
    flexGrow: 1,
  },
  // messageWrapper, userMessage, assistantMessage styles handled by View className
  // messageText, userMessageText, assistantMessageText styles handled by CatalystText className
  // timestamp style handled by CatalystText className
  loadingContainer: { // Keep loading container style
    padding: 16,
    alignItems: 'center',
  },
  // errorContainer, errorText styles handled by View/CatalystText className
  // inputContainer, inputContainerWithMargin styles handled by View className
  // input style handled by Textarea className
  // sendButton, sendButtonPressed, sendButtonDisabled styles handled by Button component/className
});
