<script setup lang="ts">
import VideoList from '@/components/video/VideoList.vue';
import { VideoGetter } from '@/lib/videosApi';
import { watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const props = defineProps<{
  query: string;
}>();

watch(
  () => route.query.q,
  (newq) => {
    videoGetter = new VideoGetter({
      type: 'video',
      q: newq as string,
    });
  }
);

let videoGetter = new VideoGetter({
  type: 'video',
  q: props.query,
});
</script>

<template>
    <VideoList v-bind:getter="videoGetter" :key="route.query.q as string" />
</template>
