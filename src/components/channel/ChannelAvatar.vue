<script setup lang="ts">
const props = defineProps<{
  size: number;
  url: string;
}>();
</script>

<template>
  <div class="channel-avatar-container">
    <img :src="props.url" :width="props.size" :height="props.size" />
  </div>
</template>

<style>
.channel-avatar-container {
  overflow: hidden;
  border-radius: 50%;
  display: inline-block;
  line-height: 0;
}
</style>
