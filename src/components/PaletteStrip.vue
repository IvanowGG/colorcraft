<script setup lang="ts">
import { computed } from 'vue';
import { formatHsl, hexToHsl, parseHex, readableOn } from '../lib/color';
import type { Swatch } from '../lib/harmony';
import { useClipboard } from '../composables/clipboard';
import { simulate, type Vision } from '../lib/vision';

const props = withDefaults(defineProps<{ swatches: Swatch[]; vision?: Vision }>(), { vision: 'normal' });
const emit = defineEmits<{
  toggleLock: [index: number];
  update: [index: number, hex: string];
  remove: [index: number];
  add: [];
}>();

const { copied, copy } = useClipboard();
const view = computed(() =>
  props.swatches.map((s) => {
    const shown = simulate(s.hex, props.vision);
    return { ...s, shown, text: readableOn(shown), hsl: formatHsl(hexToHsl(s.hex)) };
  }),
);

function onHexInput(i: number, e: Event) {
  const hex = parseHex((e.target as HTMLInputElement).value);
  if (hex) emit('update', i, hex);
}
</script>

<template>
  <section class="strip" aria-label="Palette">
    <TransitionGroup name="sw">
      <article
        v-for="(s, i) in view"
        :key="i"
        class="swatch"
        :style="{ background: s.shown, color: s.text }"
        :aria-label="`Color ${i + 1}: ${s.hex}${s.locked ? ', locked' : ''}`"
      >
        <div class="actions">
          <button class="icon" :aria-pressed="s.locked" :title="s.locked ? 'Unlock' : 'Lock'" @click="emit('toggleLock', i)">
            <svg v-if="s.locked" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 7.5-2" /></svg>
            <span class="sr-only">{{ s.locked ? 'Unlock' : 'Lock' }} color {{ i + 1 }}</span>
          </button>
          <button class="icon" title="Copy hex" @click="copy(s.hex)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
            <span class="sr-only">Copy {{ s.hex }}</span>
          </button>
          <label class="icon" title="Pick color">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
            <span class="sr-only">Pick color {{ i + 1 }}</span>
            <input type="color" :value="s.hex" @input="onHexInput(i, $event)" />
          </label>
          <button v-if="swatches.length > 2" class="icon" title="Remove" @click="emit('remove', i)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            <span class="sr-only">Remove color {{ i + 1 }}</span>
          </button>
        </div>
        <div class="info">
          <label class="sr-only" :for="`hex-${i}`">Hex value of color {{ i + 1 }}</label>
          <input :id="`hex-${i}`" class="hex" :value="s.hex.toUpperCase().slice(1)" maxlength="7" spellcheck="false" @change="onHexInput(i, $event)" />
          <span class="hsl">{{ copied === s.hex ? 'Copied!' : s.hsl }}</span>
        </div>
        <span v-if="s.locked" class="lock-badge" aria-hidden="true">locked</span>
      </article>
    </TransitionGroup>
    <button v-if="swatches.length < 8" class="add" title="Add a color" @click="emit('add')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
      <span class="sr-only">Add a color</span>
    </button>
  </section>
</template>

<style scoped>
.strip {
  display: flex;
  height: min(52vh, 460px);
  min-height: 300px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: var(--shadow);
  border: 1px solid var(--line);
}
.swatch {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 18px 16px;
  transition: background 0.45s var(--ease), flex 0.35s var(--ease);
  min-width: 0;
}
.swatch:hover { flex: 1.25; }
.actions { display: flex; flex-direction: column; gap: 6px; align-items: center; opacity: 0.35; transition: opacity 0.2s; }
.swatch:hover .actions, .swatch:focus-within .actions, .actions:has([aria-pressed='true']) { opacity: 1; }
.icon {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  border: 0;
  background: transparent;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.2s;
}
.icon:hover { background: color-mix(in srgb, currentColor 14%, transparent); }
.icon svg { width: 19px; height: 19px; }
.icon input[type='color'] { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
.info { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
.hex {
  width: 100%;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: center;
  font-family: var(--mono);
  font-weight: 600;
  font-size: clamp(1rem, 1.8vw, 1.45rem);
  letter-spacing: 0.04em;
  padding: 4px;
  border-radius: 8px;
}
.hex:focus { outline: 2px solid currentColor; }
.hsl { font-size: 0.78rem; opacity: 0.75; font-family: var(--mono); white-space: nowrap; }
.lock-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 0.66rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  opacity: 0.7;
}
.add {
  width: 44px;
  border: 0;
  border-left: 1px solid var(--line);
  background: var(--panel);
  display: grid;
  place-items: center;
  color: var(--muted);
}
.add:hover { color: var(--text); }
.add svg { width: 18px; height: 18px; }
.sw-enter-from { flex: 0.001; opacity: 0; }

@media (max-width: 640px) {
  .strip { flex-direction: column; height: auto; min-height: 0; }
  .swatch { flex-direction: row-reverse; align-items: center; padding: 12px 14px; min-height: 76px; }
  .swatch:hover { flex: 1; }
  .actions { flex-direction: row; opacity: 1; }
  .icon { width: 34px; height: 34px; }
  .info { align-items: flex-start; text-align: left; }
  .hex { text-align: left; font-size: 1.05rem; padding: 2px 0; }
  .lock-badge { display: none; }
  .add { width: auto; height: 44px; border-left: 0; border-top: 1px solid var(--line); }
}
</style>
