<script setup lang="ts">
import type { SavedPalette } from '../lib/saved';

defineProps<{ saved: SavedPalette[] }>();
const emit = defineEmits<{ load: [p: SavedPalette]; remove: [id: string] }>();
</script>

<template>
  <section class="panel" aria-labelledby="saved-h">
    <h2 id="saved-h">Saved palettes</h2>
    <p class="sub">{{ saved.length ? 'Stored in this browser. Click to load.' : 'Press Save to keep the current palette here.' }}</p>
    <ul v-if="saved.length">
      <li v-for="p in saved" :key="p.id">
        <button class="mini" :aria-label="`Load palette ${p.colors.join(', ')}`" @click="emit('load', p)">
          <span v-for="(c, i) in p.colors" :key="i" :style="{ background: c }" />
        </button>
        <button class="x" :aria-label="`Delete palette ${p.colors.join(', ')}`" @click="emit('remove', p.id)">✕</button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
li { display: flex; gap: 8px; align-items: center; }
.mini { flex: 1; display: flex; height: 38px; border-radius: 10px; overflow: hidden; border: 1px solid var(--line); padding: 0; transition: transform 0.15s; }
.mini:hover { transform: translateY(-1px); }
.mini span { flex: 1; }
.x { border: 0; background: transparent; color: var(--muted); width: 30px; height: 30px; border-radius: 8px; }
.x:hover { background: var(--panel-2); color: var(--text); }
</style>
