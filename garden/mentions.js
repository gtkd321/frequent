// Shows replies, likes and links from other sites (Webmentions received by webmention.io).
(async () => {
  const box = document.getElementById('mentions'); if (!box) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const verb = { 'in-reply-to': 'replied', 'like-of': 'liked this', 'repost-of': 'shared this', 'bookmark-of': 'bookmarked this', 'mention-of': 'mentioned this' };
  try {
    const r = await fetch('https://webmention.io/api/mentions.jf2?per-page=100&target=' + encodeURIComponent(box.dataset.target));
    const items = ((await r.json()).children || []).filter(x => /^https?:/.test(x.url || ''));
    if (!items.length) return;
    box.querySelector('.hint').remove();
    box.insertAdjacentHTML('beforeend', '<ul>' + items.map(x => {
      const who = x.author && x.author.name ? x.author.name : new URL(x.url).hostname;
      const said = x.content && x.content.text ? ': ' + esc(x.content.text.slice(0, 280)) : '';
      return `<li><a href="${esc(x.url)}" rel="nofollow noopener">${esc(who)}</a> ${verb[x['wm-property']] || 'linked here'}${said}</li>`;
    }).join('') + '</ul>');
  } catch (e) { /* offline or no mentions yet */ }
})();
