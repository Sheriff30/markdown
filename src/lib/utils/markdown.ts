/** What a page says, without its marks. */
const plain = (markdown: string) =>
  markdown
    .replaceAll(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replaceAll(/^\s*(?:#{1,6}|>|[-*+]|\d+\.|`{3}\w*)\s*/gm, '')
    .replaceAll(/[*_`|]/g, '')
    .replaceAll(/\s+/g, ' ')
    .trim();
export const countWords = (markdown: string) => plain(markdown).split(' ').filter(Boolean).length;

/** A name a file can have, with its ending. */
export const fileName = (name: string, ending: 'md' | 'html') => {
  const bare = name
    .trim()
    .replace(/\.(?:md|markdown|txt)$/i, '')
    .replaceAll(/[\\/:*?"<>|\s]+/g, '-');
  return `${bare || 'document'}.${ending}`;
};

export type DiffLine = { kind: 'same' | 'added' | 'removed'; text: string };

/**
 * What changed between two texts, line by line: the longest run of lines they share stays, the rest was added or
 * removed. The lines both start and end with are set aside first, so a small change in a long page is quick to find.
 */
export const diffLines = (before: string, after: string): DiffLine[] => {
  const [old, now] = [before.split('\n'), after.split('\n')];
  let start = 0;
  while (start < old.length && start < now.length && old[start] === now[start]) start += 1;
  let end = 0;
  while (end < old.length - start && end < now.length - start && old[old.length - 1 - end] === now[now.length - 1 - end]) end += 1;
  const [a, b] = [old.slice(start, old.length - end), now.slice(start, now.length - end)];

  // shared[i][j]: how many lines a from i on and b from j on have in common, in order.
  const shared = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i -= 1)
    for (let j = b.length - 1; j >= 0; j -= 1)
      shared[i][j] = a[i] === b[j] ? shared[i + 1][j + 1] + 1 : Math.max(shared[i + 1][j], shared[i][j + 1]);

  const lines: DiffLine[] = old.slice(0, start).map((text) => ({ kind: 'same', text }));
  let [i, j] = [0, 0];
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      lines.push({ kind: 'same', text: a[i] });
      i += 1;
      j += 1;
    } else if (j >= b.length || (i < a.length && shared[i + 1][j] >= shared[i][j + 1])) {
      lines.push({ kind: 'removed', text: a[i] });
      i += 1;
    } else {
      lines.push({ kind: 'added', text: b[j] });
      j += 1;
    }
  }
  return [...lines, ...old.slice(old.length - end).map((text): DiffLine => ({ kind: 'same', text }))];
};

const AROUND = 2;

/** Only what changed, and a couple of lines around it. A gap is where the lines between were the same. */
export const nearChanges = (lines: DiffLine[]): (DiffLine | null)[] => {
  const isNear = lines.map((_line, index) =>
    lines.slice(Math.max(0, index - AROUND), index + AROUND + 1).some(({ kind }) => kind !== 'same'),
  );
  return lines.flatMap((line, index) => (isNear[index] ? [line] : index === 0 || isNear[index - 1] ? [null] : []));
};

/** A page that stands on its own, for whoever has no Markdown. */
export const toHtmlFile = (title: string, body: string, isRtl: boolean) => `<!doctype html>
<html lang="${isRtl ? 'ar' : 'en'}" dir="${isRtl ? 'rtl' : 'ltr'}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${title.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</title>
<style>
body { max-width: 42rem; margin: 3rem auto; padding: 0 1.25rem; font: 1rem/1.7 Georgia, serif; }
pre { overflow-x: auto; padding: 1.25rem; background: whitesmoke; }
code { font: 0.9em/1.6 ui-monospace, monospace; }
blockquote { margin: 1.5rem 0; padding-inline-start: 1.25rem; border-inline-start: 4px solid tomato; font-weight: bold; }
table { border-collapse: collapse; } th, td { padding: 0.4rem 0.8rem; border: 1px solid lightgray; }
img { max-width: 100%; }
</style>
${body}
</html>
`;

export const downloadFile = (name: string, text: string, type: string) => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
};
