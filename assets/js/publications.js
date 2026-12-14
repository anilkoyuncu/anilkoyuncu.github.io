/*
 * Publications page enhancements: search, type filter and "copy BibTeX", layered on the
 * static list rendered by _includes/papers.html (which stays complete without JS).
 * State is mirrored in the URL (?q=...&type=journal) so filtered views can be linked.
 * The pure helpers are exported for node tests (tests/publications.test.js).
 */
(function (root) {
  'use strict';

  var TYPES = [['all', 'All'], ['journal', 'Journals'], ['conference', 'Conferences'], ['other', 'Other']];
  var STOPWORDS = ['a', 'an', 'the', 'on', 'of', 'in', 'to', 'for', 'and', 'with', 'are', 'we', 'is', 'do'];
  var FIELDS = ['key', 'type', 'year', 'title', 'authors', 'venue', 'revenue', 'doi'];

  // --- Pure helpers ------------------------------------------------------

  function normalize(text) {
    return String(text || '').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  // Every whitespace-separated term must occur somewhere in the entry.
  function matches(item, query, type) {
    if (type && type !== 'all' && item.type !== type) return false;
    var haystack = normalize([item.key, item.title, item.authors, item.venue, item.revenue, item.year].join(' '));
    return normalize(query).split(/\s+/).filter(Boolean).every(function (term) {
      return haystack.indexOf(term) !== -1;
    });
  }

  function splitAuthors(authors) {
    return String(authors || '').trim().replace(/\.$/, '')
      .split(/,\s*(?:and\s+)?|\s+and\s+/).map(function (a) { return a.trim(); }).filter(Boolean);
  }

  function extractDoi(value) {
    var acmShort = /doi\.acm\.org\/\?doi=(\d+)/.exec(value || '');  // old ACM links carry only the suffix
    if (acmShort) return '10.1145/' + acmShort[1];
    var found = /10\.\d{4,9}\/[^\s?#]+/.exec(value || '');
    return found ? found[0].replace(/[/.]+$/, '') : null;
  }

  function citeKey(item) {
    var first = splitAuthors(item.authors)[0] || '';
    var surname = normalize(first.split(/\s+/).pop()).replace(/[^a-z]/g, '');
    // Split on spaces first so "D&C:" -> "dc" and "Fixpad++:" -> "fixpad".
    var word = normalize(item.title).split(/\s+/).map(function (w) {
      return w.replace(/[^a-z0-9]/g, '');
    }).filter(function (w) {
      return w && STOPWORDS.indexOf(w) === -1;
    })[0] || '';
    return surname + item.year + word;
  }

  function trimVenue(revenue) {
    return String(revenue || '').trim().replace(/\s+,/g, ',').replace(/[\s,.]+$/, '');
  }

  // "Empirical Software Engineering Journal, Vol. 25, pp. 1980-2024 (2020)." -> name, volume, pages
  function parseJournal(revenue, year) {
    var text = String(revenue || '');
    var out = {};
    var volume = /,?\s*Vol\.?\s*(\d+)\.?/i.exec(text);
    if (volume) { out.volume = volume[1]; text = text.replace(volume[0], ''); }
    var pages = /,?\s*pp\.?\s*(\d+)\s*[-–]+\s*(\d+)/i.exec(text);
    if (pages) { out.pages = pages[1] + '--' + pages[2]; text = text.replace(pages[0], ''); }
    text = text.trim().replace(new RegExp('[\\s,]*\\(?' + year + '\\)?[\\s.]*$'), '');
    out.name = trimVenue(text);
    return out;
  }

  function escapeTex(text) {
    return String(text).replace(/([&%$#_])/g, '\\$1');
  }

  function toBibtex(item) {
    var fields = [['title', item.title], ['author', splitAuthors(item.authors).join(' and ')]];
    var type;
    if (item.type === 'journal') {
      type = 'article';
      var journal = parseJournal(item.revenue, item.year);
      fields.push(['journal', journal.name], ['volume', journal.volume], ['pages', journal.pages]);
    } else if (item.type === 'conference') {
      type = 'inproceedings';
      fields.push(['booktitle', trimVenue(item.revenue)]);
    } else {
      type = 'misc';
      fields.push(['howpublished', trimVenue(item.revenue)]);
    }
    fields.push(['year', item.year]);
    var lines = fields.filter(function (f) { return f[1]; }).map(function (f) {
      return '  ' + f[0] + ' = {' + escapeTex(f[1]) + '}';
    });
    var doi = extractDoi(item.doi);
    if (doi) lines.push('  doi = {' + doi + '}');  // not TeX-escaped: DOIs are verbatim
    return '@' + type + '{' + citeKey(item) + ',\n' + lines.join(',\n') + '\n}';
  }

  function fromElement(el) {
    var item = {};
    FIELDS.forEach(function (f) { item[f] = el.getAttribute('data-' + f) || ''; });
    return item;
  }

  // --- DOM wiring --------------------------------------------------------

  function copyText(text, onDone) {
    function fallback() {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(area);
      if (!ok) window.prompt('Copy BibTeX:', text);
      onDone(ok);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { onDone(true); }, fallback);
    } else {
      fallback();
    }
  }

  function buildControls(mount, query, type) {
    var buttons = TYPES.map(function (t) {
      var active = t[0] === type;
      return '<button type="button" class="btn ' + (active ? 'btn-primary' : 'btn-outline-primary') +
        '" data-filter="' + t[0] + '" aria-pressed="' + active + '">' + t[1] + '</button>';
    }).join('');
    mount.innerHTML =
      '<div class="input-group input-group-sm mb-2">' +
      '  <div class="input-group-prepend"><span class="input-group-text"><i class="fas fa-search" aria-hidden="true"></i></span></div>' +
      '  <input type="search" id="pub-search" class="form-control" placeholder="Search by title, author, venue, or year" aria-label="Search publications">' +
      '</div>' +
      '<div class="d-flex flex-wrap align-items-center">' +
      '  <div class="btn-group btn-group-sm mr-2 mb-2" role="group" aria-label="Filter by type">' + buttons + '</div>' +
      '  <small id="pub-count" class="text-muted mb-2" aria-live="polite"></small>' +
      '</div>' +
      '<p id="pub-empty" class="text-muted my-3" hidden>No publications match your search.</p>';
    var input = mount.querySelector('#pub-search');
    input.value = query;
    input.setAttribute('value', query);
  }

  function init(doc) {
    var mount = doc.getElementById('pub-controls');
    var items = Array.prototype.map.call(doc.querySelectorAll('.pub-item'), function (el) {
      return { el: el, data: fromElement(el) };
    });
    if (!mount || !items.length) return;

    var params = new URLSearchParams(root.location.search);
    var state = {
      query: params.get('q') || '',
      type: TYPES.some(function (t) { return t[0] === params.get('type'); }) ? params.get('type') : 'all',
    };
    buildControls(mount, state.query, state.type);
    var input = mount.querySelector('#pub-search');
    var filterButtons = mount.querySelectorAll('[data-filter]');

    function apply() {
      var shown = 0;
      items.forEach(function (it) {
        var visible = matches(it.data, state.query, state.type);
        it.el.hidden = !visible;
        if (visible) shown += 1;
      });
      Array.prototype.forEach.call(doc.querySelectorAll('.pub-section'), function (section) {
        section.hidden = !section.querySelector('.pub-item:not([hidden])');
      });
      Array.prototype.forEach.call(filterButtons, function (b) {
        var active = b.getAttribute('data-filter') === state.type;
        b.className = 'btn ' + (active ? 'btn-primary' : 'btn-outline-primary');
        b.setAttribute('aria-pressed', String(active));
      });
      mount.querySelector('#pub-count').textContent = shown === items.length
        ? items.length + ' publications' : 'Showing ' + shown + ' of ' + items.length;
      mount.querySelector('#pub-empty').hidden = shown > 0;

      var next = new URLSearchParams();
      if (state.query) next.set('q', state.query);
      if (state.type !== 'all') next.set('type', state.type);
      var search = next.toString();
      root.history.replaceState(null, '', root.location.pathname + (search ? '?' + search : '') + root.location.hash);
    }

    input.addEventListener('input', function () { state.query = input.value; apply(); });
    Array.prototype.forEach.call(filterButtons, function (b) {
      b.addEventListener('click', function () { state.type = b.getAttribute('data-filter'); apply(); });
    });

    items.forEach(function (it) {
      var links = it.el.querySelector('.pub-links');
      if (!links) return;
      var button = doc.createElement('button');
      button.type = 'button';
      button.className = 'pub-bibtex badge badge-pill border border-primary text-primary bg-transparent ml-1';
      button.title = 'Copy BibTeX to clipboard';
      button.textContent = 'BibTeX';
      button.addEventListener('click', function () {
        copyText(toBibtex(it.data), function (ok) {
          button.textContent = ok ? 'Copied!' : 'BibTeX';
          setTimeout(function () { button.textContent = 'BibTeX'; }, 2000);
        });
      });
      links.appendChild(button);
    });

    apply();
  }

  var api = {
    normalize: normalize, matches: matches, splitAuthors: splitAuthors, extractDoi: extractDoi,
    citeKey: citeKey, toBibtex: toBibtex, fromElement: fromElement,
  };
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.Publications = api;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(document); });
    } else {
      init(document);
    }
  }
})(typeof window !== 'undefined' ? window : this);
