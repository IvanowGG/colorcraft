<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { contrast, luminance, parseHex, wcag } from '../lib/color';

const props = defineProps<{ colors: string[] }>();

// start with the most readable pair in the palette
function bestPair(c: string[]): [string, string] {
  let best: [string, string] = [c[0], c[c.length - 1]];
  let score = 0;
  for (const a of c) for (const b of c) if (contrast(a, b) > score) [score, best] = [contrast(a, b), [a, b]];
  return luminance(best[0]) < luminance(best[1]) ? best : [best[1], best[0]];
}
const [initFg, initBg] = bestPair(props.colors);
const fg = ref(initFg);
const bg = ref(initBg);
watch(
  () => props.colors,
  (c, old) => {
    // follow the palette if the selected colors were replaced
    if (old && !c.includes(fg.value)) fg.value = c[old.indexOf(fg.value)] ?? c[0];
    if (old && !c.includes(bg.value)) bg.value = c[old.indexOf(bg.value)] ?? c[c.length - 1];
  },
);

const result = computed(() => wcag(fg.value, bg.value));
const badges = computed(() => [
  { label: 'AA', size: 'Normal text', pass: result.value.aaNormal, need: '4.5' },
  { label: 'AA', size: 'Large text', pass: result.value.aaLarge, need: '3' },
  { label: 'AAA', size: 'Normal text', pass: result.value.aaaNormal, need: '7' },
  { label: 'AAA', size: 'Large text', pass: result.value.aaaLarge, need: '4.5' },
]);

const swap = () => ([fg.value, bg.value] = [bg.value, fg.value]);
function setFrom(which: 'fg' | 'bg', e: Event) {
  const hex = parseHex((e.target as HTMLInputElement).value);
  if (hex) (which === 'fg' ? fg : bg).value = hex;
}
const cell = (a: string, b: string) => contrast(a, b);
</script>

<template>
  <section class="panel" aria-labelledby="contrast-h">
    <h2 id="contrast-h">Contrast checker</h2>
    <p class="sub">WCAG 2.2 contrast between any two colors. Click a chip, or type a hex.</p>

    <div class="pick">
      <div v-for="which in (['fg', 'bg'] as const)" :key="which" class="side">
        <span class="lbl">{{ which === 'fg' ? 'Text' : 'Background' }}</span>
        <div class="chips">
          <button
            v-for="c in colors"
            :key="which + c"
            class="chip"
            :style="{ background: c }"
            :aria-pressed="(which === 'fg' ? fg : bg) === c"
            :aria-label="`Use ${c} as ${which === 'fg' ? 'text' : 'background'}`"
            @click="which === 'fg' ? (fg = c) : (bg = c)"
          />
        </div>
        <input class="hexin" :value="which === 'fg' ? fg : bg" :aria-label="`${which === 'fg' ? 'Text' : 'Background'} hex`" spellcheck="false" @change="setFrom(which, $event)" />
      </div>
      <button class="btn swap" title="Swap colors" @click="swap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4" /></svg>
        Swap
      </button>
    </div>

    <div class="result">
      <div class="preview" :style="{ background: bg, color: fg }">
        <strong>The quick brown fox</strong>
        <span>jumps over the lazy dog. Small body copy at 14px needs at least 4.5:1 to pass AA.</span>
      </div>
      <div class="score">
        <div class="ratio" :class="{ ok: result.aaNormal, meh: !result.aaNormal && result.aaLarge }">
          {{ result.ratio.toFixed(2) }}<small>:1</small>
        </div>
        <ul class="badges">
          <li v-for="b in badges" :key="b.label + b.size" :class="{ pass: b.pass }">
            <span class="mark" aria-hidden="true">{{ b.pass ? '✓' : '✕' }}</span>
            <b>{{ b.label }}</b> {{ b.size }} <em>≥ {{ b.need }}</em>
            <span class="sr-only">{{ b.pass ? 'passes' : 'fails' }}</span>
          </li>
        </ul>
      </div>
    </div>

    <details class="matrix" open>
      <summary>Contrast matrix for the whole palette</summary>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col"><span class="sr-only">Text \ Background</span></th>
              <th v-for="b in colors" :key="'h' + b" scope="col"><span class="dot" :style="{ background: b }" /></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in colors" :key="'r' + a">
              <th scope="row"><span class="dot" :style="{ background: a }" /></th>
              <td v-for="b in colors" :key="a + b" :class="{ pass: cell(a, b) >= 4.5, large: cell(a, b) >= 3 && cell(a, b) < 4.5 }" :style="{ background: b, color: a }">
                {{ a === b ? '—' : cell(a, b).toFixed(1) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  </section>
</template>

<style scoped>
.pick { display: grid; grid-template-columns: 1fr 1fr auto; gap: 16px; align-items: end; }
.side { display: grid; gap: 8px; min-width: 0; }
.lbl { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { width: 30px; height: 30px; border-radius: 9px; border: 2px solid var(--panel); box-shadow: 0 0 0 1px var(--line); padding: 0; transition: transform 0.15s; }
.chip[aria-pressed='true'] { box-shadow: 0 0 0 2px var(--text); transform: scale(1.08); }
.hexin { font-family: var(--mono); padding: 8px 10px; border-radius: 10px; border: 1px solid var(--line); background: var(--panel-2); width: 100%; }
.result { display: grid; grid-template-columns: 1.3fr 1fr; gap: 16px; margin-top: 18px; }
.preview { border-radius: 14px; padding: 22px; display: grid; gap: 8px; border: 1px solid var(--line); transition: background 0.3s, color 0.3s; }
.preview strong { font-size: 1.6rem; letter-spacing: -0.02em; }
.preview span { font-size: 0.9rem; line-height: 1.5; }
.score { display: grid; gap: 10px; align-content: center; }
.ratio { font-family: var(--mono); font-size: 2.6rem; font-weight: 600; color: var(--bad); line-height: 1; }
.ratio.ok { color: var(--good); }
.ratio.meh { color: #c98a00; }
.ratio small { font-size: 1.1rem; color: var(--muted); }
.badges { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; font-size: 0.86rem; }
.badges li { display: flex; gap: 6px; align-items: center; color: var(--muted); }
.badges li.pass { color: var(--text); }
.mark { width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center; font-size: 0.7rem; background: color-mix(in srgb, var(--bad) 18%, transparent); color: var(--bad); }
.pass .mark { background: color-mix(in srgb, var(--good) 18%, transparent); color: var(--good); }
.badges em { font-style: normal; font-family: var(--mono); font-size: 0.75rem; opacity: 0.7; margin-left: auto; }
.matrix { margin-top: 16px; }
.matrix summary { cursor: pointer; color: var(--muted); font-size: 0.88rem; }
.table-wrap { overflow-x: auto; margin-top: 10px; }
table { border-collapse: separate; border-spacing: 4px; font-family: var(--mono); font-size: 0.8rem; }
td { width: 58px; height: 40px; text-align: center; border-radius: 8px; opacity: 0.45; }
td.pass { opacity: 1; font-weight: 600; }
td.large { opacity: 0.8; }
.dot { display: inline-block; width: 18px; height: 18px; border-radius: 6px; border: 1px solid var(--line); }
@media (max-width: 760px) {
  .pick { grid-template-columns: 1fr 1fr; }
  .swap { grid-column: 1 / -1; justify-self: start; }
  .result { grid-template-columns: 1fr; }
}
</style>
