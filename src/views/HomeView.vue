<script setup lang="ts">
import VideoList from '@/components/video/VideoList.vue';
import { VideoGetter } from '@/lib/videosApi';

const videoGetter = new VideoGetter({ type: 'video' });
</script>

<template>
  <VideoList :getter="videoGetter" />
</template>
