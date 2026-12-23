// Posts may be saved as HTML, Markdown-style text or plain text. HTML passes through
// unchanged; text gets real headings, lists and links instead of collapsing into one block.
const BLOCK_HTML = /<(?:p|h[1-6]|ul|ol|li|div|section|figure|blockquote|pre|table|hr|br|img|video|iframe)\b/i;
const BULLET = /^\s*[-*\u2022]\s+/;
const NUMBER = /^\s*\d+[.)]\s+/;

function inline(text) {
  return text
    .replace(/&(?!#?\w+;)/g, '&amp;')
    .replace(/<(?!\/?[a-z][^<>]*>)/gi, '&lt;')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/(^|\s)(https?:\/\/[^\s<]*[^\s<.,;:!?)])/g, '$1<a href="$2">$2</a>');
}

function isPlainHeading(line) {
  return line.length <= 70 && !/[.,:;!?]$/.test(line) && !/https?:\/\//.test(line);
}

export function formatContent(content, title = '') {
  const source = String(content ?? '').replace(/\r\n?/g, '\n').trim();
  if (BLOCK_HTML.test(source)) return source;
  const markdown = /^#{1,6}\s+/m.test(source);
  const html = [];
  let paragraph = [], list = null;
  function flush() {
    if (paragraph.length === 1 && !markdown && isPlainHeading(paragraph[0])) html.push(`<h2>${inline(paragraph[0])}</h2>`);
    else if (paragraph.length) html.push(`<p>${paragraph.map(inline).join('<br>')}</p>`);
    if (list) html.push(`<${list.tag}>\n${list.items.map(item => `  <li>${inline(item)}</li>`).join('\n')}\n</${list.tag}>`);
    paragraph = [];
    list = null;
  }
  for (const raw of source.split('\n')) {
    const line = raw.trim();
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    const tag = BULLET.test(raw) ? 'ul' : NUMBER.test(raw) ? 'ol' : '';
    if (!line) flush();
    else if (heading) {
      flush();
      // The page already shows the title as its only H1.
      if (heading[2].trim() !== title.trim()) {
        const level = Math.min(Math.max(heading[1].length, 2), 4);
        html.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      }
    } else if (tag) {
      if (paragraph.length || (list && list.tag !== tag)) flush();
      list ||= { tag, items: [] };
      list.items.push(line.replace(tag === 'ul' ? BULLET : NUMBER, ''));
    } else {
      if (list) flush();
      paragraph.push(line);
    }
  }
  flush();
  return html.join('\n');
}
