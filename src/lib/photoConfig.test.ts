import { describe, expect, it } from 'vitest';
import { DEFAULT_PHOTO_CONFIG, photoConfigFromFile } from './photoConfig';

const AUTHOR_CONFIG = {
  capturePrioritization: 'Quality',
  jpegQuality: 0.6,
  resolutionWidth: 1920,
  resolutionHeight: 1440,
};

describe('photoConfigFromFile', () => {
  it('returns the photo settings the file stores', () => {
    expect(photoConfigFromFile({ projectPhotoConfig: AUTHOR_CONFIG })).toEqual(AUTHOR_CONFIG);
  });

  it.each([
    ['is missing', undefined],
    ['has no photo settings', {}],
    ['has null photo settings', { projectPhotoConfig: null }],
    ['has photo settings that are not an object', { projectPhotoConfig: 'Quality' }],
  ])('returns the defaults when the file %s', (_description, file) => {
    expect(photoConfigFromFile(file)).toEqual(DEFAULT_PHOTO_CONFIG);
  });

  it('fills only the settings the file leaves out', () => {
    const file = { projectPhotoConfig: { capturePrioritization: 'Balanced' } };

    expect(photoConfigFromFile(file)).toEqual({
      ...DEFAULT_PHOTO_CONFIG,
      capturePrioritization: 'Balanced',
    });
  });

  it.each([
    ['an unknown capture prioritization', { capturePrioritization: 'Fastest' }],
    ['a JPEG quality stored as text', { jpegQuality: '0.6' }],
    ['a width stored as text', { resolutionWidth: '1920' }],
    ['a height that is null', { resolutionHeight: null }],
  ])('replaces %s with its default and keeps the other settings', (_description, unusable) => {
    const [setting] = Object.keys(unusable) as (keyof typeof DEFAULT_PHOTO_CONFIG)[];

    const config = photoConfigFromFile({ projectPhotoConfig: { ...AUTHOR_CONFIG, ...unusable } });

    expect(config).toEqual({ ...AUTHOR_CONFIG, [setting]: DEFAULT_PHOTO_CONFIG[setting] });
  });

  // The quality slider goes down to 0, which must not be mistaken for "not set".
  it('keeps a JPEG quality of zero', () => {
    const file = { projectPhotoConfig: { ...AUTHOR_CONFIG, jpegQuality: 0 } };

    expect(photoConfigFromFile(file).jpegQuality).toBe(0);
  });
});
