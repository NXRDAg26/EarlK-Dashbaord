/* ===========================================================================
   EK DASHBOARD, COMPETITION TAB, built by NXRD
   Served by the Render service and loaded by one line in ek-dash/index.html:
     <script src="https://earlk-dashbaord.onrender.com/ek-competition-panel.js" defer></script>
   Fills the empty Competition panel. Every figure comes from
   /api/competition.json, and a section with nothing measured is not shown.
   =========================================================================== */
(function(){
  'use strict';
  var me = document.currentScript;
  var API = me && me.src ? new URL(me.src).origin : 'https://earlk-dashbaord.onrender.com';
  var data = null, error = false, ekPosts = null;

  var $ = function(id){ return document.getElementById(id); };
  var esc = function(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
  var num = function(n){ return n == null ? '' : Number(n).toLocaleString('en-GB'); };
  var day = function(d, yr){ return new Date(d).toLocaleDateString('en-GB', yr === false ? { day:'numeric', month:'short' } : { day:'numeric', month:'short', year:'numeric' }); };
  var web = function(u){ try { var x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : '#'; } catch(e){ return '#'; } };
  var nth = function(n){ var v = n % 100, s = ['th','st','nd','rd']; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

  var css = '\
#panel-competition .nx-intro{margin-bottom:20px;max-width:80ch}\
#panel-competition .cx-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}\
#panel-competition .cx-tile{background:var(--card-2);border-radius:12px;padding:18px 20px}\
#panel-competition .cx-tile .t{font-size:13.5px;color:var(--ink-soft)}\
#panel-competition .cx-tile b{display:block;font:600 32px/1.25 "Inter Tight",sans-serif;letter-spacing:-.025em;color:var(--ink);font-variant-numeric:tabular-nums;margin:4px 0 2px}\
#panel-competition .cx-tile b small{font-size:16px;font-weight:500;letter-spacing:0;color:var(--ink-soft)}\
#panel-competition .cx-tile .s{font-size:13px;color:var(--ink-soft);line-height:1.5}\
#panel-competition .cx-table{width:100%;border-collapse:collapse;font-size:14.5px}\
#panel-competition .cx-table th{font:600 13px "Inter Tight",sans-serif;color:var(--ink-soft);text-align:left;padding:0 28px 10px 0;border-bottom:1px solid var(--line);vertical-align:bottom}\
#panel-competition .cx-table td{padding:13px 28px 13px 0;border-bottom:1px solid var(--line);color:var(--ink);vertical-align:middle}\
#panel-competition .cx-table tr:last-child td{border-bottom:0}\
#panel-competition .cx-table .n{text-align:right;font-variant-numeric:tabular-nums}\
#panel-competition .cx-table .last{padding-right:0}\
#panel-competition .cx-table .q{color:var(--ink-soft)}\
#panel-competition .cx-table .me td{background:var(--accent-tint);font-weight:600}\
#panel-competition .cx-table .me td:first-child{box-shadow:-10px 0 0 var(--accent-tint);border-radius:0}\
#panel-competition .cx-table .me td:last-child{box-shadow:10px 0 0 var(--accent-tint)}\
#panel-competition .cx-pos{display:inline-block;min-width:46px;text-align:center;font-weight:600;border-radius:8px;padding:5px 9px;background:var(--card-2);color:var(--ink)}\
#panel-competition .cx-pos.one{background:var(--accent-tint);color:var(--accent)}\
#panel-competition .cx-pos.top{background:var(--accent);color:#fff}\
#panel-competition .cx-move{font-size:13px;color:var(--ink-soft);white-space:nowrap}\
#panel-competition .cx-move.up{color:var(--accent);font-weight:600}\
#panel-competition .cx-bar{display:grid;grid-template-columns:148px 1fr 44px;gap:14px;align-items:center;padding:8px 0;font-size:14.5px;color:var(--ink)}\
#panel-competition .cx-bar i{display:block;height:14px;border-radius:0 4px 4px 0;background:var(--bar-muted);min-width:3px}\
#panel-competition .cx-bar em{font-style:normal;text-align:right;font-weight:600;font-variant-numeric:tabular-nums}\
#panel-competition .cx-bar.me{font-weight:600}\
#panel-competition .cx-bar.me i{background:var(--accent)}\
#panel-competition .cx-foot{font-size:13px;color:var(--ink-soft);line-height:1.6;margin-top:14px}\
#panel-competition .cx-foot a{color:var(--accent)}\
#panel-competition .cx-news{display:grid;grid-template-columns:1fr 1fr;gap:0 44px}\
#panel-competition .cx-item{padding:18px 0;border-top:1px solid var(--line)}\
#panel-competition .cx-item:nth-child(-n+2){border-top:0;padding-top:4px}\
#panel-competition .cx-item div{font-size:13px;color:var(--ink-soft);margin-bottom:5px}\
#panel-competition .cx-item div b{color:var(--ink);font-weight:600}\
#panel-competition .cx-item a{font:600 16px/1.45 "Inter Tight",sans-serif;color:var(--ink);text-decoration:none}\
#panel-competition .cx-item a:hover{color:var(--accent);text-decoration:underline}\
#panel-competition .cx-item a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}\
#panel-competition .cx-item p{font-size:14px;color:var(--ink-soft);line-height:1.6;margin-top:5px}\
#panel-competition .cx-open{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}\
#panel-competition .cx-open div{background:var(--card-2);border-radius:12px;padding:18px 20px}\
#panel-competition .cx-open h3{font:600 15.5px "Inter Tight",sans-serif;color:var(--ink);margin:0 0 5px}\
#panel-competition .cx-open p{font-size:14px;color:var(--ink-soft);line-height:1.6}\
#panel-competition .cx-empty{padding:34px 10px;text-align:center}\
#panel-competition .cx-empty h3{font:600 17px "Inter Tight",sans-serif;color:var(--ink);margin:0 0 6px}\
#panel-competition .cx-empty p{color:var(--ink-soft);font-size:14.5px}\
#panel-competition .cx-pair{display:grid;grid-template-columns:1fr 1fr;gap:18px}\
#panel-competition .cx-nxrd{display:none;margin-top:16px;font-size:13px;color:var(--ink-soft);overflow-wrap:anywhere}\
body.nxrd-view #panel-competition .cx-nxrd{display:block}\
@media(max-width:1000px){#panel-competition .cx-tiles{grid-template-columns:1fr 1fr}#panel-competition .cx-pair{grid-template-columns:1fr}}\
@media(max-width:700px){#panel-competition .cx-news{grid-template-columns:1fr}#panel-competition .cx-item:nth-child(2){border-top:1px solid var(--line);padding-top:18px}#panel-competition .cx-sm{display:none}#panel-competition .cx-bar{grid-template-columns:118px 1fr 34px;gap:10px;font-size:14px}}\
@media(max-width:700px){#panel-competition .nx-card-head{flex-direction:column;align-items:flex-start;gap:6px}}\
@media(max-width:480px){#panel-competition .nx-card{padding:22px 18px}#panel-competition .cx-tile{padding:15px 14px}#panel-competition .cx-tile b{font-size:27px}#panel-competition .cx-table th,#panel-competition .cx-table td{padding-right:12px;font-size:13.5px}#panel-competition .cx-table .cx-move{white-space:normal}#panel-competition .cx-table .last{padding-right:0}}';

  var card = function(title, eyebrow, html){
    return '<section class="nx-card nx-span-3"><div class="nx-card-head"><h2>' + title + '</h2>' + (eyebrow ? '<span class="nx-eyebrow">' + eyebrow + '</span>' : '') + '</div>' + html + '</section>'; };
  var intro = function(t){ return '<p class="nx-intro">' + t + '</p>'; };
  var tile = function(t, v, s){ return '<div class="cx-tile"><span class="t">' + t + '</span><b>' + v + '</b><div class="s">' + s + '</div></div>'; };
  var pos = function(p){ return '<span class="cx-pos' + (p <= 3 ? ' top' : p <= 10 ? ' one' : '') + '">' + p + '</span>'; };

  function bars(rows){
    var max = Math.max.apply(null, rows.map(function(r){ return r.v; }).concat(1));
    return rows.map(function(r){ return '<div class="cx-bar' + (r.isEk ? ' me' : '') + '"><span>' + esc(r.name) + '</span><span><i style="width:' + (r.v / max * 100).toFixed(1) + '%"></i></span><em>' + r.v + (r.plus ? '+' : '') + '</em></div>'; }).join('');
  }

  function google(){
    var s = data.search; if (!s) return '';
    var list = s.services.filter(function(x){ return x.searches; }).sort(function(a, b){ return b.pageOne - a.pageOne || b.seen - a.seen; });
    var quiet = s.services.filter(function(x){ return !x.searches; }).map(function(x){ return esc(x.name.toLowerCase()); });
    if (!list.length) return '';
    return card('Where Earl Kendrick shows up on Google', day(s.from + 'T12:00:00', false) + ' to ' + day(s.to + 'T12:00:00'),
      intro('UK searches for each service, without searches for the company name. Movement compares the same searches with the 28 days before.') +
      '<table class="cx-table"><thead><tr><th>Service</th><th class="n">Searches on page one</th><th>Best placed search</th><th class="n cx-sm">Position</th><th class="cx-sm">Movement</th><th class="n cx-sm last">Times seen</th></tr></thead><tbody>' +
      list.map(function(x){
        var c = x.change, m = c == null ? '' : Math.abs(c) < 1 ? '<span class="cx-move">Steady</span>' : c > 0 ? '<span class="cx-move up">Up ' + c + '</span>' : '<span class="cx-move">Down ' + Math.abs(c) + '</span>';
        return '<tr><td>' + esc(x.name) + '</td><td class="n">' + num(x.pageOne) + ' <span class="q">of ' + num(x.searches) + '</span></td><td class="q">' + (x.best ? esc(x.best.term) : 'None on page one yet') + '</td><td class="n cx-sm">' + (x.best ? pos(x.best.position) : '') + '</td><td class="cx-sm">' + m + '</td><td class="n cx-sm last">' + num(x.seen) + '</td></tr>'; }).join('') +
      '</tbody></table><p class="cx-foot">Best placed means the most seen search that averages a page one position. Searches seen fewer than 5 times are left out.' + (quiet.length ? ' Nothing to show yet for ' + quiet.join(', ') + '.' : '') + '</p>');
  }

  function rankings(){
    var s = data.serp; if (!s) return '';
    return card('Who holds page one', 'Checked ' + day(s.at),
      intro('The top 10 UK Google results for the searches that matter most, and which of the tracked firms are in them.') +
      '<table class="cx-table"><thead><tr><th>Search</th><th class="n">Earl Kendrick</th><th>Competitors on page one</th><th class="cx-sm last">In first place</th></tr></thead><tbody>' +
      s.terms.map(function(t){ return '<tr><td>' + esc(t.term) + '</td><td class="n">' + (t.ek ? pos(t.ek) : '<span class="cx-move">Not in top&nbsp;10</span>') + '</td><td>' +
        (t.rivals.length ? t.rivals.map(function(r){ return esc(r.name) + '&nbsp;' + r.position; }).join(', ') : '<span class="q">None</span>') + '</td><td class="q cx-sm last">' + esc(t.first) + '</td></tr>'; }).join('') + '</tbody></table>');
  }

  function authority(){
    var a = data.authority; if (!a) return '';
    var full = a.rows.some(function(r){ return r.links != null; });
    return card('Website authority', 'Checked ' + day(a.date),
      intro('A score out of 100 for the strength of the links pointing at each website. Higher scores find it easier to rank.' + (full ? ' Keywords and traffic are Ahrefs estimates for UK Google.' : '')) +
      '<table class="cx-table"><thead><tr><th>Firm</th><th class="n">Score</th>' + (a.since ? '<th class="n">Since ' + day(a.since, false) + '</th>' : '') +
      (full ? '<th class="n cx-sm">Linking websites</th><th class="n cx-sm">Keywords</th><th class="n last">Visits a month</th>' : '') + '</tr></thead><tbody>' +
      a.rows.map(function(r){ return '<tr' + (r.isEk ? ' class="me"' : '') + '><td>' + esc(r.name) + '</td><td class="n">' + r.dr + '</td>' +
        (a.since ? '<td class="n"><span class="cx-move' + (r.change > 0 ? ' up' : '') + '">' + (r.change == null ? '' : r.change > 0 ? 'Up ' + r.change : r.change < 0 ? 'Down ' + -r.change : 'Same') + '</span></td>' : '') +
        (full ? '<td class="n cx-sm">' + num(r.links) + '</td><td class="n cx-sm">' + num(r.keywords) + '</td><td class="n last">' + num(r.traffic) + '</td>' : '') + '</tr>'; }).join('') +
      '</tbody></table><p class="cx-foot"><a href="https://ahrefs.com/" target="_blank" rel="noopener">Domain Rating by Ahrefs</a></p>');
  }

  function pair(){
    var out = [], a = data.ai;
    if (a) {
      var named = a.firms.filter(function(f){ return f.mentions || f.isEk; }).slice(0, 8), rest = data.firms + 1 - named.length;
      out.push('<section class="nx-card"><div class="nx-card-head"><h2>Who AI recommends</h2><span class="nx-eyebrow">Checked ' + day(a.date) + '</span></div>' +
        intro('How many of ' + a.answers + ' answers from ' + esc(a.engines.join(' and ')) + ' named each firm, when asked the questions a client would ask.') +
        bars(named.map(function(f){ return { name:f.name, v:f.mentions, isEk:f.isEk }; })) +
        (rest > 0 ? '<p class="cx-foot">The other ' + rest + ' tracked firms were not named.</p>' : '') + '</section>');
    }
    if (data.publishing.length) {
      var rows = data.publishing.map(function(p){ return { name:p.name, v:p.count, plus:p.atLeast }; });
      if (ekPosts != null) rows.push({ name:'Earl Kendrick', v:ekPosts, isEk:true, plus:ekPosts >= 100 });
      rows.sort(function(x, y){ return y.v - x.v; });
      out.push('<section class="nx-card"><div class="nx-card-head"><h2>Who is publishing most</h2><span class="nx-eyebrow">Last 90 days</span></div>' +
        intro('Articles, news and projects added to each website. Fresh, useful pages feed both Google and AI answers.') + bars(rows) +
        '<p class="cx-foot">Only firms whose websites share a public news feed can be counted.</p></section>');
    }
    return out.length ? '<div class="nx-span-3' + (out.length > 1 ? ' cx-pair' : '') + '">' + out.join('') + '</div>' : '';
  }

  function news(){
    if (!data.latest.length) return '';
    return card('What competitors are up to', 'Newest first', '<div class="cx-news">' + data.latest.map(function(i){
      return '<article class="cx-item"><div><b>' + esc(i.firm) + '</b>, ' + day(i.date + 'T12:00:00') + '</div><a href="' + esc(web(i.url)) + '" target="_blank" rel="noopener">' + esc(i.title) + '</a></article>'; }).join('') + '</div>');
  }

  function tiles(){
    var t = [], s = data.search, a = data.ai, p = data.publishing, u = data.authority;
    if (s && s.searches) t.push(tile('Searches on Google page one', num(s.pageOne), 'Of ' + num(s.searches) + ' service searches EK appears for'));
    if (a) { var ek = a.firms.find(function(f){ return f.isEk; }), top = a.firms.filter(function(f){ return !f.isEk; })[0], n = ek ? ek.mentions : 0;
      t.push(tile('Named in AI answers', n + ' <small>of ' + a.answers + '</small>', !top || top.mentions < n ? 'More than any competitor' : top.mentions === n ? 'Level with ' + esc(top.name) : esc(top.name) + ' leads with ' + top.mentions)); }
    if (ekPosts != null) t.push(tile('Articles published', String(ekPosts), p[0] ? 'Last 90 days. ' + esc(p[0].name) + ' added ' + p[0].count + (p[0].atLeast ? ' or more' : '') : 'Last 90 days'));
    if (u) { var i = u.rows.findIndex(function(r){ return r.isEk; }); if (i >= 0) t.push(tile('Website authority', u.rows[i].dr + ' <small>of 100</small>', nth(i + 1) + ' of ' + u.rows.length + ' firms')); }
    if (t.length < 4) t.push(tile('Competitors tracked', String(data.firms), 'Checked every week'));
    return '<div class="cx-tiles">' + t.join('') + '</div>';
  }

  function note(){
    var s = data.status, e = Object.keys(s.errors).filter(function(k){ return s.errors[k]; }).map(function(k){ return k + ': ' + s.errors[k]; })
      .concat(Object.keys(s.feeds).map(function(k){ return k + ' feed: ' + s.feeds[k]; }));
    return '<div class="cx-nxrd">' + (s.ahrefsKey ? (s.paidError ? 'Ahrefs rankings are not available: ' + esc(s.paidError) + '. ' : '') : 'Website authority is off. Add AHREFS_API_KEY in Render to switch it on. ') + (e.length ? 'Problems: ' + esc(e.join('. ')) : 'No problems on the last check.') + '</div>';
  }

  function render(){
    var p = $('panel-competition'), msg = function(h, t){ return '<div class="nx-grid" style="margin-top:16px"><section class="nx-card nx-span-3"><div class="cx-empty"><h3>' + h + '</h3><p>' + t + '</p></div></section></div>'; };
    if (!data) { p.innerHTML = error ? msg('The competition figures could not be loaded', 'The data service may be waking up. This page tries again every minute.') : msg('Loading the latest figures', 'This can take a few seconds.'); return; }
    if (!data.search && !data.ai && !data.latest.length) { p.innerHTML = msg('The first check is running', 'Figures appear here as soon as it finishes.'); return; }
    var open = data.openings.length ? card('Where Earl Kendrick can win', 'Worked out from the figures on this page', '<div class="cx-open">' + data.openings.map(function(o){ return '<div><h3>' + esc(o.label) + '</h3><p>' + esc(o.text) + '</p></div>'; }).join('') + '</div>') : '';
    p.innerHTML = '<div class="nx-grid" style="margin-top:16px">' +
      card('Earl Kendrick against the field', data.search ? 'Updated ' + day(data.search.at) : '', tiles() + note()) + open + google() + rankings() + pair() + news() + authority() + '</div>';
  }

  function load(){
    return fetch(API + '/api/competition.json', { cache:'no-store' })
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(d){ var same = data && JSON.stringify(d) === JSON.stringify(data); data = d; error = false; if (!same) render(); }, function(){ error = true; if (!data) render(); });
  }
  // Read by the browser, because Earl Kendrick's hosting turns away servers
  function posts(){
    var from = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 19);
    fetch('https://earlkendrick.com/wp-json/wp/v2/posts?per_page=100&_fields=id&after=' + from)
      .then(function(r){ if (!r.ok) throw 0; return r.json(); })
      .then(function(a){ if (Array.isArray(a)) { ekPosts = a.length; if (data) render(); } }).catch(function(){});
  }

  function start(){
    if (!$('panel-competition')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    render(); load(); posts();
    setInterval(function(){ if (!document.hidden) load(); }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
