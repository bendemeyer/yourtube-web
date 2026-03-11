import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useYouTubeIframeApi = defineStore('YouTubeIframeApi', () => {
  const isReady = ref(false);
  const makeReady = () => (isReady.value = true);
  return { isReady, makeReady };
});
