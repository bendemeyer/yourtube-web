<script setup lang="ts">
const props = defineProps<{
  url: string;
  progress: number;
  duration: number;
}>();

const percentComplete = Math.floor((props.progress / props.duration) * 100);
const progressStyle = `width: ${percentComplete}%`;
const backgroundStyle = `background-image: url("${props.url}")`;

const durationHours = Math.floor(props.duration / 3600);
const durationMinutes = Math.floor((props.duration - durationHours * 3600) / 60);
const durationSeconds = props.duration - durationHours * 3600 - durationMinutes * 60;
const displayHours = durationHours ? `${durationHours}:` : '';
const displayMinutes = durationHours ? `${durationMinutes}`.padStart(2, '0') : `${durationMinutes}`;
const displaySeconds = `${durationSeconds}`.padStart(2, '0');
</script>

<template>
  <div class="thumb-container" :style="backgroundStyle">
    <div class="video-thumb-duration-overlay">
      {{ displayHours }}{{ displayMinutes }}:{{ displaySeconds }}
    </div>
    <div v-if="props.progress" class="video-thumb-progress-overlay">
      <div class="progress-meter" :style="progressStyle"></div>
    </div>
  </div>
</template>

<style scoped>
.thumb-container {
  aspect-ratio: 16/8.9;
  overflow: hidden;
  float: left;
  border-radius: 1em;
  width: 100%;
  background-position-y: center;
  background-size: 100%;
  position: relative;
}

.thumb-container .video-thumb-progress-overlay {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 0.3em;
  background-color: rgb(64 64 64 / 60%);
}

.thumb-container .video-thumb-progress-overlay .progress-meter {
  height: 100%;
  background-color: red;
  min-width: 5%;
}

.thumb-container .video-thumb-duration-overlay {
  margin: 0.8em;
  position: absolute;
  right: 0;
  bottom: 0;
  color: white;
  padding: 0.3em;
  border-radius: 0.3em;
  line-height: 1;
  background-color: rgb(0 0 0 / 60%);
  font-size: 0.8em;
}
</style>
