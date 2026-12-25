import { expect, it } from 'vitest';
import { canonicalValue, resolvePath } from './localPaths';

const paths = ['hello.mp3', 'music/theme.mp3', 'forest/intro.mp3', 'cave/deep/intro.mp3', 'castle/intro.mp3'];

it.each([
  ['music/theme.mp3', 'music/theme.mp3'],
  ['music/hello.mp3', 'hello.mp3'],
  ['music/forest/intro.mp3', 'forest/intro.mp3'],
  ['music/intro.mp3', 'castle/intro.mp3'],
  ['vocals/theme.mp3', 'music/theme.mp3'],
  ['music/other.mp3', undefined],
])('%s stands for %s', (assetPath, expected) => expect(resolvePath(paths, assetPath)).toBe(expected));

it('every file in the folder gets a value that leads back to it', () => {
  for (const path of paths) expect(resolvePath(paths, canonicalValue(paths, path, 'music'))).toBe(path);
  expect(canonicalValue(paths, 'hello.mp3', 'music')).toBe('music/hello.mp3');
  expect(canonicalValue(paths, 'forest/intro.mp3', 'music')).toBe('music/forest/intro.mp3');
});
