(function (global) {
  'use strict';

  var BASE_URL = 'https://oss.exercisedb.dev/api/v1';
  var DEFAULT_LIMIT = 24;
  var MAX_API_LIMIT = 25;
  var GROUP_CONCURRENCY = 2;

  var MUSCLE_GROUPS = [
    {
      id: 'chest',
      labelAr: 'الصدر',
      labelEn: 'Chest',
      bodyPart: 'chest',
      targets: ['pectorals', 'serratus anterior']
    },
    {
      id: 'back',
      labelAr: 'الظهر',
      labelEn: 'Back',
      bodyPart: 'back',
      targets: ['upper back', 'lats']
    },
    {
      id: 'legs',
      labelAr: 'الأرجل',
      labelEn: 'Legs',
      bodyPart: 'upper legs',
      targets: ['glutes', 'hamstrings', 'calves', 'adductors', 'abductors']
    },
    {
      id: 'shoulders',
      labelAr: 'الأكتاف',
      labelEn: 'Shoulders',
      bodyPart: 'shoulders',
      targets: ['deltoids']
    },
    {
      id: 'arms',
      labelAr: 'الذراعان',
      labelEn: 'Arms',
      bodyPart: 'upper arms',
      targets: ['biceps', 'triceps', 'forearms']
    },
    {
      id: 'abs',
      labelAr: 'البطن',
      labelEn: 'Abs',
      bodyPart: 'waist',
      targets: ['abdominals']
    }
  ];

  var GROUP_BY_ID = {};
  for (var i = 0; i < MUSCLE_GROUPS.length; i += 1) {
    GROUP_BY_ID[MUSCLE_GROUPS[i].id] = MUSCLE_GROUPS[i];
  }

  var MUSCLE_TRANSLATIONS = {
    'abs': 'البطن',
    'abdominals': 'البطن',
    'lower abs': 'أسفل البطن',
    'obliques': 'الخواصر',
    'core': 'الجذع',
    'pectorals': 'الصدر',
    'chest': 'الصدر',
    'upper chest': 'أعلى الصدر',
    'serratus anterior': 'العضلة المنشارية الأمامية',
    'lats': 'الظهر العريض',
    'latissimus dorsi': 'الظهر العريض',
    'upper back': 'أعلى الظهر',
    'lower back': 'أسفل الظهر',
    'back': 'الظهر',
    'spine': 'عضلات العمود الفقري',
    'rhomboids': 'العضلات المعينية',
    'traps': 'الترابيس',
    'trapezius': 'الترابيس',
    'levator scapulae': 'رافعة لوح الكتف',
    'delts': 'الأكتاف',
    'deltoids': 'الأكتاف',
    'shoulders': 'الأكتاف',
    'anterior deltoid': 'الكتف الأمامي',
    'lateral deltoid': 'الكتف الجانبي',
    'posterior deltoid': 'الكتف الخلفي',
    'rear delts': 'الكتف الخلفي',
    'biceps': 'البايسبس',
    'brachialis': 'العضدية',
    'triceps': 'الترايسبس',
    'forearms': 'الساعدان',
    'wrists': 'المعصمان',
    'upper arms': 'أعلى الذراع',
    'lower arms': 'الساعدان',
    'quads': 'الفخذ الأمامي',
    'quadriceps': 'الفخذ الأمامي',
    'hamstrings': 'الفخذ الخلفي',
    'glutes': 'الأرداف',
    'gluteus maximus': 'الأرداف الكبرى',
    'calves': 'السمانة',
    'soleus': 'باطن السمانة',
    'adductors': 'العضلات الضامة',
    'abductors': 'العضلات المبعدة',
    'hip flexors': 'قابضات الورك',
    'hips': 'الورك',
    'shins': 'مقدمة الساق',
    'ankles': 'الكاحلان',
    'neck': 'الرقبة',
    'groin': 'منطقة الأربية',
    'waist': 'الخصر',
    'upper legs': 'الفخذان',
    'lower legs': 'الساقان',
    'cardiovascular system': 'القلب واللياقة'
  };

  var EQUIPMENT_TRANSLATIONS = {
    'assisted': 'مساعد',
    'band': 'مطاط مقاومة',
    'resistance band': 'مطاط مقاومة',
    'barbell': 'بار حديد',
    'body weight': 'وزن الجسم',
    'bodyweight': 'وزن الجسم',
    'bosu ball': 'كرة بوسو',
    'cable': 'جهاز كيبل',
    'dumbbell': 'دمبل',
    'dumbbells': 'دمبل',
    'elliptical machine': 'جهاز الإليبتيكال',
    'ez barbell': 'بار EZ متعرج',
    'hammer': 'جهاز هامر',
    'kettlebell': 'كيتل بل',
    'leverage machine': 'جهاز أوزان موجه',
    'medicine ball': 'كرة طبية',
    'olympic barbell': 'بار أولمبي',
    'roller': 'عجلة تمرين',
    'rope': 'حبل',
    'skierg machine': 'جهاز التزلج',
    'sled machine': 'جهاز الدفع',
    'smith machine': 'جهاز سميث',
    'stability ball': 'كرة توازن',
    'stationary bike': 'دراجة ثابتة',
    'stepmill machine': 'جهاز الدرج',
    'tire': 'إطار',
    'trap bar': 'بار سداسي',
    'upper body ergometer': 'دراجة الذراعين',
    'weighted': 'بأوزان إضافية',
    'wheel roller': 'عجلة البطن',
    'pull up bar': 'عقلة',
    'machine': 'جهاز'
  };

  var ACRONYM_MAP = {
    'ez': 'EZ',
    'bosu': 'BOSU',
    'trx': 'TRX',
    'hiit': 'HIIT',
    'rdl': 'RDL',
    'db': 'DB',
    'bb': 'BB',
    'kb': 'KB',
    't-bar': 'T-Bar',
    'v-bar': 'V-Bar',
    'l-sit': 'L-Sit',
    'v-up': 'V-Up',
    'it': 'IT',
    'bmi': 'BMI'
  };

  var groupCache = Object.create(null);
  var homeCache = Object.create(null);
  var targetCache = Object.create(null);
  var searchCache = Object.create(null);
  var byIdCache = Object.create(null);

  // Primary routes use the live ExerciseDB V1 layout (/exercises/muscles and
  // /exercises/search) to avoid failing 404 requests on load and search.
  var targetRouteMode = 'muscles';
  var searchRouteMode = 'search';

  function isAbortError(err) {
    return Boolean(err && (err.name === 'AbortError' || err.code === 20));
  }

  function createUserError(message, userMessage, cause, status) {
    var err = new Error(message || userMessage);
    err.userMessage = userMessage;
    if (typeof status === 'number') {
      err.status = status;
    }
    if (cause) {
      err.cause = cause;
    }
    return err;
  }

  function createAbortError() {
    if (typeof DOMException === 'function') {
      return new DOMException('The operation was aborted.', 'AbortError');
    }
    var err = new Error('The operation was aborted.');
    err.name = 'AbortError';
    return err;
  }

  function normalizeLimit(limit, fallback) {
    var parsed = Number(limit);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return fallback;
    }
    return Math.max(1, Math.min(100, Math.floor(parsed)));
  }

  function normalizeWhitespace(value) {
    return String(value == null ? '' : value)
      .replace(/\s+/g, ' ')
      .trim();
  }

  function capitalizeSegment(segment) {
    if (!segment) {
      return '';
    }
    var lower = segment.toLowerCase();
    if (ACRONYM_MAP[lower]) {
      return ACRONYM_MAP[lower];
    }
    return lower.replace(/(^|[\-\/\(\[])([a-z])/g, function (match, prefix, ch) {
      return prefix + ch.toUpperCase();
    });
  }

  function formatTerm(term) {
    var cleaned = normalizeWhitespace(term);
    if (!cleaned) {
      return '';
    }
    var parts = cleaned.split(' ');
    var out = [];
    for (var i = 0; i < parts.length; i += 1) {
      out.push(capitalizeSegment(parts[i]));
    }
    return out.join(' ');
  }

  function translateMuscle(term) {
    var cleaned = normalizeWhitespace(term);
    if (!cleaned) {
      return '';
    }
    var key = cleaned.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(MUSCLE_TRANSLATIONS, key)) {
      return MUSCLE_TRANSLATIONS[key];
    }
    return formatTerm(cleaned);
  }

  function translateEquipment(term) {
    var cleaned = normalizeWhitespace(term);
    if (!cleaned) {
      return '';
    }
    var key = cleaned.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(EQUIPMENT_TRANSLATIONS, key)) {
      return EQUIPMENT_TRANSLATIONS[key];
    }
    return formatTerm(cleaned);
  }

  function toStringArray(value) {
    var source = [];
    if (Array.isArray(value)) {
      source = value;
    } else if (typeof value === 'string' && value.trim()) {
      source = [value];
    }
    var result = [];
    var seen = Object.create(null);
    for (var i = 0; i < source.length; i += 1) {
      var item = normalizeWhitespace(source[i]);
      if (!item) {
        continue;
      }
      var key = item.toLowerCase();
      if (!seen[key]) {
        seen[key] = true;
        result.push(item);
      }
    }
    return result;
  }

  function cleanInstructionStep(step) {
    var text = normalizeWhitespace(step);
    if (!text) {
      return '';
    }
    var stripped = text.replace(/^(?:step\s*[:\-]?\s*\d+\s*[:.\-\)]*\s*|\d+\s*[.)]\s+)/i, '');
    return normalizeWhitespace(stripped);
  }

  function normalizeInstructions(raw) {
    var source = [];
    if (Array.isArray(raw)) {
      source = raw;
    } else if (typeof raw === 'string' && raw.trim()) {
      source = raw.split(/\r?\n+/);
    }
    var steps = [];
    for (var i = 0; i < source.length; i += 1) {
      var step = cleanInstructionStep(source[i]);
      if (step) {
        steps.push(step);
      }
    }
    return steps;
  }

  function normalizeGifUrl(rawExercise) {
    var candidate = '';
    if (typeof rawExercise.gifUrl === 'string' && rawExercise.gifUrl.trim()) {
      candidate = rawExercise.gifUrl.trim();
    } else if (rawExercise.gifUrls && typeof rawExercise.gifUrls === 'object') {
      candidate =
        rawExercise.gifUrls['360p'] ||
        rawExercise.gifUrls['480p'] ||
        rawExercise.gifUrls['180p'] ||
        rawExercise.gifUrls['720p'] ||
        '';
      if (!candidate) {
        var keys = Object.keys(rawExercise.gifUrls);
        for (var i = 0; i < keys.length; i += 1) {
          if (typeof rawExercise.gifUrls[keys[i]] === 'string' && rawExercise.gifUrls[keys[i]].trim()) {
            candidate = rawExercise.gifUrls[keys[i]].trim();
            break;
          }
        }
      }
    } else if (typeof rawExercise.imageUrl === 'string' && rawExercise.imageUrl.trim()) {
      candidate = rawExercise.imageUrl.trim();
    }

    if (!candidate) {
      return '';
    }
    if (/^\/\//.test(candidate)) {
      candidate = 'https:' + candidate;
    } else if (/^http:\/\//i.test(candidate)) {
      candidate = 'https://' + candidate.slice(7);
    }
    if (!/^https:\/\//i.test(candidate)) {
      return '';
    }
    return candidate;
  }

  function normalizeExercise(raw) {
    if (!raw || typeof raw !== 'object') {
      return null;
    }
    var id = normalizeWhitespace(raw.exerciseId != null ? raw.exerciseId : raw.id);
    var name = formatTerm(raw.name);
    if (!id && !name) {
      return null;
    }
    var targetMuscles = toStringArray(raw.targetMuscles != null ? raw.targetMuscles : raw.target);
    var bodyParts = toStringArray(raw.bodyParts != null ? raw.bodyParts : raw.bodyPart);
    var equipments = toStringArray(raw.equipments != null ? raw.equipments : raw.equipment);
    var secondaryMuscles = toStringArray(raw.secondaryMuscles);
    var instructions = normalizeInstructions(raw.instructions);

    return {
      id: id,
      name: name,
      gifUrl: normalizeGifUrl(raw),
      targetMuscles: targetMuscles,
      bodyParts: bodyParts,
      equipments: equipments,
      secondaryMuscles: secondaryMuscles,
      instructions: instructions
    };
  }

  function cloneExercise(ex) {
    if (!ex) {
      return null;
    }
    return {
      id: ex.id,
      name: ex.name,
      gifUrl: ex.gifUrl,
      targetMuscles: ex.targetMuscles.slice(),
      bodyParts: ex.bodyParts.slice(),
      equipments: ex.equipments.slice(),
      secondaryMuscles: ex.secondaryMuscles.slice(),
      instructions: ex.instructions.slice()
    };
  }

  function cloneExerciseList(list) {
    var copy = [];
    for (var i = 0; i < list.length; i += 1) {
      copy.push(cloneExercise(list[i]));
    }
    return copy;
  }

  function cacheExercise(ex) {
    if (ex && ex.id) {
      byIdCache[ex.id] = cloneExercise(ex);
    }
  }

  function extractArrayPayload(payload) {
    if (Array.isArray(payload)) {
      return payload;
    }
    if (payload && typeof payload === 'object') {
      if (Array.isArray(payload.data)) {
        return payload.data;
      }
      if (payload.data && typeof payload.data === 'object' && Array.isArray(payload.data.exercises)) {
        return payload.data.exercises;
      }
      if (Array.isArray(payload.exercises)) {
        return payload.exercises;
      }
    }
    return null;
  }

  function extractSinglePayload(payload) {
    if (!payload || typeof payload !== 'object') {
      return null;
    }
    if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
      return payload.data;
    }
    if (payload.exerciseId != null || payload.id != null || payload.name != null) {
      return payload;
    }
    return null;
  }

  function deduplicateExercises(list) {
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < list.length; i += 1) {
      var item = list[i];
      if (!item) {
        continue;
      }
      var key = item.id || ('name:' + item.name.toLowerCase());
      if (seen[key]) {
        continue;
      }
      seen[key] = true;
      out.push(item);
      cacheExercise(item);
    }
    return out;
  }

  function normalizeExerciseList(rawList) {
    var normalized = [];
    for (var i = 0; i < rawList.length; i += 1) {
      var item = normalizeExercise(rawList[i]);
      if (item) {
        normalized.push(item);
      }
    }
    return deduplicateExercises(normalized);
  }

  function isRouteNotFoundBody(text, contentType) {
    var lower = String(text || '').toLowerCase();
    var ct = String(contentType || '').toLowerCase();
    if (ct.indexOf('text/html') !== -1) {
      return true;
    }
    if (
      lower.indexOf('cannot get') !== -1 ||
      lower.indexOf('route not found') !== -1 ||
      lower.indexOf('endpoint not found') !== -1 ||
      lower.indexOf('the requested resource was not found') !== -1 ||
      (lower.indexOf('not found') !== -1 && lower.replace(/exercisedb\.dev/g, '').indexOf('exercise') === -1)
    ) {
      return true;
    }
    return false;
  }

  function buildHttpError(status) {
    if (status === 429) {
      return createUserError(
        'ExerciseDB rate limited (HTTP 429)',
        'تم تجاوز الحد المسموح من الطلبات مؤقتاً. انتظر قليلاً ثم حاول مرة أخرى.',
        null,
        status
      );
    }
    if (status >= 500) {
      return createUserError(
        'ExerciseDB server error (HTTP ' + status + ')',
        'خادم التمارين غير متاح حالياً. حاول مرة أخرى بعد قليل.',
        null,
        status
      );
    }
    return createUserError(
      'ExerciseDB request failed (HTTP ' + status + ')',
      'تعذر تحميل التمارين في الوقت الحالي. حاول مرة أخرى.',
      null,
      status
    );
  }

  function requestJson(url, options) {
    var opts = options || {};
    var signal = opts.signal;
    var allow404 = Boolean(opts.allow404);

    if (signal && signal.aborted) {
      return Promise.reject(createAbortError());
    }

    if (typeof fetch !== 'function') {
      return Promise.reject(
        createUserError(
          'Fetch API unavailable',
          'المتصفح لا يدعم تحميل البيانات عبر الإنترنت.',
          null
        )
      );
    }

    var fetchOptions = { method: 'GET' };
    if (signal) {
      fetchOptions.signal = signal;
    }

    var attempt = 0;
    function doFetch() {
      return fetch(url, fetchOptions).then(function (response) {
        if ((response.status === 429 || response.status >= 500) && attempt < 2) {
          attempt += 1;
          return new Promise(function (resolve) {
            setTimeout(resolve, attempt * 1200);
          }).then(doFetch);
        }
        return response;
      }, function (networkErr) {
        if (!isAbortError(networkErr) && attempt < 2) {
          attempt += 1;
          return new Promise(function (resolve) {
            setTimeout(resolve, attempt * 1200);
          }).then(doFetch);
        }
        throw networkErr;
      });
    }

    return doFetch().then(
      function (response) {
        var contentType = response.headers && typeof response.headers.get === 'function'
          ? response.headers.get('content-type') || ''
          : '';

        if (!response.ok) {
          if (response.status === 404 || response.status === 405) {
            return response.text().then(function (bodyText) {
              if (allow404 && response.status === 404) {
                return {
                  ok: false,
                  status: 404,
                  routeMissing: isRouteNotFoundBody(bodyText, contentType),
                  data: null
                };
              }
              if (response.status === 405 || (response.status === 404 && isRouteNotFoundBody(bodyText, contentType))) {
                return {
                  ok: false,
                  status: response.status,
                  routeMissing: true,
                  data: null
                };
              }
              throw buildHttpError(response.status);
            });
          }
          throw buildHttpError(response.status);
        }

        return response.text().then(function (bodyText) {
          if (!bodyText || !bodyText.trim()) {
            throw createUserError(
              'Empty response from ExerciseDB',
              'استجابة غير متوقعة من خادم التمارين. حاول مرة أخرى.',
              null,
              response.status
            );
          }
          var parsed;
          try {
            parsed = JSON.parse(bodyText);
          } catch (parseErr) {
            throw createUserError(
              'Invalid JSON from ExerciseDB',
              'استجابة غير متوقعة من خادم التمارين. حاول مرة أخرى.',
              parseErr,
              response.status
            );
          }
          if (parsed && typeof parsed === 'object' && parsed.success === false) {
            if (allow404) {
              return { ok: true, status: response.status, routeMissing: false, data: { data: [] } };
            }
            throw createUserError(
              parsed.message || 'ExerciseDB returned success: false',
              'تعذر تحميل التمارين في الوقت الحالي. حاول مرة أخرى.',
              null,
              response.status
            );
          }
          return { ok: true, status: response.status, routeMissing: false, data: parsed };
        });
      },
      function (networkErr) {
        if (isAbortError(networkErr)) {
          throw networkErr;
        }
        throw createUserError(
          networkErr && networkErr.message ? networkErr.message : 'Network request failed',
          'تعذر الاتصال بخادم التمارين. تحقق من اتصال الإنترنت وحاول مرة أخرى.',
          networkErr
        );
      }
    );
  }

  function fetchTargetViaPath(target, apiLimit, signal) {
    var url = BASE_URL + '/exercises/target/' + encodeURIComponent(target) + '?limit=' + encodeURIComponent(String(apiLimit));
    return requestJson(url, { signal: signal, allow404: true });
  }

  function fetchTargetViaQuery(target, apiLimit, signal) {
    var url =
      BASE_URL +
      '/exercises/muscles?targetMuscles=' +
      encodeURIComponent(target) +
      '&limit=' +
      encodeURIComponent(String(Math.min(apiLimit, MAX_API_LIMIT)));
    return requestJson(url, { signal: signal, allow404: true });
  }

  function fetchByTarget(target, options) {
    var opts = options || {};
    var normalizedTarget = normalizeWhitespace(target).toLowerCase();
    if (!normalizedTarget) {
      return Promise.resolve([]);
    }

    var limit = normalizeLimit(opts.limit, DEFAULT_LIMIT);
    var cacheKey = normalizedTarget + ':' + limit;
    if (!opts.force && Object.prototype.hasOwnProperty.call(targetCache, cacheKey)) {
      return Promise.resolve(cloneExerciseList(targetCache[cacheKey]));
    }

    var apiLimit = Math.min(limit, MAX_API_LIMIT);
    var primary = targetRouteMode === 'muscles'
      ? fetchTargetViaQuery(normalizedTarget, apiLimit, opts.signal)
      : fetchTargetViaPath(normalizedTarget, apiLimit, opts.signal);

    return primary.then(function (result) {
      if (!result.ok && result.routeMissing && targetRouteMode !== 'muscles') {
        return fetchTargetViaQuery(normalizedTarget, apiLimit, opts.signal).then(function (fallbackRes) {
          if (fallbackRes.ok) {
            targetRouteMode = 'muscles';
          }
          return fallbackRes;
        });
      }
      return result;
    }).then(function (finalResult) {
      if (!finalResult.ok) {
        if (finalResult.status === 404 && !finalResult.routeMissing) {
          targetCache[cacheKey] = [];
          return [];
        }
        throw buildHttpError(finalResult.status);
      }

      var rawArray = extractArrayPayload(finalResult.data);
      if (!rawArray) {
        throw createUserError(
          'Unexpected response shape for target endpoint',
          'استجابة غير متوقعة من خادم التمارين. حاول مرة أخرى.'
        );
      }

      var list = normalizeExerciseList(rawArray);
      targetCache[cacheKey] = list;
      return cloneExerciseList(list.slice(0, limit));
    });
  }

  function interleaveLists(lists, limit) {
    var merged = [];
    var seen = Object.create(null);
    var maxLen = 0;
    for (var i = 0; i < lists.length; i += 1) {
      if (lists[i].length > maxLen) {
        maxLen = lists[i].length;
      }
    }
    for (var idx = 0; idx < maxLen; idx += 1) {
      for (var groupIdx = 0; groupIdx < lists.length; groupIdx += 1) {
        if (idx >= lists[groupIdx].length) {
          continue;
        }
        var item = lists[groupIdx][idx];
        var key = item.id || ('name:' + item.name.toLowerCase());
        if (seen[key]) {
          continue;
        }
        seen[key] = true;
        merged.push(item);
        if (merged.length >= limit) {
          return merged;
        }
      }
    }
    return merged;
  }

  function runWithConcurrency(items, concurrency, worker) {
    var results = new Array(items.length);
    var nextIndex = 0;
    var activeCount = 0;
    var aborted = false;

    return new Promise(function (resolve, reject) {
      if (items.length === 0) {
        resolve(results);
        return;
      }

      function launchNext() {
        if (aborted) {
          return;
        }
        if (nextIndex >= items.length && activeCount === 0) {
          resolve(results);
          return;
        }
        while (activeCount < concurrency && nextIndex < items.length && !aborted) {
          (function (index) {
            activeCount += 1;
            Promise.resolve()
              .then(function () {
                return worker(items[index], index);
              })
              .then(
                function (value) {
                  results[index] = { status: 'fulfilled', value: value };
                },
                function (reason) {
                  if (isAbortError(reason)) {
                    aborted = true;
                    reject(reason);
                    return;
                  }
                  results[index] = { status: 'rejected', reason: reason };
                }
              )
              .then(function () {
                activeCount -= 1;
                if (!aborted) {
                  launchNext();
                }
              });
          })(nextIndex);
          nextIndex += 1;
        }
      }

      launchNext();
    });
  }

  function fetchByGroup(groupId, options) {
    var opts = options || {};
    var key = normalizeWhitespace(groupId).toLowerCase();
    var group = Object.prototype.hasOwnProperty.call(GROUP_BY_ID, key) ? GROUP_BY_ID[key] : null;
    if (!group) {
      return Promise.reject(
        createUserError(
          'Unknown muscle group: ' + groupId,
          'مجموعة العضلات المطلوبة غير معروفة.'
        )
      );
    }

    var limit = normalizeLimit(opts.limit, DEFAULT_LIMIT);
    var cacheKey = group.id + ':' + limit;
    if (!opts.force && Object.prototype.hasOwnProperty.call(groupCache, cacheKey)) {
      return Promise.resolve(cloneExerciseList(groupCache[cacheKey]));
    }

    var targets = group.targets;
    var perTargetLimit = targets.length === 1
      ? limit
      : Math.min(MAX_API_LIMIT, Math.max(8, Math.ceil((limit * 1.2) / targets.length) + 4));

    return runWithConcurrency(targets, GROUP_CONCURRENCY, function (target) {
      return fetchByTarget(target, {
        limit: perTargetLimit,
        signal: opts.signal,
        force: opts.force
      });
    }).then(function (settled) {
      var successfulLists = [];
      var errors = [];

      for (var i = 0; i < settled.length; i += 1) {
        if (!settled[i]) {
          continue;
        }
        if (settled[i].status === 'fulfilled') {
          successfulLists.push(settled[i].value);
        } else {
          errors.push(settled[i].reason);
        }
      }

      if (successfulLists.length === 0) {
        throw errors[0] || createUserError(
          'Failed to load muscle group: ' + group.id,
          'تعذر تحميل التمارين في الوقت الحالي. حاول مرة أخرى.'
        );
      }

      var combined = interleaveLists(successfulLists, limit);
      if (errors.length === 0) {
        groupCache[cacheKey] = combined;
      }
      return cloneExerciseList(combined);
    });
  }


  // Home mode: bodyweight-only exercises for a group, via the verified
  // bodyParts + equipments=bodyweight filter on /exercises.
  function fetchHomeGroup(groupId, options) {
    var opts = options || {};
    var key = normalizeWhitespace(groupId).toLowerCase();
    var group = Object.prototype.hasOwnProperty.call(GROUP_BY_ID, key) ? GROUP_BY_ID[key] : null;
    if (!group) {
      return Promise.reject(
        createUserError(
          'Unknown muscle group: ' + groupId,
          'مجموعة العضلات المطلوبة غير معروفة.'
        )
      );
    }

    var limit = normalizeLimit(opts.limit, DEFAULT_LIMIT);
    var cacheKey = group.id + ':' + limit;
    if (!opts.force && Object.prototype.hasOwnProperty.call(homeCache, cacheKey)) {
      return Promise.resolve(cloneExerciseList(homeCache[cacheKey]));
    }

    var url =
      BASE_URL +
      '/exercises?bodyParts=' +
      encodeURIComponent(group.bodyPart) +
      '&equipments=bodyweight&limit=' +
      encodeURIComponent(String(Math.min(limit, MAX_API_LIMIT)));

    return requestJson(url, { signal: opts.signal, allow404: true }).then(function (result) {
      if (!result.ok) {
        if (result.status === 404) {
          homeCache[cacheKey] = [];
          return [];
        }
        throw buildHttpError(result.status);
      }
      var rawArray = extractArrayPayload(result.data);
      if (!rawArray) {
        throw createUserError(
          'Unexpected response shape for home endpoint',
          'استجابة غير متوقعة من خادم التمارين. حاول مرة أخرى.'
        );
      }
      var list = normalizeExerciseList(rawArray).slice(0, limit);
      homeCache[cacheKey] = list;
      return cloneExerciseList(list);
    });
  }


  function extractTotal(payload, fallback) {
    if (payload && payload.meta && typeof payload.meta.total === 'number') {
      return payload.meta.total;
    }
    return fallback;
  }

  // Paged group fetch for the category sheet. Gym mode pages through the
  // group's targets on /exercises/muscles (offset advances per target);
  // home mode and equipment filters page /exercises by bodyParts.
  // Resolves { items, total, hasMore }.
  function fetchGroupPage(groupId, options) {
    var opts = options || {};
    var key = normalizeWhitespace(groupId).toLowerCase();
    var group = Object.prototype.hasOwnProperty.call(GROUP_BY_ID, key) ? GROUP_BY_ID[key] : null;
    if (!group) {
      return Promise.reject(createUserError(
        'Unknown muscle group: ' + groupId,
        'مجموعة العضلات المطلوبة غير معروفة.'
      ));
    }
    var limit = Math.min(normalizeLimit(opts.limit, DEFAULT_LIMIT), MAX_API_LIMIT);
    var offset = Math.max(0, parseInt(opts.offset, 10) || 0);
    var equipment = normalizeWhitespace(opts.equipment || '').toLowerCase();

    if (opts.mode === 'home' || equipment) {
      var eq = opts.mode === 'home' ? 'bodyweight' : equipment;
      var url = BASE_URL + '/exercises?bodyParts=' + encodeURIComponent(group.bodyPart) +
        '&equipments=' + encodeURIComponent(eq) +
        '&limit=' + limit + '&offset=' + offset;
      return requestJson(url, { signal: opts.signal, allow404: true }).then(function (result) {
        if (!result.ok) {
          if (result.status === 404) return { items: [], total: 0, hasMore: false };
          throw buildHttpError(result.status);
        }
        var raw = extractArrayPayload(result.data) || [];
        var items = normalizeExerciseList(raw);
        var total = extractTotal(result.data, offset + items.length);
        return { items: items, total: total, hasMore: offset + items.length < total };
      });
    }

    var targets = group.targets;
    return runWithConcurrency(targets, GROUP_CONCURRENCY, function (target) {
      var tUrl = BASE_URL + '/exercises/muscles?targetMuscles=' + encodeURIComponent(target) +
        '&limit=' + limit + '&offset=' + offset;
      return requestJson(tUrl, { signal: opts.signal, allow404: true }).then(function (result) {
        if (!result.ok) {
          if (result.status === 404) return { items: [], total: 0 };
          throw buildHttpError(result.status);
        }
        var raw = extractArrayPayload(result.data) || [];
        return { items: normalizeExerciseList(raw), total: extractTotal(result.data, raw.length) };
      });
    }).then(function (settled) {
      var lists = [];
      var total = 0;
      var errors = [];
      for (var i = 0; i < settled.length; i += 1) {
        if (!settled[i]) continue;
        if (settled[i].status === 'fulfilled') {
          lists.push(settled[i].value.items);
          total += settled[i].value.total;
        } else {
          errors.push(settled[i].reason);
        }
      }
      if (lists.length === 0 && errors.length) throw errors[0];
      var items = interleaveLists(lists, limit);
      return { items: items, total: total, hasMore: items.length >= limit && offset + limit < total };
    });
  }

  // Exercise counts per group for the category cards (limit=1 probes).
  function fetchGroupCounts(mode, options) {
    var opts = options || {};
    var ids = Object.keys(GROUP_BY_ID);
    return runWithConcurrency(ids, GROUP_CONCURRENCY, function (id) {
      return fetchGroupPage(id, { mode: mode, limit: 1, offset: 0, signal: opts.signal })
        .then(function (page) { return { id: id, total: page.total }; });
    }).then(function (settled) {
      var counts = {};
      for (var i = 0; i < settled.length; i += 1) {
        if (settled[i] && settled[i].status === 'fulfilled') {
          counts[settled[i].value.id] = settled[i].value.total;
        }
      }
      return counts;
    });
  }

  function searchViaNamePath(query, apiLimit, signal) {
    var url = BASE_URL + '/exercises/name/' + encodeURIComponent(query) + '?limit=' + encodeURIComponent(String(apiLimit));
    return requestJson(url, { signal: signal, allow404: true });
  }

  function searchViaSearchEndpoint(query, apiLimit, signal) {
    var url =
      BASE_URL +
      '/exercises/search?search=' +
      encodeURIComponent(query) +
      '&limit=' +
      encodeURIComponent(String(Math.min(apiLimit, MAX_API_LIMIT)));
    return requestJson(url, { signal: signal, allow404: true });
  }

  function searchByName(query, options) {
    var opts = options || {};
    var trimmed = normalizeWhitespace(query);
    if (!trimmed) {
      return Promise.resolve([]);
    }

    var limit = normalizeLimit(opts.limit, DEFAULT_LIMIT);
    var cacheKey = trimmed.toLowerCase() + ':' + limit;
    if (!opts.force && Object.prototype.hasOwnProperty.call(searchCache, cacheKey)) {
      return Promise.resolve(cloneExerciseList(searchCache[cacheKey]));
    }

    var apiLimit = Math.min(limit, MAX_API_LIMIT);
    var primary = searchRouteMode === 'search'
      ? searchViaSearchEndpoint(trimmed, apiLimit, opts.signal)
      : searchViaNamePath(trimmed, apiLimit, opts.signal);

    return primary.then(function (result) {
      if (!result.ok && result.routeMissing && searchRouteMode !== 'search') {
        return searchViaSearchEndpoint(trimmed, apiLimit, opts.signal).then(function (fallbackRes) {
          if (fallbackRes.ok) {
            searchRouteMode = 'search';
          }
          return fallbackRes;
        });
      }
      return result;
    }).then(function (finalResult) {
      if (!finalResult.ok) {
        if (finalResult.status === 404) {
          searchCache[cacheKey] = [];
          return [];
        }
        throw buildHttpError(finalResult.status);
      }

      var rawArray = extractArrayPayload(finalResult.data);
      if (!rawArray) {
        throw createUserError(
          'Unexpected response shape for search endpoint',
          'استجابة غير متوقعة من خادم التمارين. حاول مرة أخرى.'
        );
      }

      var list = normalizeExerciseList(rawArray).slice(0, limit);
      searchCache[cacheKey] = list;
      return cloneExerciseList(list);
    });
  }

  function fetchById(id, options) {
    var opts = options || {};
    var trimmed = normalizeWhitespace(id);
    if (!trimmed) {
      return Promise.resolve(null);
    }

    if (!opts.force && Object.prototype.hasOwnProperty.call(byIdCache, trimmed)) {
      return Promise.resolve(cloneExercise(byIdCache[trimmed]));
    }

    var url = BASE_URL + '/exercises/' + encodeURIComponent(trimmed);
    return requestJson(url, { signal: opts.signal, allow404: true }).then(function (result) {
      if (!result.ok) {
        if (result.status === 404) {
          return null;
        }
        throw buildHttpError(result.status);
      }

      var rawItem = extractSinglePayload(result.data);
      if (!rawItem) {
        return null;
      }

      var normalized = normalizeExercise(rawItem);
      if (!normalized) {
        return null;
      }
      cacheExercise(normalized);
      return cloneExercise(normalized);
    });
  }

  function getMuscleGroups() {
    var copy = [];
    for (var i = 0; i < MUSCLE_GROUPS.length; i += 1) {
      var group = MUSCLE_GROUPS[i];
      copy.push({
        id: group.id,
        labelAr: group.labelAr,
        labelEn: group.labelEn,
        bodyPart: group.bodyPart,
        targets: group.targets.slice()
      });
    }
    return copy;
  }

  function clearCache() {
    groupCache = Object.create(null);
    homeCache = Object.create(null);
    targetCache = Object.create(null);
    searchCache = Object.create(null);
    byIdCache = Object.create(null);
    targetRouteMode = 'muscles';
    searchRouteMode = 'search';
  }

  global.ExerciseAPI = {
    BASE_URL: BASE_URL,
    getMuscleGroups: getMuscleGroups,
    fetchByGroup: fetchByGroup,
    fetchHomeGroup: fetchHomeGroup,
    fetchGroupPage: fetchGroupPage,
    fetchGroupCounts: fetchGroupCounts,
    fetchByTarget: fetchByTarget,
    searchByName: searchByName,
    fetchById: fetchById,
    formatTerm: formatTerm,
    translateEquipment: translateEquipment,
    translateMuscle: translateMuscle,
    clearCache: clearCache
  };
})(typeof window !== 'undefined' ? window : globalThis);
