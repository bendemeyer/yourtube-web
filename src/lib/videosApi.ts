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
  nextPageToken?: string;
  prevPageToken?: string;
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
  startAt?: number;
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

export const getVideoDetails = async (videoId: string) => {
  const result = await client.get(`/video/${videoId}`);
  const response = result.data as VideoResponse;
  addToCache(response.video);
  return response.video;
};

export class VideoGetter {
  private params: Record<string, string | string[]>;
  private nextPageToken: string = '';
  private exhausted: boolean = false;
  private readonly url: string = '/videos';

  constructor(params: Record<string, string | string[]>) {
    this.params = params;
  }

  private buildQueryString(pageToken?: string) {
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

    if (pageToken) {
      qs.append('pageToken', pageToken);
    }

    return qs.toString();
  }

  public async nextBatch() {
    if (this.exhausted) {
      return [];
    }

    const urlParts = [this.url];
    const query = this.buildQueryString(this.nextPageToken);
    if (query) {
      urlParts.push(query);
    }

    const result = await client.get(urlParts.join('?'));
    console.log(result.data);
    const response = result.data as VideosResponse;
    if (result.status !== 200) {
      throw new Error(response.error as string);
    }

    if (response.nextPageToken) {
      this.nextPageToken = response.nextPageToken;
    } else {
      this.nextPageToken = '';
      this.exhausted = true;
    }

    addToCache(...response.videos);
    return response.videos;
  }

  public isComplete() {
    return !this.exhausted;
  }
}
