const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);
const depthOf = (path: string) => path.split('/').length;

/**
 * Finds the file in a folder that an asset path such as 'music/theme.mp3' stands for: the file at that
 * path, else at that path without the category, else the file of that name that is nearest to the top.
 */
export function resolvePath(paths: string[], assetPath: string): string | undefined {
  if (paths.includes(assetPath)) return assetPath;
  const withoutCategory = assetPath.slice(assetPath.indexOf('/') + 1);
  if (paths.includes(withoutCategory)) return withoutCategory;
  const name = nameOf(assetPath);
  return paths
    .filter((path) => nameOf(path) === name)
    .sort((a, b) => depthOf(a) - depthOf(b) || (a < b ? -1 : 1))[0];
}

/** The asset path to store for a file in the folder: 'category/name', or with its folders when that would find another file. */
export function canonicalValue(paths: string[], path: string, category: string): string {
  const short = `${category}/${nameOf(path)}`;
  if (resolvePath(paths, short) === path) return short;
  return path.startsWith(`${category}/`) ? path : `${category}/${path}`;
}
