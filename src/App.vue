<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { HARMONIES, generate, harmonize, type Harmony, type Swatch } from './lib/harmony';
import { hexToHsl, hslToHex } from './lib/color';
import { decode, encode, toSwatches } from './lib/share';
import { addSaved, loadSaved, persistSaved, type SavedPalette } from './lib/saved';
import { useClipboard } from './composables/clipboard';
import { VISIONS, type Vision } from './lib/vision';
import PaletteStrip from './components/PaletteStrip.vue';
import ContrastPanel from './components/ContrastPanel.vue';
import GradientPanel from './components/GradientPanel.vue';
import ExportPanel from './components/ExportPanel.vue';
import SavedPanel from './components/SavedPanel.vue';

const DEFAULT: Swatch[] = ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51'].map((hex) => ({ hex, locked: false }));

const fromUrl = decode(location.hash);
const swatches = ref<Swatch[]>(fromUrl ? toSwatches(fromUrl) : DEFAULT);
const mode = ref<Harmony>(fromUrl?.mode ?? 'analogous');
const colors = computed(() => swatches.value.map((s) => s.hex));
const saved = ref<SavedPalette[]>(loadSaved());
const vision = ref<Vision>((new URLSearchParams(location.search).get('vision') as Vision) || 'normal');
const { copied, copy } = useClipboard();

// theme: ?theme= forces, else saved choice, else system preference
type Theme = 'light' | 'dark';
const forced = new URLSearchParams(location.search).get('theme');
const stored = (() => {
  try {
    return localStorage.getItem('colorcraft:theme');
  } catch {
    return null;
  }
})();
const theme = ref<Theme>(
  forced === 'dark' || forced === 'light'
    ? forced
    : stored === 'dark' || stored === 'light'
      ? stored
      : matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light',
);
watch(
  theme,
  (t) => {
    document.documentElement.dataset.theme = t;
    if (!forced) {
      try {
        localStorage.setItem('colorcraft:theme', t);
      } catch {
        /* ignore */
      }
    }
  },
  { immediate: true },
);

// keep the URL in sync so any palette is shareable
watch(
  [swatches, mode],
  () => history.replaceState(null, '', location.pathname + location.search + encode(swatches.value, mode.value)),
  { deep: true, immediate: true },
);
watch(saved, (s) => persistSaved(s), { deep: true });

function regenerate() {
  swatches.value = generate(swatches.value, mode.value);
}
function setMode(m: Harmony) {
  mode.value = m;
  // re-derive unlocked colors from the first locked one (or the first color) so the harmony is visible
  const anchor = swatches.value.find((s) => s.locked) ?? swatches.value[0];
  const fresh = harmonize(hexToHsl(anchor.hex), m, swatches.value.length).map(hslToHex);
  swatches.value = swatches.value.map((s, i) => (s.locked || s === anchor ? s : { hex: fresh[i], locked: false }));
}
function toggleLock(i: number) {
  swatches.value[i] = { ...swatches.value[i], locked: !swatches.value[i].locked };
}
function update(i: number, hex: string) {
  swatches.value[i] = { ...swatches.value[i], hex };
}
function remove(i: number) {
  swatches.value = swatches.value.filter((_, j) => j !== i);
}
function add() {
  const last = hexToHsl(swatches.value[swatches.value.length - 1].hex);
  swatches.value = [...swatches.value, { hex: hslToHex({ ...last, h: last.h + 24, l: Math.min(85, last.l + 8) }), locked: false }];
}
const shareUrl = () => location.href;
function savePalette() {
  saved.value = addSaved(saved.value, colors.value);
}
function loadPalette(p: SavedPalette) {
  swatches.value = p.colors.map((hex) => ({ hex, locked: false }));
}

