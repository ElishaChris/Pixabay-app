import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const PIXABAY_BASE_URL = 'https://pixabay.com/api/';
const PIXABAY_API_KEY = process.env.EXPO_PUBLIC_PIXABAY_API_KEY;
const CACHE_PREFIX = 'pixabay:search:';

function buildCacheKey(query, page, perPage) {
  return `${CACHE_PREFIX}${query.toLowerCase()}:page:${page}:perPage:${perPage}`;
}

async function readCachedPage(query, page, perPage) {
  const cacheKey = buildCacheKey(query, page, perPage);
  const cachedRaw = await AsyncStorage.getItem(cacheKey);
  if (!cachedRaw) return null;

  const cached = JSON.parse(cachedRaw);
  return {
    ...cached,
    fromCache: true,
  };
}

async function writeCachedPage(query, page, perPage, payload) {
  const cacheKey = buildCacheKey(query, page, perPage);
  await AsyncStorage.setItem(cacheKey, JSON.stringify(payload));
}

export async function fetchPixabayImages(
  query,
  page = 1,
  perPage = 20
) {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) {
    return {
      images: [],
      page,
      hasMore: false,
      totalHits: 0,
      fromCache: false,
    };
  }

  if (!PIXABAY_API_KEY) {
    const cachedPage = await readCachedPage(normalizedQuery, page, perPage);
    if (cachedPage) return cachedPage;
    throw new Error('Missing Pixabay API key. Set EXPO_PUBLIC_PIXABAY_API_KEY in .env');
  }

  let data;
  try {
    const response = await axios.get(PIXABAY_BASE_URL, {
      params: {
        key: PIXABAY_API_KEY,
        q: normalizedQuery,
        image_type: 'photo',
        page,
        per_page: perPage,
      },
      timeout: 15000,
    });
    data = response.data;
  } catch (error) {
    const cachedPage = await readCachedPage(normalizedQuery, page, perPage);
    if (cachedPage) return cachedPage;

    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const apiMessage = error.response?.data?.message;
      const message = apiMessage || error.message || 'Unable to fetch images from Pixabay.';
      throw new Error(status ? `Pixabay API error (${status}): ${message}` : message);
    }

    throw new Error('Unexpected error while fetching images.');
  }

  const images = (data.hits ?? []).map((hit) => ({
    id: hit.id,
    imageUrl: hit.webformatURL,
    username: hit.user,
    likes: hit.likes,
  }));

  const totalPages = Math.ceil((data.totalHits ?? 0) / perPage);

  const payload = {
    images,
    page,
    hasMore: page < totalPages && images.length > 0,
    totalHits: data.totalHits ?? 0,
    fromCache: false,
  };



  await writeCachedPage(normalizedQuery, page, perPage, payload);
  return payload;
}
