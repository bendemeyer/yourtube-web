import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUserStore = defineStore(
  'user',
  () => {
    // Specify a dummy user account at build time until auth gets implemented
    const id = ref(import.meta.env.VITE_USER_ID);
    const name = ref('');
    const avatar = ref('');
    const googleToken = ref('');
    const apiToken = ref('');

    return {
      id,
      name,
      avatar,
      googleToken,
      apiToken,
    };
  },
  {
    persist: true,
  }
);