function onKey(e: KeyboardEvent) {
  const t = e.target;
  if ((t instanceof Element && t.closest('input, textarea, select, [contenteditable]')) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Space') {
    e.preventDefault();
    regenerate();
  } else if (e.key === 's') {
    savePalette();
  } else if (e.key === 'd') {
    theme.value = theme.value === 'dark' ? 'light' : 'dark';
  } else if (/^[1-8]$/.test(e.key) && swatches.value[+e.key - 1]) {
    toggleLock(+e.key - 1);
  }
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <div class="app">
    <header>
      <a class="brand" href="./" aria-label="colorcraft home">
        <span class="logo" aria-hidden="true"><i v-for="c in colors.slice(0, 4)" :key="c" :style="{ background: c }" /></span>
        colorcraft
      </a>
      <div class="bar">
        <label class="sr-only" for="mode">Harmony</label>
        <select id="mode" :value="mode" @change="setMode(($event.target as HTMLSelectElement).value as Harmony)">
          <option v-for="h in HARMONIES" :key="h.id" :value="h.id">{{ h.label }}</option>
        </select>
        <button class="btn primary gen" @click="regenerate">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" /></svg>
          Generate <kbd>Space</kbd>
        </button>
        <button class="btn" @click="savePalette">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
          <span class="hide-sm">Save</span>
        </button>
        <button class="btn" @click="copy(shareUrl(), 'share')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>
          <span class="hide-sm">{{ copied === 'share' ? 'Link copied' : 'Share' }}</span>
        </button>
        <button class="btn icon-only" :aria-label="`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`" @click="theme = theme === 'dark' ? 'light' : 'dark'">
          <svg v-if="theme === 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
        </button>
      </div>
    </header>

    <PaletteStrip :swatches="swatches" :vision="vision" @toggle-lock="toggleLock" @update="update" @remove="remove" @add="add" />
    <div class="vision">
      <label for="vision">Preview as</label>
      <select id="vision" v-model="vision">
        <option v-for="v in VISIONS" :key="v.id" :value="v.id">{{ v.label }}</option>
      </select>
      <span v-if="vision !== 'normal'" class="sim-note">Simulated colors are shown in the strip. Hex values and exports are unchanged.</span>
    </div>
    <p class="hint">
      <kbd>Space</kbd> generate · <kbd>1</kbd>–<kbd>8</kbd> lock a color · <kbd>S</kbd> save · <kbd>D</kbd> dark mode. The URL always holds the palette, so you can share it as is.
    </p>

    <main>
      <ContrastPanel class="wide" :colors="colors" />
      <GradientPanel :colors="colors" />
      <div class="stack">
        <ExportPanel :colors="colors" />
        <SavedPanel :saved="saved" @load="loadPalette" @remove="(id) => (saved = saved.filter((p) => p.id !== id))" />
      </div>
    </main>

    <footer>Made with Vue 3 · Color math and WCAG checks run entirely in your browser</footer>
  </div>
</template>

<style scoped>
.app { max-width: 1240px; margin: 0 auto; padding: 18px 24px 40px; display: grid; gap: 18px; }
header { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 1.35rem; letter-spacing: -0.03em; color: var(--text); text-decoration: none; }
.logo { display: grid; grid-template-columns: 1fr 1fr; width: 30px; height: 30px; border-radius: 9px; overflow: hidden; transform: rotate(-8deg); box-shadow: var(--shadow); }
.logo i { transition: background 0.45s; }
.bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
select { padding: 9px 12px; border-radius: 12px; border: 1px solid var(--line); background: var(--panel); font-weight: 500; font-size: 0.92rem; }
.gen kbd { font-family: var(--mono); font-size: 0.7rem; padding: 1px 6px; border-radius: 5px; background: color-mix(in srgb, var(--ink-text) 20%, transparent); }
.icon-only { padding: 9px 10px; }
.hint { margin: -6px 0 0; color: var(--muted); font-size: 0.84rem; text-align: center; }
.vision { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: -8px; font-size: 0.86rem; color: var(--muted); }
.vision select { padding: 6px 10px; font-size: 0.86rem; }
.sim-note { color: var(--ring); }
.hint kbd { font-family: var(--mono); font-size: 0.75rem; padding: 1px 6px; border: 1px solid var(--line); border-bottom-width: 2px; border-radius: 5px; background: var(--panel); }
main { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; align-items: start; }
.wide { grid-column: 1 / -1; }
.stack { display: grid; gap: 18px; min-width: 0; }
footer { text-align: center; color: var(--muted); font-size: 0.82rem; padding-top: 8px; }
@media (max-width: 900px) { main { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 640px) {
  .app { padding: 14px 16px 32px; }
  .hide-sm { display: none; }
  .gen kbd { display: none; }
  .hint { display: none; }
  .bar { width: 100%; }
  select { flex: 1 1 100%; min-width: 0; }
  .gen { flex: 1; justify-content: center; }
}
</style>
