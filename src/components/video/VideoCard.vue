<script setup lang="ts">
import ChannelAvatar from '../channel/ChannelAvatar.vue';
import { friendlyTime, renderDescription } from '@/lib/utils';
import type { VideoResult } from '@/lib/videosApi';

const props = defineProps<{
  videoDetails: VideoResult;
}>();

const videoLink = `/video/${props.videoDetails.id}`;
const channelLink = `/channel/${props.videoDetails.channel.handle}`;
const renderedDescription = renderDescription(
  props.videoDetails.description,
  `${window.location.protocol}//${window.location.host}`
);
const readableDate = new Date(Date.parse(props.videoDetails.published)).toLocaleString('en-US', {
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  hour12: true,
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
});
</script>

<template>
  <div class="video-card grid grid-cols-2">
    <div class="video-card-thumb">
      <RouterLink :to="videoLink">
        <VideoThumb
          :url="videoDetails.thumbnails[3]"
          :progress="videoDetails.progress || 0"
          :duration="props.videoDetails.duration"
        />
      </RouterLink>
    </div>
    <div class="video-card-content">
      <div class="video-card-content-title">
        <RouterLink :to="videoLink">
          <h2 class>{{ videoDetails.title }}</h2>
        </RouterLink>
      </div>
      <div class="video-card-content-channel">
        <RouterLink :to="channelLink">
          <ChannelAvatar :url="props.videoDetails.channel.thumbnails[0]" :size="25" />
          <h3>{{ props.videoDetails.channel.title }}</h3>
        </RouterLink>
      </div>
      <div class="video-card-content-description">
        <p v-html="renderedDescription"></p>
      </div>
      <div class="video-card-content-published" :title="readableDate">
        {{ friendlyTime(videoDetails.published) }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.video-card {
  margin-top: 1em;
}

.video-card-content {
  margin-left: 1em;
}

.video-card-content-title h2 {
  font-size: 1.5em;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  line-clamp: 2;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.video-card-content-channel {
  margin-top: 1em;
}

.video-card-content-channel a {
  display: flex;
  align-items: center;
}

.video-card-content-channel h3 {
  display: inline-block;
  margin-left: 0.5em;
  font-size: 1em;
}

.video-card-content-description {
  font-size: 0.8em;
  margin-top: 1em;
  overflow: hidden;
  text-overflow: ellipsis;
  line-clamp: 2;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.video-card-content-published {
  margin-top: 1em;
  font-size: 0.8em;
  text-align: right;
}
</style>
