<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { evenStops, gradientCss, type GradientType } from '../lib/gradient';
import { useClipboard } from '../composables/clipboard';

const props = defineProps<{ colors: string[] }>();

const type = ref<GradientType>('linear');
const angle = ref(135);
const included = ref<boolean[]>(props.colors.map((_, i) => i < 3));
watch(
  () => props.colors.length,
  (n) => (included.value = Array.from({ length: n }, (_, i) => included.value[i] ?? false)),
);

const stops = computed(() => {
  const picked = props.colors.filter((_, i) => included.value[i]);
  return evenStops(picked.length ? picked : props.colors.slice(0, 2));
});
const css = computed(() => gradientCss({ type: type.value, angle: angle.value, stops: stops.value }));
const { copied, copy } = useClipboard();
</script>

<template>
  <section class="panel" aria-labelledby="grad-h">
    <h2 id="grad-h">Gradient builder</h2>
    <p class="sub">Blend palette colors into a gradient and copy the CSS.</p>

    <div class="preview" :style="{ background: css }" role="img" :aria-label="`Gradient preview: ${css}`" />

    <div class="controls">
      <div class="seg" role="group" aria-label="Gradient type">
        <button v-for="t in (['linear', 'radial', 'conic'] as const)" :key="t" :aria-pressed="type === t" @click="type = t">{{ t }}</button>
      </div>
      <label class="angle" :class="{ off: type === 'radial' }">
        <span>Angle</span>
        <input v-model.number="angle" type="range" min="0" max="360" :disabled="type === 'radial'" />
        <output>{{ angle }}°</output>
      </label>
    </div>

    <div class="stops" role="group" aria-label="Colors in gradient">
      <label v-for="(c, i) in colors" :key="i" class="stop" :style="{ '--c': c }">
        <input v-model="included[i]" type="checkbox" />
        <span class="sw" />
        <span class="hx">{{ c }}</span>
      </label>
    </div>

    <div class="out">
      <pre class="code"><code>background: {{ css }};</code></pre>
      <button class="btn primary" @click="copy(`background: ${css};`, 'grad')">{{ copied === 'grad' ? 'Copied!' : 'Copy CSS' }}</button>
    </div>
  </section>
</template>

<style scoped>
.preview { height: 170px; border-radius: 14px; border: 1px solid var(--line); transition: background 0.3s; }
.controls { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; margin: 16px 0 12px; }
.seg button { text-transform: capitalize; }
.angle { display: flex; align-items: center; gap: 10px; font-size: 0.88rem; color: var(--muted); flex: 1; min-width: 200px; }
.angle input { flex: 1; accent-color: var(--text); }
.angle output { font-family: var(--mono); width: 44px; color: var(--text); }
.angle.off { opacity: 0.4; }
.stops { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.stop { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px 5px 6px; border-radius: 10px; border: 1px solid var(--line); cursor: pointer; font-family: var(--mono); font-size: 0.78rem; }
.stop input { position: absolute; opacity: 0; pointer-events: none; }
.stop .sw { width: 20px; height: 20px; border-radius: 6px; background: var(--c); }
.stop:has(input:checked) { border-color: var(--text); background: var(--panel-2); }
.stop:has(input:focus-visible) { outline: 2px solid var(--ring); }
.stop:not(:has(input:checked)) { opacity: 0.55; }
.out { display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: start; }
.out pre { white-space: pre-wrap; word-break: break-all; }
@media (max-width: 520px) { .out { grid-template-columns: 1fr; } }
</style>
