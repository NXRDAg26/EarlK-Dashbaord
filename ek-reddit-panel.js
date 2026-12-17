/* ===========================================================================
   EK DASHBOARD, REDDIT TAB, built by NXRD
   Served by the Render service and loaded by one line in ek-dash/index.html:
     <script src="https://earlk-dashbaord.onrender.com/ek-reddit-panel.js" defer></script>
   Adds its own tab and panel, using the dashboard's own colours and cards.
   =========================================================================== */
(function(){
  'use strict';
  var me = document.currentScript;
  var API = me && me.src ? new URL(me.src).origin : 'https://earlk-dashbaord.onrender.com';
  var data = null, error = false, view = 'new', topic = 'all', message = '';

  var esc = function(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
  var link = function(u, host){ try { var x = new URL(u); return x.protocol === 'https:' && (x.hostname === host || x.hostname.endsWith('.' + host)) ? x.href : '#'; } catch(e){ return '#'; } };
  var day = function(d){ return new Date(d).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }); };
  var ago = function(d){
    var n = Math.floor((Date.now() - Date.parse(d + 'T00:00:00')) / 86400000);
    return n <= 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 14 ? n + ' days ago' : day(d);
  };

  var css = '\
#panel-reddit .rd-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}\
#panel-reddit .rd-tile{background:var(--card-2);border-radius:12px;padding:16px 18px}\
#panel-reddit .rd-tile b{display:block;font-family:"Inter Tight",sans-serif;font-weight:600;font-size:28px;letter-spacing:-.02em;color:var(--ink);line-height:1.2;font-variant-numeric:tabular-nums}\
#panel-reddit .rd-tile b.txt{font-size:19px;line-height:1.77}\
#panel-reddit .rd-tile span{font-size:13px;color:var(--ink-soft)}\
#panel-reddit .rd-bar{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;margin-bottom:18px}\
#panel-reddit .rd-seg{display:inline-flex;gap:3px;padding:4px;background:var(--card-2);border-radius:11px}\
#panel-reddit .rd-seg button{font:600 13.5px "Inter Tight",sans-serif;border:0;background:none;color:var(--ink-soft);padding:9px 15px;border-radius:8px;cursor:pointer}\
#panel-reddit .rd-seg button[aria-pressed=true]{background:#fff;color:var(--accent);box-shadow:0 1px 3px rgba(16,35,60,.14)}\
#panel-reddit select{font:500 14px Inter,sans-serif;color:var(--ink);background:#fff;border:1px solid rgba(16,35,60,.2);border-radius:10px;padding:10px 12px;max-width:100%}\
#panel-reddit .rd-item{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,34%);gap:14px 30px;padding:24px 0;border-top:1px solid var(--line)}\
#panel-reddit .rd-item:first-child{border-top:0;padding-top:4px}\
#panel-reddit .rd-meta{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;font-size:13px;color:var(--ink-soft);margin-bottom:8px}\
#panel-reddit .rd-tag{font-weight:600;font-size:12.5px;color:var(--accent);background:var(--accent-tint);border-radius:7px;padding:4px 9px}\
#panel-reddit .rd-tag.hot{color:#fff;background:var(--accent)}\
#panel-reddit .rd-item h3{font:600 17px/1.4 "Inter Tight",sans-serif;margin:0 0 7px}\
#panel-reddit .rd-item h3 a{color:var(--ink);text-decoration:none}\
#panel-reddit .rd-item h3 a:hover{color:var(--accent);text-decoration:underline}\
#panel-reddit .rd-item p{font-size:14.5px;color:var(--ink-soft);line-height:1.6;max-width:72ch;overflow-wrap:anywhere}\
#panel-reddit .rd-why{margin-top:8px;font-size:13px!important}\
#panel-reddit .rd-angle{background:var(--card-2);border-radius:12px;padding:15px 17px;align-self:start}\
#panel-reddit .rd-angle strong{display:block;font:600 13.5px "Inter Tight",sans-serif;color:var(--ink);margin-bottom:4px}\
#panel-reddit .rd-angle p{font-size:13.5px}\
#panel-reddit .rd-angle a{display:inline-block;margin-top:9px;font-size:13px;font-weight:600;color:var(--accent)}\
#panel-reddit .rd-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:15px}\
#panel-reddit .rd-btn{font:600 13.5px "Inter Tight",sans-serif;padding:10px 16px;border-radius:10px;border:1px solid rgba(16,35,60,.16);background:#fff;color:var(--ink);cursor:pointer;text-decoration:none}\
#panel-reddit .rd-btn:hover{border-color:var(--accent);color:var(--accent)}\
#panel-reddit .rd-btn.main{background:var(--accent);border-color:var(--accent);color:#fff}\
#panel-reddit .rd-btn.main:hover{background:var(--accent-deep);color:#fff}\
#panel-reddit .rd-btn:disabled{opacity:.5;cursor:default}\
#panel-reddit :is(button,a,select):focus-visible{outline:2px solid var(--accent);outline-offset:2px}\
#panel-reddit .rd-empty{padding:34px 10px;text-align:center}\
#panel-reddit .rd-empty h3{font:600 17px "Inter Tight",sans-serif;color:var(--ink);margin:0 0 6px}\
#panel-reddit .rd-empty p{color:var(--ink-soft);font-size:14.5px;max-width:56ch;margin:0 auto}\
#panel-reddit .rd-note{font-size:13.5px;color:var(--neg);margin-bottom:14px}\
#panel-reddit .rd-note:empty{display:none}\
#panel-reddit .rd-tips{display:grid;grid-template-columns:repeat(3,1fr);gap:20px 30px}\
#panel-reddit .rd-tips h3{font:600 14.5px "Inter Tight",sans-serif;color:var(--ink);margin:0 0 4px}\
#panel-reddit .rd-tips p{font-size:14px;color:var(--ink-soft);line-height:1.6}\
#panel-reddit .rd-nxrd{display:none;margin-top:16px;font-size:13px;color:var(--ink-soft)}\
body.nxrd-view #panel-reddit .rd-nxrd{display:block}\
@media(max-width:900px){#panel-reddit .rd-tiles{grid-template-columns:1fr 1fr}#panel-reddit .rd-item,#panel-reddit .rd-tips{grid-template-columns:1fr}}\
@media(max-width:480px){#panel-reddit .rd-bar>*{width:100%}#panel-reddit .rd-seg button{flex:1;padding:10px 6px}#panel-reddit .nx-card{padding:22px 18px}}';

  var $ = function(id){ return document.getElementById(id); };
  var topicOf = function(id){ return (data.topics || []).find(function(t){ return t.id === id; }) || { label:'Other', url:'https://earlkendrick.com/' }; };

  function item(t){
    var tp = topicOf(t.topic), url = link(t.url, 'reddit.com');
    var acts = '<a class="rd-btn main" href="' + esc(url) + '" target="_blank" rel="noopener">Open on Reddit</a>';
    if (t.status === 'new') acts += '<button class="rd-btn" data-id="' + esc(t.id) + '" data-set="replied">Mark as replied</button><button class="rd-btn" data-id="' + esc(t.id) + '" data-set="hidden">Not relevant</button>';
    else acts += '<button class="rd-btn" data-id="' + esc(t.id) + '" data-set="new">Move back to new</button>';
    return '<article class="rd-item"><div>' +
      '<div class="rd-meta"><span class="rd-tag' + (t.intent === 'Looking for a professional' ? ' hot' : '') + '">' + esc(t.intent) + '</span>' +
      '<span>' + esc(tp.label) + '</span><span>r/' + esc(t.sub) + '</span><span>' + (t.posted ? esc(ago(t.posted)) : t.postedAbout ? 'Around ' + esc(day(t.postedAbout)) : 'Date not confirmed') + '</span></div>' +
      '<h3><a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(t.title) + '</a></h3>' +
      '<p>' + esc(t.summary) + '</p>' +
      '<p class="rd-why">' + esc(t.why) + ' <span title="' + esc(t.ukEvidence) + '">' + esc(t.ukWhy) + ', ' + esc(t.fit) + '% match.</span></p>' +
      '<div class="rd-acts">' + acts + '</div></div>' +
      '<div class="rd-angle"><strong>A helpful point to make</strong><p>' + esc(t.angle) + '</p>' +
      '<a href="' + esc(link(tp.url, 'earlkendrick.com')) + '" target="_blank" rel="noopener">See the EK service page</a></div></article>';
  }

  function empty(h, p){ return '<div class="rd-empty"><h3>' + h + '</h3><p>' + p + '</p></div>'; }

  function body(list){
    if (list.length) return list.map(item).join('');
    if (!data.lastGood) {
      if (data.running) return empty('The first scan is running', 'It opens and checks each conversation, so give it up to 15 minutes. This page updates by itself.');
      return empty('The first scan has not run yet', 'Conversations will appear here once it has.');
    }
    if (view === 'replied') return empty('No replies logged yet', 'Use Mark as replied after someone from EK has answered a conversation.');
    if (view === 'hidden') return empty('Nothing hidden', 'Conversations marked Not relevant are kept here in case you change your mind.');
    if (topic !== 'all') return empty('Nothing new on this service', 'Choose another service, or check back after the next scan.');
    return empty('Nothing new to look at', 'The last scan found no new UK conversations that were a close enough match.');
  }

  function render(){
    var p = $('panel-reddit');
    if (error && !data) { p.innerHTML = '<div class="nx-grid"><section class="nx-card nx-span-3">' + empty('The Reddit list could not be loaded', 'The data service may be waking up. This page tries again every minute.') + '</section></div>'; return; }
    if (!data) { p.innerHTML = '<div class="nx-grid"><section class="nx-card nx-span-3">' + empty('Loading conversations', 'This can take a few seconds.') + '</section></div>'; return; }
    var all = data.threads || [], by = function(s){ return all.filter(function(t){ return t.status === s; }); };
    var fresh = by('new'), list = by(view).filter(function(t){ return topic === 'all' || t.topic === topic; });
    var busy = {}; fresh.forEach(function(t){ busy[t.topic] = (busy[t.topic] || 0) + 1; });
    var top = Object.keys(busy).sort(function(a, b){ return busy[b] - busy[a]; })[0];
    var r = data.lastRun;
    var tabs = [['new','New'],['replied','Replied'],['hidden','Hidden']].map(function(v){
      return '<button data-view="' + v[0] + '" aria-pressed="' + (view === v[0]) + '">' + v[1] + ' (' + by(v[0]).length + ')</button>'; }).join('');
    var opts = '<option value="all">All services</option>' + data.topics.map(function(t){
      var n = by(view).filter(function(x){ return x.topic === t.id; }).length;
      return '<option value="' + esc(t.id) + '"' + (topic === t.id ? ' selected' : '') + '>' + esc(t.label) + ' (' + n + ')</option>'; }).join('');
    var dropped = r ? Object.keys(r.dropped || {}).map(function(k){ return esc(k) + ' ' + esc(r.dropped[k]); }).join(', ') : '';

    p.innerHTML = '<div class="nx-grid">' +
      '<section class="nx-card nx-span-3"><div class="nx-card-head"><h2>Reddit conversations</h2><span class="nx-eyebrow">UK only</span></div>' +
      '<p class="nx-intro">People in the UK talking about the problems Earl Kendrick solves. Every conversation is opened and checked for location, date and fit before it appears here.</p>' +
      '<div class="rd-tiles">' +
        '<div class="rd-tile"><b>' + fresh.length + '</b><span>New to look at</span></div>' +
        '<div class="rd-tile"><b>' + fresh.filter(function(t){ return t.intent === 'Looking for a professional'; }).length + '</b><span>Looking for a professional</span></div>' +
        '<div class="rd-tile"><b class="txt">' + (top ? esc(topicOf(top).label) : 'None yet') + '</b><span>Most talked about</span></div>' +
        '<div class="rd-tile"><b class="txt">' + (data.lastGood ? esc(day(data.lastGood)) : 'Not yet') + '</b><span>Last checked</span></div>' +
      '</div>' +
      '<div class="rd-nxrd">' + (!data.configured ? 'Not set up: add OPENAI_API_KEY in Render.' :
        (r ? 'Last run ' + esc(new Date(r.date).toLocaleString('en-GB')) + (r.ok ? '' : ', failed') + '. Found ' + esc(r.found) + ', opened ' + esc(r.checked) + ', added ' + esc(r.added) + '.' +
          (dropped ? ' Left out: ' + dropped + '.' : '') + (r.lastError ? ' Error: ' + esc(r.lastError) : '') : 'Ready. Run the first scan from the admin page.') +
        (data.scheduled ? '' : ' The schedule is off.')) + '</div>' +
      '</section>' +
      '<section class="nx-card nx-span-3"><div class="rd-bar"><div class="rd-seg" role="group" aria-label="Show">' + tabs + '</div>' +
      '<select id="rdTopic" aria-label="Filter by service">' + opts + '</select></div>' +
      '<p class="rd-note" role="status">' + esc(message) + '</p><div>' + body(list) + '</div></section>' +
      '<section class="nx-card nx-span-3"><div class="nx-card-head"><h2>Replying without getting it wrong</h2></div><div class="rd-tips">' +
        '<div><h3>Reply as a named person</h3><p>Use one real account belonging to someone at EK, and say you work there. Hidden promotion gets accounts banned.</p></div>' +
        '<div><h3>Answer the question first</h3><p>Give the useful point in full. Leave out links unless somebody asks, and read the community rules before posting.</p></div>' +
        '<div><h3>Have a surveyor check it</h3><p>The suggested points are written by AI from the conversation. Treat them as a starting point, not advice ready to post.</p></div>' +
      '</div></section></div>';
  }

  function load(){
    return fetch(API + '/api/reddit.json', { cache:'no-store' })
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(d){ data = d; error = false; }, function(){ error = true; })
      .then(function(){ var a = document.activeElement; if (!(a && a.id === 'rdTopic')) render(); });
  }

  function setStatus(btn){
    btn.disabled = true; message = '';
    fetch(API + '/api/reddit/status', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ id: btn.dataset.id, status: btn.dataset.set }) })
      .then(function(r){ if (!r.ok) throw new Error(r.status);
        data.threads.forEach(function(t){ if (t.id === btn.dataset.id) t.status = btn.dataset.set; }); })
      .catch(function(){ message = 'That did not save. Please try again.'; })
      .then(render);
  }

  function start(){
    var nav = document.querySelector('.nx-tabs'), panels = document.querySelectorAll('.nx-panel');
    if (!nav || !panels.length || $('panel-reddit')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement('button');
    b.className = 'nx-tab'; b.dataset.tab = 'reddit'; b.type = 'button'; b.textContent = 'Reddit';
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false');
    nav.insertBefore(b, nav.querySelector('[data-tab="events"]'));
    var p = document.createElement('div');
    p.className = 'nx-panel'; p.id = 'panel-reddit'; p.setAttribute('role', 'tabpanel');
    panels[panels.length - 1].after(p);

    b.addEventListener('click', function(){
      document.querySelectorAll('.nx-tab').forEach(function(x){ x.classList.remove('is-active'); x.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.nx-panel').forEach(function(x){ x.classList.remove('is-active'); });
      b.classList.add('is-active'); b.setAttribute('aria-selected', 'true'); p.classList.add('is-active');
    });
    p.addEventListener('click', function(e){
      var s = e.target.closest('[data-set]'), v = e.target.closest('[data-view]');
      if (s) setStatus(s);
      else if (v) { view = v.dataset.view; message = ''; render(); var n = p.querySelector('[data-view="' + view + '"]'); if (n) n.focus(); }
    });
    p.addEventListener('change', function(e){ if (e.target.id === 'rdTopic') { topic = e.target.value; render(); $('rdTopic').focus(); } });
    render(); load();
    setInterval(function(){ if (!document.hidden) load(); }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
