import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({ gfm: true, breaks: false });

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A') {
    const href = node.getAttribute('href') || '';
    if (/^https?:\/\//i.test(href)) { node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener noreferrer'); }
  }
  if (node.tagName === 'IMG') { node.setAttribute('loading', 'lazy'); node.setAttribute('decoding', 'async'); }
});

/** Render untrusted markdown to sanitised HTML. */
export const renderMarkdown = (md = '', { inline = false } = {}) =>
  DOMPurify.sanitize(inline ? marked.parseInline(String(md)) : marked.parse(String(md)), { USE_PROFILES: { html: true } });
