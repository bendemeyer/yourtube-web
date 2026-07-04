<script setup lang="ts">
import VideoList from '@/components/video/VideoList.vue';
import { HistoryGetter } from '@/lib/videosApi';
import { useRoute } from 'vue-router';

const route = useRoute();

const videoGetter = new HistoryGetter();
</script>

<template>
  <VideoList v-bind:getter="videoGetter" :key="route.query.q as string" />
</template>
