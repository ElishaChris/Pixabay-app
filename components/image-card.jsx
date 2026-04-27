import { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

function ImageCardBase({ imageUrl, username, likes, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.header}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{username.slice(0, 1).toUpperCase()}</Text>
          </View>
          <Text style={styles.username} numberOfLines={1}>
            {username}
          </Text>
        </View>
        <MaterialIcons name="more-horiz" size={20} color="#0f172a" />
      </View>

      <Image source={{ uri: imageUrl }} style={styles.photo} resizeMode="cover" />

      <View style={styles.footer}>
        <View style={styles.actions}>
          <View style={styles.leftActions}>
            <MaterialIcons name="favorite-border" size={24} color="#0f172a" />
            <MaterialIcons name="chat-bubble-outline" size={22} color="#0f172a" />
            <MaterialIcons name="send" size={21} color="#0f172a" />
          </View>
          <MaterialIcons name="bookmark-border" size={24} color="#0f172a" />
        </View>
        <Text style={styles.likes}>♥ {likes.toLocaleString()} likes</Text>
        <Text style={styles.caption} numberOfLines={2}>
          <Text style={styles.captionUser}>{username} </Text>
          Captured a beautiful moment from Pixabay.
        </Text>
        <Text style={styles.time}>2 hours ago</Text>
      </View>
    </Pressable>
  );
}

export const ImageCard = memo(ImageCardBase);

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 18,
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.96,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  photo: {
    width: '100%',
    aspectRatio: 1.02,
    backgroundColor: '#e2e8f0',
  },
  footer: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  likes: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  caption: {
    marginTop: 6,
    fontSize: 13.5,
    color: '#1f2937',
    lineHeight: 18,
  },
  captionUser: {
    fontWeight: '700',
    color: '#0f172a',
  },
  time: {
    marginTop: 6,
    fontSize: 11.5,
    textTransform: 'uppercase',
    color: '#94a3b8',
  },
});
