<script setup lang="ts">
/// <reference types="youtube" />
import { useUserStore } from '@/stores/user';
import { useYouTubeIframeApi } from '@/stores/youtubeIframeApi';
import { storeToRefs } from 'pinia';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps<{
  videoId: string;
  start: number;
}>();

const userStore = useUserStore();
const player = ref({} as YT.Player);
const loaded = ref(false);

const initializePlayer = () => {
  player.value = new YT.Player('video-player', {
    height: '100%',
    width: '100%',
    videoId: props.videoId,
    playerVars: {
      start: props.start,
      enablejsapi: 1,
      rel: 0,
    },
    events: {
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.PLAYING) {
          loaded.value = true;
        }
      },
    },
  });
};

const reportProgress = () => {
  if (!loaded.value) {
    return;
  }

  navigator.sendBeacon(
    `${import.meta.env.VITE_BASE_API_URL}/user/${userStore.id}/view/${props.videoId}`,
    JSON.stringify({ progress: Math.floor(player.value.getCurrentTime()) })
  );
};

onMounted(async () => {
  const { isReady } = storeToRefs(useYouTubeIframeApi());
  if (isReady.value) {
    initializePlayer();
  } else {
    watch(isReady, () => {
      initializePlayer();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      reportProgress();
    }
  });
});

onBeforeUnmount(() => {
  reportProgress();
});

//const iframeSrc = `https://www.youtube.com/embed/${props.videoId}?enablejsapi=1&rel=0&start=${props.start}`;
</script>

<template>
  <div id="video-player"></div>
</template>

<style lang="css" scoped>
#video-iframe-container {
  width: 100%;
  height: 100%;
}
</style>
