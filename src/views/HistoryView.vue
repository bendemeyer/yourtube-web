<script setup lang="ts">
import VideoList from '@/components/video/VideoList.vue';
import { VideoGetter } from '@/lib/videosApi';
import { useRoute } from 'vue-router';

const route = useRoute();

const videoGetter = new VideoGetter({ history: '1' });
</script>

<template>
  <VideoList v-bind:getter="videoGetter" :key="route.query.q as string" />
</template>
