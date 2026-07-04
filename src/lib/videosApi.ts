import { useUserStore } from '@/stores/user';
import { useVideoCacheStore } from '@/stores/videoCache';
import axios, { type AxiosInstance } from 'axios';

let client: AxiosInstance;

export const setupClient = (token: string) => {
  client = axios.create({
    baseURL: import.meta.env.VITE_BASE_API_URL,
    headers: {
      common: {
        Authorization: `Bearer ${token}`,
      },
    },
  });
};

type VideoResponse = {
  success: boolean;
  error: string | boolean;
  video: VideoResult;
};

type VideosResponse = {
  success: boolean;
  error: string | boolean;
  totalResults: number;
  nextPage?: string;
  videos: VideoResult[];
};

export type VideoResult = {
  id: string;
  title: string;
  description: string;
  duration: number;
  thumbnails: string[];
  isShort: boolean;
  published: string;
  progress?: number;
  channel: {
    handle: string;
    title: string;
    thumbnails: string[];
  };
};

const addToCache = (...videos: VideoResult[]) => {
  const videoCache = useVideoCacheStore();
  videoCache.addVideos(...videos);
};

const getUserId = () => {
  const userStore = useUserStore();
  return userStore.id;
};

export const getVideoDetails = async (videoId: string) => {
  const result = await client.get(`/video/${videoId}`);
  const response = result.data as VideoResponse;
  addToCache(response.video);
  return response.video;
};

export interface Getter {
  nextBatch: () => Promise<VideoResult[]>;
  isComplete: () => boolean;
}

export class VideoGetter implements Getter {
  private params: Record<string, string | string[]>;
  private nextPage: string = '';
  private exhausted: boolean = false;
  private readonly url: string = `/user/${getUserId()}/videos`;

  constructor(params: Record<string, string | string[]>) {
    this.params = params;
  }

  private buildQueryString(page?: string) {
    const qs = new URLSearchParams();
    for (const [key, val] of Object.entries(this.params)) {
      if (Array.isArray(val) === false) {
        qs.append(key, val);
      } else {
        for (const entry of val) {
          qs.append(key, entry);
        }
      }
    }

    if (page) {
      qs.append('page', page);
    }

    return qs.toString();
  }

  public async nextBatch() {
    if (this.exhausted) {
      return [];
    }

    const urlParts = [this.url];
    const query = this.buildQueryString(this.nextPage);
    if (query) {
      urlParts.push(query);
    }

    const result = await client.get(urlParts.join('?'));
    const response = result.data as VideosResponse;
    if (result.status !== 200) {
      throw new Error(response.error as string);
    }

    if (response.nextPage) {
      this.nextPage = response.nextPage;
    } else {
      this.nextPage = '';
      this.exhausted = true;
    }

    addToCache(...response.videos);
    return response.videos;
  }

  public isComplete() {
    return this.exhausted;
  }
}

export class HistoryGetter implements Getter {
  public async nextBatch() {
    const url = `/user/${getUserId()}/views`;
    const result = await client.get(url);
    const response = result.data as VideosResponse;
    if (result.status !== 200) {
      throw new Error(response.error as string);
    }

    addToCache(...response.videos);
    return response.videos;
  }

  public isComplete() {
    return true;
  }
}
