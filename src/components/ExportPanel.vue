<script setup lang="ts">
import { computed, ref } from 'vue';
import { FORMATS, exportPalette, type ExportFormat } from '../lib/exporters';
import { download, useClipboard } from '../composables/clipboard';

const props = defineProps<{ colors: string[] }>();
const format = ref<ExportFormat>('css');
const code = computed(() => exportPalette(props.colors, format.value));
const ext = computed(() => FORMATS.find((f) => f.id === format.value)!.ext);
const { copied, copy } = useClipboard();
</script>

<template>
  <section class="panel" aria-labelledby="export-h">
    <h2 id="export-h">Export</h2>
    <p class="sub">Use the palette in your stack.</p>
    <div class="seg" role="tablist" aria-label="Export format">
      <button v-for="f in FORMATS" :key="f.id" role="tab" :aria-selected="format === f.id" @click="format = f.id">{{ f.label }}</button>
    </div>
    <pre class="code" role="tabpanel"><code>{{ code }}</code></pre>
    <div class="row">
      <button class="btn primary" @click="copy(code, 'export')">{{ copied === 'export' ? 'Copied!' : 'Copy' }}</button>
      <button class="btn" @click="download(`palette.${ext}`, code)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
        Download .{{ ext }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.seg { margin-bottom: 12px; }
.row { display: flex; gap: 8px; margin-top: 12px; }
</style>
