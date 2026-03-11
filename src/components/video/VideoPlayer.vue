<script setup lang="ts">
/// <reference types="youtube" />
import { useUserStore } from '@/stores/user';
import { useYouTubeIframeApi } from '@/stores/youtubeIframeApi';
import { storeToRefs } from 'pinia';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps<{
  videoId: string;
  start: number;
}>();

type XMLHttpRequestConstructor = {
  new (): XMLHttpRequest;
  prototype: XMLHttpRequest;
  readonly UNSENT: 0;
  readonly OPENED: 1;
  readonly HEADERS_RECEIVED: 2;
  readonly LOADING: 3;
  readonly DONE: 4;
};

const userStore = useUserStore();
const player = ref({} as YT.Player);

const initializePlayer = () => {
  //player.value = new YT.Player('video-player');
};

const reportProgress = () => {
  // navigator.sendBeacon(
  //   `${import.meta.env.VITE_BASE_API_URL}/user/${userStore.id}/view/${props.videoId}`,
  //   player.value.getCurrentTime().toString()
  // );
};

const proxyXMLHttpRequest = (orig: XMLHttpRequestConstructor): XMLHttpRequestConstructor => {
  class ProxyXMLHttpRequest extends XMLHttpRequest {
    constructor() {
      super();
    }

    private _open = orig.prototype.open;
    private _send = orig.prototype.send;

    public open(
      method: string,
      url: string | URL,
      isArray?: boolean,
      username?: string,
      password?: string
    ) {
      if (typeof url === 'string' && url.startsWith('/')) {
        url = `/proxy${url}`;
      }

      return this._open(method, url, isArray as boolean, username, password);
    }

    public send(data?: Document | XMLHttpRequestBodyInit) {
      if (typeof data === 'string') {
        const parsedData = JSON.parse(data);
        if (parsedData.playbackContext?.contentPlaybackContext?.signatureTimestamp) {
          parsedData.playbackContext.contentPlaybackContext.signatureTimestamp = 'sts';
        }

        data = JSON.stringify(parsedData);
      }

      return this._send(data);
    }
  }

  return ProxyXMLHttpRequest;
};

onMounted(async () => {
  const iframeHtml = await (
    await fetch(`${import.meta.env.VITE_BASE_PROXY_URL}/embed/${props.videoId}?enablejsapi=1&rel=0`)
  ).text();
  const iframeDoc = new DOMParser().parseFromString(iframeHtml, 'text/html');
  const baseTag = iframeDoc.createElement('base');
  baseTag.href = 'https://www.youtube.com';
  iframeDoc.getElementsByTagName('head')[0].prepend(baseTag);
  const styleTag = iframeDoc.createElement('style');
  styleTag.lang = 'text/css';
  styleTag.append(
    '.ytp-pause-overlay, .ytp-chrome-top, .ytp-youtube-button { display: none !important; }'
  );
  iframeDoc.getElementsByTagName('head')[0].append(styleTag);
  const iframeElem = document.createElement('iframe');
  iframeElem.width = '100%';
  iframeElem.height = '100%';
  document.getElementById('video-iframe-container')?.appendChild(iframeElem);

  (iframeElem.contentWindow as Window & typeof globalThis).XMLHttpRequest = proxyXMLHttpRequest(
    (iframeElem.contentWindow as Window & typeof globalThis).XMLHttpRequest
  );

  const originalFetch = (iframeElem.contentWindow as Window & typeof globalThis).fetch;
  (iframeElem.contentWindow as Window & typeof globalThis).fetch = async (
    request: URL | RequestInfo,
    init?: RequestInit
  ) => {
    if (
      (typeof request === 'string' && request.startsWith('/')) ||
      (request instanceof Request && request.url.startsWith('/'))
    ) {
      return originalFetch.call(this, `/proxy${request}`, init);
    }

    const parsedUrl =
      request instanceof Request ? new URL(request.url) : new URL(request.toString());

    if (parsedUrl.host === 'www.youtube.com') {
      parsedUrl.protocol = window.location.protocol;
      parsedUrl.host = window.location.host;
      parsedUrl.pathname = `/proxy${parsedUrl.pathname}`;
    }

    const modifiedRequest =
      request instanceof Request ? new Request(parsedUrl, request) : parsedUrl;
    return originalFetch.call(this, modifiedRequest, init);
  };

  (iframeElem.contentWindow as Window).location.search = '?enablejsapi=1&rel=0';
  (iframeElem.contentDocument as Document).write(iframeDoc.documentElement.outerHTML);

  const { isReady } = storeToRefs(useYouTubeIframeApi());
  if (isReady.value) {
    initializePlayer();
  } else {
    watch(isReady, () => {
      initializePlayer();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      reportProgress();
    }
  });
});

onBeforeUnmount(() => {
  reportProgress();
});

const iframeSrc = `https://www.youtube.com/embed/${props.videoId}?enablejsapi=1&rel=0`;
</script>

<template>
  <div id="video-iframe-container">
    <!--<iframe :src="iframeSrc" width="100%" height="100%"></iframe>-->
  </div>
</template>

<style lang="css" scoped>
#video-iframe-container {
  width: 100%;
  height: 100%;
}
</style>
