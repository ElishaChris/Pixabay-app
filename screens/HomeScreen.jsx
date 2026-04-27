import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { ImageCard } from '@/components/image-card';
import { usePixabaySearch } from '@/hooks/use-pixabay-search';

export default function HomeScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('Football');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    error,
    isError,
  } = usePixabaySearch(searchTerm);

  const images = useMemo(() => {
    const seen = new Set();
    const merged = data?.pages.flatMap((page) => page.images) ?? [];

    return merged.filter((image) => {
      if (seen.has(image.id)) return false;
      seen.add(image.id);
      return true;
    });
  }, [data]);
  const cardWidth = useMemo(() => {
    const maxWidth = isLandscape ? 760 : 680;
    const horizontalSpace = 10;
    return Math.min(width - horizontalSpace, maxWidth);
  }, [width, isLandscape]);

  const totalHits = data?.pages[0]?.totalHits ?? 0;
  const isShowingCachedData = data?.pages?.some((page) => page.fromCache) ?? false;
  const renderImageCard = useCallback(
    ({ item }) => (
      <View style={[styles.cardWrap, { width: cardWidth }]}>
        <ImageCard
          imageUrl={item.imageUrl}
          username={item.username}
          likes={item.likes}
          onPress={() =>
            router.push({
              pathname: '/image/[id]',
              params: {
                id: String(item.id),
                imageUrl: item.imageUrl,
                username: item.username,
                likes: String(item.likes),
              },
            })
          }
        />
      </View>
    ),
    [cardWidth, router]
  );
  const getKey = useCallback((item) => `pixabay-${item.id}`, []);
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const scrollToTop = useCallback(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  useEffect(() => {
    if (!isSearchActive) return;

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    return () => clearTimeout(timer);
  }, [isSearchActive]);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <Pressable onPress={scrollToTop} hitSlop={8}>
          <Text style={styles.headerTitle}>Pixabay</Text>
        </Pressable>
      ),
    });
  }, [navigation, scrollToTop]);

  return (
    <View style={styles.screen}>
      <FlatList
        ref={listRef}
        data={images}
        keyExtractor={getKey}
        renderItem={renderImageCard}
        contentContainerStyle={[styles.content, isLandscape && styles.contentLandscape]}
        initialNumToRender={6}
        maxToRenderPerBatch={10}
        windowSize={7}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.6}
        ListHeaderComponent={
          <View style={[styles.header, { width: cardWidth }]}>
            {isSearchActive ? (
              <View style={styles.searchRow}>
                <TextInput
                  ref={inputRef}
                  value={searchTerm}
                  onChangeText={setSearchTerm}
                  placeholder="Search images (e.g. nature)"
                  style={styles.input}
                />
                <Pressable onPress={() => setIsSearchActive(false)} style={styles.cancelButton}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
              </View>
            ) : null}
  
            {isShowingCachedData ? (
              <Text style={styles.cacheInfo}>Offline mode: showing cached images.</Text>
            ) : null}
            {isError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>Couldn&apos;t load images</Text>
                <Text style={styles.error}>
                  {error?.message || 'Something went wrong. Please try again.'}
                </Text>
                <Pressable onPress={refetch} style={styles.retryButton}>
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color="#2563eb" />
              <Text style={styles.footerText}>Loading more...</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.initialLoader}>
              <ActivityIndicator size="large" color="#2563eb" />
              <Text style={styles.loaderText}>Loading images...</Text>
            </View>
          ) : isError ? (
            <View style={styles.initialLoader}>
              <Text style={styles.empty}>Unable to load feed.</Text>
              <Pressable onPress={refetch} style={styles.retryButton}>
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : !isFetching ? (
            <Text style={styles.empty}>No images found.</Text>
          ) : null
        }
      />

      {!isSearchActive ? (
        <View style={styles.bottomBarWrap}>
          <Pressable
            style={styles.bottomSearchButton}
            onPress={() => {
              listRef.current?.scrollToOffset({ offset: 0, animated: true });
              setIsSearchActive(true);
            }}>
            <MaterialIcons name="search" size={20} color="#ffffff" />
            <Text style={styles.bottomSearchText}>Search</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  content: {
    paddingHorizontal: 0,
    paddingVertical: 10,
    paddingBottom: 84,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  contentLandscape: {
    paddingVertical: 14,
  },
  header: {
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 0,
    backgroundColor: '#f8fafc',
    marginBottom: 0,
  },
  cancelButton: {
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 0,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  cardWrap: {
    maxWidth: 760,
  },
  info: {
    fontSize: 13,
    color: '#334155',
    marginBottom: 6,
  },
  cacheInfo: {
    fontSize: 13,
    color: '#0f766e',
    marginBottom: 8,
  },
  error: {
    fontSize: 13,
    color: '#dc2626',
    marginBottom: 10,
  },
  errorBox: {
    backgroundColor: '#fff1f2',
    borderColor: '#fecdd3',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9f1239',
    marginBottom: 4,
  },
  empty: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 20,
  },
  initialLoader: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 10,
  },
  loaderText: {
    fontSize: 14,
    color: '#475569',
  },
  retryButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  retryText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  footerLoader: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  footerText: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
  },
  bottomBarWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 12,
    alignItems: 'center',
  },
  bottomSearchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0f172a',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
    shadowColor: '#0f172a',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  bottomSearchText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});
