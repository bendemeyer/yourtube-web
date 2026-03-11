import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUserStore = defineStore('user', () => {
  const id = ref('2');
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
});
