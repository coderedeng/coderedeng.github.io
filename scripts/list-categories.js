'use strict';
// butterfly 5.6.2's includes/page/categories.pug calls list_categories(), but the theme
// never registers it (missing in upstream too). Register one matching the markup expected
// by source/css/_page/categories.styl.
// Note: site.categories is a hexo Query — use .data for the plain array (Query.sort takes
// a property name, not a comparator). Hexo categories form a tree, so the same name can
// appear twice (e.g. 前沿互联网资讯 as top-level AND as child of AI芯片) — merge by name.
hexo.extend.helper.register('list_categories', function () {
  const box = this.site.categories;
  const all = box.data || box;
  const merged = new Map();
  for (const c of all) {
    const n = c.posts && c.posts.length;
    if (!n) continue;
    const cur = merged.get(c.name);
    if (!cur) {
      merged.set(c.name, { name: c.name, path: c.path, count: n });
    } else {
      cur.count += n;
      if (n > cur.count - n) cur.path = c.path; // link to the bigger node
    }
  }
  const cats = [...merged.values()].sort((a, b) => b.count - a.count);
  if (!cats.length) return '';
  const url_for = this.url_for.bind(this);
  const items = cats.map(c =>
    '<li><a href="' + url_for(c.path) + '">' + c.name +
    '<span class="category-list-count">' + c.count + '</span></a></li>'
  ).join('\n      ');
  return '<ul class="category-list">\n      ' + items + '\n    </ul>';
});