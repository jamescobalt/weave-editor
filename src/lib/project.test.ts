import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Act, Node } from '../types';
import { emptyProject, newProject, projectFromData, removeAct, removeScene, resolveSelection } from './project';

const sample = JSON.parse(fs.readFileSync(new URL('../../public/sample-data.json', import.meta.url), 'utf8'));
const scene = (id: string) => ({ id, name: id });
const acts: Act[] = [
  { id: 'prelude', name: 'Prelude', scenes: [scene('p')] },
  { id: 'a', name: 'A', scenes: [scene('a1'), scene('a2')] },
  { id: 'b', name: 'B', scenes: [scene('b1')] },
];
const node = (id: string, sceneId: string, target = ''): Node =>
  ({ id, code: id, sceneId, columnIndex: 0, slotIndex: 0, routingType: 'Assign Node', routingConfig: { assignedNodeId: target } } as Node);

describe('reading a project', () => {
  it('sets every field, so nothing of the previous project can remain', () => {
    expect(Object.keys(projectFromData({})).sort()).toEqual(Object.keys(emptyProject()).sort());
    const { projectId: _a, ...read } = projectFromData({});
    const { projectId: _b, ...empty } = emptyProject();
    expect(read).toEqual(empty);
  });

  it('reads an exported file', () => {
    const project = projectFromData(sample);
    expect(project).toMatchObject({
      projectId: sample.projectId, projectName: sample.projectName, projectDescription: sample.description,
      projectAccessCode: sample.accessCode, projectAuthors: sample.authors, projectTimezone: sample.projectTimezone,
    });
    expect(project.nodes).toHaveLength(sample.acts.flatMap((a: any) => a.scenes.flatMap((s: any) => s.nodes ?? [])).length);
    expect(project.acts.every((act) => act.scenes.every((s) => !('nodes' in s)))).toBe(true);
  });

  it('reads back a backup of itself unchanged', () => {
    const project = projectFromData(sample);
    expect(projectFromData(JSON.parse(JSON.stringify(project)))).toEqual(project);
  });

  it('survives acts and nodes with parts missing', () => {
    const project = projectFromData({ acts: [{ id: 'act-1', name: 'A' }, null], nodes: [{ id: 7 }, null] });
    expect(project.acts.map((act) => [act.id, act.scenes.length])).toEqual([['prelude', 1], ['act-1', 0]]);
    expect(project.nodes).toEqual([{ id: '7', routingConfig: {} }]);
  });

  it('repairs ids that an earlier restore handed out twice', () => {
    const project = projectFromData({ acts, nodes: [node('1', 'a1'), node('2', 'a1'), node('1', 'a1')] });
    expect(project.nodes.map((n) => n.id)).toEqual(['1', '2', '3']);
  });
});

describe('the selected scene', () => {
  const select = (actId?: string, sceneId?: string, type: 'User initiated' | 'Recurring' = 'User initiated') =>
    Object.values(resolveSelection(acts, type, actId, sceneId));

  it('is the wanted one when it exists in the act', () => expect(select('a', 'a2')).toEqual(['a', 'a2']));
  it('is the first of the act when the scene is unknown or in another act', () => {
    expect(select('b')).toEqual(['b', 'b1']);
    expect(select('b', 'a2')).toEqual(['b', 'b1']);
  });
  it('skips the prelude unless the project is scheduled', () => {
    expect(select('prelude', 'p')).toEqual(['a', 'a1']);
    expect(select('prelude', 'p', 'Recurring')).toEqual(['prelude', 'p']);
  });
  it('is empty without acts', () => {
    expect(resolveSelection([], 'Recurring', 'a', 'a1')).toEqual({ selectedActId: '', selectedSceneId: '' });
  });
});

describe('removing acts and scenes', () => {
  const project = {
    ...newProject('Individual'), acts, selectedActId: 'a', selectedSceneId: 'a2',
    nodes: [node('1', 'a1', '2'), node('2', 'a2', '3'), node('3', 'b1', '1')],
  };

  it('takes the nodes along and clears the routes to them', () => {
    const next = removeScene(project, 'a', 'a2');
    expect(next.nodes.map((n) => [n.id, n.routingConfig.assignedNodeId])).toEqual([['1', ''], ['3', '1']]);
    expect([next.selectedActId, next.selectedSceneId]).toEqual(['a', 'a1']);
  });

  it('moves to another act when the open one is removed', () => {
    const next = removeAct(project, 'a');
    expect(next.nodes.map((n) => n.id)).toEqual(['3']);
    expect([next.selectedActId, next.selectedSceneId]).toEqual(['b', 'b1']);
  });

  it('never removes the last act or the last scene of an act', () => {
    const single = removeAct(project, 'a');
    expect(removeAct(single, 'b')).toBe(single);
    expect(removeScene(project, 'b', 'b1')).toBe(project);
    expect(removeScene(project, 'x', 'b1')).toBe(project);
  });
});
