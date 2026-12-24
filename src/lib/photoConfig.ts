export type CapturePrioritization = 'Speed' | 'Balanced' | 'Quality';

export interface PhotoConfig {
  capturePrioritization: CapturePrioritization;
  jpegQuality: number;
  resolutionWidth: number;
  resolutionHeight: number;
}

export const DEFAULT_PHOTO_CONFIG: Readonly<PhotoConfig> = {
  capturePrioritization: 'Speed',
  jpegQuality: 0.95,
  resolutionWidth: 1080,
  resolutionHeight: 1080,
};

const CAPTURE_PRIORITIZATIONS: readonly unknown[] = ['Speed', 'Balanced', 'Quality'];

const numberOr = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

/**
 * The photo settings of a project read from a file or a backup. Files exported
 * before 1.269.0 carry none, and the schema allows any of them to be missing, so
 * each setting that is absent or unusable falls back to its default.
 */
export function photoConfigFromFile(
  data: { projectPhotoConfig?: any } | null | undefined
): PhotoConfig {
  const stored = data?.projectPhotoConfig;
  return {
    capturePrioritization: CAPTURE_PRIORITIZATIONS.includes(stored?.capturePrioritization)
      ? stored.capturePrioritization
      : DEFAULT_PHOTO_CONFIG.capturePrioritization,
    jpegQuality: numberOr(stored?.jpegQuality, DEFAULT_PHOTO_CONFIG.jpegQuality),
    resolutionWidth: numberOr(stored?.resolutionWidth, DEFAULT_PHOTO_CONFIG.resolutionWidth),
    resolutionHeight: numberOr(stored?.resolutionHeight, DEFAULT_PHOTO_CONFIG.resolutionHeight),
  };
}
