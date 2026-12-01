import { ref } from 'vue';

/** Copy text and expose a short-lived "copied" key for UI feedback. */
export function useClipboard() {
  const copied = ref<string | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  async function copy(text: string, key = text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    copied.value = key;
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = null), 1400);
  }
  return { copied, copy };
}

export function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
