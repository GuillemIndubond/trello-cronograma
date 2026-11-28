(function () {
  'use strict';

  var DAY_MS = 86400000;
  var ZOOM_DAY_WIDTH = { day: 36, week: 18, month: 6 };
  var SCALE_HEIGHT = 48;

  var LABEL_COLORS = {
    light: {
      green: ['#4BCE97', '#172B4D'], yellow: ['#F5CD47', '#172B4D'], orange: ['#FEA362', '#172B4D'],
      red: ['#F87168', '#172B4D'], purple: ['#9F8FEF', '#172B4D'], blue: ['#579DFF', '#172B4D'],
      sky: ['#6CC3E0', '#172B4D'], lime: ['#94C748', '#172B4D'], pink: ['#E774BB', '#172B4D'],
      black: ['#8590A2', '#172B4D'],
      green_light: ['#BAF3DB', '#172B4D'], yellow_light: ['#F8E6A0', '#172B4D'], orange_light: ['#FEDEC8', '#172B4D'],
      red_light: ['#FFD5D2', '#172B4D'], purple_light: ['#DFD8FD', '#172B4D'], blue_light: ['#CCE0FF', '#172B4D'],
      sky_light: ['#C6EDFB', '#172B4D'], lime_light: ['#D3F1A7', '#172B4D'], pink_light: ['#FDD0EC', '#172B4D'],
      black_light: ['#DCDFE4', '#172B4D'],
      green_dark: ['#1F845A', '#FFFFFF'], yellow_dark: ['#946F00', '#FFFFFF'], orange_dark: ['#C25100', '#FFFFFF'],
      red_dark: ['#C9372C', '#FFFFFF'], purple_dark: ['#6E5DC6', '#FFFFFF'], blue_dark: ['#0C66E4', '#FFFFFF'],
      sky_dark: ['#227D9B', '#FFFFFF'], lime_dark: ['#5B7F24', '#FFFFFF'], pink_dark: ['#AE4787', '#FFFFFF'],
      black_dark: ['#626F86', '#FFFFFF']
    },
    dark: {
      green: ['#216E4E', '#DEE4EA'], yellow: ['#7F5F01', '#DEE4EA'], orange: ['#A54800', '#DEE4EA'],
      red: ['#AE2E24', '#DEE4EA'], purple: ['#5E4DB2', '#DEE4EA'], blue: ['#0055CC', '#DEE4EA'],
      sky: ['#206A83', '#DEE4EA'], lime: ['#4C6B1F', '#DEE4EA'], pink: ['#943D73', '#DEE4EA'],
      black: ['#596773', '#DEE4EA'],
      green_light: ['#164B35', '#DEE4EA'], yellow_light: ['#533F04', '#DEE4EA'], orange_light: ['#702E00', '#DEE4EA'],
      red_light: ['#5D1F1A', '#DEE4EA'], purple_light: ['#352C63', '#DEE4EA'], blue_light: ['#09326C', '#DEE4EA'],
      sky_light: ['#164555', '#DEE4EA'], lime_light: ['#37471F', '#DEE4EA'], pink_light: ['#50253F', '#DEE4EA'],
      black_light: ['#454F59', '#DEE4EA'],
      green_dark: ['#4BCE97', '#1D2125'], yellow_dark: ['#E2B203', '#1D2125'], orange_dark: ['#FAA53D', '#1D2125'],
      red_dark: ['#F87168', '#1D2125'], purple_dark: ['#9F8FEF', '#1D2125'], blue_dark: ['#579DFF', '#1D2125'],
      sky_dark: ['#6CC3E0', '#1D2125'], lime_dark: ['#94C748', '#1D2125'], pink_dark: ['#E774BB', '#1D2125'],
      black_dark: ['#8C9BAB', '#1D2125']
    }
  };

  var ICON_CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_CLOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.5V8l2.5 1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

  var params = new URLSearchParams(window.location.search);
  var demoMode = params.get('demo') === '1' || window.parent === window;
  var t = demoMode ? null : window.TrelloPowerUp.iframe();

  var state = {
    data: null,
    groupBy: null,
    member: '',
    list: '',
    label: '',
    showDone: true,
    zoom: 'week',
    theme: 'light',
    scrolledToToday: false
  };

  var el = {
    chart: document.getElementById('chart'),
    undated: document.getElementById('undated'),
    popover: document.getElementById('popover'),
    groupBy: document.getElementById('group-by'),
    member: document.getElementById('filter-member'),
    list: document.getElementById('filter-list'),
    label: document.getElementById('filter-label'),
    showDone: document.getElementById('show-done'),
    today: document.getElementById('go-today'),
    sample: document.getElementById('sample-chip'),
    zoomButtons: Array.prototype.slice.call(document.querySelectorAll('[data-zoom]'))
  };

  var MONTHS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  var MONTHS_SHORT = ['gen.', 'febr.', 'març', 'abr.', 'maig', 'juny', 'jul.', 'ag.', 'set.', 'oct.', 'nov.', 'des.'];
  var WEEKDAYS = ['dg', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds'];

  var dateFormat = { format: function (d) { return d.getUTCDate() + ' ' + MONTHS_SHORT[d.getUTCMonth()]; } };
  var monthFormat = { format: function (d) { return MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); } };
  var shortMonthFormat = { format: function (d) { return MONTHS_SHORT[d.getUTCMonth()]; } };
  var weekdayFormat = { format: function (d) { return WEEKDAYS[d.getUTCDay()]; } };

  function dayNumber(date) {
    return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
  }

  function dayDate(n) {
    return new Date(n * DAY_MS);
  }

  function mondayIndex(n) {
    return (n + 3) % 7;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function plural(n, one, many) {
    return n + ' ' + (n === 1 ? one : many);
  }

  function labelStyle(color) {
    var pair = color && LABEL_COLORS[state.theme][color];
    if (!pair) return '';
    return 'background:' + pair[0] + ';color:' + pair[1] + ';';
  }

  /* Data */

  function normalize(raw) {
    var now = new Date();
    var today = dayNumber(now);
    var listById = {};
    raw.lists.forEach(function (l, i) { listById[l.id] = { id: l.id, name: l.name, order: i }; });

    var cards = raw.cards.map(function (c) {
      var start = c.start ? new Date(c.start) : null;
      var due = c.due ? new Date(c.due) : null;
      var startDay = start ? dayNumber(start) : null;
      var dueDay = due ? dayNumber(due) : null;
      var done = !!c.dueComplete;
      var overdue = !done && due !== null && due < now;
      var soon = !done && !overdue && due !== null && due - now < DAY_MS;
      return {
        id: c.id,
        name: c.name,
        url: c.url,
        list: listById[c.idList] || { id: c.idList, name: 'Llista desconeguda', order: 999 },
        labels: c.labels || [],
        members: c.members || [],
        start: start,
        due: due,
        from: startDay !== null ? startDay : dueDay,
        to: dueDay !== null ? dueDay : startDay,
        done: done,
        overdue: overdue,
        soon: soon,
        lateDays: overdue ? today - dueDay : 0
      };
    });

    var membersById = {};
    (raw.board.members || []).forEach(function (m) { membersById[m.id] = m; });
    cards.forEach(function (c) {
      c.members.forEach(function (m) { if (!membersById[m.id]) membersById[m.id] = m; });
    });

    var labelsById = {};
    (raw.board.labels || []).forEach(function (l) { labelsById[l.id] = l; });
    cards.forEach(function (c) {
      c.labels.forEach(function (l) { if (!labelsById[l.id]) labelsById[l.id] = l; });
    });

    return {
      boardName: raw.board.name,
      today: today,
      cards: cards,
      lists: raw.lists.map(function (l) { return listById[l.id]; }),
      members: Object.keys(membersById).map(function (k) { return membersById[k]; })
        .sort(function (a, b) { return a.fullName.localeCompare(b.fullName); }),
      labels: Object.keys(labelsById).map(function (k) { return labelsById[k]; })
        .filter(function (l) { return l.name || l.color; })
    };
  }

  function loadData() {
    if (demoMode) {
      var demo = window.TIMELINE_DEMO;
      return Promise.resolve(normalize({ cards: demo.cards, lists: demo.lists, board: demo.board }));
    }
    return Promise.all([
      t.cards('id', 'name', 'start', 'due', 'dueComplete', 'idList', 'labels', 'members', 'url'),
      t.lists('id', 'name'),
      t.board('id', 'name', 'members', 'labels')
    ]).then(function (res) {
      return normalize({ cards: res[0], lists: res[1], board: res[2] });
    });
  }

  /* Filters and grouping */

  function visibleCards() {
    return state.data.cards.filter(function (c) {
      if (!state.showDone && c.done) return false;
      if (state.list && c.list.id !== state.list) return false;
      if (state.member === '__none') {
        if (c.members.length) return false;
      } else if (state.member && !c.members.some(function (m) { return m.id === state.member; })) {
        return false;
      }
      if (state.label === '__none') {
        if (c.labels.length) return false;
      } else if (state.label && !c.labels.some(function (l) { return l.id === state.label; })) {
        return false;
      }
      return true;
    });
  }

  function labelName(l) {
    return l.name || (l.color ? 'Etiqueta ' + l.color.replace('_', ' ') : 'Etiqueta');
  }

  function buildLanes(cards) {
    var lanes = [];
    var byKey = {};

    function lane(key, info) {
      if (!byKey[key]) {
        byKey[key] = Object.assign({ key: key, cards: [] }, info);
        lanes.push(byKey[key]);
      }
      return byKey[key];
    }

    if (state.groupBy === 'member') {
      state.data.members.forEach(function (m) { lane(m.id, { kind: 'member', title: m.fullName, member: m }); });
      cards.forEach(function (c) {
        if (!c.members.length) lane('__none', { kind: 'none', title: 'Sense assignar' }).cards.push(c);
        c.members.forEach(function (m) { lane(m.id, { kind: 'member', title: m.fullName, member: m }).cards.push(c); });
      });
      var none = byKey.__none;
      if (none) { lanes.splice(lanes.indexOf(none), 1); lanes.push(none); }
    } else if (state.groupBy === 'list') {
      state.data.lists.forEach(function (l) { lane(l.id, { kind: 'list', title: l.name }); });
      cards.forEach(function (c) { lane(c.list.id, { kind: 'list', title: c.list.name }).cards.push(c); });
    } else {
      state.data.labels.forEach(function (l) { lane(l.id, { kind: 'label', title: labelName(l), color: l.color }); });
      cards.forEach(function (c) {
        if (!c.labels.length) lane('__none', { kind: 'none', title: 'Sense etiqueta' }).cards.push(c);
        c.labels.forEach(function (l) { lane(l.id, { kind: 'label', title: labelName(l), color: l.color }).cards.push(c); });
      });
      var noLabel = byKey.__none;
      if (noLabel) { lanes.splice(lanes.indexOf(noLabel), 1); lanes.push(noLabel); }
    }

    return lanes.filter(function (l) { return l.cards.length; }).map(function (l) {
      l.cards.sort(function (a, b) { return a.from - b.from || a.to - b.to || a.name.localeCompare(b.name); });
      return l;
    });
  }

  function defaultGroupBy(data) {
    var assigned = {};
    data.cards.forEach(function (c) { c.members.forEach(function (m) { assigned[m.id] = true; }); });
    return Object.keys(assigned).length ? 'member' : 'list';
  }

  /* Rendering */

  function computeRange(cards) {
    var today = state.data.today;
    var from = today;
    var to = today;
    cards.forEach(function (c) {
      from = Math.min(from, c.from);
      to = Math.max(to, c.to);
    });
    from -= 3;
    from -= mondayIndex(from);
    to += state.zoom === 'month' ? 42 : 14;
    var minDays = Math.ceil((el.chart.clientWidth - leftWidth()) / ZOOM_DAY_WIDTH[state.zoom]) + 7;
    to = Math.max(to, from + minDays);
    to += 6 - mondayIndex(to);
    return { from: from, days: to - from + 1 };
  }

  function scaleHtml(range, dayW) {
    var top = '';
    var bottom = '';
    var today = state.data.today;
    var i, n, d;

    for (i = 0; i < range.days; i++) {
      n = range.from + i;
      d = dayDate(n);
      if (i === 0 || d.getUTCDate() === 1) {
        var monthDays = 0;
        var m = d.getUTCMonth();
        while (i + monthDays < range.days && dayDate(n + monthDays).getUTCMonth() === m) monthDays++;
        var monthLabel = monthDays * dayW >= 110 ? monthFormat.format(d) : shortMonthFormat.format(d);
        top += '<div class="scale-cell" style="left:' + (i * dayW) + 'px;width:' + (monthDays * dayW) + 'px">' +
          '<span class="sticky-label">' + escapeHtml(monthLabel) + '</span></div>';
      }
      if (state.zoom === 'day') {
        bottom += '<div class="scale-cell' + (n === today ? ' is-today' : '') + '" style="left:' + (i * dayW) +
          'px;width:' + dayW + 'px;padding:2px 0;text-align:center">' + d.getUTCDate() +
          '<span class="weekday" aria-hidden="true">' + weekdayFormat.format(d) + '</span></div>';
      } else if (mondayIndex(n) === 0) {
        var isTodayWeek = today >= n && today < n + 7;
        bottom += '<div class="scale-cell' + (isTodayWeek ? ' is-today' : '') + '" style="left:' + (i * dayW) +
          'px;width:' + (7 * dayW) + 'px">' + (state.zoom === 'week' ? dateFormat.format(d) : d.getUTCDate()) + '</div>';
      }
    }
    return '<div class="scale-row top">' + top + '</div><div class="scale-row">' + bottom + '</div>';
  }

  function backdropHtml(range, dayW) {
    var html = '';
    for (var i = 0; i < range.days; i++) {
      if (mondayIndex(range.from + i) === 5) {
        html += '<div class="weekend" style="left:' + (i * dayW) + 'px;width:' + (2 * dayW) + 'px"></div>';
      }
    }
    var todayIndex = state.data.today - range.from;
    html += '<div class="today-col" style="left:' + (todayIndex * dayW) + 'px;width:' + dayW + 'px"></div>';
    return html;
  }

  function loadHtml(lane, range, dayW) {
    var today = state.data.today;
    var counts = new Array(range.days).fill(0);
    lane.cards.forEach(function (c) {
      if (c.done) return;
      var end = c.overdue ? today : c.to;
      for (var n = c.from; n <= end; n++) {
        var i = n - range.from;
        if (i >= 0 && i < range.days) counts[i]++;
      }
    });
    var html = '';
    var i = 0;
    while (i < range.days) {
      var count = counts[i];
      if (!count) { i++; continue; }
      var startI = i;
      while (i < range.days && counts[i] === count) i++;
      var level = count >= 3 ? 3 : count;
      html += '<div class="load load-' + level + '" title="' + plural(count, 'tasca', 'tasques') + '" style="left:' +
        (startI * dayW) + 'px;width:' + ((i - startI) * dayW) + 'px"></div>';
    }
    i = 0;
    while (i < range.days) {
      if (counts[i] < 2) { i++; continue; }
      var from = i;
      var low = counts[i];
      var peak = counts[i];
      while (i < range.days && counts[i] >= 2) {
        low = Math.min(low, counts[i]);
        peak = Math.max(peak, counts[i]);
        i++;
      }
      var text = (low === peak ? '' : 'fins a ') + peak + ' tasques';
      html += '<div class="load-label" style="left:' + (from * dayW) + 'px;width:' + ((i - from) * dayW) + 'px">' +
        '<span>' + text + '</span></div>';
    }
    return html;
  }

  function workload(lane) {
    var today = state.data.today;
    var pending = lane.cards.filter(function (c) { return !c.done; });
    var now = pending.filter(function (c) { return c.overdue || (c.from <= today && c.to >= today); }).length;
    var overdue = pending.filter(function (c) { return c.overdue; }).length;
    var freeDay = today;
    while (mondayIndex(freeDay) >= 5 || pending.some(function (c) {
      var end = c.overdue ? today : c.to;
      return c.from <= freeDay && end >= freeDay;
    })) {
      freeDay++;
    }
    return { now: now, overdue: overdue, freeDay: freeDay };
  }

  function freeText(w) {
    return w.freeDay <= state.data.today ? 'lliure ara' : 'lliure el ' + dateFormat.format(dayDate(w.freeDay));
  }

  function laneLeftHtml(lane) {
    var open = lane.cards.filter(function (c) { return !c.done; }).length;
    var overdue = lane.cards.filter(function (c) { return c.overdue; }).length;
    var lead = '';
    if (lane.kind === 'member') {
      var m = lane.member;
      var initials = escapeHtml(m.initials || m.fullName.split(/\s+/).map(function (p) { return p[0]; }).join('').slice(0, 2));
      lead = '<span class="avatar">' + (m.avatar
        ? '<img src="' + escapeHtml(m.avatar) + '" alt="" onerror="this.parentNode.textContent=\'' + initials + '\'">'
        : initials) + '</span>';
    } else if (lane.kind === 'label') {
      lead = '<span class="swatch" style="' + (labelStyle(lane.color) || 'background:var(--bar-none)') + '"></span>';
    }
    if (lane.kind === 'member') {
      var w = workload(lane);
      var free = freeText(w);
      return lead + '<span class="lane-text"><span class="lane-name">' + escapeHtml(lane.title) + '</span>' +
        '<span class="lane-sub">' + (w.now ? plural(w.now, 'tasca', 'tasques') + ' ara' : 'Cap tasca ara') +
        (free ? ' · <span class="free">' + free + '</span>' : '') + '</span></span>' +
        (w.overdue ? '<span class="lane-counts"><span class="overdue">' + plural(w.overdue, 'endarrerida', 'endarrerides') + '</span></span>' : '');
    }
    return lead + '<span class="lane-name">' + escapeHtml(lane.title) + '</span>' +
      '<span class="lane-counts">' + plural(open, 'oberta', 'obertes') +
      (overdue ? ' · <span class="overdue">' + plural(overdue, 'endarrerida', 'endarrerides') + '</span>' : '') + '</span>';
  }

  function dueHtml(c) {
    if (!c.due) return '';
    var cls = c.done ? 'is-done' : c.overdue ? 'is-overdue' : c.soon ? 'is-soon' : '';
    var icon = c.done ? ICON_CHECK : ICON_CLOCK;
    return '<span class="due ' + cls + '">' + icon + dateFormat.format(dayDate(dayNumber(c.due))) + '</span>';
  }

  function barHtml(c, range, dayW, lane) {
    var left = (c.from - range.from) * dayW;
    var days = c.to - c.from + 1;
    var width = days * dayW;
    var point = !c.start || !c.due;
    var color = lane.kind === 'label' ? lane.color : c.labels[0] && c.labels[0].color;
    if (c.done && color) color = color.split('_')[0] + '_light';
    var style = labelStyle(color) || 'background:var(--bar-none);color:var(--bar-none-text);';
    var cls = 'bar' + (c.done ? ' is-done' : '') + (point && dayW < 24 ? ' is-point' : '');
    var inset = width > 8 ? 2 : 0;
    var html = '<button type="button" class="' + cls + '" data-card="' + c.id + '" aria-label="' + escapeHtml(c.name) + '"' +
      ' style="' + style + 'left:' + (left + inset) + 'px;width:' + Math.max(width - 2 * inset, 6) + 'px">' +
      (c.done ? ICON_CHECK : '') + (width >= 48 ? '<span class="bar-text">' + escapeHtml(c.name) + '</span>' : '') + '</button>';
    if (width < 48) {
      var afterLeft = left + width + 4 + (c.overdue && state.data.today > c.to ? (state.data.today - c.to) * dayW : 0);
      html += '<span class="bar-aside" style="left:' + afterLeft + 'px">' + escapeHtml(c.name) + '</span>';
    }
    if (c.overdue && state.data.today > c.to) {
      var tailLeft = (c.to + 1 - range.from) * dayW;
      var tailWidth = (state.data.today - c.to) * dayW;
      html += '<div class="tail" style="left:' + (tailLeft - inset) + 'px;width:' + tailWidth + 'px"></div>';
    }
    return html;
  }

  function leftWidth() {
    return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--left-w'), 10) || 300;
  }

  function render() {
    hidePopover();
    var LEFT_WIDTH = leftWidth();
    var cards = visibleCards();
    var dated = cards.filter(function (c) { return c.from !== null; });
    var undated = cards.filter(function (c) { return c.from === null; });
    renderUndated(undated);
    updateFilterHighlights();

    if (!state.data.cards.some(function (c) { return c.from !== null; })) {
      el.chart.innerHTML = stateHtml('Encara cap targeta té dates',
        'El cronograma dibuixa una barra des de la data d\'inici de cada targeta fins a la de venciment. Obre una targeta, tria Dates i posa-hi una data d\'inici i una de venciment.');
      return;
    }
    if (!dated.length) {
      el.chart.innerHTML = stateHtml('Cap targeta coincideix amb aquests filtres',
        'Prova un altre membre, llista o etiqueta, o torna a mostrar totes les targetes.', '<button type="button" class="btn" data-action="clear">Treu els filtres</button>');
      return;
    }

    var dayW = ZOOM_DAY_WIDTH[state.zoom];
    var range = computeRange(dated);
    var width = range.days * dayW;
    var lanes = buildLanes(dated);
    var rowsHeight = 0;
    var rows = '';

    lanes.forEach(function (lane) {
      rows += '<div class="lane-left">' + laneLeftHtml(lane) + '</div>' +
        '<div class="lane-right">' + loadHtml(lane, range, dayW) + '</div>';
      rowsHeight += 44;
      lane.cards.forEach(function (c) {
        rows += '<div class="row" style="display:contents">' +
          '<div class="row-left by-' + state.groupBy + '"><button type="button" class="row-title' + (c.done ? ' is-done' : '') +
          '" data-card="' + c.id + '" title="' + escapeHtml(c.name) + '">' + escapeHtml(c.name) + '</button>' + dueHtml(c) + '</div>' +
          '<div class="row-right">' + barHtml(c, range, dayW, lane) + '</div></div>';
        rowsHeight += 32;
      });
    });

    var todayX = (state.data.today - range.from + 0.5) * dayW;
    var cornerTitle = state.groupBy === 'member' ? 'Membre i targeta' : state.groupBy === 'list' ? 'Llista i targeta' : 'Etiqueta i targeta';

    el.chart.innerHTML =
      '<div class="grid" style="grid-template-columns:' + LEFT_WIDTH + 'px ' + width + 'px;grid-template-rows:' + SCALE_HEIGHT + 'px">' +
        '<div class="corner">' + cornerTitle + '</div>' +
        '<div class="scale">' + scaleHtml(range, dayW) + '</div>' +
        '<div class="backdrop" style="grid-row:2 / span ' + countRows(lanes) + '">' + backdropHtml(range, dayW) + '</div>' +
        '<div class="today-line" style="left:' + (LEFT_WIDTH + todayX) + 'px;top:' + SCALE_HEIGHT + 'px;height:' + rowsHeight + 'px"></div>' +
        rows +
      '</div>';

    placeRows();

    if (!state.scrolledToToday) {
      scrollToToday(range, dayW);
      state.scrolledToToday = true;
    }
    el.chart._range = range;
    el.chart._dayW = dayW;
  }

  function countRows(lanes) {
    return lanes.reduce(function (sum, l) { return sum + 1 + l.cards.length; }, 0);
  }

  function placeRows() {
    var grid = el.chart.querySelector('.grid');
    var row = 2;
    Array.prototype.forEach.call(grid.children, function (child) {
      if (child.classList.contains('lane-left')) {
        child.style.gridRow = row;
        child.style.gridColumn = 1;
      } else if (child.classList.contains('lane-right')) {
        child.style.gridRow = row;
        child.style.gridColumn = 2;
        row++;
      } else if (child.classList.contains('row')) {
        child.children[0].style.gridRow = row;
        child.children[0].style.gridColumn = 1;
        child.children[1].style.gridRow = row;
        child.children[1].style.gridColumn = 2;
        row++;
      }
    });
  }

  function scrollToToday(range, dayW) {
    var todayX = (state.data.today - range.from) * dayW;
    var visible = el.chart.clientWidth - leftWidth();
    el.chart.scrollLeft = Math.max(0, todayX - visible / 3);
  }

  function stateHtml(title, text, action) {
    return '<div class="state"><div class="state-inner"><h2>' + escapeHtml(title) + '</h2><p>' + escapeHtml(text) + '</p>' +
      (action || '') + '</div></div>';
  }

  var LEGEND = '<div class="legend" aria-label="Llegenda de la franja de càrrega">' +
    '<span><i class="load-1"></i>1 tasca</span><span><i class="load-2"></i>2 tasques</span>' +
    '<span><i class="load-3"></i>3 o més</span><span><i class="legend-tail"></i>Endarrerida</span></div>';

  function renderUndated(cards) {
    el.undated.hidden = false;
    if (!cards.length) {
      el.undated.innerHTML = LEGEND;
      return;
    }
    var one = cards.length === 1;
    el.undated.innerHTML = LEGEND + '<details><summary><strong>' + plural(cards.length, 'targeta', 'targetes') + ' sense dates</strong> ' +
      (one ? 'no surt' : 'no surten') + ' al cronograma. ' + (one ? 'Posa-li' : 'Posa-hi') +
      ' una data d\'inici i una de venciment a l\'apartat Dates de la targeta.</summary><ul>' +
      cards.map(function (c) {
        return '<li><button type="button" class="btn" data-card="' + c.id + '">' + escapeHtml(c.name) + '</button></li>';
      }).join('') + '</ul></details>';
  }

  function fillSelect(select, items, allText, noneText) {
    var current = select.value;
    select.innerHTML = '<option value="">' + allText + '</option>' +
      (noneText ? '<option value="__none">' + noneText + '</option>' : '') +
      items.map(function (i) { return '<option value="' + escapeHtml(i.id) + '">' + escapeHtml(i.name) + '</option>'; }).join('');
    select.value = current;
  }

  function fillFilters() {
    var d = state.data;
    fillSelect(el.member, d.members.map(function (m) { return { id: m.id, name: m.fullName }; }), 'Tots els membres', 'Sense assignar');
    fillSelect(el.list, d.lists.map(function (l) { return { id: l.id, name: l.name }; }), 'Totes les llistes');
    fillSelect(el.label, d.labels.map(function (l) { return { id: l.id, name: labelName(l) }; }), 'Totes les etiquetes', 'Sense etiqueta');
    el.groupBy.value = state.groupBy;
  }

  function updateFilterHighlights() {
    el.member.classList.toggle('is-active', !!state.member);
    el.list.classList.toggle('is-active', !!state.list);
    el.label.classList.toggle('is-active', !!state.label);
    el.zoomButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.zoom === state.zoom)); });
  }

  /* Popover */

  function cardById(id) {
    for (var i = 0; i < state.data.cards.length; i++) {
      if (state.data.cards[i].id === id) return state.data.cards[i];
    }
    return null;
  }

  function showPopover(target) {
    var c = cardById(target.dataset.card);
    if (!c) return;
    var rows = '<dt>Llista</dt><dd>' + escapeHtml(c.list.name) + '</dd>';
    if (c.start) rows += '<dt>Inici</dt><dd>' + dateFormat.format(dayDate(dayNumber(c.start))) + '</dd>';
    if (c.due) {
      rows += '<dt>Venciment</dt><dd>' + dateFormat.format(dayDate(dayNumber(c.due))) +
        (c.done ? ' · completada' : c.overdue ? ' · <span class="late">' + plural(c.lateDays, 'dia', 'dies') + ' de retard</span>' : '') + '</dd>';
    }
    rows += '<dt>Membres</dt><dd>' + (c.members.length
      ? escapeHtml(c.members.map(function (m) { return m.fullName; }).join(', ')) : 'Sense assignar') + '</dd>';
    if (c.labels.length) {
      rows += '<dt>Etiquetes</dt><dd class="popover-labels">' + c.labels.map(function (l) {
        return '<span style="' + (labelStyle(l.color) || 'background:var(--bar-none)') + '">' + escapeHtml(labelName(l)) + '</span>';
      }).join('') + '</dd>';
    }
    el.popover.innerHTML = '<h3>' + escapeHtml(c.name) + '</h3><dl>' + rows + '</dl>';
    el.popover.hidden = false;

    var r = target.getBoundingClientRect();
    var pw = el.popover.offsetWidth;
    var ph = el.popover.offsetHeight;
    var x = Math.min(Math.max(8, r.left), window.innerWidth - pw - 8);
    var y = r.bottom + 8;
    if (y + ph > window.innerHeight - 8) y = r.top - ph - 8;
    el.popover.style.left = x + 'px';
    el.popover.style.top = Math.max(8, y) + 'px';
  }

  function hidePopover() {
    el.popover.hidden = true;
  }

  function openCard(id) {
    if (demoMode) return;
    t.showCard(id);
  }

  /* Theme */

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-tl-theme', state.theme);
    document.body.setAttribute('data-tl-theme', state.theme);
  }

  function trelloTheme() {
    var mode = document.documentElement.getAttribute('data-color-mode');
    if (mode) return mode;
    var fromArg = t.arg('theme');
    if (fromArg) return fromArg;
    try {
      var ctx = t.getContext();
      return ctx && (ctx.theme || ctx.initialTheme);
    } catch (e) {
      return null;
    }
  }

  function initTheme() {
    var forced = params.get('theme');
    if (forced) {
      applyTheme(forced);
      return;
    }
    if (t) {
      applyTheme(trelloTheme() || 'light');
      new MutationObserver(function () {
        var theme = trelloTheme();
        if (theme && theme !== state.theme) {
          applyTheme(theme);
          if (state.data) render();
        }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-color-mode'] });
      return;
    }
    var media = window.matchMedia('(prefers-color-scheme: dark)');
    applyTheme(media.matches ? 'dark' : 'light');
    media.addEventListener('change', function (e) {
      applyTheme(e.matches ? 'dark' : 'light');
      if (state.data) render();
    });
  }

  /* Events */

  function bindEvents() {
    el.groupBy.addEventListener('change', function () { state.groupBy = el.groupBy.value; render(); });
    el.member.addEventListener('change', function () { state.member = el.member.value; render(); });
    el.list.addEventListener('change', function () { state.list = el.list.value; render(); });
    el.label.addEventListener('change', function () { state.label = el.label.value; render(); });
    el.showDone.addEventListener('change', function () { state.showDone = el.showDone.checked; render(); });
    el.zoomButtons.forEach(function (b) {
      b.addEventListener('click', function () {
        state.zoom = b.dataset.zoom;
        state.scrolledToToday = false;
        render();
      });
    });
    el.today.addEventListener('click', function () {
      var line = el.chart.querySelector('.today-line');
      if (line) {
        line.classList.remove('is-pulsing');
        void line.offsetWidth;
        line.classList.add('is-pulsing');
      }
      if (el.chart._range) {
        el.chart.scrollTo({ left: Math.max(0, (state.data.today - el.chart._range.from) * el.chart._dayW - (el.chart.clientWidth - leftWidth()) / 3), behavior: 'smooth' });
      }
    });

    document.addEventListener('click', function (e) {
      var target = e.target.closest('[data-card]');
      if (target) { openCard(target.dataset.card); return; }
      var action = e.target.closest('[data-action="clear"]');
      if (action) {
        state.member = state.list = state.label = '';
        state.showDone = true;
        el.member.value = el.list.value = el.label.value = '';
        el.showDone.checked = true;
        render();
      }
    });

    el.chart.addEventListener('mouseover', function (e) {
      var bar = e.target.closest('.bar');
      if (bar) showPopover(bar);
    });
    el.chart.addEventListener('mouseout', function (e) {
      if (e.target.closest('.bar') && !e.relatedTarget?.closest?.('.bar')) hidePopover();
    });
    el.chart.addEventListener('focusin', function (e) {
      if (e.target.classList.contains('bar')) showPopover(e.target);
    });
    el.chart.addEventListener('focusout', hidePopover);
    el.chart.addEventListener('scroll', hidePopover, { passive: true });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hidePopover(); });
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { if (state.data) render(); }, 150);
    });
  }

  /* Start */

  function showLoading() {
    var rows = '';
    for (var i = 0; i < 8; i++) {
      rows += '<div class="skeleton-row"><span style="width:' + (50 + (i * 37) % 40) + '%"></span>' +
        '<span style="width:' + (10 + (i * 23) % 25) + '%;margin-left:' + (5 + (i * 41) % 50) + '%"></span></div>';
    }
    el.chart.innerHTML = '<div class="skeleton" aria-label="Carregant les targetes">' + rows + '</div>';
  }

  function showError(err) {
    el.chart.innerHTML = stateHtml('No s\'ha pogut llegir el tauler',
      'Trello no ha retornat les targetes' + (err && err.message ? ' (' + err.message + ')' : '') + '. Comprova la connexió i torna-ho a provar.',
      '<button type="button" class="btn" id="retry">Torna-ho a provar</button>');
    document.getElementById('retry').addEventListener('click', start);
  }

  function start() {
    if (!state.data) showLoading();
    loadData().then(function (data) {
      state.data = data;
      if (!state.groupBy) state.groupBy = defaultGroupBy(data);
      fillFilters();
      render();
    }).catch(showError);
  }

  initTheme();
  el.sample.hidden = !demoMode;
  bindEvents();
  updateFilterHighlights();

  if (t) {
    t.render(start);
  } else {
    start();
  }
})();
