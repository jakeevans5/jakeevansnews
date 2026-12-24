/* Builds the site's pages from the files in /data. Run from the repo folder: node tools/build.cjs
   Edit /data, never the generated pages. Generated: index.html, meetings/, projects/, topics/, money/, votes/,
   about-the-data/, data/search.json, feed.xml, sitemap.xml, 404.html and the old tracker/meetings redirects. */
const fs = require('fs'), path = require('path');
const J = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const V = J('data/votes.json'), M = J('data/meetings.json'), P = J('data/projects.json'), B = J('data/budget.json'), S = J('data/site.json'), G = require('../data/guides.cjs');
const SITE = 'https://www.jakeevansnews.com', MAP = '/assets/images/neosho-map.webp';
const header = fs.readFileSync('partials/header.html', 'utf8'), footer = fs.readFileSync('partials/footer.html', 'utf8');
const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = d => { const p = d.split('-'); return `${MON[p[1] - 1]} ${+p[2]}, ${p[0]}`; };
const short = d => { const p = d.split('-'); return `${MON[p[1] - 1].slice(0, 3)} ${+p[2]}`; };
const years = [...new Set(M.map(m => m.date.slice(0, 4)))].reverse();
const shortY = d => `${short(d)}, ${d.slice(0, 4)}`;
const usd = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const whole = n => '$' + Math.round(n).toLocaleString('en-US');
const mil = n => '$' + (n / 1e6).toFixed(1) + ' million';
const sum = (a, i) => a.reduce((s, x) => s + (x[i] || 0), 0);
const uniq = a => [...new Set(a)].sort();
const byDate = Object.fromEntries(M.map(m => [m.date, m]));
const last = M[M.length - 1], pages = [], since = `${MON[M[0].date.slice(5, 7) - 1]} ${M[0].date.slice(0, 4)}`;

/* ---------- checks: stop the build on bad data ---------- */
const bad = [];
V.forEach(v => {
  if (!byDate[v.date]) bad.push(`vote with no meeting: ${v.date} ${v.item}`);
  if (v.result !== 'Passed' && v.result !== 'Failed') bad.push(`result: ${v.date} ${v.item}`);
  if ((v.result === 'Passed') !== (v.yes > v.no) && !v.note.startsWith('The minutes list it as failed')) bad.push(`result does not match the count: ${v.date} ${v.item}`);
  if (v.yes + v.no + v.abstain > 7) bad.push(`more than 7 votes: ${v.date} ${v.item}`);
  if (v.kind && !(v.amount > 0)) bad.push(`counted as money with no amount: ${v.date} ${v.item}`);
});
P.forEach(p => { if (!p.events.length) bad.push('no events: ' + p.name); p.events.forEach(x => { if (!byDate[x.date] && !x.url) bad.push(`event with no source: ${p.name} ${x.date}`); }); });
M.forEach(m => { if (!m.source || !m.headline || !m.summary.length) bad.push('incomplete meeting: ' + m.date); if (m.source.startsWith('/') && !fs.existsSync('.' + m.source)) bad.push('missing file: ' + m.source); });
if (new Set(P.map(p => p.slug)).size !== P.length) bad.push('two projects share a web address');
if (bad.length) { console.error('Fix these first:\n' + bad.join('\n')); process.exit(1); }

/* ---------- shared pieces ---------- */
const searchForm = (id, label) => `<div class="sr" data-search><form role="search"><input id="${id}" type="search" autocomplete="off" aria-label="${label}" placeholder="Search the site"><button>Search</button></form><div class="hits" hidden aria-live="polite"></div></div>`;
function page(url, title, desc, body, o = {}) {
  const img = SITE + (o.img || '/assets/images/share/home.jpg');
  const head = header.replace(`href="/${url.split('/')[1]}/"`, m => url === '/' ? m : m + ' aria-current="page"');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}${url === '/' ? '' : ' | Jake Evans News'}</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:image" content="${img}"><meta property="og:url" content="${SITE}${url}"><meta property="og:type" content="${o.type || 'website'}"><meta property="og:site_name" content="Jake Evans News"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/css/site.css">
