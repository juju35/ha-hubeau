// Card tests: the card file runs in a VM with minimal DOM stand-ins, then its rendered HTML is checked.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const ROOT = new URL('..', import.meta.url);
const SOURCE = readFileSync(new URL('custom_components/hubeau/frontend/hubeau-card.js', ROOT), 'utf8');
const MANIFEST = JSON.parse(readFileSync(new URL('custom_components/hubeau/manifest.json', ROOT), 'utf8'));

function load() {
  const registry = new Map();
  class HTMLElement {
    attachShadow() {
      this.shadowRoot = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
      return this.shadowRoot;
    }
    dispatchEvent() {}
  }
  const context = {
    HTMLElement,
    CustomEvent: class {},
    customElements: { define: (name, cls) => registry.set(name, cls), get: (name) => registry.get(name) },
    document: { addEventListener() {}, removeEventListener() {}, createElement: () => ({ addEventListener() {} }) },
    console: { info() {} },
    getComputedStyle: () => ({}),
    Intl,
    Date,
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(SOURCE, context);
  return { context, registry };
}

const HISTORY = Array.from({ length: 49 }, (_, i) => [new Date(Date.UTC(2026, 11, 18, 14 + i)).toISOString(), 1 + i / 200]);
const MONTHS = Array.from({ length: 12 }, (_, i) => ({ month: `2026-${String(i + 1).padStart(2, '0')}`, depth: 12 + (i % 4) / 10, high: 11, low: 13 }));
const PARAMETERS = { nitrates: { value: 18.2, text: '18,2', unit: 'mg/L', limit: '<=50 mg/L' }, e_coli: { value: 0, text: '<1', unit: 'n/(100mL)', limit: null } };

function hass(changes = {}, { language = 'en', dark = false } = {}) {
  const sensors = {
    river_level: ['1.24', { station: 'Mill River', change_24h: 12, alert_level: 1.6, past_floods: [{ name: 'Flood of 2016', level: 1.8 }], history: HISTORY }],
    river_flow: ['7.4', {}],
    river_trend: ['0.5', {}],
    flood_vigilance: ['green', {}],
    tap_water: ['compliant', { sampled_on: '2026-12-09', network: 'North', conclusion: 'Fine.', parameters: PARAMETERS }],
    groundwater_depth: ['12.4', { station: 'Kiln', change_30d: -4, months: MONTHS }],
    groundwater_level: ['low', {}],
    drought: ['none', { usages: [] }],
    ...changes,
  };
  const kept = Object.entries(sensors).filter(([, v]) => v);
  return {
    locale: { language },
    config: { time_zone: 'UTC' },
    themes: { darkMode: dark },
    devices: { d: { name: 'Millbrook' } },
    entities: Object.fromEntries(kept.map(([k]) => [`sensor.${k}`, { entity_id: `sensor.${k}`, platform: 'hubeau', translation_key: k, device_id: 'd' }])),
    states: Object.fromEntries(kept.map(([k, [state, attributes]]) => [`sensor.${k}`, { state, attributes }])),
  };
}

function render(h, { type = 'hubeau-card', config = {}, open } = {}) {
  const card = new (load().registry.get(type))();
  card.setConfig(config);
  if (open != null) card._open = open;
  card.hass = h;
  return card;
}
const html = (card) => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/, '');

test('version matches the manifest', () => {
  assert.ok(SOURCE.includes(`HUBEAU_CARD_VERSION = '${MANIFEST.version}'`));
});

test('every language has every string, with the same placeholders', () => {
  const strings = vm.runInContext('STRINGS', load().context);
  const keys = Object.keys(strings.en).sort();
  for (const lang of ['fr', 'de', 'es', 'it', 'nl', 'pt', 'pt-BR', 'pl', 'sr', 'sr-Latn', 'ro', 'da', 'sv', 'bg', 'ru', 'uk', 'hu', 'sk', 'cs', 'sl', 'lv', 'el']) {
    assert.deepEqual(Object.keys(strings[lang]).sort(), keys, lang);
    for (const key of keys) {
      assert.ok(strings[lang][key].trim(), `${lang}.${key}`);
      assert.deepEqual(strings[lang][key].match(/\{\w+\}/g), strings.en[key].match(/\{\w+\}/g), `${lang}.${key}`);
    }
  }
});

