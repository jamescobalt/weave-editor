const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);
const depthOf = (path: string) => path.split('/').length;

/** Files that a value without folders, such as 'music/theme.mp3', could stand for by its name alone. */
const sameName = (paths: string[], assetPath: string) =>
  depthOf(assetPath) > 2 ? [] : paths.filter((path) => nameOf(path) === nameOf(assetPath));
const exactPath = (paths: string[], assetPath: string): string | undefined =>
  [assetPath, assetPath.slice(assetPath.indexOf('/') + 1)].find((path) => paths.includes(path));

/**
 * Finds the file in a folder that an asset path such as 'music/theme.mp3' stands for: the file at that
 * path, else at that path without the category, else the only file of that name.
 */
export function resolvePath(paths: string[], assetPath: string): string | undefined {
  const named = sameName(paths, assetPath);
  return exactPath(paths, assetPath) ?? (named.length === 1 ? named[0] : undefined);
}

/** Whether several files have the name, and nothing says which one is meant. */
export const isAmbiguous = (paths: string[], assetPath: string): boolean =>
  exactPath(paths, assetPath) === undefined && sameName(paths, assetPath).length > 1;

/** The asset path to store for a file in the folder. Keeps its folders, so a file of the same name in another folder can't take its place. */
export const canonicalValue = (path: string, category: string): string =>
  path.startsWith(`${category}/`) ? path : `${category}/${path}`;
