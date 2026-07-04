<script setup lang="ts">
import VideoCard from './VideoCard.vue';
import type { Getter, VideoResult } from '@/lib/videosApi';
import { onMounted, ref } from 'vue';

const props = defineProps<{
  getter: Getter;
}>();

const canLoadMore = ref(false);
const videos = ref([] as VideoResult[]);

onMounted(() => {
  loadMore();
});

const loadMore = async () => {
  videos.value.push(...(await props.getter.nextBatch()));
  canLoadMore.value = !props.getter.isComplete();
};
</script>

<template>
  <ul class="videos-list">
    <li v-for="video in videos" :key="video.id">
      <VideoCard :video-details="video" />
    </li>
  </ul>
  <Button class="load-more" v-if="canLoadMore" @click="loadMore" label="Load More..." />
</template>

<style lang="css" scoped>
.load-more {
  margin-top: 1em;
  float: right;
}
</style>
