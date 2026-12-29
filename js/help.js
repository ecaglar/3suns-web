// The search of /help, built by build_help.py from the app's own help search. It runs in the browser; nothing is sent.
(function () {
"use strict";
const HELP_PAGES = [{"id": "text", "title": "Make the text on the chart bigger", "path": ["Wheel options", "Style", "Glyphs and numbers"], "answer": "Set Glyphs and numbers to Large or Larger. Larger makes them about 40% bigger.", "steps": ["Click **Wheel options** above the chart.", "In **Style**, scroll down to **Glyphs and numbers**.", "Choose **Large** or **Larger**. It applies to transits and the other two-wheel charts too."], "more": "For a quick closer look, use + and − at the bottom right of the chart, or hold Ctrl and scroll. Double-click goes back.", "words": "eyes see symbol text bigger larger size font small tiny read numbers degrees glyphs symbols zoom enlarge increase magnify eyesight", "phrases": ["too small to read", "font size", "make bigger"]}, {"id": "lines", "title": "Choose the planets and aspect lines you see", "path": ["Wheel options", "Points or Aspect lines"], "answer": "Points hides or shows planets. Aspect lines chooses which ones get lines, so a busy chart gets calm.", "steps": ["Click **Wheel options** above the chart.", "In **Points**, click a planet to hide it, or pick a set such as **Seven planets**.", "In **Aspect lines**, choose **Planets only** or **No lines**, or click each point yourself."], "more": "Points without lines keep their aspects in the aspect grid. Press **G** to see the grid.", "words": "pallas vesta ceres juno rid turn hide show remove many planets points asteroids chiron lilith nodes aspect lines clutter cluttered busy clean simplify traditional modern seven outer fewer displayed", "phrases": ["aspect lines", "displayed points", "hide asteroids"], "sf": "Displayed points"}, {"id": "panel", "title": "Open the panel beside the chart", "path": ["Chart", "right panel"], "answer": "Positions, aspects, notes and readings are in the panel on the right. If it is closed, click the strip of buttons at the right edge.", "steps": ["Look at the right edge of the chart screen. When the panel is closed, a strip of buttons stays there.", "Click a button to open the panel on that tab.", "Drag the panel's edge to make it wider or narrower."], "more": "Ctrl Alt B shows or hides the panel from the keyboard.", "words": "panel side sidebar right positions table planets list dignities reading aspects speculum missing disappeared gone hidden lost open", "phrases": ["side panel", "right panel"]}, {"id": "notes", "title": "Write notes and add pictures", "path": ["Chart", "right panel", "Notes"], "answer": "Open the Notes tab beside the chart and write. Type @ to link a planet, and it gets a gold mark on the wheel.", "steps": ["Open the **Notes** tab in the right panel.", "Write. Type **@** and a planet's name to link it.", "Add the wheel, this month's transits or your own picture, then draw on it.", "Click **Save**."], "more": "Every note is also in the **Notes** section, where you can search them all.", "words": "note notes write comment annotate annotation journal client session prediction picture image paste draw drawing pen arrow mention markdown", "phrases": ["write a note", "draw on"], "sf": "Chart comments"}, {"id": "rings", "title": "Compare any charts, ring by ring", "path": ["More charts", "Bi-wheel"], "answer": "In Bi-wheel you choose the chart for each ring: natal, solar return, progressions or another person. Swap turns them around.", "steps": ["Choose **Bi-wheel** in the row above the chart, or under **More charts**.", "Click the button beside it, which says **Natal + SR**, and pick the chart of each ring.", "Press **Swap** to change the inner and outer chart, or **Add a ring** for a third or fourth."], "more": "For two people you can also use **Synastry**.", "words": "overlay mine compare two people person partner relationship synastry biwheel bi-wheel triwheel tri-wheel quadwheel ring rings inner outer swap solar return lunar natal together inside outside around", "phrases": ["solar return", "swap inner", "inner and outer", "tri wheel", "bi wheel", "two people"], "sf": "BiWheel, TriWheel"}, {"id": "houses", "title": "See when a transit enters and leaves a house", "path": ["Timeline", "Through the houses"], "answer": "One row for each planet, with the day it came into the house and the day it leaves.", "steps": ["Open **Timeline**, then **Through the houses**.", "Read across the row: **Came in** and **Leaves**.", "Click the row for every crossing of a retrograde loop, or click a date to open the chart for that moment."], "more": "It needs a birth time, because the houses depend on it.", "words": "transit transits house houses move moves stay stays how long enter enters leave leaves start started begin end ends finish ingress uranus saturn jupiter pluto neptune mars long", "phrases": ["transit start", "transit end", "leave my"], "sf": "Transits to houses"}, {"id": "dates", "title": "Choose the dates of the timeline", "path": ["Timeline", "date button", "Choose dates"], "answer": "The date button at the top right picks the next 3, 6 or 12 months, or any range up to five years, past or future.", "steps": ["Open **Timeline**. You start in **Transits & progressions**.", "Click the date button, which says **Next 12 months**.", "Choose **Choose dates**, set From and To, and press **Show**."], "more": "**Rows** and **Sort** above the timeline put all contacts to one natal planet on one line.", "words": "timeline forecast date dates range year years past happened future month months transits progressions period dynamic report longer further custom", "phrases": ["dynamic report", "date range", "choose dates", "past transits"], "sf": "Dynamic report"}, {"id": "save", "title": "Save, copy or email a chart", "path": ["Export", "Copy picture"], "answer": "Copy picture puts the chart on the clipboard, ready to paste into an email or a document. The same menu saves a PDF, PNG, JPEG or SVG.", "steps": ["Click **Export** above the chart.", "Choose **Copy picture** and paste it into your email or document.", "Or choose **Save as PDF**, PNG, JPEG or SVG."], "more": "For one table on its own, use **Copy a table** in the same menu. Lists in Timeline and Tables have their own **Save or copy** button.", "words": "screenshot save copy email mail send share export picture image photo pdf png jpg jpeg svg word document clipboard paste client file wheel", "phrases": ["email a chart", "as image", "as pdf", "save the chart"], "sf": "Export as image, Email chart"}, {"id": "page", "title": "Print a page with the tables you choose", "path": ["Export", "Print a chart page"], "answer": "Tick the tables you want beside the wheel, then print the page or save it as a PDF.", "steps": ["Click **Export**, then **Print a chart page**.", "Pick a starting set, such as **Traditional** or **Hellenistic**.", "Tick or untick the tables, then press **Print** or **Save PDF**."], "more": "Time lords, circumambulations and the horary table can go on the page too.", "words": "printed handout reading one print printer paper page tables layout beside aspect grid wheel same hellenistic traditional a4 letter handout designer", "phrases": ["page designer", "same page", "print chart", "with tables", "chart page"], "sf": "Page Designer"}, {"id": "import", "title": "Bring in your charts from other programs", "path": ["Button beside New chart", "Import charts"], "answer": "Solar Fire files open directly, many at once. From astro.com, copy the aaf text and paste it.", "steps": ["Click the download arrow beside **New chart**, then the import line.", "Press **Choose files** and select your Solar Fire files (.SFcht) together. Each becomes its own chart file.", "For astro.com, follow the three steps in the same window."], "more": "Solar Fire usually keeps them in Documents, Solar Fire User Files, Charts. Notes and life events come along.", "words": "astrogold gold another import solar fire solarfire sfcht astro.com astrodienst aaf csv json file files move transfer bring switch migrate old program load", "phrases": ["solar fire files", "solar fire charts", "from solar fire", "astro com"], "sf": "Chart files"}, {"id": "delete", "title": "Delete charts, bring them back, sort them into files", "path": ["Chart list", "the bin beside a chart"], "answer": "Point at a chart in the list and click the bin. Deleted charts stay under Recently deleted for 30 days.", "steps": ["To delete one chart, point at it in the list and click the bin. **Undo** brings it straight back.", "To delete several, click the file name above the list and choose **Select charts**.", "To bring one back later, click the file name, open **Manage chart files**, then **Recently deleted**, and press **Bring back**."], "more": "Make a chart file for each group or class with **New file** in **Manage chart files**.", "words": "separate split family clients wrong delete deleted remove erase trash bin undo restore recover back lost accidentally organize organise sort folder folders group groups class file files manage list", "phrases": ["remove a chart", "remove chart", "delete a chart", "bring back", "undo delete", "chart file"], "sf": "Chart files, Delete chart"}, {"id": "calc", "title": "Change house system, orbs or coordinates", "path": ["Settings", "Calculations"], "answer": "Settings, Calculations sets the house system for new charts and the orbs for every chart. To change one chart, click Edit above it.", "steps": ["Open **Settings**, then **Calculations**.", "Choose the house system, zodiac and node for new charts, and the orbs for all charts.", "For one chart only, click **Edit**, then **Time zone and settings**. You can type exact latitude and longitude there too."], "more": "To give Chiron a planet's orb, switch on **Count Chiron as a planet** in the same place.", "words": "wider wide narrow tighter place enter town city missing atlas house system placidus whole sign koch regiomontanus equal zodiac sidereal tropical node orb orbs moiety latitude longitude coordinates timezone default preferences settings", "phrases": ["house system", "whole sign", "whole sign houses", "latitude and longitude", "aspect set", "time zone"], "sf": "Preferences, Aspect sets"}];
// The search of the help pages: finds "how do I…" questions in everyday words. It works offline from the word lists in
// helpPages.ts: no AI, nothing sent anywhere. It allows for plurals and endings, one wrong letter in a longer word,
// and the names Solar Fire uses.

const STOP = new Set(("a an the i im my me we we you your it its is are was be been do does did how can could would to of in on at for with from and or that this these those there where "
    + "when what which who why will want need please some any get make see use put find go way much than just so chart charts look looks looking too not no but if then out off up into am pm ok "
    + "able try trying his her their husband wife bad new").split(" "));
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9.]+/g, " ").replace(/\.(?!\w)/g, " ").trim();
const stem = (w) => (w.length > 4 ? w.replace(/ies$/, "y").replace(/(ing|ed|es|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w);
const toks = (s) => plain(s).split(" ").filter(Boolean);
const bag = (s) => new Set(toks(s).filter((w) => !STOP.has(w)).map(stem));
/** One letter wrong, missing, extra, or two swapped. */
function near(a, b) {
    if (Math.abs(a.length - b.length) > 1)
        return false;
    let i = 0;
    while (i < a.length && a[i] === b[i])
        i++;
    let j = 0;
    while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j])
        j++;
    const ra = a.length - i - j, rb = b.length - i - j;
    return Math.max(ra, rb) <= 1 || (ra === 2 && rb === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]);
}
/** How well a set of words has w: 1 for the word itself, less for its beginning (while typing) or a near miss. */
function hit(set, w, typing) {
    if (set.has(w))
        return 1;
    let best = 0;
    for (const x of set) {
        if (typing && w.length >= 3 && x.startsWith(w))
            return 0.8;
        if (w.length >= 5 && x.length >= 5 && near(w, x))
            best = 0.7;
    }
    return best;
}
const DOCS = HELP_PAGES.map((p) => {
    var _a;
    return ({
        p, words: new Set(toks(p.words).map(stem)), title: bag(`${p.title} ${p.path.join(" ")}`), sf: new Set(toks((_a = p.sf) !== null && _a !== void 0 ? _a : "").map(stem)),
        body: bag(`${p.answer} ${p.steps.join(" ")} ${p.more}`), phrases: p.phrases.map(plain),
    });
});
const KNOWN = new Map(); // how many pages know a word: a rare word says more
DOCS.forEach((d) => new Set([...d.words, ...d.title, ...d.sf]).forEach((w) => { var _a; return KNOWN.set(w, ((_a = KNOWN.get(w)) !== null && _a !== void 0 ? _a : 0) + 1); }));
const weight = (w) => (KNOWN.has(w) ? Math.log(1 + DOCS.length / KNOWN.get(w)) : 3.6); // a word no page knows counts against a match
/** The words of a question that carry its meaning; a year such as 2019 counts as "year". */
function askWords(q) {
    return [...new Set(toks(q).filter((w) => !STOP.has(w)).map((w) => (/^(19|20)\d\d$/.test(w) ? "year" : stem(w))))];
}
/** The pages for a question, best first. Not sure: too little of it was understood, so they are only the closest.
 *  known: how much of the question the first one covers, 0 to 1. */
