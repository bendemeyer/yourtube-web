<script setup lang="ts">
import { setupClient } from './lib/videosApi';
import { useYouTubeIframeApi } from '@/stores/youtubeIframeApi';
import 'primeicons/primeicons.css';
import { onMounted, ref } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';

const router = useRouter();

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
  }
}

onMounted(() => {
  window.onYouTubeIframeAPIReady = () => {
    useYouTubeIframeApi().makeReady();
  };

  const ytScript = document.createElement('script');
  ytScript.src = 'https://www.youtube.com/iframe_api';
  document.head.prepend(ytScript);

  setupClient('blahblahblah');
});

const searchQuery = ref('');

const executeSearch = () => {
  router.push(`/search?q=${encodeURIComponent(searchQuery.value)}`);
};
</script>

<template>
  <header>
    <Toolbar>
      <template #start>
        <h1><RouterLink to="/">YourTube</RouterLink></h1>
      </template>

      <template #center>
        <IconField>
          <InputIcon>
            <i class="pi pi-search" />
          </InputIcon>
          <InputText placeholder="Search" v-model="searchQuery" @keyup.enter="executeSearch" />
        </IconField>
      </template>

      <template #end>
        <SplitButton label="User" :model="[{ label: 'Log In' }, { label: 'Log Out' }]"></SplitButton
      ></template>
    </Toolbar>
  </header>

  <div id="grid-container" class="grid sm:grid-cols-1 md:grid-cols-4 lg:grid-cols-5">
    <nav class="col-span-1">
      <h3><i class="pi pi-home"></i><RouterLink to="/">Home</RouterLink></h3>
      <h3><i class="pi pi-history"></i><RouterLink to="/history">History</RouterLink></h3>
    </nav>

    <main class="md:col-span-3 lg:col-span-4">
      <RouterView />
    </main>
  </div>

  <footer></footer>
</template>

<style lang="css" scoped>
header {
  margin-bottom: 1em;
}

nav {
  padding-left: 1em;
}

nav h3 {
  padding: 0.25em 0;
}

nav h3 i {
  padding-right: 0.75em;
  color: #888888;
}
</style>
