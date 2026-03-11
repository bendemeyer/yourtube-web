import type { VideoResult } from '@/lib/videosApi';
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useVideoCacheStore = defineStore('videoCache', () => {
  const videoMap = ref(new Map<string, VideoResult>());
  const videoSet = ref(new Set<string>());
  const maxCacheSize = parseInt(import.meta.env.VITE_VIDEO_CACHE_SIZE, 10);

  function addVideos(...videos: VideoResult[]) {
    for (const video of videos) {
      if (videoSet.value.has(video.id)) {
        videoSet.value.delete(video.id);
        videoSet.value.add(video.id);
        continue;
      }

      videoMap.value.set(video.id, video);
      videoSet.value.add(video.id);
      while (videoSet.value.size > maxCacheSize) {
        videoSet.value.delete(videoSet.value.values().next().value as string);
      }
    }
  }

  function getVideo(videoId: string) {
    return videoMap.value.get(videoId);
  }

  function hasVideo(videoId: string) {
    return videoSet.value.has(videoId);
  }

  return { addVideos, getVideo, hasVideo };
});
