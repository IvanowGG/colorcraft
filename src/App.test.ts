import { beforeEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import App from './App.vue';

beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, '', '/');
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q })) as unknown as typeof window.matchMedia;
});

describe('<App>', () => {
  it('renders the default palette and writes it to the URL hash', () => {
    const w = mount(App);
    expect(w.findAll('.swatch')).toHaveLength(5);
    expect(location.hash).toBe('#264653-2a9d8f-e9c46a-f4a261-e76f51/analogous');
    w.unmount();
  });

  it('restores a shared palette from the hash', () => {
    history.replaceState(null, '', '/#000000~-ffffff-ff0000/triadic');
    const w = mount(App);
    const hexes = w.findAll('input.hex').map((i) => (i.element as HTMLInputElement).value);
    expect(hexes).toEqual(['000000', 'FFFFFF', 'FF0000']);
    expect((w.find('select').element as HTMLSelectElement).value).toBe('triadic');
    expect(w.text()).toContain('21.00'); // most readable pair: black on white
    w.unmount();
  });

  it('keeps locked colors when generating with Space', async () => {
    const w = mount(App, { attachTo: document.body });
    await w.findAll('.swatch')[0].find('button.icon').trigger('click');
    for (let i = 0; i < 3; i++) document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true }));
    await w.vm.$nextTick();
    expect(location.hash.startsWith('#264653~-')).toBe(true);
    expect(location.hash).not.toContain('2a9d8f');
    w.unmount();
  });

  it('saves palettes with the S key and persists them', async () => {
    const w = mount(App, { attachTo: document.body });
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true }));
    await w.vm.$nextTick();
    expect(w.findAll('.mini')).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem('colorcraft:saved')!)[0].colors[0]).toBe('#264653');
    w.unmount();
  });
});
