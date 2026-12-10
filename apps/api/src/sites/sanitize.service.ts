import { Injectable } from '@nestjs/common';
import sanitizeHtml from 'sanitize-html';

@Injectable()
export class SanitizeService {
  clean(rawHtml: string) {
    const outgoing = new Set<string>();

    const sanitizedHtml = sanitizeHtml(rawHtml, {
      allowedTags: [
        'article',
        'section',
        'header',
        'footer',
        'main',
        'h1',
        'h2',
        'h3',
        'p',
        'div',
        'span',
        'br',
        'hr',
        'blockquote',
        'pre',
        'code',
        'strong',
        'em',
        'ul',
        'ol',
        'li',
        'table',
        'thead',
        'tbody',
        'tr',
        'th',
        'td',
        'a',
        'style',
      ],
      allowedAttributes: {
        '*': ['id', 'class', 'style'],
        a: ['href', 'id', 'class', 'style'],
      },
      allowVulnerableTags: true,
      allowedSchemes: [],
      allowProtocolRelative: false,
      transformTags: {
        a: (_tag, attribs) => {
          const href = (attribs.href ?? '').trim().toLowerCase();
          if (/^(javascript|data|vbscript):/i.test(href)) {
            return { tagName: 'span', attribs: {} };
          }
          if (href.endsWith('.zz') || href.includes('.zz#')) {
            outgoing.add(href.split('#')[0]);
            return { tagName: 'a', attribs: { ...attribs, href } };
          }
          if (href.startsWith('#')) {
            return { tagName: 'a', attribs: { ...attribs, href } };
          }
          return { tagName: 'span', attribs: {} };
        },
      },
      textFilter: (text, tagName) => {
        if (tagName === 'style') {
          return text
            .replace(/@import\b[^;]*;?/gi, '')
            .replace(/url\s*\([^)]*\)/gi, 'none');
        }
        return text;
      },
    });

    const withoutStyle = sanitizedHtml.replace(
      /<style\b[^>]*>[\s\S]*?<\/style>/gi,
      ' ',
    );
    const bodyText = sanitizeHtml(withoutStyle, {
      allowedTags: [],
      allowedAttributes: {},
    })
      .replace(/\s+/g, ' ')
      .trim();

    return {
      sanitizedHtml,
      bodyText,
      outgoingLinks: Array.from(outgoing),
    };
  }
}