test('the cross-section: four labels, the river opened first', () => {
  const h = html(render(hass()));
  assert.match(h, /lvl-ok.*Millbrook.*All normal.*Mill River/s);
  assert.match(h, /River<\/span><span class="lv">1\.24 m <small>\+12 cm/);
  assert.match(h, /Compliant/);
  assert.match(h, /12\.4 m deep <small>−4 cm/);
  assert.match(h, /data-k="f-river" aria-expanded="true"/);
  assert.match(h, /data-k="f-tap" aria-expanded="false"/);
  assert.match(h, /Flood of 2016 1\.80 m/);
  assert.match(h, /Your alert 1\.60 m/);
});

test('details: the analysis with its limits, the groundwater with its usual range, the restrictions', () => {
  const tap = html(render(hass(), { open: 'tap' }));
  assert.match(tap, /Nitrates<\/span><span class="lim">≤ 50 mg\/L<\/span><b>18\.2 mg\/L/);
  assert.match(tap, /E\. coli.*&lt;1 n/s);
  assert.match(tap, /Sample of December 9, 2026 · North/);
  const ground = html(render(hass(), { open: 'ground' }));
  assert.match(ground, /class="band"/);
  assert.match(ground, /Usual range/);
  assert.match(html(render(hass(), { open: 'drought' })), /No restriction for this place/);
  const order = { usages: [{ name: 'Lawns', description: 'Forbidden' }], until: '2027-04-30', order_url: 'https://example.org/a.pdf' };
  const dry = html(render(hass({ drought: ['crisis', order] }), { open: 'drought' }));
  assert.match(dry, /lvl-alert.*Drought · Crisis/s);
  assert.match(dry, /until April 30.*href="https:\/\/example\.org\/a\.pdf".*Lawns/s);
  assert.doesNotMatch(html(render(hass({ drought: ['crisis', { ...order, order_url: 'javascript:alert(1)' }] }), { open: 'drought' })), /javascript/);
});

test('the status: the worst first', () => {
  const status = (changes) => html(render(hass(changes))).match(/lvl-(\w+).*?class="bpill" title="([^"]*)"/s).slice(1);
  assert.deepEqual(status({ flood_vigilance: ['yellow', {}] }), ['watch', 'Flood vigilance · Yellow']);
  assert.deepEqual(status({ flood_vigilance: ['yellow', {}], tap_water: ['non_compliant', {}] }), ['alert', 'Tap water · Not compliant']);
  assert.deepEqual(status({ river_trend: ['2', {}] }), ['watch', 'Rising']);
  assert.deepEqual(status({ river_level: ['1.7', { alert_level: 1.6 }] }), ['alert', 'Over your alert']);
  const gone = Object.fromEntries(['river_level', 'river_flow', 'river_trend', 'flood_vigilance', 'tap_water', 'groundwater_depth', 'groundwater_level', 'drought'].map((k) => [k, ['unavailable', {}]]));
  assert.deepEqual(status(gone), ['none', 'No data']);
});

test('a place followed in part shows only its sources', () => {
  const h = html(render(hass({ river_level: null, river_flow: null, river_trend: null, flood_vigilance: null, groundwater_depth: null, groundwater_level: null })));
  assert.doesNotMatch(h, /data-open="river"|data-open="ground"/);
  assert.match(h, /data-open="tap"/);
});

test('a flood vigilance without a gauging station has its own section', () => {
  const none = Object.fromEntries(['river_level', 'river_flow', 'river_trend', 'tap_water', 'groundwater_depth', 'groundwater_level', 'drought'].map((k) => [k, null]));
  const h = html(render(hass({ ...none, flood_vigilance: ['orange', { section: 'Canche' }] })));
  assert.match(h, /data-open="river"[^>]*><span class="st">Flood vigilance<\/span><span class="sd">Orange/);
  assert.match(h, /Canche.*fv f-orange/s);
  assert.match(h, /lvl-alert/);
  assert.match(html(render(hass({ ...none, flood_vigilance: ['green', {}] }))), /lvl-ok/);
});

