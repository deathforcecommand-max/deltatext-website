export const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

// Mirrors Studio's token categories, including multiline literals and end-end escapes.
export function highlight(source) {
  let output = '', position = 0, previous = '';
  const category = word => {
    if (word === 'end' || previous === 'end') return 'ending';
    if (['let','set'].includes(word)) return 'mutable';
    if (['plet','pset'].includes(word)) return 'permanent';
    if (['if','when','then','do','check','else','repeat','while','for','each','async','await','wait','task','cancel','try','catch','break','continue','return'].includes(word)) return 'control';
    if (['define','function','class','extends','import','as','call'].includes(word)) return 'command';
    if (['was','printed','changed','called','created','is','equals','not','greater','less','than','or','equal','and','plus','minus','multiply','divide','true','false','null'].includes(word)) return 'operator';
    if (['make','open','using','named','print','ask','create','write','append','read','file','store','in','to','times'].includes(word)) return 'command';
    return 'variable';
  };
  while (position < source.length) {
    const start = position, remaining = source.slice(position);
    let type = '', token = '';
    if (remaining.startsWith('#!')) {
      const next = source.indexOf('\n', position);
      position = next < 0 ? source.length : next;
      token = source.slice(start, position); type = 'comment';
    } else if (remaining.startsWith('"')) {
      token = remaining.match(/^"(?:\\.|[^"\\])*"/)?.[0] || remaining;
      position += token.length; type = 'literal'; previous = '';
    } else if (/^[A-Za-z_]/.test(remaining)) {
      token = remaining.match(/^[A-Za-z_][A-Za-z0-9_]*/)[0]; position += token.length;
      const word = token.toLowerCase();
      if (word === 'text' && source.slice(Math.max(0,start-2),start) !== '::') {
        const endings = /\bend\s+(text|end)\b/gi; endings.lastIndex = position;
        let match, closed = false;
        while ((match = endings.exec(source))) {
          if (match[1].toLowerCase() === 'text') { position = endings.lastIndex; closed = true; break; }
        }
        if (!closed) position = source.length;
        token = source.slice(start, position); type = 'literal';
      } else type = category(word);
      previous = word;
    } else if (/^\d/.test(remaining)) {
      token = remaining.match(/^\d+(?:\.\d+)?/)[0]; position += token.length; type = 'number'; previous = '';
    } else if (/^(==|!=)/.test(remaining)) {
      token = remaining.slice(0,2); position += 2; type = 'operator'; previous = '';
    } else {
      token = source[position++]; if (!/\s/.test(token)) previous = '';
    }
    output += type ? `<span class="syntax-${type}">${escapeHtml(token)}</span>` : escapeHtml(token);
  }
  return output;
}
