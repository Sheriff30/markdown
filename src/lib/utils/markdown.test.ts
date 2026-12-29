import { describe, expect, it } from 'vite-plus/test';

import { countWords, diffLines, fileName, nearChanges, toHtmlFile } from './markdown';

const show = (before: string, after: string) =>
  diffLines(before, after).map(({ kind, text }) => `${{ same: ' ', added: '+', removed: '-' }[kind]}${text}`);

describe('what changed', () => {
  it('keeps what both have, in order', () => {
    expect(show('a\nb\nc\nd', 'a\nx\nc\nd\ne')).toEqual([' a', '-b', '+x', ' c', ' d', '+e']);
  });
  it('leaves out what is far from a change', () => {
    const lines = nearChanges(diffLines('a\nb\nc\nd\ne\nf\ng', 'a\nb\nc\nX\ne\nf\ng'));
    expect(lines.map((line) => line?.text ?? '')).toEqual(['', 'b', 'c', 'd', 'X', 'e', 'f', '']);
  });
  it('is nothing between the same two', () => expect(show('a\nb', 'a\nb')).toEqual([' a', ' b']));
  it('puts back together both sides', () => {
    const [before, after] = ['one\ntwo\n\nthree\nfour\ntwo', 'zero\none\nthree\n\nfour\ntwo\ntwo'];
    const lines = diffLines(before, after);
    expect(
      lines
        .filter(({ kind }) => kind !== 'added')
        .map(({ text }) => text)
        .join('\n'),
    ).toBe(before);
    expect(
      lines
        .filter(({ kind }) => kind !== 'removed')
        .map(({ text }) => text)
        .join('\n'),
    ).toBe(after);
  });
});

describe('a page as a file', () => {
  it('has a name every system takes', () => {
    expect(fileName(' my notes: 1/2.md ', 'html')).toBe('my-notes-1-2.html');
    expect(fileName('.md', 'md')).toBe('document.md');
  });
  it('has a title that is only words', () => expect(toHtmlFile('<b>&', '<p>x</p>', false)).toContain('<title>&lt;b>&amp;</title>'));
  it('counts words, not marks', () => expect(countWords('## Two words\n\n- [and](x) `two`')).toBe(4));
});
