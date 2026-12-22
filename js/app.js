(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SEARCH_DEBOUNCE_MS = 350;
  var DEFAULT_LIMIT = 24;
  var SKELETON_COUNT = 8;
  var MAX_VISIBLE_SECONDARY = 2;

  var ICON_PATHS = {
    plus: ['M12 5v14', 'M5 12h14'],
    minus: ['M5 12h14'],
    check: ['M20 6 9 17l-5-5'],
    search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'm20 20-3.5-3.5'],
    arrowUp: ['m18 15-6-6-6 6'],
    arrowDown: ['m6 9 6 6 6-6'],
    trash: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6'],
    dumbbell: ['M6.5 6.5v11', 'M3.5 9v6', 'M17.5 6.5v11', 'M20.5 9v6', 'M6.5 12h11'],
    alert: ['M12 9v4', 'M12 17h.01', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],
    refresh: ['M21 12a9 9 0 1 1-2.64-6.36', 'M21 3v6h-6'],
    calendar: ['M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M16 3v4', 'M8 3v4', 'M3 10h18'],
    arrowBack: ['M19 12H5', 'm12 19 7-7-7-7']
  };

  var state = {
    activeView: 'explore',
    groups: [],
    selectedGroupId: 'chest',
    mode: 'gym',
    categoryCounts: {},
    sheet: { open: false, groupId: null, equipment: '', offset: 0, total: 0, hasMore: false, loading: false },
    isSearchMode: false,
    searchQuery: '',
    exercises: [],
    loading: false,
    error: null,
    days: [],
    todayDayId: 'sun',
    selectedDayId: 'sun',
    plannerMode: 'day',
    confirmClearDay: false,
    activeModalExercise: null,
    modalSelectedDayId: 'sun',
    modalSets: 3,
    modalReps: '10',
    lastFocusedElement: null
  };

  var dom = {};
  var activeFetchController = null;
  var modalFetchController = null;
  var searchDebounceTimer = null;
  var feedbackTimer = null;
  var suppressDayListRerender = false;
  var api = null;
  var planner = null;
  var unsubscribePlanner = null;

  /* ---------------- Safe DOM & SVG Helpers ---------------- */

  function svgIcon(name, size, className) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    var dim = String(size || 18);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', dim);
    svg.setAttribute('height', dim);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.75');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    if (className) {
      svg.setAttribute('class', className);
    }

    var paths = ICON_PATHS[name] || [];
    for (var i = 0; i < paths.length; i += 1) {
      var path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', paths[i]);
      svg.appendChild(path);
    }
    return svg;
  }

  function el(tag, props, children) {
    var node = document.createElement(tag);
    if (props) {
      var keys = Object.keys(props);
      for (var i = 0; i < keys.length; i += 1) {
        var key = keys[i];
        var val = props[key];
        if (val === undefined || val === null || val === false) {
          continue;
        }
        if (key === 'className') {
          node.className = val;
        } else if (key === 'text') {
          node.textContent = String(val);
        } else if (key === 'dataset' && typeof val === 'object') {
          var dKeys = Object.keys(val);
          for (var j = 0; j < dKeys.length; j += 1) {
            node.dataset[dKeys[j]] = String(val[dKeys[j]]);
          }
        } else if (key.indexOf('on') === 0 && typeof val === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (val === true) {
          node.setAttribute(key, '');
        } else {
          node.setAttribute(key, String(val));
        }
      }
    }

    if (children !== undefined && children !== null) {
      var list = Array.isArray(children) ? children : [children];
      for (var c = 0; c < list.length; c += 1) {
        var child = list[c];
        if (child === null || child === undefined || child === false) {
          continue;
        }
        if (typeof child === 'string' || typeof child === 'number') {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      }
    }
    return node;
  }

  function clearNode(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  /* ---------------- Motion helpers (mintday-inspired, calm) ----------------
     Numbers tween from the value currently on screen to the new value, so
     related figures move in sync and never contradict swapped content.
     Everything collapses to an instant set under prefers-reduced-motion. */

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function tweenNumber(node, target, options) {
    if (!node) return;
    var opts = options || {};
    var format = typeof opts.format === 'function'
      ? opts.format
      : function (value) { return String(Math.round(value)); };
    var end = Number(target) || 0;
    var start = typeof opts.from === 'number'
      ? opts.from
      : (typeof node._displayedValue === 'number' ? node._displayedValue : 0);
    var apply = typeof opts.apply === 'function'
      ? opts.apply
      : function (value) { node.textContent = format(value); };

    if (node._tweenFrame) {
      window.cancelAnimationFrame(node._tweenFrame);
      node._tweenFrame = null;
    }

    if (prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function' || start === end) {
      node._displayedValue = end;
      apply(end);
      return;
    }

    var duration = opts.duration || Math.min(700, Math.max(380, Math.abs(end - start) * 14));
    var startTime = null;
    node._displayedValue = start;
    apply(start);

    function step(now) {
      if (startTime === null) startTime = now;
      var progress = Math.min(1, (now - startTime) / duration);
      // Soft ease-out: fast arrival, gentle settle, no overshoot on figures.
      var eased = 1 - Math.pow(1 - progress, 4);
      var value = start + (end - start) * eased;
      node._displayedValue = value;
      apply(value);
      if (progress < 1) {
        node._tweenFrame = window.requestAnimationFrame(step);
      } else {
        node._tweenFrame = null;
        node._displayedValue = end;
        apply(end);
      }
    }
    node._tweenFrame = window.requestAnimationFrame(step);
  }

  /* ---------------- Formatting Helpers ---------------- */

  function formatEnglishTerm(term) {
    var str = typeof term === 'string' ? term.trim() : '';
    if (!str) {
      return '';
    }
    if (api && typeof api.formatTerm === 'function') {
      return api.formatTerm(str);
    }
    return str.replace(/\b[a-z]/g, function (ch) {
      return ch.toUpperCase();
    });
  }

  function translateMuscleLabel(term) {
    if (!term) {
      return '';
    }
    if (api && typeof api.translateMuscle === 'function') {
      return api.translateMuscle(term);
    }
    return formatEnglishTerm(term);
  }

  function translateEquipmentLabel(term) {
    if (!term) {
      return '';
    }
    if (api && typeof api.translateEquipment === 'function') {
      return api.translateEquipment(term);
    }
    return formatEnglishTerm(term);
  }

  function formatExerciseCountAr(count) {
    var n = Number(count) || 0;
    if (n === 0) return 'لا تمارين';
    if (n === 1) return 'تمرين واحد';
    if (n === 2) return 'تمرينان';
    if (n >= 3 && n <= 10) return n + ' تمارين';
    return n + ' تمريناً';
  }

  function formatBasicExerciseCountAr(count) {
    var n = Number(count) || 0;
    if (n >= 3 && n <= 10) return n + ' تمارين أساسية';
    return formatExerciseCountAr(n) + ' أساسياً';
  }

  function formatSetCountAr(count) {
    var n = Number(count) || 0;
    if (n === 0) return '0 مجموعات';
    if (n === 1) return 'مجموعة واحدة';
    if (n === 2) return 'مجموعتان';
    if (n >= 3 && n <= 10) return n + ' مجموعات';
    return n + ' مجموعة';
  }

  function getGroupById(groupId) {
    for (var i = 0; i < state.groups.length; i += 1) {
      if (state.groups[i].id === groupId) {
        return state.groups[i];
      }
    }
    return state.groups[0] || null;
  }

  function getDayById(dayId) {
    for (var i = 0; i < state.days.length; i += 1) {
      if (state.days[i].id === dayId) {
        return state.days[i];
      }
    }
    return state.days[0] || null;
  }

  function normalizeExerciseObject(item) {
    if (!item || typeof item !== 'object') {
      return null;
    }
    var id = item.id || item.exerciseId || '';
    return {
      id: String(id),
      name: typeof item.name === 'string' && item.name.trim() ? item.name.trim() : 'Exercise',
      gifUrl: typeof item.gifUrl === 'string' ? item.gifUrl.trim() : '',
      targetMuscles: Array.isArray(item.targetMuscles) ? item.targetMuscles : [],
      bodyParts: Array.isArray(item.bodyParts) ? item.bodyParts : [],
      equipments: Array.isArray(item.equipments) ? item.equipments : [],
      secondaryMuscles: Array.isArray(item.secondaryMuscles) ? item.secondaryMuscles : [],
      instructions: Array.isArray(item.instructions) ? item.instructions : [],
      descriptionAr: typeof item.descriptionAr === 'string' && item.descriptionAr.trim()
        ? item.descriptionAr.trim()
        : (api && typeof api.getExerciseDescription === 'function' ? api.getExerciseDescription(String(id)) : '')
    };
  }

  function buildGifFallback(compact) {
    return el('div', { className: 'gif-fallback' }, [
      svgIcon('dumbbell', compact ? 22 : 30),
      compact ? null : el('span', { text: 'تعذر تحميل الصورة' })
    ]);
  }

  function populateGifContainer(container, gifUrl, altText, compact) {
    clearNode(container);
    if (!gifUrl) {
      container.appendChild(buildGifFallback(compact));
      return;
    }

    var img = el('img', {
      src: gifUrl,
      alt: altText ? 'عرض متحرك لتمرين ' + altText : 'عرض متحرك للتمرين',
      loading: 'lazy',
      decoding: 'async'
    });

    img.addEventListener('error', function () {
      clearNode(container);
      container.appendChild(buildGifFallback(compact));
    });

    container.appendChild(img);
  }

  function getScheduledDaysLabel(exerciseId) {
    if (!planner || !exerciseId || typeof planner.getExerciseDays !== 'function') {
      return { count: 0, text: '' };
    }
    var dayIds = planner.getExerciseDays(exerciseId) || [];
    if (dayIds.length === 0) {
      return { count: 0, text: '' };
    }
    var labels = [];
    for (var i = 0; i < dayIds.length; i += 1) {
      var d = getDayById(dayIds[i]);
      if (d) {
        labels.push(d.shortAr || d.labelAr);
      }
    }
    if (labels.length <= 2) {
      return { count: dayIds.length, text: labels.join('، ') };
    }
    return { count: dayIds.length, text: labels.length + ' أيام' };
  }

  /* ---------------- Toast ---------------- */

  function showToast(message, isNeutral) {
    if (!dom.toastRegion || !message) {
      return;
    }
    var toast = el('div', {
      className: isNeutral ? 'toast is-neutral' : 'toast',
      role: 'status'
    }, [
      svgIcon(isNeutral ? 'calendar' : 'check', 16),
      el('span', { text: message })
    ]);

    dom.toastRegion.appendChild(toast);

    while (dom.toastRegion.children.length > 3) {
      dom.toastRegion.removeChild(dom.toastRegion.firstChild);
    }

    window.setTimeout(function () {
      toast.classList.add('is-leaving');
      window.setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 180);
    }, 2800);
  }

  /* ---------------- Navigation & View Switching ---------------- */

  function setView(viewName) {
    if (viewName !== 'explore' && viewName !== 'planner') {
      return;
    }
    state.activeView = viewName;
    state.confirmClearDay = false;

    var isExplore = viewName === 'explore';
    dom.viewExplore.hidden = !isExplore;
    dom.viewPlanner.hidden = isExplore;

    var navButtons = [
      { btn: dom.navDesktopExplore, active: isExplore },
      { btn: dom.navDesktopPlanner, active: !isExplore },
      { btn: dom.navMobileExplore, active: isExplore },
      { btn: dom.navMobilePlanner, active: !isExplore }
    ];

    for (var i = 0; i < navButtons.length; i += 1) {
      var item = navButtons[i];
      if (!item.btn) continue;
      item.btn.classList.toggle('is-active', item.active);
      if (item.active) {
        item.btn.setAttribute('aria-current', 'page');
      } else {
        item.btn.removeAttribute('aria-current');
      }
    }

    if (!isExplore) {
      renderPlanner();
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function updateWeekCountBadges() {
    var total = 0;
    if (planner && typeof planner.getStats === 'function') {
      total = planner.getStats().totalExercises || 0;
    }
    var badges = [dom.desktopWeekCount, dom.mobileWeekCount];
    for (var i = 0; i < badges.length; i += 1) {
      if (!badges[i]) continue;
      badges[i].textContent = String(total);
      badges[i].classList.toggle('has-items', total > 0);
    }
  }

  /* ---------------- Explore View ---------------- */


  var MONTH_NAMES_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var PR_STORAGE_KEY = 'gym_personal_records_v1';

  function daySplitLabel(dayId) {
    if (!planner || typeof planner.getDay !== 'function') return '';
    var entries = planner.getDay(dayId);
    var seen = {};
    var labels = [];
    for (var i = 0; i < entries.length && labels.length < 2; i += 1) {
      var targets = entries[i].targetMuscles || [];
      for (var j = 0; j < targets.length && labels.length < 2; j += 1) {
        var label = translateMuscleLabel(targets[j]);
        if (label && !seen[label]) {
          seen[label] = true;
          labels.push(label);
        }
      }
    }
    return labels.join(' + ');
  }

  function parsePlannedReps(value) {
    var text = String(value == null ? '' : value).trim().toLowerCase();
    if (!text || /(?:s|sec|ثانية|ثواني)$/.test(text)) return 0;
    var range = text.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$/);
    if (range) return (Number(range[1]) + Number(range[2])) / 2;
    var single = text.match(/^(\d+(?:\.\d+)?)/);
    return single ? Number(single[1]) : 0;
  }

  function calculateWeeklyReps() {
    var total = 0;
    if (!planner || typeof planner.getDay !== 'function') return 0;
    for (var d = 0; d < state.days.length; d += 1) {
      var entries = planner.getDay(state.days[d].id);
      for (var i = 0; i < entries.length; i += 1) {
        total += (Number(entries[i].sets) || 0) * parsePlannedReps(entries[i].reps);
      }
    }
    return Math.round(total);
  }

  function loadPersonalRecords() {
    var records = { bench: '', deadlift: '', squat: '' };
    try {
      var raw = window.localStorage && window.localStorage.getItem(PR_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object') {
        ['bench', 'deadlift', 'squat'].forEach(function (key) {
          var value = Number(parsed[key]);
          if (Number.isFinite(value) && value > 0) records[key] = String(value);
        });
      }
    } catch (err) {
      // Personal records are optional; keep blank fields if storage is blocked.
    }
    return records;
  }

  function renderPersonalRecords() {
    if (!dom.prInputs) return;
    var records = loadPersonalRecords();
    for (var i = 0; i < dom.prInputs.length; i += 1) {
      var input = dom.prInputs[i];
      var key = input.dataset.pr;
      if (document.activeElement === input) continue;
      var value = Number(records[key]) || 0;
      if (value > 0 && !input._prCounted) {
        // Count up once on first show; after that the field is the user's.
        input._prCounted = true;
        (function (field) {
          tweenNumber(field, value, {
            from: 0,
            apply: function (current) {
              field.value = String(Math.round(current * 2) / 2);
            }
          });
        })(input);
      } else {
        if (input._tweenFrame) {
          window.cancelAnimationFrame(input._tweenFrame);
          input._tweenFrame = null;
        }
        input._displayedValue = value;
        input.value = records[key] || '';
      }
    }
  }

  function savePersonalRecord(key, rawValue) {
    var records = loadPersonalRecords();
    var value = Number(rawValue);
    if (Number.isFinite(value) && value > 0) {
      records[key] = String(Math.min(500, Math.round(value * 2) / 2));
    } else {
      records[key] = '';
    }
    try {
      if (window.localStorage) {
        window.localStorage.setItem(PR_STORAGE_KEY, JSON.stringify(records));
      }
    } catch (err) {
      // Keep the typed value visible for this session if storage is blocked.
    }
    return records[key];
  }

  function renderWeekProgress() {
    if (!planner) return;
    var stats = planner.getStats();
    var perDay = stats.perDay || {};
    var today = getDayById(state.todayDayId);
    var todayInfo = perDay[state.todayDayId] || { count: 0 };

    if (dom.statActiveValue) {
      tweenNumber(dom.statActiveValue, stats.activeDays || 0);
    }
    if (dom.statTodayRing) {
      if (todayInfo.count > 0) {
        tweenNumber(dom.statTodayRing, todayInfo.count);
      } else {
        if (dom.statTodayRing._tweenFrame) {
          window.cancelAnimationFrame(dom.statTodayRing._tweenFrame);
          dom.statTodayRing._tweenFrame = null;
        }
        dom.statTodayRing._displayedValue = 0;
        dom.statTodayRing.textContent = '–';
      }
      dom.statTodayRing.classList.toggle('is-rest', todayInfo.count === 0);
    }
    if (dom.statTodayTitle) {
      dom.statTodayTitle.textContent = todayInfo.count > 0
        ? (daySplitLabel(state.todayDayId) || 'تمرين اليوم')
        : 'يوم راحة';
    }
    if (dom.statTodaySub) {
      dom.statTodaySub.textContent = (today ? today.labelAr : '') +
        (todayInfo.count > 0 ? ' · ' + formatExerciseCountAr(todayInfo.count) : '');
    }

    if (dom.weeklyRepsValue) {
      tweenNumber(dom.weeklyRepsValue, calculateWeeklyReps());
    }
    if (dom.weeklyRepsSummary) {
      dom.weeklyRepsSummary.textContent = stats.totalExercises > 0
        ? formatExerciseCountAr(stats.totalExercises) + ' · ' + formatSetCountAr(stats.totalSets) + ' هذا الأسبوع'
        : 'أضف تمارين إلى جدولك لحساب التكرارات';
    }

    // Current-month activity square. Scheduled weekdays light up; today is ringed.
    if (dom.activityGrid) {
      clearNode(dom.activityGrid);
      var now = new Date();
      var year = now.getFullYear();
      var month = now.getMonth();
      var firstDow = new Date(year, month, 1).getDay();
      var daysInMonth = new Date(year, month + 1, 0).getDate();
      var scheduledDow = {};
      for (var d = 0; d < state.days.length; d += 1) {
        if ((perDay[state.days[d].id] || { count: 0 }).count > 0) {
          scheduledDow[d] = true;
        }
      }
      if (dom.activityMonthLabel) {
        dom.activityMonthLabel.textContent = MONTH_NAMES_AR[month] + ' ' + year;
      }
      // Lit dots fill in sequence only when the pattern actually changes,
      // so routine re-renders stay still.
      var dotSignature = year + '-' + month + '-' +
        Object.keys(scheduledDow).sort().join(',');
      var animateDots = dom.activityGrid._dotSignature !== dotSignature &&
        !prefersReducedMotion();
      dom.activityGrid._dotSignature = dotSignature;
      var litIndex = 0;
      for (var blank = 0; blank < firstDow; blank += 1) {
        dom.activityGrid.appendChild(el('span', { className: 'activity-dot is-blank' }));
      }
      for (var day = 1; day <= daysInMonth; day += 1) {
        var dow = new Date(year, month, day).getDay();
        var dot = el('span', {
          className: 'activity-dot' + (scheduledDow[dow] ? ' is-on' : '') + (day === now.getDate() ? ' is-today' : ''),
          title: day + ' ' + MONTH_NAMES_AR[month]
        });
        if (animateDots && scheduledDow[dow]) {
          dot.classList.add('dot-fill');
          dot.style.animationDelay = Math.min(litIndex, 24) * 22 + 'ms';
          litIndex += 1;
        }
        dom.activityGrid.appendChild(dot);
      }
      if (dom.activitySummary) {
        var scheduledLabels = [];
        for (var sd = 0; sd < state.days.length; sd += 1) {
          if (scheduledDow[sd]) scheduledLabels.push(state.days[sd].labelAr);
        }
        dom.activitySummary.textContent = scheduledLabels.length
          ? scheduledLabels.join(' · ') + (scheduledLabels.length === 1 ? ' يوم التدريب' : ' أيام التدريب')
          : 'أضف أيام تدريبك لتظهر هنا';
      }
    }

    if (dom.activityNext) {
      clearNode(dom.activityNext);
      var todayIdx = 0;
      for (var t = 0; t < state.days.length; t += 1) {
        if (state.days[t].id === state.todayDayId) todayIdx = t;
      }
      var next = null;
      for (var k = 1; k <= 7; k += 1) {
        var cand = state.days[(todayIdx + k) % 7];
        if ((perDay[cand.id] || { count: 0 }).count > 0) {
          next = { day: cand, inDays: k };
          break;
        }
      }
      if (next) {
        dom.activityNext.appendChild(el('span', { className: 'stat-ring is-dim', text: String((perDay[next.day.id] || {}).count || 0) }));
        dom.activityNext.appendChild(el('span', { className: 'stat-card-text' }, [
          el('span', { className: 'stat-card-title', text: daySplitLabel(next.day.id) || 'التمرين القادم' }),
          el('span', {
            className: 'stat-card-sub',
            text: next.day.labelAr + (next.inDays === 1 ? ' · غداً' : ' · بعد ' + next.inDays + ' أيام')
          })
        ]));
      } else {
        dom.activityNext.appendChild(el('span', {
          className: 'activity-empty',
          text: 'جدولك فارغ — أضف تمارين لأيامك من الأسفل'
        }));
      }
    }

    renderPersonalRecords();
  }

  function setMode(mode) {
    if (state.mode === mode) return;
    state.mode = mode;
    var isHome = mode === 'home';
    if (dom.modeGymBtn) {
      dom.modeGymBtn.classList.toggle('is-active', !isHome);
      dom.modeGymBtn.setAttribute('aria-selected', isHome ? 'false' : 'true');
    }
    if (dom.modeHomeBtn) {
      dom.modeHomeBtn.classList.toggle('is-active', isHome);
      dom.modeHomeBtn.setAttribute('aria-selected', isHome ? 'true' : 'false');
    }
    if (dom.modeToggleThumb) {
      dom.modeToggleThumb.classList.toggle('is-home', isHome);
    }
    if (dom.exploreSubtitle) {
      dom.exploreSubtitle.textContent = isHome
        ? 'تمارين بيتية أساسية بوزن الجسم، بدون معدات أو حركات معقدة.'
        : 'تمارين أساسية سهلة ومختارة بعناية، بدون القائمة الطويلة والتمارين المعقدة.';
    }
    window.clearTimeout(searchDebounceTimer);
    if (dom.searchInput) dom.searchInput.value = '';
    if (dom.searchClearBtn) dom.searchClearBtn.hidden = true;
    state.searchQuery = '';
    state.isSearchMode = false;
    closeCategorySheet();
    renderExploreVisibility();
    loadCategoryCounts();
  }

  var EQUIPMENT_FILTERS = [
    { id: '', labelAr: 'الكل' },
    { id: 'barbell', labelAr: 'بار حديد' },
    { id: 'dumbbell', labelAr: 'دمبل' },
    { id: 'cable', labelAr: 'كيبل' },
    { id: 'machine', labelAr: 'جهاز' },
    { id: 'bodyweight', labelAr: 'وزن الجسم' }
  ];
  var sheetFetchController = null;
  var displayedCategoryCounts = {};
  var displayedCategoryTotal = null;

  function renderCategoryGrid() {
    if (!dom.categoryGrid) return;
    clearNode(dom.categoryGrid);
    var totalAll = 0;
    var hasCounts = false;
    for (var i = 0; i < state.groups.length; i += 1) {
      var group = state.groups[i];
      var count = state.categoryCounts[group.id];
      if (typeof count === 'number') { totalAll += count; hasCounts = true; }
      var categorySubtitles = {
        chest: 'دفع وبناء الصدر',
        back: 'سحب وتقوية الظهر',
        legs: 'قوة وثبات',
        shoulders: 'دفع ورفع جانبي',
        arms: 'بايسبس وترايسبس',
        abs: 'ثبات وتحكم'
      };
      var countNode = el('span', {
        className: 'category-count tabular-nums',
        text: typeof displayedCategoryCounts[group.id] === 'number'
          ? String(displayedCategoryCounts[group.id])
          : '–'
      });
      var card = el('button', {
        type: 'button',
        className: 'category-card card-enter' + (i === 0 ? ' is-inverted' : ''),
        dataset: { groupId: group.id },
        'aria-label': group.labelAr + (typeof count === 'number' ? ' — ' + formatExerciseCountAr(count) : ''),
        onClick: (function (gid) {
          return function (ev) { openCategorySheet(gid, ev.currentTarget); };
        })(group.id)
      }, [
        el('span', { className: 'category-card-top' }, [
          countNode,
          el('span', { className: 'category-arrow', 'aria-hidden': 'true', text: '›' })
        ]),
        el('span', { className: 'category-card-text' }, [
          el('span', { className: 'category-name', text: group.labelAr }),
          el('span', {
            className: 'category-sub',
            text: categorySubtitles[group.id] || 'تمارين أساسية سهلة'
          })
        ])
      ]);
      card.style.animationDelay = Math.min(i, 5) * 60 + 'ms';
      dom.categoryGrid.appendChild(card);
      if (typeof count === 'number') {
        // Tween from whatever this card showed last (0 first time, the
        // other mode's count after a gym/home switch) in sync with total.
        tweenNumber(countNode, count, {
          from: typeof displayedCategoryCounts[group.id] === 'number'
            ? displayedCategoryCounts[group.id]
            : 0
        });
        displayedCategoryCounts[group.id] = count;
      }
    }
    if (dom.categoryTotal) {
      if (hasCounts) {
        tweenNumber(dom.categoryTotal, totalAll, {
          from: displayedCategoryTotal === null ? 0 : displayedCategoryTotal,
          format: function (value) {
            return formatBasicExerciseCountAr(Math.round(value));
          }
        });
        displayedCategoryTotal = totalAll;
      } else {
        dom.categoryTotal.textContent = '';
      }
    }
  }

  function loadCategoryCounts() {
    renderCategoryGrid();
    if (!api || typeof api.fetchGroupCounts !== 'function') return;
    var mode = state.mode;
    api.fetchGroupCounts(mode).then(function (counts) {
      if (state.mode !== mode) return;
      state.categoryCounts = counts || {};
      renderCategoryGrid();
    }).catch(function () { /* counts are decorative; keep dashes */ });
  }

  function renderExploreVisibility() {
    var searching = state.isSearchMode;
    if (dom.categoryGrid) dom.categoryGrid.hidden = searching;
    if (dom.categoryHead) dom.categoryHead.hidden = searching;
    if (dom.exploreStatus) dom.exploreStatus.hidden = !searching;
    if (dom.exerciseGrid) dom.exerciseGrid.hidden = !searching && !state.loading && !state.error;
    if (!searching && dom.exploreState) dom.exploreState.hidden = true;
  }

  function renderSheetFilters() {
    if (!dom.sheetFilters) return;
    clearNode(dom.sheetFilters);
    dom.sheetFilters.hidden = state.mode === 'home';
    if (state.mode === 'home') return;
    for (var i = 0; i < EQUIPMENT_FILTERS.length; i += 1) {
      var f = EQUIPMENT_FILTERS[i];
      var isActive = state.sheet.equipment === f.id;
      dom.sheetFilters.appendChild(el('button', {
        type: 'button',
        className: 'sheet-filter-chip' + (isActive ? ' is-active' : ''),
        role: 'tab',
        'aria-selected': isActive ? 'true' : 'false',
        text: f.labelAr,
        onClick: (function (fid) {
          return function () {
            if (state.sheet.equipment === fid) return;
            state.sheet.equipment = fid;
            renderSheetFilters();
            loadSheetPage(true);
          };
        })(f.id)
      }));
    }
  }

  function buildSheetRow(exercise, index) {
    var sched = getScheduledDaysLabel(exercise.id);
    var stage = el('div', { className: 'sheet-row-stage' });
    populateGifContainer(stage, exercise.gifUrl, exercise.name, true);
    var sub = exercise.equipments.length
      ? translateEquipmentLabel(exercise.equipments[0])
      : '';
    if (sched.count > 0) {
      sub = (sub ? sub + ' · ' : '') + 'في جدولك · ' + sched.text;
    }
    var row = el('div', {
      className: 'sheet-row card-enter',
      dataset: { exerciseId: exercise.id }
    }, [
      el('button', {
        type: 'button',
        className: 'sheet-row-main',
        'aria-label': 'عرض تفاصيل تمرين ' + exercise.name,
        onClick: function () { openExerciseModal(exercise, false); }
      }, [
        stage,
        el('span', { className: 'sheet-row-text' }, [
          el('span', { className: 'sheet-row-name', dir: 'ltr', text: exercise.name }),
          el('span', { className: 'sheet-row-sub', text: sub })
        ])
      ]),
      el('button', {
        type: 'button',
        className: 'sheet-add-btn' + (sched.count > 0 ? ' is-scheduled' : ''),
        dataset: { role: 'sheet-add', scheduled: sched.count > 0 ? '1' : '0' },
        'aria-label': 'إضافة تمرين ' + exercise.name + ' إلى الجدول الأسبوعي',
        onClick: function (ev) {
          ev.stopPropagation();
          openExerciseModal(exercise, true);
        }
      }, svgIcon(sched.count > 0 ? 'check' : 'plus', 18))
    ]);
    row.style.animationDelay = Math.min(index, 11) * 40 + 'ms';
    return row;
  }

  function renderSheetState(message, isError) {
    if (!dom.sheetState) return;
    clearNode(dom.sheetState);
    if (!message) {
      dom.sheetState.hidden = true;
      return;
    }
    dom.sheetState.hidden = false;
    dom.sheetState.appendChild(el('p', {
      className: 'sheet-state-text' + (isError ? ' is-error' : ''),
      text: message
    }));
    if (isError) {
      dom.sheetState.appendChild(el('button', {
        type: 'button',
        className: 'btn btn-secondary',
        text: 'إعادة المحاولة',
        onClick: function () { loadSheetPage(state.sheet.offset === 0); }
      }));
    }
  }

  function updateSheetHeader() {
    var group = getGroupById(state.sheet.groupId);
    if (!group) return;
    if (dom.sheetTitle) dom.sheetTitle.textContent = group.labelAr;
    if (dom.sheetSubtitle) {
      var modeLabel = state.mode === 'home' ? 'البيت · بدون معدات' : 'النادي';
      if (state.sheet.total > 0) {
        tweenNumber(dom.sheetSubtitle, state.sheet.total, {
          format: function (value) {
            return formatBasicExerciseCountAr(Math.round(value)) + ' · ' + modeLabel;
          }
        });
      } else {
        if (dom.sheetSubtitle._tweenFrame) {
          window.cancelAnimationFrame(dom.sheetSubtitle._tweenFrame);
          dom.sheetSubtitle._tweenFrame = null;
        }
        dom.sheetSubtitle._displayedValue = 0;
        dom.sheetSubtitle.textContent = modeLabel;
      }
    }
  }

  function loadSheetPage(reset) {
    if (!api || typeof api.fetchGroupPage !== 'function') {
      renderSheetState('خدمة بيانات التمارين غير متاحة حالياً.', true);
      return;
    }
    if (sheetFetchController) sheetFetchController.abort();
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    sheetFetchController = controller;

    if (reset) {
      state.sheet.offset = 0;
      state.sheet.total = 0;
      state.sheet.hasMore = false;
      clearNode(dom.sheetList);
      renderSheetState('جارٍ تحميل التمارين...', false);
    }
    state.sheet.loading = true;
    if (dom.sheetMoreBtn) {
      dom.sheetMoreBtn.hidden = true;
      dom.sheetMoreBtn.disabled = true;
      dom.sheetMoreBtn.textContent = reset ? 'حمّل المزيد' : 'جارٍ التحميل...';
    }
    updateSheetHeader();

    api.fetchGroupPage(state.sheet.groupId, {
      mode: state.mode,
      equipment: state.sheet.equipment,
      limit: DEFAULT_LIMIT,
      offset: state.sheet.offset,
      signal: controller ? controller.signal : undefined
    }).then(function (page) {
      if (controller && controller !== sheetFetchController) return;
      sheetFetchController = null;
      state.sheet.loading = false;
      var items = (page.items || []).map(normalizeExerciseObject).filter(Boolean);
      state.sheet.total = page.total || 0;
      state.sheet.hasMore = Boolean(page.hasMore);
      state.sheet.offset += DEFAULT_LIMIT;
      renderSheetState(items.length === 0 && reset ? 'لا توجد تمارين مطابقة لهذا الفلتر.' : '', false);
      var frag = document.createDocumentFragment();
      for (var i = 0; i < items.length; i += 1) {
        frag.appendChild(buildSheetRow(items[i], i));
      }
      dom.sheetList.appendChild(frag);
      updateSheetHeader();
      if (dom.sheetMoreBtn) {
        dom.sheetMoreBtn.disabled = false;
        dom.sheetMoreBtn.textContent = 'حمّل المزيد';
        dom.sheetMoreBtn.hidden = !state.sheet.hasMore;
      }
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return;
      if (controller && controller !== sheetFetchController) return;
      sheetFetchController = null;
      state.sheet.loading = false;
      renderSheetState((err && err.userMessage) || 'تعذر تحميل التمارين. حاول مرة أخرى.', true);
      if (dom.sheetMoreBtn) {
        dom.sheetMoreBtn.disabled = false;
        dom.sheetMoreBtn.textContent = 'حمّل المزيد';
        dom.sheetMoreBtn.hidden = !state.sheet.hasMore;
      }
    });
  }

  /* Shared-element morph: the tapped category card grows into the sheet
     (same position, fill and radius, soft ease-out with a slight settle),
     and shrinks back into the card on close. Content fades in after the
     surface has mostly arrived, so text never ghosts mid-morph. */
  var sheetMorphTimer = null;

  function sheetFinalTransform(sheet) {
    // Desktop centres the sheet with left:50%, so rest needs -50% x.
    return window.innerWidth >= 720
      ? 'translate(' + (-sheet.offsetWidth / 2) + 'px, 0px) scale(1, 1)'
      : 'translate(0px, 0px) scale(1, 1)';
  }

  function sheetCardTransform(sheet, cardRect) {
    var width = sheet.offsetWidth || 1;
    var height = sheet.offsetHeight || 1;
    var finalTop = window.innerHeight - height;
    var dx = cardRect.left - sheet.offsetLeft;
    var dy = cardRect.top - finalTop;
    var sx = Math.max(0.05, cardRect.width / width);
    var sy = Math.max(0.05, cardRect.height / height);
    return 'translate(' + dx + 'px, ' + dy + 'px) scale(' + sx + ', ' + sy + ')';
  }

  function clearSheetMorphStyles() {
    if (!dom.categorySheet) return;
    dom.categorySheet.style.transform = '';
    dom.categorySheet.style.transformOrigin = '';
    dom.categorySheet.style.transition = '';
    dom.categorySheet.style.borderRadius = '';
    dom.categorySheet.style.backgroundColor = '';
    dom.categorySheet.classList.remove('is-morphing');
  }

  function openCategorySheet(groupId, sourceCard) {
    state.selectedGroupId = groupId;
    state.sheet.open = true;
    state.sheet.groupId = groupId;
    state.sheet.equipment = '';
    if (!dom.sheetWrap) return;
    window.clearTimeout(sheetMorphTimer);

    var cardRect = null;
    var cardFill = '';
    if (sourceCard && !prefersReducedMotion() && dom.categorySheet) {
      cardRect = sourceCard.getBoundingClientRect();
      if (cardRect.width < 10 || cardRect.height < 10) cardRect = null;
      if (cardRect && window.getComputedStyle) {
        cardFill = window.getComputedStyle(sourceCard).backgroundColor || '';
      }
    }

    dom.sheetWrap.hidden = false;
    document.body.classList.add('modal-open');
    renderSheetFilters();
    updateSheetHeader();
    loadSheetPage(true);

    if (cardRect) {
      var sheet = dom.categorySheet;
      sheet.classList.add('is-morphing');
      // Wait a frame so the first rows are in and the sheet has its real
      // height before measuring; it sits below the fold until then.
      window.requestAnimationFrame(function () {
        if (!state.sheet.open) return;
        sheet.style.transition = 'none';
        sheet.style.transformOrigin = '0 0';
        sheet.style.transform = sheetCardTransform(sheet, cardRect);
        sheet.style.borderRadius = '24px';
        if (cardFill) sheet.style.backgroundColor = cardFill;
        // Force reflow so the morph start state is committed.
        void sheet.offsetHeight;
        sheet.style.transition =
          'transform 0.58s cubic-bezier(0.22, 1.08, 0.36, 1), ' +
          'border-radius 0.58s cubic-bezier(0.22, 1, 0.36, 1), ' +
          'background-color 0.45s ease';
        dom.sheetWrap.classList.add('is-open');
        sheet.style.transform = sheetFinalTransform(sheet);
        sheet.style.borderRadius = '28px 28px 0 0';
        sheet.style.backgroundColor = '';
        sheetMorphTimer = window.setTimeout(function () {
          if (state.sheet.open) clearSheetMorphStyles();
        }, 640);
      });
    } else {
      clearSheetMorphStyles();
      // Next frame so the slide-up transition runs
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          if (state.sheet.open) dom.sheetWrap.classList.add('is-open');
        });
      });
    }
    if (dom.categorySheet) dom.categorySheet.focus();
  }

  function closeCategorySheet() {
    if (!state.sheet.open) return;
    state.sheet.open = false;
    if (sheetFetchController) {
      sheetFetchController.abort();
      sheetFetchController = null;
    }
    if (!dom.sheetWrap) return;
    window.clearTimeout(sheetMorphTimer);
    document.body.classList.remove('modal-open');

    var sheet = dom.categorySheet;
    var card = null;
    if (sheet && dom.categoryGrid && !prefersReducedMotion()) {
      card = dom.categoryGrid.querySelector(
        '[data-group-id="' + state.sheet.groupId + '"]'
      );
    }
    var cardRect = card ? card.getBoundingClientRect() : null;
    var canMorphBack = Boolean(
      sheet && cardRect && cardRect.width >= 10 &&
      cardRect.bottom > 0 && cardRect.top < window.innerHeight
    );

    if (canMorphBack) {
      var cardFill = window.getComputedStyle
        ? window.getComputedStyle(card).backgroundColor
        : '';
      sheet.classList.add('is-morphing');
      sheet.style.transition = 'none';
      sheet.style.transformOrigin = '0 0';
      sheet.style.transform = sheetFinalTransform(sheet);
      void sheet.offsetHeight;
      sheet.style.transition =
        'transform 0.46s cubic-bezier(0.32, 0.72, 0.24, 1), ' +
        'border-radius 0.46s ease, background-color 0.4s ease';
      dom.sheetWrap.classList.remove('is-open');
      sheet.style.transform = sheetCardTransform(sheet, cardRect);
      sheet.style.borderRadius = '24px';
      if (cardFill) sheet.style.backgroundColor = cardFill;
      sheetMorphTimer = window.setTimeout(function () {
        if (!state.sheet.open) {
          dom.sheetWrap.hidden = true;
          clearSheetMorphStyles();
        }
      }, 480);
    } else {
      clearSheetMorphStyles();
      dom.sheetWrap.classList.remove('is-open');
      sheetMorphTimer = window.setTimeout(function () {
        if (!state.sheet.open) dom.sheetWrap.hidden = true;
      }, 450);
    }
  }

  function refreshSheetBadges() {
    if (!state.sheet.open || !dom.sheetList) return;
    var rows = dom.sheetList.querySelectorAll('.sheet-row');
    for (var i = 0; i < rows.length; i += 1) {
      var exId = rows[i].dataset.exerciseId;
      if (!exId) continue;
      var sched = getScheduledDaysLabel(exId);
      var addBtn = rows[i].querySelector('[data-role="sheet-add"]');
      if (addBtn) {
        var wasScheduled = addBtn.dataset.scheduled === '1';
        addBtn.dataset.scheduled = sched.count > 0 ? '1' : '0';
        addBtn.classList.toggle('is-scheduled', sched.count > 0);
        clearNode(addBtn);
        addBtn.appendChild(svgIcon(sched.count > 0 ? 'check' : 'plus', 18));
        if (sched.count > 0 && !wasScheduled) {
          addBtn.classList.remove('badge-pop');
          void addBtn.offsetWidth;
          addBtn.classList.add('badge-pop');
        }
      }
    }
  }

  function renderExploreStatus() {
    clearNode(dom.exploreStatus);

    if (state.loading) {
      var loadingText = state.isSearchMode
        ? 'جارٍ البحث عن التمارين...'
        : 'جارٍ تحميل التمارين...';
      dom.exploreStatus.appendChild(el('span', { className: 'status-summary', text: loadingText }));
      return;
    }

    if (state.error) {
      return;
    }

    if (state.isSearchMode) {
      var activeGroup = getGroupById(state.selectedGroupId);
      var summary = el('span', { className: 'status-summary' }, [
        el('span', { text: 'نتائج البحث عن' }),
        el('strong', { className: 'ltr-text', text: '"' + state.searchQuery + '"' }),
        el('span', { className: 'tabular-nums', text: '— ' + formatExerciseCountAr(state.exercises.length) })
      ]);
      dom.exploreStatus.appendChild(summary);

      if (activeGroup) {
        dom.exploreStatus.appendChild(
          el('button', {
            type: 'button',
            className: 'status-reset-btn',
            onClick: function () {
              exitSearchToGroup();
            }
          }, [
            el('span', { text: 'العودة إلى ' + activeGroup.labelAr })
          ])
        );
      }
      return;
    }

    var currentGroup = getGroupById(state.selectedGroupId);
    if (currentGroup) {
      dom.exploreStatus.appendChild(
        el('span', { className: 'status-summary' }, [
          el('strong', { text: currentGroup.labelAr + (state.mode === 'home' ? ' · في البيت' : '') }),
          el('span', { className: 'tabular-nums', text: '— ' + formatExerciseCountAr(state.exercises.length) })
        ])
      );
    }
  }

  function renderSkeletons() {
    clearNode(dom.exerciseGrid);
    dom.exerciseGrid.hidden = false;
    dom.exploreState.hidden = true;

    for (var i = 0; i < SKELETON_COUNT; i += 1) {
      var card = el('div', { className: 'skeleton-card', 'aria-hidden': 'true' }, [
        el('div', { className: 'skeleton-block skeleton-stage' }),
        el('div', { className: 'skeleton-block skeleton-line skeleton-line-lg' }),
        el('div', { className: 'skeleton-block skeleton-line skeleton-line-md' }),
        el('div', { className: 'skeleton-block skeleton-line skeleton-line-sm' })
      ]);
      dom.exerciseGrid.appendChild(card);
    }
  }

  function renderExploreState(kind, title, message, actions) {
    clearNode(dom.exerciseGrid);
    dom.exerciseGrid.hidden = true;
    clearNode(dom.exploreState);
    dom.exploreState.hidden = false;

    var iconWrap = el('div', {
      className: kind === 'error' ? 'state-icon is-error' : 'state-icon'
    }, svgIcon(kind === 'error' ? 'alert' : 'search', 22));

    dom.exploreState.appendChild(iconWrap);
    dom.exploreState.appendChild(el('h3', { className: 'state-title', text: title }));
    dom.exploreState.appendChild(el('p', { className: 'state-text', text: message }));

    if (actions && actions.length) {
      dom.exploreState.appendChild(el('div', { className: 'state-actions' }, actions));
    }
  }

  function buildExerciseCard(exercise) {
    var sched = getScheduledDaysLabel(exercise.id);
    var stage = el('div', { className: 'gif-stage' });
    populateGifContainer(stage, exercise.gifUrl, exercise.name, false);

    var tags = el('div', { className: 'card-tags' });
    if (exercise.equipments.length > 0) {
      tags.appendChild(el('span', {
        className: 'tag tag-equipment',
        text: translateEquipmentLabel(exercise.equipments[0])
      }));
    }

    var secList = exercise.secondaryMuscles || [];
    var visibleSec = secList.slice(0, MAX_VISIBLE_SECONDARY);
    for (var s = 0; s < visibleSec.length; s += 1) {
      tags.appendChild(el('span', {
        className: 'tag tag-muted',
        text: translateMuscleLabel(visibleSec[s])
      }));
    }
    if (secList.length > MAX_VISIBLE_SECONDARY) {
      tags.appendChild(el('span', {
        className: 'tag tag-overflow',
        text: '+' + (secList.length - MAX_VISIBLE_SECONDARY)
      }));
    }

    var mainBtn = el('button', {
      type: 'button',
      className: 'exercise-card-main',
      'aria-label': 'عرض تفاصيل تمرين ' + exercise.name,
      onClick: function () {
        openExerciseModal(exercise, false);
      }
    }, [
      stage,
      el('div', { className: 'card-body' }, [
        el('div', { className: 'card-title-row' }, [
          el('h3', { className: 'card-name', dir: 'ltr', text: exercise.name })
        ]),
        tags
      ])
    ]);

    var footerStatus = sched.count > 0
      ? el('span', {
          className: 'scheduled-badge',
          dataset: { role: 'card-sched' }
        }, [
          svgIcon('check', 13),
          el('span', { text: 'في جدولك · ' + sched.text })
        ])
      : el('span', {
          className: 'card-hint',
          dataset: { role: 'card-sched' },
          text: 'اضغط للتفاصيل'
        });

    var quickAddBtn = el('button', {
      type: 'button',
      className: sched.count > 0 ? 'quick-add-btn is-scheduled' : 'quick-add-btn',
      'aria-label': 'إضافة تمرين ' + exercise.name + ' إلى الجدول الأسبوعي',
      title: 'أضف إلى أسبوعي',
      dataset: { role: 'quick-add', scheduled: sched.count > 0 ? '1' : '0' },
      onClick: function (ev) {
        ev.stopPropagation();
        openExerciseModal(exercise, true);
      }
    }, svgIcon(sched.count > 0 ? 'check' : 'plus', 18));

    return el('article', {
      className: 'exercise-card',
      dataset: { exerciseId: exercise.id }
    }, [
      mainBtn,
      el('div', { className: 'card-footer' }, [
        footerStatus,
        quickAddBtn
      ])
    ]);
  }

  function renderExerciseGrid() {
    renderExploreStatus();

    if (state.loading) {
      renderSkeletons();
      return;
    }

    if (state.error) {
      var retryBtn = el('button', {
        type: 'button',
        className: 'btn btn-primary',
        onClick: function () {
          if (state.isSearchMode) {
            runSearch(state.searchQuery);
          } else {
            loadGroup(state.selectedGroupId);
          }
        }
      }, [svgIcon('refresh', 16), el('span', { text: 'إعادة المحاولة' })]);

      renderExploreState('error', 'تعذر تحميل التمارين', state.error, [retryBtn]);
      return;
    }

    if (!state.exercises.length) {
      if (state.isSearchMode) {
        var group = getGroupById(state.selectedGroupId);
        var actions = [];
        if (group) {
          actions.push(el('button', {
            type: 'button',
            className: 'btn btn-secondary',
            text: 'العودة إلى المجموعات',
            onClick: function () {
              exitSearchToGroup();
            }
          }));
        }
        renderExploreState(
          'empty',
          'لا توجد نتائج مطابقة',
          'البحث يشمل التمارين الأساسية المختارة فقط. جرّب كلمة أقصر بالإنجليزية مثل press أو row أو squat.',
          actions
        );
      } else {
        renderExploreState(
          'empty',
          'لا توجد تمارين متاحة',
          'لم يتم العثور على تمارين لهذه المجموعة حالياً.',
          []
        );
      }
      return;
    }

    clearNode(dom.exerciseGrid);
    dom.exploreState.hidden = true;
    dom.exerciseGrid.hidden = false;

    var frag = document.createDocumentFragment();
    for (var i = 0; i < state.exercises.length; i += 1) {
      var card = buildExerciseCard(state.exercises[i]);
      card.classList.add('card-enter');
      card.style.animationDelay = Math.min(i, 11) * 45 + 'ms';
      frag.appendChild(card);
    }
    dom.exerciseGrid.appendChild(frag);
  }

  function refreshExploreCardBadges() {
    var cards = dom.exerciseGrid.querySelectorAll('.exercise-card');
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var exId = card.dataset.exerciseId;
      if (!exId) continue;
      var sched = getScheduledDaysLabel(exId);
      var statusEl = card.querySelector('[data-role="card-sched"]');
      var addBtn = card.querySelector('[data-role="quick-add"]');

      if (statusEl && statusEl.parentNode) {
        var nextStatus = sched.count > 0
          ? el('span', {
              className: 'scheduled-badge',
              dataset: { role: 'card-sched' }
            }, [
              svgIcon('check', 13),
              el('span', { text: 'في جدولك · ' + sched.text })
            ])
          : el('span', {
              className: 'card-hint',
              dataset: { role: 'card-sched' },
              text: 'اضغط للتفاصيل'
            });
        statusEl.parentNode.replaceChild(nextStatus, statusEl);
      }

      if (addBtn) {
        var wasScheduledCard = addBtn.dataset.scheduled === '1';
        addBtn.dataset.scheduled = sched.count > 0 ? '1' : '0';
        addBtn.classList.toggle('is-scheduled', sched.count > 0);
        clearNode(addBtn);
        addBtn.appendChild(svgIcon(sched.count > 0 ? 'check' : 'plus', 18));
        if (sched.count > 0 && !wasScheduledCard) {
          addBtn.classList.remove('badge-pop');
          void addBtn.offsetWidth;
          addBtn.classList.add('badge-pop');
        }
      }
    }
  }

  function cancelActiveExploreFetch() {
    if (activeFetchController) {
      activeFetchController.abort();
      activeFetchController = null;
    }
  }

  function loadGroup(groupId) {
    openCategorySheet(groupId);
  }

  function runSearch(rawQuery) {
    var query = String(rawQuery || '').trim();
    if (!query) {
      exitSearchToGroup();
      return;
    }

    if (!api || typeof api.searchByName !== 'function') {
      state.loading = false;
      state.error = 'خدمة البحث غير متاحة حالياً.';
      renderExerciseGrid();
      return;
    }

    cancelActiveExploreFetch();
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    activeFetchController = controller;

    state.isSearchMode = true;
    state.searchQuery = query;
    state.loading = true;
    state.error = null;
    renderExploreVisibility();
    renderExerciseGrid();

    api.searchByName(query, {
      signal: controller ? controller.signal : undefined,
      limit: DEFAULT_LIMIT,
      mode: state.mode
    })
      .then(function (results) {
        if (controller && controller !== activeFetchController) return;
        activeFetchController = null;
        state.exercises = (Array.isArray(results) ? results : [])
          .map(normalizeExerciseObject)
          .filter(Boolean);
        state.loading = false;
        state.error = null;
        renderExerciseGrid();
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') return;
        if (controller && controller !== activeFetchController) return;
        activeFetchController = null;
        state.loading = false;
        state.exercises = [];
        state.error = (err && err.userMessage) || 'تعذر تنفيذ البحث حالياً. تأكد من الاتصال وحاول مجدداً.';
        renderExerciseGrid();
      });
  }

  function selectMuscleGroup(groupId) {
    window.clearTimeout(searchDebounceTimer);
    if (dom.searchInput.value) {
      dom.searchInput.value = '';
    }
    dom.searchClearBtn.hidden = true;
    state.searchQuery = '';
    state.isSearchMode = false;
    renderExploreVisibility();
    openCategorySheet(groupId);
  }

  function exitSearchToGroup() {
    window.clearTimeout(searchDebounceTimer);
    dom.searchInput.value = '';
    dom.searchClearBtn.hidden = true;
    state.searchQuery = '';
    state.isSearchMode = false;
    state.loading = false;
    state.error = null;
    state.exercises = [];
    renderExploreVisibility();
  }

  /* ---------------- Planner View ---------------- */

  function updatePlannerSummaryAndCounts() {
    if (!planner) return;
    var stats = planner.getStats();
    updateWeekCountBadges();

    if (dom.summaryTotalExercises) {
      dom.summaryTotalExercises.textContent = String(stats.totalExercises || 0);
    }
    if (dom.summaryTotalSets) {
      dom.summaryTotalSets.textContent = String(stats.totalSets || 0);
    }
    if (dom.summaryActiveDays) {
      clearNode(dom.summaryActiveDays);
      dom.summaryActiveDays.appendChild(document.createTextNode(String(stats.activeDays || 0)));
      dom.summaryActiveDays.appendChild(el('span', { className: 'summary-denominator', text: ' / 7' }));
    }

    var dayStats = (stats.perDay && stats.perDay[state.selectedDayId]) || { count: 0, sets: 0 };
    if (dom.selectedDayStats) {
      dom.selectedDayStats.textContent =
        formatExerciseCountAr(dayStats.count) + ' · ' + formatSetCountAr(dayStats.sets);
    }

    var chips = dom.dayPicker ? dom.dayPicker.querySelectorAll('.day-chip') : [];
    for (var i = 0; i < chips.length; i += 1) {
      var chip = chips[i];
      var dId = chip.dataset.dayId;
      var info = (stats.perDay && stats.perDay[dId]) || { count: 0, sets: 0 };
      var meta = chip.querySelector('.day-chip-meta');
      if (meta) {
        clearNode(meta);
        if (info.count > 0) {
          meta.appendChild(el('span', { className: 'day-dot', 'aria-hidden': 'true' }));
          meta.appendChild(el('span', { className: 'day-chip-count', text: String(info.count) }));
        } else {
          meta.appendChild(el('span', { text: '—' }));
        }
      }
    }
  }

  function renderDayPicker() {
    clearNode(dom.dayPicker);
    var stats = planner ? planner.getStats() : { perDay: {} };

    for (var i = 0; i < state.days.length; i += 1) {
      var day = state.days[i];
      var isActive = day.id === state.selectedDayId;
      var isToday = day.id === state.todayDayId;
      var info = (stats.perDay && stats.perDay[day.id]) || { count: 0, sets: 0 };

      var meta = el('span', { className: 'day-chip-meta' });
      if (info.count > 0) {
        meta.appendChild(el('span', { className: 'day-dot', 'aria-hidden': 'true' }));
        meta.appendChild(el('span', { className: 'day-chip-count', text: String(info.count) }));
      } else {
        meta.appendChild(el('span', { text: '—' }));
      }

      var chip = el('button', {
        type: 'button',
        className: isActive ? 'day-chip is-active' : 'day-chip',
        role: 'tab',
        'aria-selected': isActive ? 'true' : 'false',
        'aria-label': day.labelAr + (isToday ? ' (اليوم)' : '') + ' — ' + formatExerciseCountAr(info.count),
        dataset: { dayId: day.id },
        onClick: (function (did) {
          return function () {
            state.selectedDayId = did;
            state.confirmClearDay = false;
            renderPlanner();
          };
        })(day.id)
      }, [
        el('span', { className: 'day-chip-name', text: day.labelAr }),
        meta,
        isToday ? el('span', { className: 'day-today-line', 'aria-hidden': 'true' }) : null
      ]);

      dom.dayPicker.appendChild(chip);
    }
  }

  function buildPlannerRow(entry, index, totalCount) {
    var exerciseObj = normalizeExerciseObject(entry);
    var thumb = el('button', {
      type: 'button',
      className: 'planner-thumb',
      'aria-label': 'عرض تفاصيل تمرين ' + entry.name,
      onClick: function () {
        openExerciseModal(exerciseObj, false);
      }
    });
    populateGifContainer(thumb, entry.gifUrl, entry.name, true);

    var metaRow = el('div', { className: 'planner-row-meta' });
    if (entry.equipments && entry.equipments.length > 0) {
      metaRow.appendChild(el('span', {
        className: 'tag tag-equipment',
        text: translateEquipmentLabel(entry.equipments[0])
      }));
    }
    if (entry.targetMuscles && entry.targetMuscles.length > 0) {
      metaRow.appendChild(el('span', {
        className: 'tag tag-muted',
        text: translateMuscleLabel(entry.targetMuscles[0])
      }));
    }

    var titleBtn = el('button', {
      type: 'button',
      className: 'planner-row-title-btn',
      dir: 'ltr',
      text: entry.name,
      onClick: function () {
        openExerciseModal(exerciseObj, false);
      }
    });

    /* Sets Stepper */
    var setsInput = el('input', {
      type: 'number',
      className: 'stepper-input tabular-nums',
      min: '1',
      max: '99',
      value: String(entry.sets),
      inputmode: 'numeric',
      'aria-label': 'عدد المجموعات لتمرين ' + entry.name
    });

    function commitSets(nextVal, keepDom) {
      var parsed = parseInt(nextVal, 10);
      if (isNaN(parsed) || parsed < 1) parsed = 1;
      if (parsed > 99) parsed = 99;
      setsInput.value = String(parsed);
      if (keepDom) {
        suppressDayListRerender = true;
      }
      planner.updateEntry(state.selectedDayId, entry.entryId, { sets: parsed });
      suppressDayListRerender = false;
    }

    var decBtn = el('button', {
      type: 'button',
      className: 'stepper-btn',
      'aria-label': 'إنقاص المجموعات',
      onClick: function () {
        commitSets((parseInt(setsInput.value, 10) || entry.sets) - 1, true);
      }
    }, svgIcon('minus', 15));

    var incBtn = el('button', {
      type: 'button',
      className: 'stepper-btn',
      'aria-label': 'زيادة المجموعات',
      onClick: function () {
        commitSets((parseInt(setsInput.value, 10) || entry.sets) + 1, true);
      }
    }, svgIcon('plus', 15));

    setsInput.addEventListener('change', function () {
      commitSets(setsInput.value, true);
    });

    /* Reps Input */
    var repsInput = el('input', {
      type: 'text',
      className: 'text-input reps-inline-input tabular-nums',
      dir: 'ltr',
      maxlength: '24',
      value: String(entry.reps || '10'),
      placeholder: '10',
      'aria-label': 'عدد التكرارات لتمرين ' + entry.name
    });

    repsInput.addEventListener('change', function () {
      var clean = repsInput.value.trim() || '10';
      repsInput.value = clean;
      suppressDayListRerender = true;
      planner.updateEntry(state.selectedDayId, entry.entryId, { reps: clean });
      suppressDayListRerender = false;
    });

    /* Move to Another Day Select */
    var moveSelect = el('select', {
      className: 'select-input move-select',
      'aria-label': 'نقل تمرين ' + entry.name + ' إلى يوم آخر'
    });
    moveSelect.appendChild(el('option', { value: '', text: 'نقل إلى...' }));
    for (var d = 0; d < state.days.length; d += 1) {
      var targetDay = state.days[d];
      if (targetDay.id === state.selectedDayId) continue;
      moveSelect.appendChild(el('option', { value: targetDay.id, text: targetDay.labelAr }));
    }
    moveSelect.addEventListener('change', function () {
      var toDayId = moveSelect.value;
      if (!toDayId) return;
      var toDay = getDayById(toDayId);
      if (planner.moveEntry(state.selectedDayId, toDayId, entry.entryId)) {
        showToast('تم نقل التمرين إلى ' + (toDay ? toDay.labelAr : ''), true);
      }
    });

    var moveUpBtn = el('button', {
      type: 'button',
      className: 'icon-btn row-icon-btn',
      'aria-label': 'تحريك للأعلى',
      title: 'تحريك للأعلى',
      disabled: index === 0,
      onClick: function () {
        planner.reorderEntry(state.selectedDayId, entry.entryId, -1);
      }
    }, svgIcon('arrowUp', 16));

    var moveDownBtn = el('button', {
      type: 'button',
      className: 'icon-btn row-icon-btn',
      'aria-label': 'تحريك للأسفل',
      title: 'تحريك للأسفل',
      disabled: index === totalCount - 1,
      onClick: function () {
        planner.reorderEntry(state.selectedDayId, entry.entryId, 1);
      }
    }, svgIcon('arrowDown', 16));

    var removeBtn = el('button', {
      type: 'button',
      className: 'icon-btn row-icon-btn row-remove-btn',
      'aria-label': 'إزالة تمرين ' + entry.name,
      title: 'إزالة',
      onClick: function () {
        if (planner.removeEntry(state.selectedDayId, entry.entryId)) {
          showToast('تمت إزالة التمرين من اليوم', true);
        }
      }
    }, svgIcon('trash', 16));

    return el('article', {
      className: 'planner-row',
      dataset: { entryId: entry.entryId }
    }, [
      el('div', { className: 'planner-row-top' }, [
        thumb,
        el('div', { className: 'planner-row-info' }, [titleBtn, metaRow])
      ]),
      el('div', { className: 'planner-row-controls' }, [
        el('div', { className: 'planner-inputs' }, [
          el('div', { className: 'inline-field' }, [
            el('span', { className: 'inline-field-label', text: 'المجموعات' }),
            el('div', { className: 'stepper' }, [decBtn, setsInput, incBtn])
          ]),
          el('div', { className: 'inline-field' }, [
            el('span', { className: 'inline-field-label', text: 'التكرارات' }),
            repsInput
          ])
        ]),
        el('div', { className: 'planner-actions' }, [
          moveSelect,
          moveUpBtn,
          moveDownBtn,
          removeBtn
        ])
      ])
    ]);
  }

  function renderPlannerDayView() {
    var currentDay = getDayById(state.selectedDayId);
    var entries = planner ? planner.getDay(state.selectedDayId) : [];

    renderDayPicker();

    if (dom.selectedDayTitle && currentDay) {
      dom.selectedDayTitle.textContent = currentDay.labelAr;
    }
    if (dom.selectedDayTodayTag) {
      dom.selectedDayTodayTag.hidden = state.selectedDayId !== state.todayDayId;
    }

    if (dom.clearDayBtn) {
      dom.clearDayBtn.hidden = entries.length === 0;
    }

    if (dom.clearDayConfirm) {
      dom.clearDayConfirm.hidden = !state.confirmClearDay || entries.length === 0;
      if (currentDay && dom.clearDayConfirmText) {
        dom.clearDayConfirmText.textContent =
          'هل تريد مسح جميع تمارين يوم ' + currentDay.labelAr + ' (' + formatExerciseCountAr(entries.length) + ')؟';
      }
    }

    if (!entries.length) {
      clearNode(dom.dayExercisesList);
      dom.dayExercisesList.hidden = true;
      clearNode(dom.plannerEmptyState);
      dom.plannerEmptyState.hidden = false;

      dom.plannerEmptyState.appendChild(
        el('div', { className: 'state-icon' }, svgIcon('calendar', 22))
      );
      dom.plannerEmptyState.appendChild(
        el('h3', {
          className: 'state-title',
          text: 'لا توجد تمارين في يوم ' + (currentDay ? currentDay.labelAr : '')
        })
      );
      dom.plannerEmptyState.appendChild(
        el('p', {
          className: 'state-text',
          text: 'تصفح التمارين حسب العضلة أو بالبحث، ثم أضف ما يناسبك مع تحديد المجموعات والتكرارات.'
        })
      );
      dom.plannerEmptyState.appendChild(
        el('div', { className: 'state-actions' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-primary',
            onClick: function () {
              setView('explore');
            }
          }, [svgIcon('search', 16), el('span', { text: 'تصفح التمارين' })])
        ])
      );
      return;
    }

    dom.plannerEmptyState.hidden = true;
    dom.dayExercisesList.hidden = false;
    clearNode(dom.dayExercisesList);

    var frag = document.createDocumentFragment();
    for (var i = 0; i < entries.length; i += 1) {
      frag.appendChild(buildPlannerRow(entries[i], i, entries.length));
    }
    dom.dayExercisesList.appendChild(frag);
  }

  function renderPlannerWeekOverview() {
    clearNode(dom.plannerWeekView);
    var all = planner ? planner.getAll() : {};
    var stats = planner ? planner.getStats() : { perDay: {} };

    for (var i = 0; i < state.days.length; i += 1) {
      var day = state.days[i];
      var isToday = day.id === state.todayDayId;
      var entries = Array.isArray(all[day.id]) ? all[day.id] : [];
      var info = (stats.perDay && stats.perDay[day.id]) || { count: 0, sets: 0 };

      var body;
      if (entries.length === 0) {
        body = el('p', { className: 'overview-empty-text', text: 'يوم راحة — لا توجد تمارين' });
      } else {
        var list = el('ul', { className: 'overview-exercise-list' });
        var visible = entries.slice(0, 4);
        for (var j = 0; j < visible.length; j += 1) {
          var item = visible[j];
          list.appendChild(el('li', { className: 'overview-exercise-item' }, [
            el('span', { className: 'overview-exercise-name', dir: 'ltr', text: item.name }),
            el('span', {
              className: 'overview-exercise-prescription',
              dir: 'ltr',
              text: item.sets + ' × ' + item.reps
            })
          ]));
        }
        body = el('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
          list,
          entries.length > 4
            ? el('span', {
                className: 'overview-more tabular-nums',
                text: '+ ' + (entries.length - 4) + ' تمارين أخرى'
              })
            : null
        ]);
      }

      var card = el('button', {
        type: 'button',
        className: isToday ? 'overview-day-card is-today' : 'overview-day-card',
        onClick: (function (did) {
          return function () {
            state.selectedDayId = did;
            state.plannerMode = 'day';
            state.confirmClearDay = false;
            renderPlanner();
          };
        })(day.id)
      }, [
        el('div', { className: 'overview-day-head' }, [
          el('span', { className: 'overview-day-title' }, [
            el('span', { text: day.labelAr }),
            isToday ? el('span', { className: 'today-tag', text: 'اليوم' }) : null
          ]),
          el('span', {
            className: info.count > 0 ? 'overview-day-stats has-items' : 'overview-day-stats',
            text: info.count > 0
              ? info.count + ' · ' + formatSetCountAr(info.sets)
              : 'فارغ'
          })
        ]),
        body
      ]);

      dom.plannerWeekView.appendChild(card);
    }
  }

  function renderPlanner() {
    if (!planner) {
      dom.plannerEmptyState.hidden = false;
      clearNode(dom.plannerEmptyState);
      dom.plannerEmptyState.appendChild(
        el('h3', { className: 'state-title', text: 'المخطط الأسبوعي غير متاح' })
      );
      return;
    }

    dom.storageBanner.hidden = planner.isPersisted();

    var isWeek = state.plannerMode === 'week';
    dom.plannerModeToggle.setAttribute('aria-pressed', isWeek ? 'true' : 'false');
    dom.plannerModeLabel.textContent = isWeek ? 'عرض اليوم المحدد' : 'عرض الأسبوع كاملاً';

    dom.plannerDayView.hidden = isWeek;
    dom.plannerWeekView.hidden = !isWeek;

    updatePlannerSummaryAndCounts();

    if (isWeek) {
      renderPlannerWeekOverview();
    } else {
      renderPlannerDayView();
    }
  }

  /* ---------------- Exercise Detail Modal ---------------- */

  function renderModalScheduledInfo(exerciseId) {
    var sched = getScheduledDaysLabel(exerciseId);
    if (sched.count === 0) {
      dom.modalScheduledInfo.hidden = true;
      clearNode(dom.modalScheduledInfo);
      return;
    }
    dom.modalScheduledInfo.hidden = false;
    clearNode(dom.modalScheduledInfo);
    dom.modalScheduledInfo.appendChild(svgIcon('check', 14));
    dom.modalScheduledInfo.appendChild(
      el('span', { text: 'مضاف إلى أسبوعك: ' + sched.text })
    );
  }

  function renderModalDayPicker() {
    clearNode(dom.modalDayPicker);
    for (var i = 0; i < state.days.length; i += 1) {
      var day = state.days[i];
      var isSelected = day.id === state.modalSelectedDayId;
      dom.modalDayPicker.appendChild(el('button', {
        type: 'button',
        className: isSelected ? 'modal-day-chip is-selected' : 'modal-day-chip',
        role: 'radio',
        'aria-checked': isSelected ? 'true' : 'false',
        text: day.shortAr || day.labelAr,
        title: day.labelAr,
        onClick: (function (did) {
          return function () {
            state.modalSelectedDayId = did;
            renderModalDayPicker();
          };
        })(day.id)
      }));
    }
  }

  function renderModalInstructions(exercise) {
    clearNode(dom.modalInstructions);
    var description = exercise && typeof exercise.descriptionAr === 'string'
      ? exercise.descriptionAr.trim()
      : '';
    if (!description && exercise && api && typeof api.getExerciseDescription === 'function') {
      description = api.getExerciseDescription(exercise.id);
    }
    if (!description) {
      description = 'نفّذ الحركة ببطء وتحكم كما في العرض المتحرك، وحافظ على وضعية ثابتة وتنفس منتظم. توقف إذا شعرت بألم حاد.';
    }
    dom.modalInstructions.appendChild(el('p', {
      className: 'exercise-description-ar',
      dir: 'rtl',
      text: description
    }));
  }

  function renderModalDetails(exercise) {
    clearNode(dom.modalDetailsList);

    var targetVal = exercise.targetMuscles.length
      ? el('dd', {}, exercise.targetMuscles.map(function (m) {
          return el('span', { className: 'detail-primary-text', text: translateMuscleLabel(m) });
        }))
      : el('dd', { text: 'غير محدد' });

    dom.modalDetailsList.appendChild(el('div', { className: 'detail-row' }, [
      el('dt', { text: 'العضلة المستهدفة' }),
      targetVal
    ]));

    var equipVal = exercise.equipments.length
      ? el('dd', {}, exercise.equipments.map(function (eq) {
          return el('span', { className: 'detail-primary-text', text: translateEquipmentLabel(eq) });
        }))
      : el('dd', { text: 'بدون معدات محددة' });

    dom.modalDetailsList.appendChild(el('div', { className: 'detail-row' }, [
      el('dt', { text: 'الأداة / المعدات' }),
      equipVal
    ]));

    if (exercise.secondaryMuscles.length > 0) {
      dom.modalDetailsList.appendChild(el('div', { className: 'detail-row detail-row-full' }, [
        el('dt', { text: 'العضلات المساعدة' }),
        el('dd', {}, exercise.secondaryMuscles.map(function (m) {
          return el('span', {
            className: 'tag tag-muted',
            text: translateMuscleLabel(m)
          });
        }))
      ]));
    }
  }

  function openExerciseModal(rawExercise, focusAddForm) {
    var exercise = normalizeExerciseObject(rawExercise);
    if (!exercise) return;

    if (modalFetchController) {
      modalFetchController.abort();
      modalFetchController = null;
    }

    state.lastFocusedElement = document.activeElement;
    state.activeModalExercise = exercise;
    state.modalSelectedDayId = state.selectedDayId || state.todayDayId;
    state.modalSets = 3;
    state.modalReps = '10';

    dom.modalEyebrow.textContent = focusAddForm ? 'إضافة إلى جدولك الأسبوعي' : 'تفاصيل التمرين';
    dom.modalExerciseTitle.textContent = exercise.name;
    populateGifContainer(dom.modalGifStage, exercise.gifUrl, exercise.name, false);
    renderModalScheduledInfo(exercise.id);
    renderModalDetails(exercise);
    renderModalDayPicker();
    renderModalInstructions(exercise);

    dom.modalSetsInput.value = '3';
    dom.modalRepsInput.value = '10';
    dom.modalAddFeedback.hidden = true;
    dom.modalAddFeedback.textContent = '';

    dom.exerciseModal.hidden = false;
    document.body.classList.add('modal-open');
    dom.modalBody.scrollTop = 0;

    if (focusAddForm) {
      window.requestAnimationFrame(function () {
        dom.modalAddSection.scrollIntoView({ block: 'start', behavior: 'auto' });
        dom.modalAddSubmit.focus();
      });
    } else {
      dom.modalCloseBtn.focus();
    }

    /* Enrich instructions if opened from older/incomplete planner entry */
    if (!exercise.descriptionAr && api && typeof api.fetchById === 'function' && exercise.id) {
      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      modalFetchController = controller;
      api.fetchById(exercise.id, { signal: controller ? controller.signal : undefined })
        .then(function (full) {
          if (!full || !state.activeModalExercise || state.activeModalExercise.id !== exercise.id) return;
          if (controller && controller !== modalFetchController) return;
          modalFetchController = null;
          var normalized = normalizeExerciseObject(full);
          if (normalized && normalized.descriptionAr) {
            state.activeModalExercise = normalized;
            renderModalDetails(normalized);
            renderModalInstructions(normalized);
          }
        })
        .catch(function () {
          /* Silent enrichment fallback */
        });
    }
  }

  function closeExerciseModal() {
    if (dom.exerciseModal.hidden) return;
    if (modalFetchController) {
      modalFetchController.abort();
      modalFetchController = null;
    }
    dom.exerciseModal.hidden = true;
    document.body.classList.remove('modal-open');
    state.activeModalExercise = null;

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
      state.lastFocusedElement = null;
    }
  }

  function handleModalFocusTrap(ev) {
    if (dom.exerciseModal.hidden || ev.key !== 'Tab') return;
    var focusable = dom.modalSheet.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  }

  /* ---------------- Event Wiring ---------------- */

  function bindEvents() {
    dom.brandBtn.addEventListener('click', function () {
      setView('explore');
    });

    var viewNavs = [
      dom.navDesktopExplore,
      dom.navDesktopPlanner,
      dom.navMobileExplore,
      dom.navMobilePlanner
    ];
    for (var i = 0; i < viewNavs.length; i += 1) {
      if (!viewNavs[i]) continue;
      viewNavs[i].addEventListener('click', function (ev) {
        var targetView = ev.currentTarget.dataset.view;
        setView(targetView);
      });
    }

    /* Search Events */
    if (dom.statTodayCard) {
      dom.statTodayCard.addEventListener('click', function () {
        state.selectedDayId = state.todayDayId;
        state.plannerMode = 'day';
        setView('planner');
        renderPlanner();
      });
    }
    [dom.statActiveCard, dom.dashboardActivityCard, dom.dashboardRepsCard, dom.activityNext].forEach(function (card) {
      if (!card) return;
      card.addEventListener('click', function () {
        state.plannerMode = 'week';
        setView('planner');
        renderPlanner();
      });
    });
    if (dom.prInputs) {
      dom.prInputs.forEach(function (input) {
        function commitPr() {
          if (input._tweenFrame) {
            window.cancelAnimationFrame(input._tweenFrame);
            input._tweenFrame = null;
          }
          input._prCounted = true;
          input.value = savePersonalRecord(input.dataset.pr, input.value);
          input._displayedValue = Number(input.value) || 0;
          if (input.value) {
            input.classList.remove('pr-saved');
            void input.offsetWidth;
            input.classList.add('pr-saved');
          }
        }
        input.addEventListener('change', commitPr);
        input.addEventListener('blur', commitPr);
      });
    }
    if (dom.modeGymBtn) {
      dom.modeGymBtn.addEventListener('click', function () { setMode('gym'); });
    }
    if (dom.modeHomeBtn) {
      dom.modeHomeBtn.addEventListener('click', function () { setMode('home'); });
    }

    if (dom.sheetCloseBtn) {
      dom.sheetCloseBtn.addEventListener('click', closeCategorySheet);
    }
    if (dom.sheetBackdrop) {
      dom.sheetBackdrop.addEventListener('click', closeCategorySheet);
    }
    if (dom.sheetMoreBtn) {
      dom.sheetMoreBtn.addEventListener('click', function () {
        if (!state.sheet.loading) loadSheetPage(false);
      });
    }

    dom.searchInput.addEventListener('input', function () {
      var val = dom.searchInput.value;
      dom.searchClearBtn.hidden = !val.length;
      window.clearTimeout(searchDebounceTimer);

      if (!val.trim()) {
        if (state.isSearchMode) {
          searchDebounceTimer = window.setTimeout(function () {
            exitSearchToGroup();
          }, 180);
        }
        return;
      }

      searchDebounceTimer = window.setTimeout(function () {
        runSearch(val);
      }, SEARCH_DEBOUNCE_MS);
    });

    dom.searchForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      window.clearTimeout(searchDebounceTimer);
      var val = dom.searchInput.value.trim();
      if (!val) {
        exitSearchToGroup();
        return;
      }
      runSearch(val);
    });

    dom.searchClearBtn.addEventListener('click', function () {
      exitSearchToGroup();
      dom.searchInput.focus();
    });

    /* Planner Controls */
    dom.plannerModeToggle.addEventListener('click', function () {
      state.plannerMode = state.plannerMode === 'day' ? 'week' : 'day';
      state.confirmClearDay = false;
      renderPlanner();
    });

    dom.clearDayBtn.addEventListener('click', function () {
      state.confirmClearDay = !state.confirmClearDay;
      renderPlannerDayView();
      if (state.confirmClearDay) {
        dom.clearDayConfirmBtn.focus();
      }
    });

    dom.clearDayCancelBtn.addEventListener('click', function () {
      state.confirmClearDay = false;
      renderPlannerDayView();
      dom.clearDayBtn.focus();
    });

    dom.clearDayConfirmBtn.addEventListener('click', function () {
      var day = getDayById(state.selectedDayId);
      state.confirmClearDay = false;
      if (planner && planner.clearDay(state.selectedDayId)) {
        showToast('تم مسح تمارين يوم ' + (day ? day.labelAr : ''), true);
      }
    });

    /* Modal Events */
    dom.modalCloseBtn.addEventListener('click', closeExerciseModal);
    dom.modalBackdrop.addEventListener('click', closeExerciseModal);

    dom.modalSetsDec.addEventListener('click', function () {
      var current = parseInt(dom.modalSetsInput.value, 10) || 3;
      var next = Math.max(1, current - 1);
      dom.modalSetsInput.value = String(next);
      state.modalSets = next;
    });

    dom.modalSetsInc.addEventListener('click', function () {
      var current = parseInt(dom.modalSetsInput.value, 10) || 3;
      var next = Math.min(20, current + 1);
      dom.modalSetsInput.value = String(next);
      state.modalSets = next;
    });

    dom.modalSetsInput.addEventListener('change', function () {
      var parsed = parseInt(dom.modalSetsInput.value, 10);
      if (isNaN(parsed) || parsed < 1) parsed = 1;
      if (parsed > 20) parsed = 20;
      dom.modalSetsInput.value = String(parsed);
      state.modalSets = parsed;
    });

    dom.modalAddForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!planner || !state.activeModalExercise) return;

      var setsVal = parseInt(dom.modalSetsInput.value, 10);
      if (isNaN(setsVal) || setsVal < 1) setsVal = 1;
      if (setsVal > 20) setsVal = 20;
      dom.modalSetsInput.value = String(setsVal);

      var repsVal = dom.modalRepsInput.value.trim() || '10';
      dom.modalRepsInput.value = repsVal;

      var targetDay = getDayById(state.modalSelectedDayId);
      planner.addExercise(state.modalSelectedDayId, state.activeModalExercise, {
        sets: setsVal,
        reps: repsVal
      });

      var msg = 'تمت الإضافة إلى ' + (targetDay ? targetDay.labelAr : 'الجدول');

      // Payoff: the add button morphs into a checkmark, then settles back.
      if (dom.modalAddSubmit && !dom.modalAddSubmit.classList.contains('is-added')) {
        var submitBtn = dom.modalAddSubmit;
        var originalContent = submitBtn.innerHTML;
        submitBtn.classList.add('is-added');
        submitBtn.disabled = true;
        clearNode(submitBtn);
        submitBtn.appendChild(svgIcon('check', 18));
        submitBtn.appendChild(el('span', { text: 'تمت الإضافة' }));
        window.setTimeout(function () {
          submitBtn.classList.remove('is-added');
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalContent;
        }, prefersReducedMotion() ? 900 : 1500);
      }

      dom.modalAddFeedback.textContent = msg + ' (' + setsVal + ' × ' + repsVal + ')';
      dom.modalAddFeedback.hidden = false;
      window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(function () {
        dom.modalAddFeedback.hidden = true;
      }, 3200);

      showToast(msg, false);
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && state.sheet.open && dom.exerciseModal.hidden) {
        ev.preventDefault();
        closeCategorySheet();
        return;
      }
      if (ev.key === 'Escape' && !dom.exerciseModal.hidden) {
        ev.preventDefault();
        closeExerciseModal();
        return;
      }
      handleModalFocusTrap(ev);
    });
  }

  function cacheDom() {
    dom.brandBtn = document.getElementById('brand-btn');
    dom.viewExplore = document.getElementById('view-explore');
    dom.viewPlanner = document.getElementById('view-planner');

    dom.navDesktopExplore = document.getElementById('nav-desktop-explore');
    dom.navDesktopPlanner = document.getElementById('nav-desktop-planner');
    dom.navMobileExplore = document.getElementById('nav-mobile-explore');
    dom.navMobilePlanner = document.getElementById('nav-mobile-planner');
    dom.desktopWeekCount = document.getElementById('desktop-week-count');
    dom.mobileWeekCount = document.getElementById('mobile-week-count');

    dom.searchForm = document.getElementById('search-form');
    dom.searchInput = document.getElementById('search-input');
    dom.searchClearBtn = document.getElementById('search-clear-btn');
    dom.categoryGrid = document.getElementById('category-grid');
    dom.categoryHead = document.querySelector('.category-head');
    dom.categoryTotal = document.getElementById('category-total');
    dom.sheetWrap = document.getElementById('category-sheet-wrap');
    dom.sheetBackdrop = document.getElementById('sheet-backdrop');
    dom.categorySheet = document.getElementById('category-sheet');
    dom.sheetTitle = document.getElementById('sheet-title');
    dom.sheetSubtitle = document.getElementById('sheet-subtitle');
    dom.sheetCloseBtn = document.getElementById('sheet-close-btn');
    dom.sheetFilters = document.getElementById('sheet-filters');
    dom.sheetList = document.getElementById('sheet-list');
    dom.sheetState = document.getElementById('sheet-state');
    dom.sheetMoreBtn = document.getElementById('sheet-more-btn');
    dom.exploreSubtitle = document.getElementById('explore-subtitle');
    dom.statTodayCard = document.getElementById('stat-today-card');
    dom.dashboardActivityCard = document.getElementById('dashboard-activity-card');
    dom.dashboardRepsCard = document.getElementById('dashboard-reps-card');
    dom.statActiveCard = document.getElementById('stat-active-card');
    dom.statActiveValue = document.getElementById('stat-active-value');
    dom.activityNext = document.getElementById('activity-next');
    dom.statTodayRing = document.getElementById('stat-today-ring');
    dom.statTodayTitle = document.getElementById('stat-today-title');
    dom.statTodaySub = document.getElementById('stat-today-sub');
    dom.activityMonthLabel = document.getElementById('activity-month-label');
    dom.activityGrid = document.getElementById('activity-grid');
    dom.activitySummary = document.getElementById('activity-summary');
    dom.weeklyRepsValue = document.getElementById('weekly-reps-value');
    dom.weeklyRepsSummary = document.getElementById('weekly-reps-summary');
    dom.prInputs = Array.prototype.slice.call(document.querySelectorAll('[data-pr]'));
    dom.modeToggleThumb = document.getElementById('mode-toggle-thumb');
    dom.modeGymBtn = document.getElementById('mode-gym-btn');
    dom.modeHomeBtn = document.getElementById('mode-home-btn');
    dom.exploreStatus = document.getElementById('explore-status');
    dom.exerciseGrid = document.getElementById('exercise-grid');
    dom.exploreState = document.getElementById('explore-state');

    dom.plannerModeToggle = document.getElementById('planner-mode-toggle');
    dom.plannerModeLabel = document.getElementById('planner-mode-label');
    dom.storageBanner = document.getElementById('storage-banner');
    dom.summaryTotalExercises = document.getElementById('summary-total-exercises');
    dom.summaryTotalSets = document.getElementById('summary-total-sets');
    dom.summaryActiveDays = document.getElementById('summary-active-days');

    dom.plannerDayView = document.getElementById('planner-day-view');
    dom.plannerWeekView = document.getElementById('planner-week-view');
    dom.dayPicker = document.getElementById('day-picker');
    dom.selectedDayTitle = document.getElementById('selected-day-title');
    dom.selectedDayTodayTag = document.getElementById('selected-day-today-tag');
    dom.selectedDayStats = document.getElementById('selected-day-stats');
    dom.clearDayBtn = document.getElementById('clear-day-btn');
    dom.clearDayConfirm = document.getElementById('clear-day-confirm');
    dom.clearDayConfirmText = document.getElementById('clear-day-confirm-text');
    dom.clearDayConfirmBtn = document.getElementById('clear-day-confirm-btn');
    dom.clearDayCancelBtn = document.getElementById('clear-day-cancel-btn');
    dom.dayExercisesList = document.getElementById('day-exercises-list');
    dom.plannerEmptyState = document.getElementById('planner-empty-state');

    dom.exerciseModal = document.getElementById('exercise-modal');
    dom.modalBackdrop = document.getElementById('modal-backdrop');
    dom.modalSheet = document.getElementById('modal-sheet');
    dom.modalEyebrow = document.getElementById('modal-eyebrow');
    dom.modalCloseBtn = document.getElementById('modal-close-btn');
    dom.modalBody = document.getElementById('modal-body');
    dom.modalGifStage = document.getElementById('modal-gif-stage');
    dom.modalExerciseTitle = document.getElementById('modal-exercise-title');
    dom.modalScheduledInfo = document.getElementById('modal-scheduled-info');
    dom.modalDetailsList = document.getElementById('modal-details-list');
    dom.modalAddSection = document.getElementById('modal-add-section');
    dom.modalAddForm = document.getElementById('modal-add-form');
    dom.modalDayPicker = document.getElementById('modal-day-picker');
    dom.modalSetsDec = document.getElementById('modal-sets-dec');
    dom.modalSetsInput = document.getElementById('modal-sets-input');
    dom.modalSetsInc = document.getElementById('modal-sets-inc');
    dom.modalRepsInput = document.getElementById('modal-reps-input');
    dom.modalAddSubmit = document.getElementById('modal-add-submit');
    dom.modalAddFeedback = document.getElementById('modal-add-feedback');
    dom.modalInstructions = document.getElementById('modal-instructions');

    dom.toastRegion = document.getElementById('toast-region');
  }

  function handlePlannerChange() {
    updateWeekCountBadges();
    renderWeekProgress();
    refreshExploreCardBadges();
    refreshSheetBadges();

    if (state.activeModalExercise) {
      renderModalScheduledInfo(state.activeModalExercise.id);
    }

    if (state.activeView === 'planner') {
      if (suppressDayListRerender) {
        updatePlannerSummaryAndCounts();
      } else {
        renderPlanner();
      }
    }
  }

  function init() {
    cacheDom();
    api = window.ExerciseAPI || null;
    planner = window.WeekPlanner || null;

    if (planner && typeof planner.getDays === 'function') {
      state.days = planner.getDays();
      state.todayDayId = planner.getTodayDayId();
      state.selectedDayId = state.todayDayId;
      state.modalSelectedDayId = state.todayDayId;
      unsubscribePlanner = planner.subscribe(handlePlannerChange);
    }

    if (api && typeof api.getMuscleGroups === 'function') {
      state.groups = api.getMuscleGroups();
      if (state.groups.length > 0) {
        var hasChest = false;
        for (var i = 0; i < state.groups.length; i += 1) {
          if (state.groups[i].id === 'chest') {
            hasChest = true;
            break;
          }
        }
        state.selectedGroupId = hasChest ? 'chest' : state.groups[0].id;
      }
    }

    bindEvents();
    updateWeekCountBadges();
    renderWeekProgress();
    renderExploreVisibility();

    if (api) {
      loadCategoryCounts();
    } else {
      renderExploreState(
        'error',
        'تعذر تحميل وحدة التمارين',
        'تأكد من وجود ملف js/api.js ثم أعد تحميل الصفحة.',
        []
      );
    }

    if (typeof window.addEventListener === 'function') {
      window.addEventListener('beforeunload', function () {
        if (typeof unsubscribePlanner === 'function') {
          unsubscribePlanner();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