test('no place yet, another place, a title of your own', () => {
  assert.match(html(render({ states: {}, entities: {} })), /Add a place with the Hub&#39;Eau integration first/);
  assert.match(html(render(hass(), { config: { device: 'gone' } })), /Add a place/);
  assert.match(html(render(hass(), { config: { title: '<b>Mine</b>' } })), /&lt;b&gt;Mine/);
});

test('the river stands where the reading says, between its low water and your alert', () => {
  const { context } = load();
  const share = (level) => vm.runInContext(`riverShare(${JSON.stringify({ level, alert: 1.6, floods: [], history: [[0, 1]] })})`, context);
  assert.ok(share(1) < share(1.3) && share(1.3) < share(1.6));
  assert.equal(share(3), 1);
  assert.equal(vm.runInContext('riverShare(undefined)', context), 0.4);
});

test('mini card: the readings as chips, zoomed it is the full card, folded again by a click elsewhere', () => {
  const card = render(hass(), { type: 'hubeau-mini-card' });
  assert.match(html(card), /1\.24 m.*Compliant.*12\.4 m/s);
  assert.doesNotMatch(html(card), /class="cut"/);
  assert.equal(card.getCardSize(), 2);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(html(card), /class="cut"/);
  card._onOutside({ composedPath: () => [] });
  assert.doesNotMatch(html(card), /class="cut"/);
});

test('language, night and animations', () => {
  assert.match(html(render(hass({}, { language: 'fr-FR', dark: true }))), /banner night.*Tout va bien.*à 12,4 m/s);
  assert.doesNotMatch(html(render(hass({}, { dark: true }), { config: { illustration_theme: 'day' } })), /banner night/);
  assert.match(html(render(hass())), /ha-card class="lvl-ok anim"/);
  assert.match(html(render(hass(), { config: { animations: false } })), /ha-card class="lvl-ok"/);
});

test('names of the services are escaped', () => {
  const h = html(render(hass({ river_level: ['1', { station: '<img src=x>', history: HISTORY, past_floods: [{ name: '<i>', level: 3 }] }] })));
  assert.doesNotMatch(h, /<img src=x|<i> /);
});

test('both cards are offered in the card picker, with a preview', () => {
  const { context } = load();
  assert.deepEqual(JSON.parse(JSON.stringify(context.customCards.map((card) => [card.type, card.preview]))), [['hubeau-card', true], ['hubeau-mini-card', true]]);
});

test('another entity of the home does not redraw the card, one of the place does', () => {
  const first = hass();
  const card = render(first);
  card._sig = 'kept';
  card.hass = { ...first, states: { ...first.states, 'light.kitchen': { state: 'on', attributes: {} } } };
  assert.equal(card._sig, 'kept');
  card.hass = { ...first, states: { ...first.states, 'sensor.river_level': { state: '1.9', attributes: {} } } };
  assert.notEqual(card._sig, 'kept');
});

test('tap history compares only quantified readings in the same unit', () => {
  const { registry } = load();
  const Card = registry.get('hubeau-card');
  const card = new Card();
  card._hass = hass();
  const html = card._tap({ history: { nitrates: [
    { date: '2026-10-10', value: 15, unit: 'mg/L' },
    { date: '2026-09-10', value: 12, unit: 'mg/L' },
    { date: '2026-08-10', value: 10, unit: 'µg/L' },
    { date: '2026-07-10', value: null, bound: '<0.1', unit: 'µg/L' },
    { date: '2026-06-10', value: null, bound: 'Traces', unit: 'µg/L' },
    { date: '2026-05-10', value: 8, unit: 'mg/L' },
    { date: '2026-04-10', value: 9, unit: 'mg/L' },
  ] } });
  assert.match(html, /\+3/);
  assert.doesNotMatch(html, /\+2|\+10/);
  assert.match(html, /&lt;0.1 µg/);
  assert.match(html, /<b>Traces<\/b>/, 'a wording has no unit');
  assert.match(html, />−1</, 'the same minus sign as the rest of the card');
});
