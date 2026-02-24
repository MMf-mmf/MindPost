import { StyleSheet } from 'react-native';
import { ThemedView } from '../../components/ThemedView';
import ChatInterface from '../../components/brain-dumps/ChatInterface';

export default function ChatScreen() {
  return (
    <ThemedView style={styles.container}>
      <ChatInterface />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
