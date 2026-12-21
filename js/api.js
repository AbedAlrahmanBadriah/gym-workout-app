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
      instructions: instructions,
      descriptionAr: typeof raw.descriptionAr === 'string' ? raw.descriptionAr.trim() : ''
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
      instructions: ex.instructions.slice(),
      descriptionAr: ex.descriptionAr || ''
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

  // Curated beginner-friendly basics only. The full ExerciseDB catalogue is
  // intentionally not exposed: most people should see familiar movements
  // they can set up and perform without advanced technique. Each tuple is
  // [exerciseId, name, equipment, targetMuscle]. GIFs use ExerciseDB media;
  // Arabic descriptions are bundled below; exercise names stay in English.
  var CURATED_EXERCISES = {
    gym: {
      chest: [
        ["DOoWcnA", "Machine Chest Press", "machine", "pectorals"],
        ["SpYC0Kp", "Dumbbell Bench Press", "dumbbell", "pectorals"],
        ["EIeI8Vf", "Barbell Bench Press", "barbell", "pectorals"],
        ["ns0SIbU", "Dumbbell Incline Bench Press", "dumbbell", "pectorals"],
        ["o17Jfkt", "Machine Incline Chest Press", "machine", "pectorals"],
        ["v3xmPAR", "Machine Seated Fly", "machine", "pectorals"],
        ["0CXGHya", "Cable Crossover", "cable", "pectorals"],
        ["yz9nUhF", "Dumbbell Fly", "dumbbell", "pectorals"],
        ["trqKQv2", "Smith Bench Press", "smith machine", "pectorals"],
        ["I4hDWkc", "Push-Up", "bodyweight", "pectorals"],
        ["B1EVP9F", "Incline Push-Up", "bodyweight", "pectorals"],
        ["PAgTVaK", "Assisted Chest Dip (Kneeling)", "leverage machine", "pectorals"]
      ],
      back: [
        ["RVwzP10", "Cable Lat Pulldown", "cable", "latissimus dorsi"],
        ["7F1DVzn", "Machine Front Pulldown", "machine", "upper back"],
        ["fUBheHs", "Cable Seated Row", "cable", "upper back"],
        ["7I6LNUG", "Machine Seated Row", "machine", "upper back"],
        ["v2DfH14", "Single-Arm Dumbbell Bent-Over Row", "dumbbell", "upper back"],
        ["aaXr7ld", "Machine T Bar Row", "machine", "upper back"],
        ["kiJ4Z2K", "Assisted Pull-Up", "leverage machine", "latissimus dorsi"],
        ["x69MAlq", "Cable Straight Arm Pulldown", "cable", "upper back"],
        ["myfUsKf", "Machine Seated Reverse Fly", "machine", "upper back"],
        ["EAs3xL9", "Dumbbell Reverse Fly", "dumbbell", "upper back"],
        ["bZGHsAZ", "Inverted Row", "bodyweight", "upper back"],
        ["zhMwOwE", "Hyperextension", "bodyweight", "spine"],
        ["rUXfn3R", "Machine Back Extension", "machine", "spine"]
      ],
      legs: [
        ["10Z2DXU", "Sled 45° Leg Press", "machine", "glutes"],
        ["yn8yg1r", "Dumbbell Goblet Squat", "dumbbell", "glutes"],
        ["qXTaZnJ", "Barbell Full Squat", "barbell", "glutes"],
        ["my33uHU", "Machine Leg Extension", "machine", "quadriceps"],
        ["Zg3XY7P", "Machine Seated Leg Curl", "machine", "hamstrings"],
        ["17lJ1kr", "Machine Lying Leg Curl", "machine", "hamstrings"],
        ["rR0LJzx", "Dumbbell Romanian Deadlift", "dumbbell", "hamstrings"],
        ["qKBpF7I", "Barbell Glute Bridge", "barbell", "glutes"],
        ["RRWFUcw", "Dumbbell Lunge", "dumbbell", "glutes"],
        ["aXtJhlg", "Dumbbell Step-Up", "dumbbell", "glutes"],
        ["CHpahtl", "Machine Seated Hip Abduction", "machine", "abductors"],
        ["oHsrypV", "Machine Seated Hip Adduction", "machine", "adductors"],
        ["HEJ6DIX", "Cable Kickback", "cable", "glutes"],
        ["ykUOVze", "Machine Standing Calf Raise", "machine", "calves"]
      ],
      shoulders: [
        ["znQUdHY", "Dumbbell Seated Shoulder Press", "dumbbell", "deltoids"],
        ["67n3r98", "Machine Shoulder Press", "machine", "deltoids"],
        ["PzQanLE", "Cable Shoulder Press", "cable", "deltoids"],
        ["kTbSH9h", "Barbell Seated Overhead Press", "barbell", "deltoids"],
        ["DsgkuIt", "Dumbbell Lateral Raise", "dumbbell", "deltoids"],
        ["goJ6ezq", "Cable Lateral Raise", "cable", "deltoids"],
        ["dRTfGZT", "Machine Lateral Raise", "machine", "deltoids"],
        ["myfUsKf", "Machine Seated Reverse Fly", "machine", "deltoids"],
        ["EAs3xL9", "Dumbbell Reverse Fly", "dumbbell", "deltoids"],
        ["3eGE2JC", "Dumbbell Front Raise", "dumbbell", "deltoids"],
        ["NJzBsGJ", "Dumbbell Shrug", "dumbbell", "traps"],
        ["dG7tG5y", "Barbell Shrug", "barbell", "traps"]
      ],
      arms: [
        ["NbVPDMW", "Dumbbell Biceps Curl", "dumbbell", "biceps"],
        ["25GPyDY", "Barbell Curl", "barbell", "biceps"],
        ["6TG6x2w", "EZ-Bar Curl", "ez barbell", "biceps"],
        ["G08RZcQ", "Cable Curl", "cable", "biceps"],
        ["2NpxjC1", "Dumbbell Hammer Curl", "dumbbell", "biceps"],
        ["ye84CTU", "Machine Preacher Curl", "machine", "biceps"],
        ["gAwDzB3", "Cable Triceps Pushdown (V-Bar)", "cable", "triceps"],
        ["2IxROQ1", "Cable Overhead Triceps Extension (Rope Attachment)", "cable", "triceps"],
        ["Ser9eQp", "Machine Triceps Extension", "machine", "triceps"],
        ["J6Dx1Mu", "Barbell Close-Grip Bench Press", "barbell", "triceps"],
        ["RrLske5", "Bench Dip (Knees Bent)", "bodyweight", "triceps"],
        ["x6KpKpq", "Close-Grip Push-Up", "bodyweight", "triceps"],
        ["82LxxkW", "Barbell Wrist Curl", "barbell", "forearms"],
        ["0IgNjSM", "Dumbbell Standing Reverse Curl", "dumbbell", "forearms"]
      ],
      abs: [
        ["TFqbd8t", "Crunch", "bodyweight", "abdominals"],
        ["nCU1Ekp", "Reverse Crunch", "bodyweight", "abdominals"],
        ["1ZFqTDN", "Bicycle Crunch", "bodyweight", "abdominals"],
        ["2gPfomN", "3/4 Sit-Up", "bodyweight", "abdominals"],
        ["iny3m5y", "Dead Bug", "bodyweight", "abdominals"],
        ["5VXmnV5", "Incline Side Plank", "bodyweight", "abdominals"],
        ["h1ezqSu", "Kneeling Plank Tap Shoulder", "bodyweight", "abdominals"],
        ["9IxJdtC", "Lying Leg-Hip Raise", "bodyweight", "abdominals"],
        ["03lzqwk", "Assisted Hanging Knee Raise", "machine", "abdominals"],
        ["XVDdcoj", "Russian Twist", "bodyweight", "abdominals"],
        ["RJgzwny", "Mountain Climber", "bodyweight", "abdominals"],
        ["BMMolZ3", "Tuck Crunch", "bodyweight", "abdominals"]
      ]
    },
    home: {
      chest: [
        ["NCmbLCw", "Wall Push-Up", "bodyweight", "pectorals"],
        ["ZOuKWir", "Kneeling Push-Up", "bodyweight", "pectorals"],
        ["B1EVP9F", "Incline Push-Up", "bodyweight", "pectorals"],
        ["I4hDWkc", "Push-Up", "bodyweight", "pectorals"],
        ["JmMVpR3", "Wide Hand Push-Up", "bodyweight", "pectorals"],
        ["x6KpKpq", "Close-Grip Push-Up", "bodyweight", "pectorals"]
      ],
      back: [
        ["VPPtusI", "Inverted Row (Bent Knees)", "bodyweight", "upper back"],
        ["bZGHsAZ", "Inverted Row", "bodyweight", "upper back"],
        ["wd4ds3s", "Bodyweight Standing Row", "bodyweight", "upper back"],
        ["3xK09Sk", "Bodyweight Squatting Row", "bodyweight", "upper back"],
        ["zhMwOwE", "Hyperextension", "bodyweight", "spine"]
      ],
      legs: [
        ["6YUfHPL", "Bodyweight Squat", "bodyweight", "quadriceps"],
        ["u0cNiij", "Glute Bridge", "bodyweight", "glutes"],
        ["kMzUs9Y", "Forward Lunge", "bodyweight", "glutes"],
        ["IZVHb27", "Walking Lunge", "bodyweight", "glutes"],
        ["9E25EOx", "Split Squats", "bodyweight", "quadriceps"],
        ["7WaDzyL", "Side Hip Abduction", "bodyweight", "abductors"],
        ["c8f5cSY", "Side-Lying Hip Adduction", "bodyweight", "adductors"],
        ["bJYHBIN", "Bodyweight Standing Calf Raise", "bodyweight", "calves"],
        ["6HmFgmx", "Standing Calf Raise (On A Staircase)", "bodyweight", "calves"]
      ],
      shoulders: [
        ["NCmbLCw", "Wall Push-Up", "bodyweight", "deltoids"],
        ["B1EVP9F", "Incline Push-Up", "bodyweight", "deltoids"],
        ["I4hDWkc", "Push-Up", "bodyweight", "deltoids"],
        ["i5cEhka", "Decline Push-Up", "bodyweight", "deltoids"],
        ["yRpV5TC", "Shoulder Tap", "bodyweight", "deltoids"],
        ["h1ezqSu", "Kneeling Plank Tap Shoulder", "bodyweight", "deltoids"]
      ],
      arms: [
        ["ZOuKWir", "Kneeling Push-Up", "bodyweight", "triceps"],
        ["x6KpKpq", "Close-Grip Push-Up", "bodyweight", "triceps"],
        ["soIB2rj", "Diamond Push-Up", "bodyweight", "triceps"],
        ["RrLske5", "Bench Dip (Knees Bent)", "bodyweight", "triceps"],
        ["9RT8oQW", "Bench Dip On Floor", "bodyweight", "triceps"],
        ["s0HKO2I", "Bodyweight Kneeling Triceps Extension", "bodyweight", "triceps"]
      ],
      abs: [
        ["TFqbd8t", "Crunch", "bodyweight", "abdominals"],
        ["nCU1Ekp", "Reverse Crunch", "bodyweight", "abdominals"],
        ["1ZFqTDN", "Bicycle Crunch", "bodyweight", "abdominals"],
        ["2gPfomN", "3/4 Sit-Up", "bodyweight", "abdominals"],
        ["iny3m5y", "Dead Bug", "bodyweight", "abdominals"],
        ["5VXmnV5", "Incline Side Plank", "bodyweight", "abdominals"],
        ["h1ezqSu", "Kneeling Plank Tap Shoulder", "bodyweight", "abdominals"],
        ["9IxJdtC", "Lying Leg-Hip Raise", "bodyweight", "abdominals"],
        ["XVDdcoj", "Russian Twist", "bodyweight", "abdominals"],
        ["RJgzwny", "Mountain Climber", "bodyweight", "abdominals"],
        ["BMMolZ3", "Tuck Crunch", "bodyweight", "abdominals"]
      ]
    }
  };

  var ARABIC_DESCRIPTIONS = {
    DOoWcnA: 'اجلس على الجهاز وثبّت ظهرك على المسند، ثم ادفع المقبضين إلى الأمام حتى تقترب ذراعاك من الاستقامة دون قفل المرفقين. ارجع ببطء إلى وضع البداية وحافظ على صدرك مفتوحاً وكتفيك ثابتين.',
    SpYC0Kp: 'استلقِ على مقعد مستوٍ وامسك دمبلاً في كل يد فوق صدرك. أنزل الدمبلين ببطء إلى جانبي الصدر مع ثني المرفقين، ثم ادفعهما إلى الأعلى حتى يعودا فوق الصدر دون أن يتصادما.',
    EIeI8Vf: 'استلقِ على المقعد وثبّت قدميك على الأرض، وامسك البار بقبضة أوسع قليلاً من الكتفين. أنزل البار بتحكم إلى منتصف الصدر، ثم ادفعه إلى الأعلى مع إبقاء معصميك مستقيمين وظهرك ثابتاً.',
    ns0SIbU: 'استلقِ على مقعد مائل وامسك دمبلاً في كل يد فوق أعلى صدرك. أنزل الوزنين ببطء إلى جانبي الصدر، ثم ادفعهما إلى الأعلى وضمّهما قليلاً دون قفل المرفقين.',
    o17Jfkt: 'اجلس على جهاز الصدر المائل وثبّت ظهرك، ثم ادفع المقبضين إلى الأمام والأعلى بحركة ثابتة. ارجع ببطء حتى تشعر بتمدد خفيف في أعلى الصدر دون أن ترخي كتفيك.',
    v3xmPAR: 'اجلس على جهاز الفراشة وضع ساعديك أو يديك على المقبضين بحسب تصميم الجهاز. قرّب ذراعيك أمام صدرك مع عصر عضلات الصدر، ثم افتحهما ببطء إلى وضع البداية دون دفع الوزن بكتفيك.',
    '0CXGHya': 'قف بين بكرتين عاليتين وامسك مقبضاً في كل يد مع ميل بسيط إلى الأمام. قرّب يديك أمام أسفل صدرك بحركة قوسية، ثم افتح ذراعيك ببطء مع إبقاء ثنية خفيفة ثابتة في المرفقين.',
    yz9nUhF: 'استلقِ على مقعد وامسك دمبلاً في كل يد فوق صدرك مع ثنية خفيفة في المرفقين. افتح ذراعيك إلى الجانبين ببطء حتى مستوى الصدر تقريباً، ثم قرّبهما من جديد كأنك تحتضن شجرة كبيرة.',
    trqKQv2: 'استلقِ على مقعد تحت بار جهاز سميث وثبّت قدميك على الأرض. أنزل البار بتحكم إلى منتصف الصدر، ثم ادفعه إلى الأعلى على مسار الجهاز دون قفل المرفقين بقوة.',
    I4hDWkc: 'ضع يديك على الأرض تحت كتفيك واجعل جسمك خطاً مستقيماً من الرأس إلى الكعبين. اثنِ مرفقيك وأنزل صدرك نحو الأرض، ثم ادفع الأرض بيديك للعودة دون أن يهبط خصرك.',
    B1EVP9F: 'ضع يديك على مقعد أو سطح مرتفع ثابت واجعل جسمك مستقيماً. أنزل صدرك نحو السطح بثني المرفقين، ثم ادفع بيديك للعودة؛ كلما ارتفع السطح صار التمرين أسهل.',
    PAgTVaK: 'اركع على مسند جهاز المساعدة وامسك المقبضين، ثم انزل بجسمك ببطء مع ميل خفيف إلى الأمام حتى تشعر بتمدد في الصدر. ادفع بيديك للعودة إلى الأعلى دون هزّ الكتفين.',
    RVwzP10: 'اجلس أمام جهاز الكيبل وامسك البار بقبضة واسعة وذراعاك ممدودتان إلى الأعلى. اسحب البار إلى أعلى صدرك مع تقريب لوحي الكتف، ثم ارجع ببطء حتى تتمدد عضلات ظهرك.',
    '7F1DVzn': 'اجلس على جهاز السحب الأمامي وثبّت فخذيك تحت المسند. اسحب المقبضين إلى الأسفل نحو أعلى الصدر مع إبقاء جذعك ثابتاً، ثم ارفعهما ببطء إلى وضع البداية.',
    fUBheHs: 'اجلس أمام الكيبل المنخفض وضع قدميك على المسند وامسك المقبض بذراعين ممدودتين. اسحب المقبض نحو بطنك مع تقريب لوحي الكتف، ثم مدّ ذراعيك ببطء دون أن ينحني ظهرك.',
    '7I6LNUG': 'اجلس على جهاز التجديف وثبّت صدرك أو قدميك بحسب تصميم الجهاز. اسحب المقبضين نحو جانبي بطنك مع عصر أعلى الظهر، ثم ارجع ببطء حتى تتمدد ذراعاك.',
    v2DfH14: 'ضع ركبة ويداً على مقعد، وامسك دمبلاً باليد الأخرى وظهرك مستقيم. اسحب الدمبل نحو جانب بطنك مع إبقاء مرفقك قريباً من جسمك، ثم أنزله ببطء وكرر بالجهة الأخرى.',
    aaXr7ld: 'قف أو اجلس على جهاز التجديف بحسب تصميمه وامسك المقبضين وظهرك مستقيم. اسحب الوزن نحو بطنك مع تقريب لوحي الكتف، ثم ارجع ببطء دون أن تدور بجذعك.',
    kiJ4Z2K: 'اصعد على جهاز العقلة المساعد وضع ركبتيك أو قدميك على المسند وامسك المقبضين. اسحب جسمك إلى الأعلى حتى يقترب ذقنك من المقبضين، ثم انزل ببطء؛ زيادة الوزن المساعد تجعل التمرين أسهل.',
    x69MAlq: 'قف أمام بكرة عالية وامسك البار بذراعين ممدودتين وميّل جذعك قليلاً إلى الأمام. اسحب البار إلى الأسفل نحو فخذيك مع إبقاء مرفقيك شبه مستقيمين، ثم ارجع ببطء.',
    myfUsKf: 'اجلس مواجهاً جهاز الفراشة العكسي وامسك المقبضين أمامك. افتح ذراعيك إلى الخلف مع عصر أعلى الظهر والكتف الخلفي، ثم قرّبهما ببطء دون رفع كتفيك نحو أذنيك.',
    EAs3xL9: 'انحنِ من الوركين مع ظهر مستقيم وامسك دمبلاً في كل يد تحت صدرك. ارفع ذراعيك إلى الجانبين مع ثنية خفيفة في المرفقين، ثم أنزلهما ببطء دون تأرجح الجذع.',
    bZGHsAZ: 'امسك باراً منخفضاً أو حافة طاولة ثابتة واستلقِ تحتها وجسمك مستقيم. اسحب صدرك نحو البار مع تقريب لوحي الكتف، ثم انزل ببطء؛ كلما كان جسمك أكثر ميلاً صار التمرين أصعب.',
    zhMwOwE: 'ثبّت وركيك على مسند التمرين واجعل جذعك حراً وظهرك مستقيماً. انحنِ من الوركين إلى الأسفل ببطء، ثم ارفع جذعك حتى يستقيم جسمك دون المبالغة في تقويس أسفل الظهر.',
    rUXfn3R: 'اجلس على جهاز تمديد الظهر وثبّت قدميك وظهرك على المسند. ادفع المسند إلى الخلف بحركة بطيئة من الوركين والظهر، ثم ارجع إلى الأمام بتحكم دون استخدام الزخم.',
    '10Z2DXU': 'اجلس على جهاز دفع الأرجل وضع قدميك على المنصة بعرض الكتفين. ادفع المنصة حتى تقترب ركبتاك من الاستقامة دون قفلهما، ثم أنزلها ببطء حتى تنثني ركبتاك بزاوية مريحة.',
    yn8yg1r: 'امسك دمبلاً أمام صدرك وقف وقدماك بعرض الكتفين. انزل بالوركين إلى الخلف والأسفل مع إبقاء صدرك مرتفعاً وركبتيك باتجاه أصابع قدميك، ثم ادفع الأرض بقدميك للوقوف.',
    qXTaZnJ: 'ضع البار على أعلى ظهرك وقف وقدماك بعرض الكتفين. انزل بالوركين إلى الخلف والأسفل مع ظهر مستقيم وصدر مرتفع، ثم ادفع الأرض بقدميك للعودة إلى الوقوف.',
    my33uHU: 'اجلس على جهاز تمديد الأرجل وضع المسند فوق كاحليك. مدّ ركبتيك لرفع الوزن حتى تستقيم ساقاك تقريباً، ثم أنزل الوزن ببطء دون أن يرتطم ببقية الأوزان.',
    Zg3XY7P: 'اجلس على جهاز ثني الأرجل الخلفي وضع المسند خلف كاحليك. اسحب كعبيك إلى الأسفل والخلف مع تثبيت فخذيك، ثم ارجع ببطء حتى تتمدد عضلات الفخذ الخلفية.',
    '17lJ1kr': 'استلقِ على جهاز ثني الأرجل وضع المسند خلف كاحليك. اثنِ ركبتيك لرفع الوزن نحو الأرداف، ثم أنزله ببطء مع إبقاء وركيك ملتصقين بالمقعد.',
    rR0LJzx: 'امسك دمبلاً في كل يد أمام فخذيك واثنِ ركبتيك قليلاً. ادفع وركيك إلى الخلف وأنزل الدمبلين قرب ساقيك مع ظهر مستقيم، ثم ادفع وركيك إلى الأمام للوقوف وعصر الأرداف.',
    qKBpF7I: 'اجلس على الأرض وظهرك العلوي مسنود إلى مقعد، وضع البار فوق وركيك. ادفع الأرض بكعبيك وارفع وركيك حتى يستقيم جسمك من الكتفين إلى الركبتين، ثم انزل ببطء.',
    RRWFUcw: 'امسك دمبلاً في كل يد واخطُ خطوة إلى الأمام. انزل حتى تنثني الركبتان بزاوية مريحة وجذعك مستقيم، ثم ادفع بقدمك الأمامية للعودة وكرر بالساق الأخرى.',
    aXtJhlg: 'قف أمام صندوق أو درجة ثابتة وامسك دمبلاً في كل يد. اصعد بقدم واحدة وادفع بكعبك حتى تقف فوق الصندوق، ثم انزل ببطء وكرر؛ بدّل الساق بعد إنهاء التكرارات أو بالتناوب.',
    CHpahtl: 'اجلس على جهاز إبعاد الورك وضع المسندين على الجهة الخارجية من ركبتيك. افتح ساقيك إلى الخارج مع تثبيت جذعك، ثم قرّبهما ببطء دون أن يرتطم الوزن.',
    oHsrypV: 'اجلس على جهاز تقريب الورك وضع المسندين على الجهة الداخلية من ركبتيك. قرّب ساقيك إلى الداخل بعصر العضلات الضامة، ثم افتحهما ببطء إلى وضع البداية.',
    HEJ6DIX: 'ثبّت حزام الكيبل حول كاحلك وقف ممسكاً بالجهاز للتوازن. ادفع ساقك إلى الخلف من الورك مع إبقاء ركبتك شبه مستقيمة، ثم ارجع ببطء دون تقويس أسفل ظهرك.',
    ykUOVze: 'قف على جهاز رفع السمانة وضع مقدمة قدميك على الحافة وكتفيك تحت المسند. ارفع كعبيك إلى أعلى ما تستطيع، ثم أنزلهما ببطء حتى تشعر بتمدد في السمانة.',
    znQUdHY: 'اجلس على مقعد له مسند ظهر وامسك دمبلاً في كل يد بجانب كتفيك. ادفع الدمبلين إلى الأعلى حتى تقترب ذراعاك من الاستقامة، ثم أنزلهما ببطء إلى مستوى الأذنين تقريباً.',
    '67n3r98': 'اجلس على جهاز ضغط الكتفين وثبّت ظهرك على المسند. ادفع المقبضين إلى الأعلى بحركة ثابتة دون قفل المرفقين، ثم ارجع ببطء إلى مستوى الكتفين.',
    PzQanLE: 'قف أو اجلس بين بكرة كيبل منخفضة وامسك مقبضاً في كل يد بجانب كتفيك. ادفع المقبضين إلى الأعلى حتى تستقيم ذراعاك تقريباً، ثم أنزلهما ببطء مع تثبيت جذعك.',
    kTbSH9h: 'اجلس على مقعد وامسك البار أمام أعلى صدرك بقبضة بعرض الكتفين. ادفع البار إلى الأعلى فوق رأسك مع تثبيت جذعك، ثم أنزله ببطء إلى مستوى الذقن أو أعلى الصدر.',
    DsgkuIt: 'قف وامسك دمبلاً في كل يد بجانب فخذيك مع ثنية خفيفة في المرفقين. ارفع ذراعيك إلى الجانبين حتى مستوى الكتفين، ثم أنزلهما ببطء دون تأرجح جسمك.',
    goJ6ezq: 'قف بجانب بكرة كيبل منخفضة وامسك المقبض باليد البعيدة عن الجهاز. ارفع ذراعك إلى الجانب حتى مستوى الكتف، ثم أنزلها ببطء وكرر بالجهة الأخرى.',
    dRTfGZT: 'اجلس على جهاز الرفع الجانبي وضع ذراعيك على المسندين. ارفع المسندين إلى الجانبين حتى مستوى الكتفين، ثم ارجع ببطء دون رفع كتفيك نحو أذنيك.',
    '3eGE2JC': 'قف وامسك دمبلاً في كل يد أمام فخذيك. ارفع ذراعيك إلى الأمام حتى مستوى الكتفين مع ثنية خفيفة في المرفقين، ثم أنزلهما ببطء دون دفع الوزن بظهرك.',
    NJzBsGJ: 'قف وامسك دمبلاً في كل يد بجانب جسمك وذراعاك مستقيمتان. ارفع كتفيك نحو أذنيك لعصر عضلات الترابيس، ثم أنزلهما ببطء دون تدوير الكتفين.',
    dG7tG5y: 'قف وامسك البار أمام فخذيك بقبضة بعرض الكتفين. ارفع كتفيك نحو أذنيك مع إبقاء ذراعيك مستقيمتين، ثم أنزل البار ببطء إلى وضع البداية.',
    NbVPDMW: 'قف وامسك دمبلاً في كل يد بجانب جسمك وراحتا يديك إلى الأمام. اثنِ مرفقيك لرفع الدمبلين نحو كتفيك مع تثبيت عضديك، ثم أنزلهما ببطء حتى تستقيم ذراعاك.',
    '25GPyDY': 'قف وامسك البار أمام فخذيك بقبضة بعرض الكتفين وراحتا يديك إلى الأمام. ارفع البار بثني المرفقين دون تحريك الكتفين، ثم أنزله ببطء إلى وضع البداية.',
    '6TG6x2w': 'امسك البار المتعرج من مواضع الانحناء المريحة لمعصميك وذراعاك بجانب جسمك. ارفع البار بثني المرفقين نحو صدرك، ثم أنزله ببطء مع تثبيت عضديك.',
    G08RZcQ: 'قف أمام بكرة كيبل منخفضة وامسك البار أو المقبض وذراعاك ممدودتان. اثنِ مرفقيك لسحب الوزن نحو كتفيك، ثم ارجع ببطء دون أن يتحرك جذعك.',
    '2NpxjC1': 'امسك دمبلاً في كل يد وراحتا يديك متقابلتان كأنك تمسك مطرقة. ارفع الدمبلين بثني المرفقين مع تثبيت عضديك، ثم أنزلهما ببطء إلى جانبي جسمك.',
    ye84CTU: 'اجلس على جهاز العضلة ذات الرأسين وضع عضديك على المسند وامسك المقبضين. اثنِ مرفقيك لرفع الوزن نحو كتفيك، ثم ارجع ببطء حتى تتمدد ذراعاك دون قفلهما بقوة.',
    gAwDzB3: 'قف أمام بكرة عالية وامسك مقبضاً على شكل حرف في ومرفقاك بجانب جسمك. ادفع المقبض إلى الأسفل حتى تستقيم ذراعاك، ثم ارجع ببطء دون أن يبتعد مرفقاك عن جذعك.',
    '2IxROQ1': 'قف وظهرك إلى جهاز الكيبل وامسك الحبل خلف رأسك ومرفقاك إلى الأمام. مدّ ذراعيك إلى الأعلى والأمام حتى تستقيما، ثم اثنِ المرفقين ببطء للعودة خلف الرأس.',
    Ser9eQp: 'اجلس على جهاز تمديد العضلة ثلاثية الرؤوس وثبّت عضديك على المسند. ادفع المقبضين إلى الأسفل أو الأمام حتى تستقيم ذراعاك، ثم ارجع ببطء دون رفع الكتفين.',
    J6Dx1Mu: 'استلقِ على مقعد وامسك البار بقبضة أضيق من الكتفين قليلاً ومرفقاك قريبان من جسمك. أنزل البار إلى أسفل صدرك بتحكم، ثم ادفعه إلى الأعلى لتشغيل الصدر والعضلة ثلاثية الرؤوس.',
    RrLske5: 'ضع يديك على حافة مقعد خلفك وقدماك على الأرض وركبتاك مثنيتان. انزل بجسمك بثني المرفقين إلى الخلف، ثم ادفع بيديك للعودة دون أن تبتعد كتفاك عن المقعد كثيراً.',
    x6KpKpq: 'ضع يديك على الأرض تحت صدرك وأقرب من المعتاد واجعل جسمك مستقيماً. انزل بثني المرفقين قريباً من جسمك، ثم ادفع الأرض بيديك للعودة مع تثبيت الخصر.',
    '82LxxkW': 'اجلس وضع ساعديك على فخذيك أو مقعد وامسك البار وراحتا يديك إلى الأعلى. حرّك معصميك فقط لرفع البار إلى الأعلى، ثم أنزله ببطء دون تحريك الساعدين.',
    '0IgNjSM': 'قف وامسك دمبلاً في كل يد وراحتا يديك إلى الخلف. ارفع الدمبلين بثني المرفقين مع تثبيت عضديك، ثم أنزلهما ببطء؛ يركز هذا التمرين على الساعدين والعضلة العضدية.',
    TFqbd8t: 'استلقِ على ظهرك واثنِ ركبتيك وضع قدميك على الأرض ويديك قرب رأسك أو صدرك. ارفع رأسك وكتفيك عن الأرض بعصر عضلات البطن، ثم انزل ببطء دون شدّ رقبتك بيديك.',
    nCU1Ekp: 'استلقِ على ظهرك وارفع ساقيك مع ثني الركبتين قليلاً. اسحب ركبتيك نحو صدرك وارفع وركيك قليلاً عن الأرض، ثم ارجع ببطء دون أن تسقط ساقاك.',
    '1ZFqTDN': 'استلقِ على ظهرك وضع يديك خلف رأسك وارفع ساقيك. قرّب مرفقك الأيمن من ركبتك اليسرى مع مدّ الساق الأخرى، ثم بدّل الجهتين بحركة ثابتة دون شدّ الرقبة.',
    '2gPfomN': 'استلقِ على ظهرك واثنِ ركبتيك وضع قدميك على الأرض. ارفع جذعك حتى نحو ثلاثة أرباع المسافة إلى وضع الجلوس، ثم انزل ببطء مع إبقاء أسفل ظهرك متحكماً بالحركة.',
    iny3m5y: 'استلقِ على ظهرك وارفع ذراعيك نحو السقف واثنِ وركيك وركبتيك بزاوية قائمة. أنزل ذراعاً والساق المقابلة لها ببطء مع تثبيت أسفل ظهرك، ثم ارجع وبدّل الجهتين.',
    '5VXmnV5': 'استند بساعدك على سطح مرتفع واجعل جسمك خطاً مستقيماً على جانب واحد. ثبّت وركيك مرتفعين وشدّ عضلات بطنك وخواصرك، ثم بدّل الجانب بعد انتهاء الوقت.',
    h1ezqSu: 'اتخذ وضع البلانك على يديك مع وضع ركبتيك على الأرض وجسمك مستقيماً. المس كتفك اليسرى بيدك اليمنى دون أن يدور وركاك، ثم بدّل اليدين بالتناوب ببطء.',
    '9IxJdtC': 'استلقِ على ظهرك وساقاك ممدودتان ويداك بجانب جسمك. ارفع ساقيك ووركيك قليلاً عن الأرض بعصر أسفل البطن، ثم أنزلهما ببطء دون أن ترخي ظهرك فجأة.',
    '03lzqwk': 'ثبّت ظهرك على مسند جهاز رفع الركبتين وامسك المقبضين وساقاك متدليتان. ارفع ركبتيك نحو صدرك بعصر عضلات البطن، ثم أنزلهما ببطء دون التأرجح.',
    XVDdcoj: 'اجلس على الأرض واثنِ ركبتيك وميّل جذعك إلى الخلف قليلاً مع ظهر مستقيم. أدر جذعك ويديك من جهة إلى أخرى ببطء، وحافظ على صدرك مفتوحاً وتنفسك ثابتاً.',
    RJgzwny: 'اتخذ وضع الضغط ويداك تحت كتفيك وجسمك مستقيم. قرّب ركبة نحو صدرك ثم بدّلها بسرعة بالركبة الأخرى كأنك تركض في مكانك، مع تثبيت الوركين قدر الإمكان.',
    BMMolZ3: 'اجلس على الأرض وميّل جذعك إلى الخلف قليلاً وارفع قدميك عن الأرض. قرّب ركبتيك وصدرك من بعضهما بعصر البطن، ثم مدّ جسمك ببطء دون أن تلمس قدماك الأرض.',
    NCmbLCw: 'قف أمام حائط وضع يديك عليه بمستوى الصدر وابتعد خطوة إلى الخلف. اثنِ مرفقيك وقرّب صدرك من الحائط مع جسم مستقيم، ثم ادفع بيديك للعودة؛ هذا أخف أشكال الضغط.',
    ZOuKWir: 'اتخذ وضع الضغط مع وضع ركبتيك على الأرض وجسمك مستقيماً من الرأس إلى الركبتين. أنزل صدرك نحو الأرض بثني المرفقين، ثم ادفع بيديك للعودة دون هبوط الخصر.',
    JmMVpR3: 'ضع يديك على الأرض أوسع من الكتفين واجعل جسمك مستقيماً. انزل بصدرك نحو الأرض مع فتح المرفقين إلى الجانبين قليلاً، ثم ادفع للعودة مع تثبيت البطن والوركين.',
    VPPtusI: 'امسك باراً منخفضاً أو حافة ثابتة واستلقِ تحتها وركبتاك مثنيتان وقدماك على الأرض. اسحب صدرك نحو البار مع تقريب لوحي الكتف، ثم انزل ببطء؛ ثني الركبتين يجعل التمرين أسهل.',
    wd4ds3s: 'قف وميّل جذعك قليلاً إلى الأمام ومدّ ذراعيك أمامك. اسحب مرفقيك إلى الخلف مع عصر لوحي الكتف كأنك تجدّف، ثم مدّ ذراعيك ببطء؛ ركّز على شدّ عضلات الظهر رغم عدم وجود وزن.',
    '3xK09Sk': 'انزل إلى وضع قرفصاء جزئي ومدّ ذراعيك أمامك وظهرك مستقيم. اسحب مرفقيك إلى الخلف مع عصر لوحي الكتف، ثم مدّ ذراعيك ببطء وابقَ ثابتاً في وضع القرفصاء.',
    '6YUfHPL': 'قف وقدماك بعرض الكتفين ومدّ ذراعيك أمامك للتوازن. انزل بالوركين إلى الخلف والأسفل مع صدر مرتفع وركبتين باتجاه أصابع القدمين، ثم ادفع الأرض بقدميك للوقوف.',
    u0cNiij: 'استلقِ على ظهرك واثنِ ركبتيك وضع قدميك على الأرض قرب وركيك. ادفع بكعبيك وارفع وركيك حتى يستقيم جسمك من الكتفين إلى الركبتين، ثم انزل ببطء.',
    kMzUs9Y: 'قف واخطُ خطوة إلى الأمام بوزن جسمك. انزل حتى تنثني الركبتان بزاوية مريحة وجذعك مستقيم، ثم ادفع بقدمك الأمامية للعودة وكرر بالساق الأخرى.',
    IZVHb27: 'اخطُ خطوة إلى الأمام وانزل حتى تنثني الركبتان بزاوية مريحة. ادفع بقدمك الأمامية وانتقل مباشرة إلى خطوة بالساق الأخرى، وحافظ على جذعك مستقيماً وخطواتك ثابتة.',
    '9E25EOx': 'قف بقدم أمام الأخرى بمسافة مريحة واجعل جذعك مستقيماً. انزل عمودياً بثني الركبتين حتى تقترب الركبة الخلفية من الأرض، ثم ادفع بالقدم الأمامية للعودة وبدّل الجهة.',
    '7WaDzyL': 'استلقِ على جانبك وساقاك ممدودتان وجسمك مستقيم. ارفع الساق العلوية إلى الأعلى دون تدوير الورك، ثم أنزلها ببطء وكرر قبل التبديل إلى الجانب الآخر.',
    c8f5cSY: 'استلقِ على جانبك وضع قدم الساق العلوية أمام الساق السفلية على الأرض. ارفع الساق السفلية قليلاً بعصر العضلات الداخلية للفخذ، ثم أنزلها ببطء وكرر قبل تبديل الجانب.',
    bJYHBIN: 'قف ممسكاً بحائط أو كرسي للتوازن وقدماك بعرض الوركين. ارفع كعبيك إلى أعلى ما تستطيع مع إبقاء ركبتيك مستقيمتين، ثم أنزلهما ببطء حتى تلامسا الأرض.',
    '6HmFgmx': 'قف بمقدمة قدميك على حافة درجة ثابتة وكعباك خارج الحافة، وامسك شيئاً ثابتاً للتوازن. ارفع كعبيك إلى الأعلى، ثم أنزلهما ببطء حتى تشعر بتمدد في السمانة.',
    i5cEhka: 'ضع قدميك على سطح مرتفع ويديك على الأرض تحت كتفيك وجسمك مستقيم. أنزل صدرك نحو الأرض بثني المرفقين، ثم ادفع بيديك للعودة؛ هذا الشكل أصعب ويركز أكثر على الكتفين وأعلى الصدر.',
    yRpV5TC: 'اتخذ وضع البلانك على يديك وجسمك مستقيماً وقدماك متباعدتين قليلاً للثبات. المس كتفك المقابلة بيد واحدة دون أن يدور وركاك، ثم بدّل اليدين ببطء.',
    soIB2rj: 'ضع يديك على الأرض تحت صدرك بحيث يتلامس إبهاماك وسبابتاك على شكل معين. انزل بجسمك المستقيم بثني المرفقين قريباً من جسمك، ثم ادفع للعودة؛ هذا الشكل يركز على العضلة ثلاثية الرؤوس.',
    '9RT8oQW': 'اجلس على الأرض وضع يديك خلفك وأصابعك باتجاه قدميك وركبتاك مثنيتان. ارفع وركيك قليلاً ثم انزل بثني المرفقين إلى الخلف، وادفع بيديك للعودة دون إجهاد الكتفين.',
    s0HKO2I: 'اركع وضع يديك على الأرض أمامك وجسمك مستقيماً من الرأس إلى الركبتين. اثنِ مرفقيك وأنزل ساعديك نحو الأرض ببطء، ثم ادفع بيديك للعودة مع تثبيت البطن والوركين.'
  };

  function curatedExercise(group, tuple) {
    return {
      id: tuple[0],
      name: tuple[1],
      gifUrl: 'https://static.exercisedb.dev/media/' + tuple[0] + '.gif',
      targetMuscles: [tuple[3]],
      bodyParts: [group.bodyPart],
      equipments: [tuple[2]],
      secondaryMuscles: [],
      instructions: ARABIC_DESCRIPTIONS[tuple[0]] ? [ARABIC_DESCRIPTIONS[tuple[0]]] : [],
      descriptionAr: ARABIC_DESCRIPTIONS[tuple[0]] || ''
    };
  }

  function getCuratedGroup(groupId, mode) {
    var key = normalizeWhitespace(groupId).toLowerCase();
    var group = Object.prototype.hasOwnProperty.call(GROUP_BY_ID, key) ? GROUP_BY_ID[key] : null;
    if (!group) return null;
    var source = CURATED_EXERCISES[mode === 'home' ? 'home' : 'gym'][group.id] || [];
    var list = [];
    for (var i = 0; i < source.length; i += 1) {
      var exercise = curatedExercise(group, source[i]);
      list.push(exercise);
      cacheExercise(exercise);
    }
    return { group: group, items: list };
  }

  function equipmentMatches(exercise, equipment) {
    if (!equipment) return true;
    var wanted = normalizeWhitespace(equipment).toLowerCase();
    for (var i = 0; i < exercise.equipments.length; i += 1) {
      var value = normalizeWhitespace(exercise.equipments[i]).toLowerCase();
      if (value === wanted) return true;
      if (wanted === 'machine' && /(^|\s)machine$/.test(value)) return true;
      if (wanted === 'barbell' && /(^|\s)barbell$/.test(value)) return true;
      if (wanted === 'bodyweight' && (value === 'body weight' || value === 'bodyweight')) return true;
    }
    return false;
  }

  function unknownGroupError(groupId) {
    return createUserError(
      'Unknown muscle group: ' + groupId,
      'مجموعة العضلات المطلوبة غير معروفة.'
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
    var limit = normalizeLimit(opts.limit, DEFAULT_LIMIT);
    var matches = [];
    var seen = Object.create(null);
    var modes = opts.mode === 'home' ? ['home'] : ['gym'];
    for (var m = 0; m < modes.length; m += 1) {
      for (var g = 0; g < MUSCLE_GROUPS.length; g += 1) {
        var curated = getCuratedGroup(MUSCLE_GROUPS[g].id, modes[m]);
        for (var i = 0; i < curated.items.length; i += 1) {
          var item = curated.items[i];
          if (item.targetMuscles[0].toLowerCase() === normalizedTarget && !seen[item.id]) {
            seen[item.id] = true;
            matches.push(item);
          }
        }
      }
    }
    return Promise.resolve(cloneExerciseList(matches.slice(0, limit)));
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
    var curated = getCuratedGroup(groupId, 'gym');
    if (!curated) return Promise.reject(unknownGroupError(groupId));
    var limit = normalizeLimit(opts.limit, DEFAULT_LIMIT);
    return Promise.resolve(cloneExerciseList(curated.items.slice(0, limit)));
  }

  // Home mode: curated bodyweight basics only.

  function fetchHomeGroup(groupId, options) {
    var opts = options || {};
    var curated = getCuratedGroup(groupId, 'home');
    if (!curated) return Promise.reject(unknownGroupError(groupId));
    var limit = normalizeLimit(opts.limit, DEFAULT_LIMIT);
    return Promise.resolve(cloneExerciseList(curated.items.slice(0, limit)));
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
    var curated = getCuratedGroup(groupId, opts.mode);
    if (!curated) return Promise.reject(unknownGroupError(groupId));
    var equipment = opts.mode === 'home' ? '' : normalizeWhitespace(opts.equipment || '').toLowerCase();
    var filtered = curated.items.filter(function (item) {
      return equipmentMatches(item, equipment);
    });
    var limit = Math.min(normalizeLimit(opts.limit, DEFAULT_LIMIT), MAX_API_LIMIT);
    var offset = Math.max(0, parseInt(opts.offset, 10) || 0);
    var page = filtered.slice(offset, offset + limit);
    return Promise.resolve({
      items: cloneExerciseList(page),
      total: filtered.length,
      hasMore: offset + page.length < filtered.length
    });
  }

  // Curated counts per group for the category cards.

  function fetchGroupCounts(mode) {
    var counts = {};
    for (var i = 0; i < MUSCLE_GROUPS.length; i += 1) {
      var curated = getCuratedGroup(MUSCLE_GROUPS[i].id, mode);
      counts[MUSCLE_GROUPS[i].id] = curated ? curated.items.length : 0;
    }
    return Promise.resolve(counts);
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
    var trimmed = normalizeWhitespace(query).toLowerCase();
    if (!trimmed) return Promise.resolve([]);
    var terms = trimmed.split(' ').filter(Boolean);
    var limit = normalizeLimit(opts.limit, DEFAULT_LIMIT);
    var matches = [];
    var seen = Object.create(null);
    for (var g = 0; g < MUSCLE_GROUPS.length; g += 1) {
      var curated = getCuratedGroup(MUSCLE_GROUPS[g].id, opts.mode);
      for (var i = 0; i < curated.items.length; i += 1) {
        var item = curated.items[i];
        var haystack = (item.name + ' ' + item.equipments.join(' ') + ' ' + item.targetMuscles.join(' ')).toLowerCase();
        var allTermsMatch = terms.every(function (term) {
          return haystack.indexOf(term) !== -1;
        });
        if (allTermsMatch && !seen[item.id]) {
          seen[item.id] = true;
          matches.push(item);
        }
      }
    }
    return Promise.resolve(cloneExerciseList(matches.slice(0, limit)));
  }


  function getExerciseDescription(id) {
    return ARABIC_DESCRIPTIONS[normalizeWhitespace(id)] || '';
  }

  function findCuratedExercise(id) {
    var wanted = normalizeWhitespace(id);
    var modes = ['gym', 'home'];
    for (var m = 0; m < modes.length; m += 1) {
      for (var g = 0; g < MUSCLE_GROUPS.length; g += 1) {
        var curated = getCuratedGroup(MUSCLE_GROUPS[g].id, modes[m]);
        for (var i = 0; i < curated.items.length; i += 1) {
          if (curated.items[i].id === wanted) return cloneExercise(curated.items[i]);
        }
      }
    }
    return null;
  }

  function fetchById(id, options) {
    var opts = options || {};
    var trimmed = normalizeWhitespace(id);
    if (!trimmed) {
      return Promise.resolve(null);
    }

    var curatedExercise = findCuratedExercise(trimmed);
    if (curatedExercise) {
      return Promise.resolve(curatedExercise);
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
      normalized.descriptionAr = getExerciseDescription(normalized.id) ||
        'تمرين يستهدف ' + translateMuscle(normalized.targetMuscles[0] || '') + ' باستخدام ' + translateEquipment(normalized.equipments[0] || '') + '. نفّذ الحركة ببطء وتحكم، وحافظ على وضعية ثابتة وتنفس منتظم، وتوقف إذا شعرت بألم حاد.';
      normalized.instructions = [normalized.descriptionAr];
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
    getExerciseDescription: getExerciseDescription,
    formatTerm: formatTerm,
    translateEquipment: translateEquipment,
    translateMuscle: translateMuscle,
    clearCache: clearCache
  };
})(typeof window !== 'undefined' ? window : globalThis);
