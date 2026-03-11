<script setup lang="ts">
import ChannelAvatar from '@/components/channel/ChannelAvatar.vue';
import VideoPlayer from '@/components/video/VideoPlayer.vue';
import { renderDescription } from '@/lib/utils';
import { getVideoDetails, type VideoResult } from '@/lib/videosApi';
import { useVideoCacheStore } from '@/stores/videoCache';
import { onMounted, ref } from 'vue';

const props = defineProps<{
  videoId: string;
  start: string;
}>();

const videoCache = useVideoCacheStore();
const dataReady = ref(false);
const videoResult = ref({} as VideoResult);
const channelLink = ref('');
const offset = ref(parseInt(props.start) || 0);

const initVideo = (video: VideoResult) => {
  videoResult.value = video;
  channelLink.value = `/channel/${video}`;
  if (video.startAt) {
    offset.value = video.startAt;
  }

  dataReady.value = true;
};

if (videoCache.hasVideo(props.videoId)) {
  initVideo(videoCache.getVideo(props.videoId) as VideoResult);
}

onMounted(async () => {
  if (!dataReady.value) {
    initVideo(await getVideoDetails(props.videoId));
  }
});

const baseUrl = `${window.location.protocol}//${window.location.host}`;
</script>

<template>
  <div class="video-content" v-if="dataReady">
    <h2 class="video-title">{{ videoResult.title }}</h2>
    <div id="player">
      <VideoPlayer :video-id="videoResult.id" :start="offset" />
    </div>
    <div id="details">
      <div id="channel-info">
        <RouterLink :to="channelLink">
          <ChannelAvatar :size="40" v-bind:url="videoResult.channel.thumbnails[0]" />
          <h3>{{ videoResult.channel.title }}</h3>
        </RouterLink>
      </div>
      <p class="description" v-html="renderDescription(videoResult.description, baseUrl)"></p>
    </div>
  </div>
</template>

<style lang="css" scoped>
h2.video-title {
  margin-bottom: 1em;
}

#player {
  aspect-ratio: 16/9;
  width: 100%;
}

#details {
  margin-top: 1em;
}

#channel-info a {
  display: flex;
  align-items: center;
}

#channel-info h3 {
  display: inline-block;
  margin-left: 10px;
}

.description {
  margin-top: 1em;
}
</style>