function searchHelp(q) {
    var _a, _b, _c;
    const f = plain(q), ws = askWords(q);
    if (!ws.length)
        return { pages: [], sure: false, known: 0 };
    const out = [];
    for (const d of DOCS) {
        let score = 0, got = 0, all = 0;
        ws.forEach((w, i) => {
            const v = weight(w), typing = i === ws.length - 1 && !/\s$/.test(q);
            const s = Math.max(hit(d.title, w, typing) * 1.3, hit(d.words, w, typing) * 1.2, hit(d.sf, w, typing), hit(d.body, w, false) * 0.45);
            all += v;
            score += s * v;
            got += v * Math.min(1, s);
        });
        const ph = d.phrases.filter((x) => f.includes(x)).length;
        if (ph || got / all >= 0.28)
            out.push({ p: d.p, score: score + ph * 4, sure: ph > 0 || got / all >= 0.45, known: ph ? 1 : got / all });
    }
    out.sort((a, b) => b.score - a.score);
    const list = out.filter((r) => r.score >= out[0].score * 0.5).slice(0, 4);
    return { pages: list.map((r) => r.p), sure: !!((_a = list[0]) === null || _a === void 0 ? void 0 : _a.sure), known: (_c = (_b = list[0]) === null || _b === void 0 ? void 0 : _b.known) !== null && _c !== void 0 ? _c : 0 };
}

const $ = (id) => document.getElementById(id);
const form = $("help-form"), q = $("help-q"), found = $("help-found"), list = $("help-list");
const cards = {};
document.querySelectorAll("#help-all [data-help]").forEach((a) => { cards[a.dataset.help] = a.parentElement; });
function look() {
  const s = q.value.trim(), r = searchHelp(q.value), any = askWords(s).length > 0;
  found.hidden = !any;
  $("help-all").hidden = any;
  if (!any) return;
  $("help-head").textContent = r.sure ? "Best matches" : r.pages.length ? "Closest pages" : "No page answers that yet";
  list.replaceChildren(...r.pages.map((p) => cards[p.id].cloneNode(true)));
  $("help-none").hidden = r.sure;
  $("help-mail").href = "mailto:hello@karia.cc?subject=" + encodeURIComponent("How do I… " + s.slice(0, 300));
}
form.hidden = false;
q.addEventListener("input", look);
form.addEventListener("submit", (e) => { e.preventDefault(); const a = !found.hidden && list.querySelector("a"); if (a) location.assign(a.href); });
look();
})();
