import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_SAVED, addSaved, loadSaved, persistSaved } from './saved';

describe('saved palettes', () => {
  beforeEach(() => localStorage.clear());

  it('adds to the front and de-duplicates', () => {
    let l = addSaved([], ['#000000', '#ffffff'], 1);
    l = addSaved(l, ['#111111', '#222222'], 2);
    l = addSaved(l, ['#000000', '#ffffff'], 3);
    expect(l.map((p) => p.colors[0])).toEqual(['#000000', '#111111']);
    expect(l[0].at).toBe(3);
  });

  it('caps the list', () => {
    let l = addSaved([], ['#000000', '#000001']);
    for (let i = 0; i < 40; i++) l = addSaved(l, ['#000000', `#0000${(i + 16).toString(16)}`]);
    expect(l).toHaveLength(MAX_SAVED);
  });

  it('persists and drops invalid entries on load', () => {
    persistSaved(addSaved([], ['#abcdef', '#123456']));
    expect(loadSaved()).toHaveLength(1);
    localStorage.setItem('colorcraft:saved', JSON.stringify([{ id: 'x', at: 1, colors: ['red'] }, 5]));
    expect(loadSaved()).toEqual([]);
    localStorage.setItem('colorcraft:saved', '{broken');
    expect(loadSaved()).toEqual([]);
  });
});
