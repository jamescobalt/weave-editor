import { describe, expect, it } from 'vitest';
import { emptyHistory, record, redo, undo } from './history';

/** Goes through the states a, b, c, d; the log holds the changes that led there. */
const logged = () => {
  let log = emptyHistory<string>();
  log = record(log, 'a', { label: 'to b' });
  log = record(log, 'b', { label: 'to c' });
  return record(log, 'c', { label: 'to d' });
};

describe('history', () => {
  it('undoes and redoes one step at a time in order', () => {
    const one = undo(logged(), 'd')!;
    const two = undo(one.log, one.state)!;
    expect([one.state, two.state]).toEqual(['c', 'b']);
    const back = redo(two.log, two.state)!;
    const again = redo(back.log, back.state)!;
    expect([back.state, again.state]).toEqual(['c', 'd']);
    expect(redo(again.log, again.state)).toBeNull();
  });

  it('jumping several steps back leaves the steps in order for redo', () => {
    const jumped = undo(logged(), 'd', 3)!;
    expect(jumped.state).toBe('a');
    const states = [];
    let current = jumped;
    for (let next = redo(current.log, current.state); next; next = redo(current.log, current.state)) {
      states.push(next.state);
      current = next;
    }
    expect(states).toEqual(['b', 'c', 'd']);
  });

  it('keeps the name of a change through undo and redo', () => {
    const undone = undo(logged(), 'd')!;
    expect(undone.log.future[0].label).toBe('to d');
    expect(redo(undone.log, undone.state)!.log.past[0].label).toBe('to d');
  });

  it('a new change after an undo discards what could be redone', () => {
    const undone = undo(logged(), 'd')!;
    expect(record(undone.log, undone.state, { label: 'other' }).future).toEqual([]);
  });

  it('merges quick changes with the same key and no others', () => {
    const at = (ms: number) => new Date(1_000_000 + ms);
    let log = record(emptyHistory<string>(), 'a', { label: 'colour', key: 'colour' }, at(0));
    log = record(log, 'b', { label: 'colour', key: 'colour' }, at(900));
    log = record(log, 'c', { label: 'colour', key: 'colour' }, at(1800));
    expect(log.past.map((entry) => entry.state)).toEqual(['a']);
    log = record(log, 'd', { label: 'colour', key: 'colour' }, at(5000));
    log = record(log, 'e', { label: 'size', key: 'size' }, at(5100));
    log = record(log, 'f', { label: 'plain' }, at(5200));
    log = record(log, 'g', { label: 'plain' }, at(5300));
    expect(log.past.map((entry) => entry.state)).toEqual(['g', 'f', 'e', 'd', 'a']);
  });

  it('keeps the latest 50 changes', () => {
    let log = emptyHistory<number>();
    for (let i = 0; i < 60; i++) log = record(log, i, { label: String(i) });
    expect([log.past.length, log.past[0].state]).toEqual([50, 59]);
  });
});
