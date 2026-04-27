import { useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function ImageDetailsScreen() {
  const params = useLocalSearchParams();
  const imageUrl = Array.isArray(params.imageUrl) ? params.imageUrl[0] : params.imageUrl;
  const username = Array.isArray(params.username) ? params.username[0] : params.username;
  const likesParam = Array.isArray(params.likes) ? params.likes[0] : params.likes;
  const likes = Number(likesParam || 0);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
        <View style={styles.meta}>
          <Text style={styles.username}>{username || 'Unknown User'}</Text>
          <Text style={styles.likes}>♥ {likes.toLocaleString()} likes</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    backgroundColor: '#f1f5f9',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#e2e8f0',
  },
  meta: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 4,
  },
  username: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
  },
  likes: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
});