<link rel="icon" href="/assets/favicons/favicon.ico"><link rel="icon" type="image/svg+xml" href="/assets/favicons/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="/assets/favicons/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Neosho council meetings" href="/feed.xml">
</head>
<body>
<div class="w">${head}</div>
<main id="main">
${body}
</main>
${footer}
<dialog id="searchbox" aria-label="Search the site"><button class="x" type="button">Close</button>${searchForm('q-all', 'Search the site')}</dialog>
<script src="/js/site.js"></script>
</body>
</html>
`;
  const f = '.' + url + (url.endsWith('/') ? 'index.html' : '');
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
  if (!o.hidden) pages.push([url, o.date || S.updated]);
}
const statusText = { official: 'From official minutes', packet: 'From minutes in the agenda packet', unofficial: 'Unofficial until minutes are approved' };
const status = m => `<span class="st ${m.status === 'unofficial' ? 'un' : 'ok'}">${statusText[m.status]}</span>`;
const srcName = m => m.status === 'unofficial' ? 'Agenda packet' : 'Minutes';
const ext = u => /^http|\.pdf/.test(u) ? ' target="_blank" rel="noopener"' : '';
const mUrl = d => `/meetings/${d}/`;
const tally = v => `<span class="tl" aria-hidden="true">${'<i></i>'.repeat(v.yes)}${'<i class="n"></i>'.repeat(v.no)}${'<i class="a"></i>'.repeat(v.abstain)}</span>`;
const count = v => `${v.yes}-${v.no}${v.abstain ? '-' + v.abstain : ''}`;
const vote = (v, withDate) => `<article class="vt" data-y="${v.date.slice(0, 4)}" data-topic="${e(v.topic)}" data-res="${v.result}${v.yes && (v.no || v.abstain) ? ' split' : ''}"><h3>${e(v.title)}</h3><p>${withDate ? `<a href="${mUrl(v.date)}">${day(v.date)}</a>, ` : ''}${e(v.item)}, ${e(v.topic)}</p>${v.amount || v.note ? `<p>${v.amount ? `<strong>${usd(v.amount)}.</strong> ` : ''}${e(v.note)}</p>` : ''}<div class="r ${v.result === 'Failed' ? 'no' : ''}">${v.result} ${count(v)}${tally(v)}</div></article>`;
const key = `<p class="note key"><span><span class="tl"><i></i></span>Yes</span><span><span class="tl"><i class="n"></i></span>No</span><span><span class="tl"><i class="a"></i></span>Abstained</span></p>`;
const STEPS = ['Discussion', 'Planning', 'Contract', 'Building', 'Done'];
const steps = (p, big) => p.step ? `<ol class="steps${big ? ' lg' : ''}" ${big ? '' : `role="img" aria-label="Stage: ${STEPS[p.step - 1]}"`}>${STEPS.map((s, i) => `<li class="${i + 1 < p.step || p.step === 5 ? 'd' : i + 1 === p.step ? 'now' : ''}"${big && i + 1 === p.step ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>` : '';
const proj = p => `<a class="pj" href="/projects/${p.slug}/"><h3>${e(p.name)}</h3><span class="c">${e(p.cost)}</span><p class="note">${e(p.status)}. ${e(p.note)}</p>${steps(p)}</a>`;
const R = 6378137, frac = p => { const x = p.lon * Math.PI / 180 * R, y = Math.log(Math.tan(Math.PI / 4 + p.lat * Math.PI / 360)) * R; return [(x + 10513000) / 13360, (4424320 - y) / 12520]; };
const pins = (list, on = []) => list.filter(p => p.lat).map(p => { const [x, y] = frac(p); if (x < 0 || x > 1 || y < 0 || y > 1) throw Error('off the map: ' + p.name); return `<a class="pin${p.step === 4 ? '' : ' s'}${on.includes(p.slug) ? ' on' : ''}" href="/projects/${p.slug}/" data-x="${x.toFixed(4)}" data-y="${y.toFixed(4)}"><i></i><span>${e(p.name)}</span></a>`; }).join('');
const map = (cls, x, y, z, list, on, live) => `<div class="map ${cls}${live ? ' live' : ''}" data-x="${x}" data-y="${y}" data-z="${z}"><img src="${MAP}" alt="" width="2100" height="1968"${live || cls === 'heromap' ? '' : ' loading="lazy"'}>${pins(list, on)}${live ? '<div class="zoom"><button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button></div>' : ''}<span class="map-credit">Streets: U.S. Census Bureau</span></div>`;
const tax = `<div class="tax" data-tax="${B.taxRate}" data-was="${B.taxRatePrior}"><div><label for="home">What is your home worth?</label><div class="f">$<input id="home" type="text" inputmode="numeric" value="150,000"></div><input type="range" min="40000" max="600000" step="5000" value="150000" aria-label="Home value"></div><div><p style="margin:0 0 4px">City of Neosho property tax, per year</p><output for="home">$112.75</output><p data-diff style="margin-top:14px"></p></div></div><p class="note" style="margin-top:22px;max-width:86ch">This is the city’s share only. Your bill also includes schools, the county and others. The math: Missouri taxes homes on <a href="https://stc.mo.gov/definitions/" target="_blank" rel="noopener">19% of market value</a>, and the city rate is $${B.taxRate} per $100 of that. Last year’s rate was $${B.taxRatePrior}. Your county assessor sets the value, so your real bill may differ.</p>`;
const share = (url, t) => `<div class="share"><a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE + url)}" target="_blank" rel="noopener">Share on Facebook</a><button type="button" data-copy="${SITE + url}">Copy link</button></div>`;
const nextBox = `<section class="next" data-next="${S.upcoming.date}"><h2>Next council meeting</h2><p class="when">First and third Tuesdays</p><p><strong data-days>7 p.m.</strong><br>Council Chambers, City Hall, 203 E. Main Street</p><p class="note" data-status>${S.upcoming.confirmed ? 'The agenda is posted.' : 'Expected date, based on the usual schedule. The agenda has not been posted here yet.'}</p><div data-items><p style="margin-bottom:6px"><strong>${S.upcoming.confirmed ? 'On the agenda' : 'Likely to come up'}</strong></p><ul>${S.upcoming.items.map(x => `<li>${e(x)}</li>`).join('')}</ul></div></section>`;

/* ---------- topics ---------- */
const TP = require('../data/topics.cjs'), money$ = s => s.match(/\$[\d,]+(?:\.\d+)?/g) || [];
{ const known = new Set([V, M, P, B].flatMap(x => money$(JSON.stringify(x))).concat(V.filter(v => v.amount).map(v => usd(v.amount))).map(x => x.replace(/[,.]$/, ''))), rows = new Set([...B.operating, ...B.capital].map(r => r[1])), errs = [];
  const link = u => /^\/money\//.test(u) || P.some(p => `/projects/${p.slug}/` === u) || M.some(m => mUrl(m.date) === u);
  TP.forEach(t => { t.time.forEach(x => { if (!byDate[x[0]]) errs.push(`${t.slug}: no meeting on ${x[0]}`); }); t.now.forEach(x => { if (!link(x[1])) errs.push(`${t.slug}: link ${x[1]}`); }); (t.budget || []).forEach(b => { if (!rows.has(b[1])) errs.push(`${t.slug}: budget ${b[1]}`); });
    [t.lead, t.extra || '', ...t.next, ...t.now.map(x => x[0]), ...t.time.map(x => x[1])].flatMap(money$).forEach(m => { if (!known.has(m.replace(/[,.]$/, '')) && !rows.has(+m.replace(/[$,]/g, '')) && !B.plan.some(p => p[3].includes(+m.replace(/[$,]/g, '')))) errs.push(`${t.slug}: amount ${m} is not in the records`); });
    t.topics.forEach(x => { if (!V.some(v => v.topic === x)) errs.push(`${t.slug}: topic ${x}`); }); });
  if (errs.length) { console.error('Fix the topic pages first:\n' + errs.join('\n')); process.exit(1); } }
const tUrl = t => `/topics/${t.slug}/`, tiles = `<ul class="tp">${TP.map(t => `<li><a href="${tUrl(t)}"><img src="/assets/images/art/${t.art}.webp" alt="" width="400" height="225" loading="lazy"><strong>${e(t.name)}</strong><span>${e(t.blurb)}</span></a></li>`).join('')}</ul>`;
const topicOf = x => TP.find(t => t.topics.includes(x));

/* ---------- money totals ---------- */
const cap = sum(B.capital, 1), op = sum(B.operating, 1), total = cap + op, spent = sum(B.capital, 2) + sum(B.operating, 2), under = sum(B.capital, 3);
const stack = `<div class="stack" role="img" aria-label="${mil(spent)} spent, ${mil(under)} under contract, ${mil(total - spent - under)} remaining"><b style="width:${100 * spent / total}%"></b><u style="width:${100 * under / total}%"></u></div><p class="note stk"><span style="--k:#fff">Spent</span><span style="--k:#7fb0c1">Under contract</span><span style="--k:#cfe0e4">Remaining</span></p>`;
const big3 = `<div class="big"><div><b>${mil(total)}</b>planned for the year</div><div><b>${mil(spent)}</b>spent by ${B.asOf}</div><div><b>${mil(under)}</b>more under contract for big projects</div></div>`;

/* ---------- home ---------- */
const featured = ['public-safety-center', 'rocketdyne-park', 'municipal-pool', 'utilities-west-of-i-49', 'daugherty-road-basin', 'summit-to-grant-road'].map(s => P.find(p => p.slug === s)).filter(Boolean);
page('/', 'Jake Evans News: Neosho city government in plain English', 'See what the Neosho City Council decided, what is being built and where the money goes, with links to the public records.', `
<div class="town"><picture><source media="(max-width: 640px)" srcset="/assets/images/neosho-tall.webp" width="1000" height="880"><img src="/assets/images/neosho-wide.webp" width="3600" height="640" alt="The word Neosho in big letters, with a picture of town inside each one: downtown, Big Spring, a flower box, the courthouse, the fish hatchery and a Rocketdyne rocket" fetchpriority="high"></picture></div>
<div class="deep hi"><div class="w"><div><h1>See what’s happening in our town</h1><div id="search">${searchForm('q', 'Search votes, projects and meetings')}<div class="chips"><span>Try</span>${['pool', 'Rocketdyne', 'police', 'golf', 'property tax'].map(q => `<button type="button" data-q="${q}">${q === 'property tax' ? 'taxes' : q}</button>`).join('')}</div></div></div><div class="me"><img src="/assets/images/jake-evans-cc.png" alt="Jake Evans" width="104" height="104"><p>I’m Jake Evans, and I serve on the Neosho City Council. I built this site so all of us can follow the votes, the projects and the spending, in plain English, with links to the public records.</p></div></div></div>
<section class="pics" data-pics aria-label="Photos around our town"><div class="pics-s" tabindex="0" role="group" aria-label="Photos, scroll sideways"><figure><img src="/assets/images/town/sign.webp" width="1800" height="1350" alt="The neon Neosho arrow sign, lit up at dusk" loading="lazy"><figcaption>The neon Neosho sign</figcaption></figure><figure><img src="/assets/images/town/flowerbox.webp" width="1400" height="581" alt="The Welcome to Neosho sign on the World’s Largest Flower Box at sunset" loading="lazy"><figcaption>The World’s Largest Flower Box</figcaption></figure><figure><img src="/assets/images/town/clock.webp" width="900" height="636" alt="The big floral clock and flagpole at Big Spring Park" loading="lazy"><figcaption>The floral clock at Big Spring Park</figcaption></figure><figure><img src="/assets/images/town/cityhall.webp" width="900" height="661" alt="The front doors of Neosho City Hall" loading="lazy"><figcaption>City Hall</figcaption></figure><figure><img src="/assets/images/town/stage.webp" width="900" height="558" alt="White columns and a stone stage on the hillside at Big Spring Park" loading="lazy"><figcaption>The stage at Big Spring Park</figcaption></figure><figure><img src="/assets/images/town/main.webp" width="900" height="658" alt="Street signs for East Main and South Washington beside a white brick building" loading="lazy"><figcaption>Main and Washington, downtown</figcaption></figure><figure><img src="/assets/images/town/sunset.webp" width="900" height="510" alt="An American flag at sunset above the flower box" loading="lazy"><figcaption>Sunset over the flower box</figcaption></figure></div><div class="w pics-b"><p class="note">Around our town. Photos by Jake Evans.</p><div><button type="button" data-back aria-label="Previous photo">←</button><button type="button" data-play hidden>Pause</button><button type="button" data-fwd aria-label="Next photo">→</button></div></div></section>
<div class="w band"><div class="two"><section><h2>${e(last.headline)}</h2><p class="note" style="margin-top:10px">Council meeting, ${day(last.date)}. ${status(last)}</p><ul class="sum">${last.summary.map(x => `<li>${e(x)}</li>`).join('')}</ul><a class="more" href="${mUrl(last.date)}">Read the full recap and votes</a></section>${nextBox.replace('class="next"', 'class="next side"')}</div></div>
<div class="band land"><div class="w"><h2>What do you want to know about?</h2>${tiles}</div></div>
<div class="band deep"><div class="w"><h2>Where the money goes this budget year</h2>${big3}${stack}<p style="margin-top:18px"><a class="more" href="/money/#dollar">See where a dollar goes</a> &nbsp; <a class="more" href="/money/">See the whole budget</a></p></div></div>
<div class="w band"><h2>What the city is working on</h2><div class="hmap">${map('heromap', .52, .345, 1500, P, ['public-safety-center', 'rocketdyne-park', 'municipal-pool'])}</div><div class="pjs">${featured.map(proj).join('')}</div><p style="margin-top:20px"><a class="more" href="/projects/">See all ${P.length} projects on the map</a></p></div>
<div class="band deep"><div class="w yb"><div><h2>2026 in review</h2><p>The biggest votes, the biggest spending and what to watch in 2027, all on one page.</p></div><a class="yb-a" href="/2026/">See the year</a></div></div>
<div class="band land"><div class="w"><h2 style="margin-bottom:26px">What do you pay the city in property tax?</h2>${tax}</div></div>
<div class="w band"><div class="who"><img src="/assets/images/jake-evans-cc.png" alt="Jake Evans" width="200" height="200" loading="lazy"><div><h2>Who runs this site</h2><p style="margin-top:12px">I’m Jake Evans. I was elected to the Neosho City Council in April 2026. I started going to council meetings in 2023, and I built this site so more people can follow what their city government does.</p><p><a class="more" href="/pages/about/">More about me</a> &nbsp; <a class="more" href="/pages/government-101/">How Neosho’s government works</a></p></div></div></div>`);

/* ---------- meetings ---------- */
page('/meetings/', 'Council meetings', 'Plain-English recaps of Neosho City Council meetings, with the votes.', `
<div class="w top"><h1>Council meetings</h1><p>What happened at each Neosho City Council meeting, in about a minute.</p></div>
<div class="band land"><div class="w">${nextBox}</div></div>
<div class="w band"><nav class="jump" aria-label="Choose a year" style="margin:0 0 34px">${years.map(y => `<a href="#y${y}">${y}</a>`).join('')}<a href="/2026/">2026 year in review</a></nav>${years.map(y => `<h2 id="y${y}" class="yr">${y}</h2>${M.filter(m => m.date.startsWith(y)).reverse().map(m => { const n = V.filter(v => v.date === m.date).length; return `<a class="mt" href="${mUrl(m.date)}"><time datetime="${m.date}">${day(m.date)}</time><h3>${e(m.headline)}</h3><p class="note">${m.type}. ${n ? n + (n === 1 ? ' decision' : ' decisions') + ' listed' : 'No decisions listed'}</p><span class="st ${m.status === 'unofficial' ? 'un' : 'ok'}">${m.status === 'unofficial' ? 'Unofficial' : ''}</span></a>`; }).join('')}`).join('')}<p class="note" style="border-top:1px solid var(--rule);padding-top:18px">${S.gap ? e(S.gap) + ' ' : ''}For earlier years, see <a href="https://ecode360.com/NE3370/documents/Minutes" target="_blank" rel="noopener">all posted minutes</a>.</p></div>`);
M.forEach((m, i) => {
  const vs = V.filter(v => v.date === m.date), a = M[i - 1], b = M[i + 1], ps = P.filter(p => p.events.some(x => x.date === m.date)), out = vs.filter(v => v.kind === 'out').reduce((s, v) => s + v.amount, 0);
  page(mUrl(m.date), m.headline, `Neosho City Council, ${day(m.date)}. ${m.summary[0]}`, `
<div class="w top"><p style="margin:0 0 10px"><a href="/meetings/">Council meetings</a></p><h1>${e(m.headline)}</h1><p>${m.type}, <time datetime="${m.date}">${day(m.date)}</time></p></div>
<div class="w" style="padding-bottom:20px"><div class="two"><div><ul class="sum" style="margin-top:0">${m.summary.map(x => `<li>${e(x)}</li>`).join('')}</ul>
${m.more.length ? `<h2 style="margin:34px 0 6px">Also discussed</h2>${m.more.map(x => `<h3 style="margin:18px 0 4px">${e(x[0])}</h3><p>${e(x[1])}</p>`).join('')}` : ''}
${m.next.length ? `<h2 style="margin:34px 0 0">What happens next</h2><ul class="sum">${m.next.map(x => `<li>${e(x)}</li>`).join('')}</ul>` : ''}</div>
<aside class="side"><h3>About this recap</h3><p style="margin:8px 0">${status(m)}</p><p><a href="${m.source}"${ext(m.source)}>${srcName(m)} (PDF)</a></p>${(m.links || []).map(l => `<p><a href="${l[1]}">${e(l[0])}</a></p>`).join('')}${out ? `<p class="note">Spending approved: <strong class="num">${usd(Math.round(out * 100) / 100)}</strong></p>` : ''}${ps.length ? `<h3>Projects in this meeting</h3><ul>${ps.map(p => `<li><a href="/projects/${p.slug}/">${e(p.name)}</a></li>`).join('')}</ul>` : ''}${share(mUrl(m.date))}</aside></div></div>
${vs.length ? `<div class="w band" style="padding-top:20px"><h2>How council voted</h2>${key}${vs.map(v => vote(v)).join('')}<p class="note" style="border-top:1px solid var(--rule);padding-top:14px">Routine items such as agenda approval, consent agendas, closed-session motions and most board appointments are left out.</p></div>` : ''}
<div class="w"><nav class="pn" aria-label="Other meetings">${a ? `<a href="${mUrl(a.date)}">Earlier: ${day(a.date)}</a>` : '<span></span>'}${b ? `<a href="${mUrl(b.date)}">Later: ${day(b.date)}</a>` : ''}</nav></div>`, { type: 'article', date: m.date, img: `/assets/images/share/${m.date}.jpg` });
});

/* ---------- projects ---------- */
const evDates = P.flatMap(p => p.events.map(x => x.date)).sort(), utc = d => { const q = d.split('-'); return Date.UTC(q[0], q[1] - 1, q[2]); };
const t0 = Date.UTC(+evDates[0].slice(0, 4), 0, 1), t1 = Date.UTC(Math.max(+S.updated.slice(0, 4) + 1, ...P.filter(p => p.end).map(p => +p.end[0].slice(0, 4))), 6, 1), at = d => +(100 * (utc(d) - t0) / (t1 - t0)).toFixed(2);
const yrs = []; for (let y = new Date(t0).getUTCFullYear(); Date.UTC(y, 0, 1) < t1; y++) yrs.push([at(`${y}-01-01`), y]);
const groups = [['Being built', p => p.step === 4], ['Contract approved', p => p.step === 3], ['Being planned', p => p.step === 2], ['Under discussion', p => p.step === 1], ['Finished', p => p.step === 5], ['Other things to follow', p => !p.step]];
const gRow = p => { const s = at(p.from || p.events[0].date), w = p.work && at(p.work), l = at(p.events[p.events.length - 1].date), bar = (c, a, b) => `<b class="${c}" style="left:${a}%;width:${b}"></b>`, toNow = a => `calc(max(0%, var(--now) * 1% - ${a}%))`;
  const plan = w === undefined ? bar('p', s, toNow(s)) : w > s ? bar('p', s, (w - s).toFixed(2) + '%') : '';
  const work = w === undefined ? '' : p.done ? bar('k', w, (at(p.done) - w).toFixed(2) + '%') + `<i style="left:${at(p.done)}%"></i>` : p.step === 4 ? bar('k', w, toNow(w)) : bar('k', w, Math.max(.8, l - w).toFixed(2) + '%') + bar('q', Math.max(l, w + .8), toNow(Math.max(l, w + .8)));
  const end = p.end ? `<b class="e${p.maybe ? ' m' : ''}" style="left:calc(var(--now) * 1%);width:calc(max(0%, ${at(p.end[0])}% - var(--now) * 1%))"></b><i class="o" style="left:${at(p.end[0])}%"></i>` : '';
  return `<div class="gt-row"><div class="gt-n"><a href="/projects/${p.slug}/">${e(p.name)}</a><small>${e(p.status)}${p.end ? `, ${e(p.end[1])}` : w !== undefined && !p.done ? ', finish date not listed' : ''}</small></div><div class="gt-t" aria-hidden="true">${yrs.map(x => `<s style="left:${x[0]}%"></s>`).join('')}<u></u>${plan}${work}${end}</div></div>`; };
const ganttHtml = `<div class="band land" id="timeline" style="margin-top:56px"><div class="w"><h2>Project timeline</h2><p class="note" style="margin-top:10px">When each project first came up in the records since ${since}, when work was approved, and the finish date if the records give one.</p><p class="gt-key"><span><b class="p"></b>Talked about and planned</span><span><b class="k"></b>Work approved or under way</span><span><b class="q"></b>Approved, but the records do not say if it is finished</span><span><b class="e"></b>Still ahead</span></p><div class="gt" style="--now:${at(S.updated)}" data-t0="${t0}" data-t1="${t1}"><div class="gt-row gt-head"><span></span><div class="gt-t">${yrs.map(x => `<span style="left:${x[0]}%">${x[1]}</span>`).join('')}<em>Today</em></div></div>${groups.slice(0, 5).map(([g, f]) => { const l = P.filter(f); return l.length ? `<h3>${g}</h3>${l.map(gRow).join('')}` : ''; }).join('')}</div></div></div>`;
const unmapped = P.filter(p => !p.lat && p.step && p.step < 5);
page('/projects/', 'City projects', `Follow ${P.length} City of Neosho projects on a map, from first discussion to finished.`, `
<div class="w top"><h1>What the city is building and planning</h1><p>Select a pin to see the cost, the votes and what happens next. Larger pins are under construction. <a href="#timeline">See the timeline</a></p></div>
${map('mapbig', .47, .34, 1500, P, P.filter(p => p.step === 4).map(p => p.slug), true)}
<div class="w"><p class="note" style="margin-top:12px;max-width:none">Some pins show the general area, not an exact address. Not on the map: ${unmapped.map(p => `<a href="/projects/${p.slug}/">${e(p.name)}</a>`).join(', ')}.</p></div>
${groups.map(([g, f]) => { const l = P.filter(f); return l.length ? `<div class="w band" style="padding-bottom:0"><h2>${g}</h2><div class="pjs">${l.map(proj).join('')}</div></div>` : ''; }).join('')}
${ganttHtml}`);
P.forEach(p => {
  const re = new RegExp(p.match, 'i'), vs = V.filter(v => re.test(v.title + ' ' + v.note)).reverse(), url = `/projects/${p.slug}/`;
  page(url, p.name, `${p.status}. ${p.note}`, `
<div class="w top"><p style="margin:0 0 10px"><a href="/projects/">City projects</a>${topicOf(p.topic) ? ` / <a href="${tUrl(topicOf(p.topic))}">${e(topicOf(p.topic).name)}</a>` : ''}</p><h1>${e(p.name)}</h1>${p.place ? `<p>${e(p.place)}</p>` : ''}${steps(p, true)}</div>
<div class="w" style="padding-bottom:20px"><div class="two"><div><p class="note" style="margin:0">${e(p.status)}</p>${p.cost ? `<p class="cost">${e(p.cost)}</p>` : ''}<p>${e(p.note)}</p>${p.budget ? `<p><strong>In the FY2027 budget:</strong> ${e(p.budget)} <a href="${B.pdf}" target="_blank" rel="noopener">See the budget</a></p>` : ''}
<h2 style="margin-top:34px">What has happened</h2><ol class="hist">${p.events.slice().reverse().map(x => `<li><time datetime="${x.date}">${shortY(x.date)}</time><div>${e(x.text)} ${x.url ? `<a href="${x.url}" target="_blank" rel="noopener">${e(x.src)}</a>` : `<a href="${mUrl(x.date)}">Meeting recap</a>`}</div></li>`).join('')}</ol></div>
<aside>${p.lat ? (() => { const [x, y] = frac(p); return map('mapsm', x.toFixed(4), (y - .015).toFixed(4), 2300, [p], [p.slug]) + (p.approx ? '<p class="note" style="margin-top:8px">The pin shows the general area.</p>' : ''); })() : ''}${share(url)}</aside></div></div>
${vs.length ? `<div class="w band" style="padding-top:20px"><h2>Council votes</h2>${key}${vs.map(v => vote(v, true)).join('')}</div>` : ''}`, { type: 'article', date: p.events[p.events.length - 1].date, img: `/assets/images/share/${p.slug}.jpg` });
});

/* ---------- money ---------- */
const bars = (rows, plain) => { const mx = Math.max(...rows.map(r => r[1])); return `<div class="bars${plain ? ' pl' : ''}">${rows.map(r => `<div class="bar"><span>${e(r[0])}</span><div><i style="width:${Math.max(.5, 100 * r[1] / mx)}%">${plain ? '' : `<b style="width:${100 * (r[2] || 0) / r[1]}%"></b><u style="width:${100 * (r[3] || 0) / r[1]}%"></u>`}</i></div><strong class="num">${whole(r[1])}</strong>${plain ? '' : `<small>${r[2] ? whole(r[2]) : 'Nothing'} spent${r[3] ? `, ${whole(r[3])} under contract` : ''}</small>`}</div>`).join('')}</div>`; };
const bkey = `<p class="note stk" style="margin-top:14px"><span class="k1">Spent</span><span class="k2">Under contract</span><span class="k3">Remaining budget</span></p>`;
const mrows = (k, y) => V.filter(v => v.kind === k && v.date.startsWith(y)).sort((a, b) => b.amount - a.amount).map(v => `<tr><td class="n"><strong>${usd(v.amount)}</strong></td><td>${e(v.title)}${v.note ? `<p class="note">${e(v.note)}</p>` : ''}</td><td><a href="${mUrl(v.date)}">${short(v.date)}</a></td></tr>`);
const tbl = (k, h, y) => { const r = mrows(k, y), head = `<thead><tr><th class="n">${h}</th><th>${k === 'out' ? 'For' : 'From'}</th><th>Meeting</th></tr></thead>`; return `<div class="scroll"><table>${head}<tbody>${r.slice(0, 12).join('')}</tbody></table></div>${r.length > 12 ? `<details class="all"><summary>Show the other ${r.length - 12}</summary><div class="scroll"><table>${head}<tbody>${r.slice(12).join('')}</tbody></table></div></details>` : ''}`; };
const mrowsum = (k, y) => V.filter(v => v.kind === k && v.date.startsWith(y)).reduce((a, v) => a + v.amount, 0);
const st = B.salesTax, stN = st.now.length, stNow = st.now.reduce((a, b) => a + b, 0), stWas = st.prior.slice(0, stN).reduce((a, b) => a + b, 0), stMax = Math.max(...st.now, ...st.prior.slice(0, stN)), FY = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8];
const cents = (v, tot) => { const f = v.map(x => Math.floor(x)), o = v.map((x, i) => [x - f[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); for (let i = 0, k = tot - f.reduce((a, b) => a + b, 0); i < k; i++) f[o[i][1]]++; return f; };
const dRaw = B.dollar.map(g => g[1].reduce((a, n) => { const r = B.operating.find(r => r[0] === n); if (!r) throw Error('dollar: ' + n); return a + r[1]; }, 0));
if (Math.abs(dRaw.reduce((a, b) => a + b, 0) - op) > 1) throw Error('The dollar picture does not add up to everyday spending');
const dC = cents(dRaw.map(x => 100 * x / op), 100), dollar = `<div class="bill" role="img" aria-label="One dollar cut into pieces: ${B.dollar.map((g, i) => `${g[0]} ${dC[i]} cents`).join(', ')}">${dC.map((c, i) => `<b class="c${i}" style="flex:${c}">${c > 6 ? `<span>${c}¢</span>` : ''}</b>`).join('')}</div><ol class="bl">${B.dollar.map((g, i) => `<li><i class="c${i}"></i><strong class="num">${dC[i]}¢</strong><span>${e(g[0])}${g[1].length > 1 ? `<small>${e(g[1].map((x, j) => j ? x[0].toLowerCase() + x.slice(1) : x).join(', '))}</small>` : ''}</span><em class="num">${whole(dRaw[i])}</em></li>`).join('')}</ol>`;
if (B.cityTaxes.reduce((a, x) => a + x[1], 0) !== 48) throw Error('The city sales taxes should add up to 3%');
const frac16 = n => { const w = Math.floor(n / 16), r = n % 16, g = r ? [8, 4, 2, 1].find(d => r % d === 0) : 1; return [w || '', r ? `${r / g}/${16 / g}` : ''].filter(Boolean).join(' ') + '%'; };
const rc = cents(B.cityTaxes.map(x => 100 * x[1] / 16), 300), receipt = `<div class="rcw"><div><label for="spend">How much did you spend in Neosho?</label><div class="f">$<input id="spend" type="text" inputmode="decimal" value="100"></div><p class="rcb">${[20, 100, 500].map(n => `<button type="button" data-spend="${n}">$${n}</button>`).join('')}</p><p>The city collects 3% in sales tax. It is really nine separate taxes, and most can only be spent on one thing.</p><p>The state and county add their own sales taxes, and some shopping areas add one more. Those do not go to the city, so your receipt will show a higher total.</p><p class="note" style="margin-top:22px">Amounts are rounded to the cent. Sources: <a href="https://ecode360.com/28892120" target="_blank" rel="noopener">Neosho city code, Chapter 140</a>, and the <a href="${B.pdf}#page=56" target="_blank" rel="noopener">FY2027 budget</a>, pages 14, 56, 65, 73, 75 and 103.</p></div><div class="rc" data-rc><p class="rch">City of Neosho sales tax</p><ul>${B.cityTaxes.map((x, i) => `<li data-n="${x[1]}"><span>${e(x[0])}<small>${frac16(x[1])}${x[2] ? `. ${e(x[2])}` : ''}</small></span><strong class="num">$${(rc[i] / 100).toFixed(2)}</strong><i style="width:${100 * x[1] / 16}%"></i></li>`).join('')}</ul><p class="rct"><span>Total to the city</span><output class="num" for="spend">$3.00</output></p></div></div>`;
const cMax = Math.max(...B.cash.map(c => c[1]));
page('/money/', 'Where the money goes', `The City of Neosho’s FY2027 budget: ${mil(total)} planned, ${mil(spent)} spent by ${B.asOf}.`, `
<div class="band deep"><div class="w"><h1>Where the city’s money goes</h1>${big3}${stack}<p class="note" style="margin:18px 0 0;max-width:86ch">Budget year: October 1, 2026 to September 30, 2027. Sources: <a href="${B.pdf}" target="_blank" rel="noopener">adopted budget</a>, pages 12 and 85, and the <a href="${B.statusPdf}" target="_blank" rel="noopener">monthly budget report</a>. Money moved between city funds is counted once, so this total is lower than the one in the budget ordinance.</p></div></div>
<div class="w"><nav class="jump" aria-label="On this page"><a href="#dollar">Your dollar</a><a href="#projects">Big projects</a><a href="#services">City services</a><a href="#income">Income</a><a href="#salestax">Sales tax</a><a href="#sale">Utility sale</a><a href="#tax">Property tax</a><a href="#plan">Five-year plan</a><a href="#approved">Approved spending</a><a href="#audit">Audit</a></nav></div>
<section class="band land" id="dollar" style="margin-top:36px"><div class="w"><h2>Where does a dollar go?</h2><p style="margin-top:12px">Take the ${mil(op)} budgeted for everyday city services this year and shrink it to one dollar. This is how it is split.</p>${dollar}<p class="note" style="margin-top:16px;max-width:86ch">This does not include big projects such as the Public Safety Center and Rocketdyne Park. Those are below. Rounded so the pieces add up to $1.</p></div></section>
<section class="w band" id="projects"><h2>${mil(cap)} for buildings, equipment and other big projects</h2>${bkey}${bars(B.capital)}</section>
<section class="band land" id="services"><div class="w"><h2>${mil(op)} for everyday city services</h2>${bkey.replace('<span class="k2">Under contract</span>', '')}${bars(B.operating)}</div></section>
<section class="w band" id="income"><h2>${mil(sum(B.revenue, 1))} in new money expected this year</h2><p style="margin-top:12px">The rest comes from the water and sewer sale and other savings.</p>${bars(B.revenue, true)}
<h3 style="margin-top:44px">Sales tax is up ${(100 * (stNow / stWas - 1)).toFixed(2)}% so far</h3><p style="margin-top:8px">The city’s 1% sales tax brought in <strong>${whole(stNow)}</strong> from ${MON[FY[0]]} through ${MON[FY[stN - 1]]}, compared with ${whole(stWas)} in the same months a year earlier.</p><div class="pair">${st.now.map((n, i) => `<strong>${MON[FY[i]]}</strong><div><i style="width:${100 * n / stMax}%">2026: ${whole(n)}</i><i class="p" style="width:${100 * st.prior[i] / stMax}%">2025: ${whole(st.prior[i])}</i></div>`).join('')}</div></section>
<section class="band deep" id="salestax"><div class="w"><h2 style="margin-bottom:26px">What happens to the sales tax when you spend $100?</h2>${receipt}</div></section>
<section class="band land" id="sale"><div class="w"><h2>City cash doubled when the water and sewer system sold</h2><p style="margin-top:12px">The city sold its water and sewer system to Missouri-American Water. The 2025 audit listed a negotiated price of <strong>$34,500,000</strong>. City cash went from $29.3 million at the end of August 2026 to $60.6 million at the end of September.</p><div class="cols" role="img" aria-label="City cash at the end of each month, December 2025 to November 2026, from $22.5 million to $61.4 million">${B.cash.map(c => `<div class="${c[1] > 5e7 ? 'hot' : ''}"><b>${(c[1] / 1e6).toFixed(1)}</b><i style="height:${78 * c[1] / cMax}%"></i>${c[0]}</div>`).join('')}</div><p class="note">City cash at the end of each month, in millions, December 2025 to November 2026.</p><h3 style="margin-top:34px">What it is set aside for</h3>${bars(B.reserves, true)}</div></section>
<section class="w band" id="tax"><h2 style="margin-bottom:26px">What do you pay the city in property tax?</h2>${tax}</section>
<section class="band land" id="plan"><div class="w"><h2>What is planned over five years</h2><p class="note" style="margin-top:10px">Budget years run October through September. Amounts after FY2027 are forecasts, not approved spending.</p><div class="scroll"><table class="plan"><thead><tr><th>Project</th>${B.years.map(y => `<th class="n">${y}</th>`).join('')}</tr></thead><tbody>${B.plan.map(p => `<tr><th scope="row">${e(p[0])}<p class="note">${e(p[2])} <a href="${B.pdf}#page=${p[4]}" target="_blank" rel="noopener">Page ${p[4]}</a></p></th>${p[3].map(a => `<td class="n">${a === 'finish' ? 'Finishes' : a ? whole(a) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>
<section class="w band" id="approved"><h2>Spending council has approved</h2><p class="note" style="margin-top:10px">Largest first in each year, through ${day(last.date)}. These are the amounts approved, not what has been paid.</p>${years.map(y => `<h3 style="margin-top:34px">${y}: ${mil(mrowsum('out', y))} approved</h3>${tbl('out', 'Approved', y)}`).join('')}<h3 style="margin-top:44px">Money coming in</h3><p class="note" style="margin-top:6px">Property sales, grants and donations approved by council.</p>${years.map(y => `<h3 style="margin-top:26px">${y}</h3>${tbl('in', 'Amount', y)}`).join('')}</section>
<section class="band land" id="audit" style="margin-bottom:-56px"><div class="w"><h2>The last audit was clean</h2><p style="margin-top:12px">${B.audit.label}. The auditors gave a clean opinion and reported no findings. <a href="${B.audit.source}" target="_blank" rel="noopener">Read the financial statements</a></p><div class="scroll"><table><thead><tr><th>Fund</th><th class="n">Money in</th><th class="n">Money out</th><th class="n">Year-end balance</th></tr></thead><tbody>${B.audit.funds.map(f => `<tr><td>${e(f[0])}</td><td class="n">${usd(f[1])}</td><td class="n">${usd(f[2])}</td><td class="n">${usd(f[3])}</td></tr>`).join('')}<tr class="t"><td>Total</td>${[1, 2, 3].map(i => `<td class="n">${usd(sum(B.audit.funds, i))}</td>`).join('')}</tr></tbody></table></div><p class="note" style="margin-top:14px;max-width:86ch">These are the city’s governmental funds. Water and sewer were reported separately. Transfers between funds are not shown, so in minus out will not equal the change in balance.</p><h3 style="margin-top:34px">City debt</h3><p style="margin-top:8px">The budget plans for the city to be free of bond debt this year. The last scheduled payment is May 1, 2027, with $240,000 in principal left.</p></div></section>`);

page('/topics/', 'City topics', 'Pick a topic to see what the City of Neosho is doing, what it cost and what comes next.', `
<div class="w top"><h1>Pick a topic</h1><p>What the city is doing now, how it got here and what comes next.</p></div><div class="w">${tiles}<p class="note" style="margin-top:34px">Looking for taxes or the budget? See <a href="/money/">where the money goes</a>.</p></div>`);
TP.forEach(t => {
  const vs = V.filter(v => t.topics.includes(v.topic)).reverse(), ps = P.filter(p => t.topics.includes(p.topic)).sort((a, b) => ((b.step || 0) % 5) - ((a.step || 0) % 5)), url = tUrl(t);
  const out = vs.filter(v => v.kind === 'out'), by = years.map(y => [y, out.filter(v => v.date.startsWith(y)).reduce((a, v) => a + v.amount, 0)]).reverse(), top = out.slice().sort((a, b) => b.amount - a.amount).slice(0, 5);
  page(url, t.name, `${t.lead}`, `
<div class="w top"><p style="margin:0 0 10px"><a href="/topics/">City topics</a></p><h1>${e(t.name)}</h1><p class="tlead">${e(t.lead)}</p></div>
<div class="w" style="padding-bottom:20px"><div class="two"><div><h2>What’s going on now</h2><ul class="sum">${t.now.map(x => `<li>${e(x[0])} <a href="${x[1]}">Read more</a></li>`).join('')}</ul>${t.extra ? `<p><strong>${e(t.extra)}</strong></p>` : ''}
<h2 style="margin-top:34px">What’s next</h2><ul class="sum">${t.next.map(x => `<li>${e(x)}</li>`).join('')}</ul></div>
<aside><img class="tart" src="/assets/images/art/${t.art}.webp" alt="${e(t.alt)}" width="1600" height="900">${t.budget ? `<h3 style="margin-top:22px">In this year’s budget</h3><dl class="tb">${t.budget.map(b => `<div><dt>${e(b[0])}</dt><dd class="num">${whole(b[1])}</dd></div>`).join('')}</dl><p class="note"><a href="/money/">See the whole budget</a></p>` : ''}${share(url)}</aside></div></div>
${ps.length ? `<div class="band land"><div class="w"><h2>Projects</h2><div class="pjs">${ps.map(proj).join('')}</div></div></div>` : ''}
<div class="w band"><h2>How we got here</h2><p class="note" style="margin-top:10px">Main steps since ${since}, newest first.</p><ol class="hist">${t.time.slice().reverse().map(x => `<li><time datetime="${x[0]}">${shortY(x[0])}</time><div>${e(x[1])} <a href="${mUrl(x[0])}">Meeting recap</a></div></li>`).join('')}</ol></div>
${t.spend ? `<div class="band land"><div class="w"><h2>Spending council approved</h2>${bars(by, true)}<p class="note" style="margin-top:14px">Amounts council approved in each calendar year for items listed under ${t.topics.map(x => `“${e(x)}”`).join(' and ')} on the votes page. They are not what has been paid, and items with no price in the minutes are not counted.</p><h3 style="margin-top:34px">Largest approvals</h3><ol class="yt">${top.map(v => `<li><a href="${mUrl(v.date)}"><span>${e(v.title.replace(/ \((first|second|final) vote\)$/, ''))}, ${v.date.slice(0, 4)}</span><strong class="num">${usd(v.amount)}</strong><i style="width:${Math.max(.6, 100 * v.amount / top[0].amount)}%"></i></a></li>`).join('')}</ol></div></div>` : ''}
<div class="w band"><h2>Latest votes</h2>${key}${vs.slice(0, 5).map(v => vote(v, true)).join('')}<p style="border-top:1px solid var(--rule);padding-top:14px">${t.topics.map(x => `<a class="more" href="/votes/?topic=${encodeURIComponent(x)}">See all ${V.filter(v => v.topic === x).length} votes on ${x.toLowerCase()}</a>`).join('<br>')}</p></div>`, { type: 'article', img: `/assets/images/share/topic-${t.slug}.jpg` });
});

/* ---------- votes ---------- */
const una = V.filter(v => !v.abstain && (!v.no || !v.yes)).length;
page('/votes/', 'Council votes', `Search ${V.length} Neosho City Council decisions by word, topic or result.`, `
<div class="w top"><h1>How council voted</h1><p>${V.length} decisions since ${since}. All but ${V.length - una} were unanimous.</p></div>
<div class="w"><div class="flt"><label>Search<input id="v-q" type="search" placeholder="Try golf or annex"></label><label>Topic<select id="v-topic"><option value="">All topics</option>${uniq(V.map(v => v.topic)).map(t => `<option>${e(t)}</option>`).join('')}</select></label><label>Year<select id="v-year"><option value="">All years</option>${years.map(y => `<option>${y}</option>`).join('')}</select></label><label>Result<select id="v-res"><option value="">All results</option><option>Passed</option><option>Failed</option><option value="split">Not unanimous</option></select></label></div><p class="note" id="v-count" aria-live="polite"></p>${key}<div id="v-list">${V.slice().reverse().map(v => vote(v, true)).join('')}</div><p class="note" style="border-top:1px solid var(--rule);padding-top:14px">Results read yes-no-abstain. Routine items such as agenda approval, consent agendas, closed-session motions, items settled without a vote and most board appointments are left out. Many bills marked “first vote” get their second vote as part of the consent agenda.</p></div>`);

/* ---------- 2026 in review ---------- */
const Y = J('data/year-2026.json'), YM = M.filter(m => m.date.startsWith('2026')), YV = V.filter(v => v.date.startsWith('2026')), yOut = mrowsum('out', '2026');
const yTop = YV.filter(v => v.kind === 'out').sort((a, b) => b.amount - a.amount).slice(0, 10), ySplit = YV.filter(v => v.yes && v.no), yNo = YV.filter(v => v.result === 'Failed'), yUna = YV.filter(v => !v.abstain && (!v.no || !v.yes)).length;
Y.stories.forEach(x => { if (!byDate[x.date]) throw Error('year story with no meeting: ' + x.date); if (x.url && !P.some(p => `/projects/${p.slug}/` === x.url) && !x.url.startsWith('/money/')) throw Error('year story link: ' + x.url); });
const yBar = v => `<li><a href="${mUrl(v.date)}"><span>${e(Y.short[v.title] || v.title)}</span><strong class="num">${usd(v.amount)}</strong><i style="width:${Math.max(.6, 100 * v.amount / yTop[0].amount)}%"></i></a></li>`;
page('/2026/', 'Neosho’s 2026 in review', `The biggest Neosho City Council votes, projects and spending of 2026, on one page.`, `
<div class="band deep"><div class="w yh"><p>January 6 to December 15</p><h1>Neosho’s 2026 in review</h1><div class="big yn"><div><b>${YM.length}</b>council meetings listed</div><div><b>${YV.length}</b>decisions, ${yUna} of them unanimous</div><div><b>${mil(yOut)}</b>in spending approved</div></div></div></div>
<div class="w band"><h2>The year’s biggest stories</h2><ol class="ys">${Y.stories.map(x => `<li><time datetime="${x.date}">${short(x.date)}</time><div><h3>${e(x.title)}</h3><p>${e(x.text)}</p><p><a href="${mUrl(x.date)}">Meeting recap</a>${x.url ? ` &nbsp; <a href="${x.url}">${e(x.link)}</a>` : ''}</p></div></li>`).join('')}</ol></div>
<div class="band land"><div class="w"><h2>The ten biggest purchases</h2><p class="note" style="margin-top:10px">Amounts council approved, not what has been paid. The Public Safety Center figure is from the minutes and is being confirmed.</p><ol class="yt">${yTop.map(yBar).join('')}</ol><p style="margin-top:22px"><a class="more" href="/money/#approved">See all approved spending</a></p></div></div>
<div class="w band"><div class="two yv"><section><h2>Votes that split</h2><p class="note" style="margin-top:10px">Only ${ySplit.length === 2 ? 'two' : ySplit.length} votes this year had members on both sides.</p>${ySplit.map(v => vote(v, true)).join('')}</section><section><h2>Votes that failed</h2><ul class="sum">${yNo.map(v => `<li><strong>${e(v.title)}</strong>, ${count(v)}<br><a href="${mUrl(v.date)}">${day(v.date)}</a></li>`).join('')}</ul></section></div></div>
<div class="band land"><div class="w"><h2>What to watch in 2027</h2><ul class="yw">${Y.watch.map(x => `<li><h3>${e(x[0])}</h3><p>${e(x[1])}</p>${x[2] ? `<p><a href="${x[2]}">Read more</a></p>` : ''}</li>`).join('')}</ul></div></div>
<div class="w band"><h2>Month by month</h2><div class="ym">${MON.map((n, i) => { const l = YM.filter(m => +m.date.slice(5, 7) === i + 1); return l.length ? `<section><h3>${n}</h3><ul>${l.map(m => `<li><a href="${mUrl(m.date)}">${e(m.headline)}</a></li>`).join('')}</ul></section>` : ''; }).join('')}</div><p class="note" style="margin-top:24px">${e(S.gap)} December 15 is unofficial until its minutes are approved.</p>${share('/2026/')}</div>`, { type: 'article', img: '/assets/images/share/2026.jpg' });

/* ---------- about the data ---------- */
page('/about-the-data/', 'Where the information comes from', 'The public records behind this site, how it is checked, and every correction.', `
<div class="w top"><h1>Where the information comes from</h1><p>Everything here comes from public records. Last updated ${day(S.updated)}.</p></div>
<div class="w prose"><h2 style="margin-top:0">The records</h2><ul><li><a href="https://ecode360.com/NE3370/documents/Minutes" target="_blank" rel="noopener">Approved council minutes</a>, posted by the city</li><li>Minutes and reports in council agenda packets</li><li><a href="${B.pdf}" target="_blank" rel="noopener">The adopted FY2027 budget</a> (PDF, 160 pages)</li><li><a href="${B.statusPdf}" target="_blank" rel="noopener">Monthly budget, cash and sales tax reports</a>, from the December 15 agenda packet</li><li><a href="${B.audit.source}" target="_blank" rel="noopener">The city’s audited financial statements</a> for fiscal year 2025</li><li>Recordings of open council meetings</li></ul>
<h2>How it is put together</h2><p>Jake Evans compiles this site with help from an AI tool, Claude. Claude reads the records, writes the summaries and compares the figures with the source. Jake decides what is published.</p><p>Right after a meeting, the recap is based on the recording and marked unofficial. It is checked again when the approved minutes come out.</p>
<h2>What the labels mean</h2><ul><li><strong>From official minutes:</strong> the city has posted the approved minutes.</li><li><strong>From minutes in the agenda packet:</strong> the copy given to council before the meeting where it approves them.</li><li><strong>Unofficial until minutes are approved:</strong> based on the meeting recording and agenda.</li></ul>
<h2 id="corrections">Corrections</h2>${S.corrections.map(c => `<p><strong>${e(c[0])}.</strong> ${e(c[1])}</p>`).join('')}
<h2>Visitor counts</h2><p>This site uses <a href="https://www.goatcounter.com">GoatCounter</a> to count visits: which pages people read, what site they came from, and general details such as screen size, browser and location. It does not use cookies, and it does not tell me who you are.</p>
<h2>Not an official city site</h2><p>This site is Jake’s own. It does not speak for the City of Neosho or the council. If anything here differs from the official record, the official record is correct.</p></div>`);
page('/404.html', 'Page not found', 'That page is not here.', `<div class="w top" style="min-height:46vh"><h1>That page isn’t here</h1><p style="margin-bottom:24px">It may have moved. Try searching for it.</p>${searchForm('q-404', 'Search the site').replace('class="sr"', 'class="sr" style="border:1.5px solid var(--deep);border-radius:8px"')}</div>`, { hidden: true });

/* ---------- guides ---------- */
G.forEach((g, i) => { const same = G.filter(x => x.section === g.section && x !== g), home = g.section === 'How to Research' ? 'research' : 'process';
  page(g.url, g.title, g.desc, `
<div class="w top"><p style="margin:0 0 10px"><a href="/pages/government-101/">Government 101</a> / <a href="/pages/government-101/${home}/">${g.section}</a></p><h1>${e(g.title)}</h1></div>
<div class="w"><div class="two"><div class="guide">${g.body}</div><aside class="side"><h3>Where this comes from</h3><ul>${g.links.map(l => `<li><a href="${l[1]}"${ext(l[1])}>${e(l[0])}</a></li>`).join('')}</ul><h3>Keep reading</h3><ul>${same.map(x => `<li><a href="${x.url}">${e(x.title)}</a></li>`).join('')}</ul><p class="note">This is a plain-English summary, not legal advice. If it doesn’t match the City Charter or the law, go by the Charter or the law.</p></aside></div></div>`, { type: 'article' }); });

/* ---------- old addresses ---------- */
const redirect = (f, to, script = '') => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, `<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8"><title>This page has moved</title><link rel="canonical" href="${SITE}${to}">${script}<meta http-equiv="refresh" content="0; url=${to}"></head><body><p><a href="${to}">This page has moved</a></p></body></html>\n`); };
redirect('pages/tracker/index.html', '/projects/', `<script>var t={budget:'/money/',money:'/money/#approved',votes:'/votes/',records:'/about-the-data/'}[location.hash.slice(1)];if(t)location.replace(t)</script>`);
redirect('pages/meetings/index.html', '/meetings/');

/* ---------- search, feed, sitemap ---------- */
const idx = [
  ...TP.map(t => ({ t: t.name, k: `Topic. ${t.blurb}`, u: tUrl(t), x: [t.lead, ...t.now.map(x => x[0]), ...t.next].join(' '), w: 10 })),
  ...P.map(p => ({ t: p.name, k: `Project. ${p.status}${p.cost ? '. ' + p.cost : ''}`, u: `/projects/${p.slug}/`, x: [p.note, p.topic, p.place, p.budget, ...p.events.map(x => x.text)].join(' '), w: 9, d: p.events[p.events.length - 1].date })),
  ...M.map(m => ({ t: m.headline, k: `Meeting recap, ${day(m.date)}`, u: mUrl(m.date), x: [...m.summary, ...m.more.flat(), ...m.next, day(m.date)].join(' '), w: 5, d: m.date })),
  ...V.map(v => ({ t: v.title, k: `Vote, ${day(v.date)}. ${v.result} ${count(v)}${v.amount ? '. ' + usd(v.amount) : ''}`, u: mUrl(v.date), x: [v.item, v.topic, v.note].join(' '), d: v.date })),
  ...G.map(g => ({ t: g.title, k: `Guide. ${g.desc}`, u: g.url, x: g.body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), w: 8 })),
  ...[['Property tax estimator', 'See what you pay the city each year', '/money/#tax', 'house home rate levy calculator taxes'], ['City budget, FY2027', 'What the city plans to spend', '/money/', 'money spending departments police fire streets parks golf'], ['Five-year plan', 'Projects planned through FY2031', '/money/#plan', B.plan.map(p => p[0]).join(' ')], ['2026 year in review', 'The biggest votes, projects and spending', '/2026/', 'recap summary annual 2027'], ['Sales tax', 'How much it brings in', '/money/#income', 'revenue'], ['Audit and city debt', 'Fiscal year 2025', '/money/#audit', 'bonds financial statements'], ['Neosho Government 101', 'Guide', '/pages/government-101/', 'charter code ordinances how government works'], ['About Jake Evans', 'Who runs this site', '/pages/about/', 'council member contact']].map(a => ({ t: a[0], k: a[1], u: a[2], x: a[3], w: 12 }))
];
fs.writeFileSync('data/search.json', '[\n' + idx.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
const rfc = d => new Date(d + 'T18:00:00Z').toUTCString();
fs.writeFileSync('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Jake Evans News: Neosho council meetings</title><link>${SITE}/meetings/</link><description>Plain-English recaps of Neosho City Council meetings.</description>\n${M.slice(-20).reverse().map(m => `<item><title>${e(m.headline)}</title><link>${SITE}${mUrl(m.date)}</link><guid>${SITE}${mUrl(m.date)}</guid><pubDate>${rfc(m.date)}</pubDate><description>${e(m.summary.join(' '))}</description></item>`).join('\n')}\n</channel></rss>\n`);
const old = ['about', 'government-101', 'preparing-to-serve', 'articles'].map(x => [`/pages/${x}/`, S.updated]);
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages, ...old].map(p => `<url><loc>${SITE}${p[0]}</loc><lastmod>${p[1]}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages: ${M.length} meetings, ${P.length} projects, ${V.length} votes. Budget ${mil(total)}, spent ${mil(spent)}, under contract ${mil(under)}.`);

/* ---------- design files: a new address whenever they change, so phones never mix a new page with an old copy ---------- */
const read = f => fs.readFileSync(f, 'utf8'), hash = s => require('crypto').createHash('sha1').update(s).digest('hex').slice(0, 8);
const hv = hash(read('css/header.css'));
for (const f of ['css/site.css', 'css/style.css']) { const s = read(f), n = s.replace(/header\.css(\?v=\w+)?"/, `header.css?v=${hv}"`); if (n !== s) fs.writeFileSync(f, n); }
const ver = Object.fromEntries(['css/site.css', 'css/style.css', 'js/site.js'].map(f => [f, hash(read(f))]));
// visit counts (GoatCounter), on every page except ones that only forward somewhere else
const GC = '<script data-goatcounter="https://jakeevansnews.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>';
const addCount = s => s.includes('data-goatcounter') || /http-equiv="refresh"/i.test(s) ? s : s.replace(/<\/body>/i, GC + '\n</body>');
const stamp = d => fs.readdirSync(d, { withFileTypes: true }).forEach(x => { const p = path.join(d, x.name);
  if (x.isDirectory()) return /^(\.git|node_modules)$/.test(x.name) || stamp(p);
  if (!p.endsWith('.html')) return; const s = read(p), n = addCount(s).replace(/"\/((?:css|js)\/[\w.]+)(?:\?v=\w+)?"/g, (m, a) => ver[a] ? `"/${a}?v=${ver[a]}"` : m); if (n !== s) fs.writeFileSync(p, n); });
stamp('.');
