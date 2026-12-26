import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import ArticleMarkdown from '@/app/[locale]/(public)/publications/[slug]/ArticleMarkdown';
import { escapeHtml, escapeRegExp } from '@/lib/escape';

const html = (content: string) => renderToString(<ArticleMarkdown content={content} />);

describe('Rendu Markdown des articles', () => {
  it.each([
    '<script>alert(1)</script>',
    '<iframe srcdoc="<script>parent.alert(1)</script>"></iframe>',
    '<svg><script>alert(1)</script></svg>',
    '<math><mtext><style><img src=x onerror=alert(1)></style></mtext></math>',
    '<form action="https://pirate.test"><input name="mdp"></form>',
    '<object data="javascript:alert(1)"></object>',
    '<a href="javascript:alert(1)">x</a>',
    '<div style="position:fixed;inset:0" onclick="alert(1)">x</div>',
    '<noscript><p title="</noscript><script>alert(1)</script>"></noscript>',
  ])('neutralise %s', (attack) => {
    expect(html(attack)).not.toMatch(/<script|<iframe|srcdoc|<svg|<math|<style|<form|<object|javascript:|onclick|onerror|style="position/i);
  });

  it('garde tableaux, citations, notes et mise en forme HTML', () => {
    expect(html('| A | B |\n|---|---|\n| 1 | 2 |')).toMatch(/<table>.*<td>2<\/td>/s);
    expect(html('> citation')).toContain('<blockquote>');
    expect(html('Texte[^1]\n\n[^1]: Source')).toMatch(/footnotes.*Source/s);
    expect(html('H<sub>2</sub>O <u>souligné</u>')).toContain('H<sub>2</sub>O <u>souligné</u>');
  });

  it('échappe la recherche', () => {
    expect(escapeHtml('<img src=x onerror="a">')).toBe('&lt;img src=x onerror=&quot;a&quot;&gt;');
    expect('a((b'.split(new RegExp(`(${escapeRegExp('((')})`))).toEqual(['a', '((', 'b']);
  });
});
