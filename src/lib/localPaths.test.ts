import { expect, it } from 'vitest';
import { canonicalValue, isAmbiguous, resolvePath } from './localPaths';

const paths = ['hello.mp3', 'music/theme.mp3', 'forest/intro.mp3', 'forest/birds.mp3', 'cave/deep/intro.mp3'];

it.each([
  ['music/theme.mp3', 'music/theme.mp3'],
  ['music/hello.mp3', 'hello.mp3'],
  ['music/forest/intro.mp3', 'forest/intro.mp3'],
  ['music/birds.mp3', 'forest/birds.mp3'],
  ['vocals/theme.mp3', 'music/theme.mp3'],
  ['music/other.mp3', undefined],
])('%s stands for %s', (assetPath, expected) => {
  expect(resolvePath(paths, assetPath)).toBe(expected);
  expect(isAmbiguous(paths, assetPath)).toBe(false);
});

it('does not guess between files of the same name', () => {
  expect(resolvePath(paths, 'music/intro.mp3')).toBeUndefined();
  expect(isAmbiguous(paths, 'music/intro.mp3')).toBe(true);
});

it('every file in the folder gets a value that leads back to it, also when files are added or removed', () => {
  for (const path of paths) {
    const value = canonicalValue(path, 'music');
    expect(resolvePath(paths, value)).toBe(path);
    expect(resolvePath([...paths, 'a/hello.mp3', 'a/theme.mp3', 'a/intro.mp3', 'a/birds.mp3'], value)).toBe(path);
  }
  expect(resolvePath(['cave/deep/intro.mp3'], canonicalValue('forest/intro.mp3', 'music'))).toBeUndefined();
});
