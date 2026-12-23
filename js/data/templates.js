// One-Tap Starter Workout Splits — every exerciseId is verified against js/data/exercises.js

export const STARTER_TEMPLATES = [
  {
    id: 'ppl-3',
    mode: 'gym',
    daysPerWeek: 3,
    levelAr: 'مبتدئ – متوسط',
    levelEn: 'Beginner – Intermediate',
    titleAr: 'دفع / سحب / أرجل (PPL)',
    titleEn: 'Push / Pull / Legs',
    descAr: 'التقسيم الأشهر والأكثر توازناً: يوم للصدر والأكتاف والترايسبس، يوم للظهر والبايسبس، ويوم للأرجل والبطن.',
    descEn: 'The classic balanced 3-day split: pressing muscles, pulling muscles, and lower body + core with ample recovery.',
    days: {
      sun: {
        focusAr: 'دفع · صدر + أكتاف + ترايسبس',
        focusEn: 'Push · Chest, Shoulders & Triceps',
        items: [
          { exerciseId: 'DOoWcnA', sets: 3, reps: '10' },
          { exerciseId: 'ns0SIbU', sets: 3, reps: '10' },
          { exerciseId: 'znQUdHY', sets: 3, reps: '10' },
          { exerciseId: 'DsgkuIt', sets: 3, reps: '12' },
          { exerciseId: 'gAwDzB3', sets: 3, reps: '12' }
        ]
      },
      tue: {
        focusAr: 'سحب · ظهر + كتف خلفي + بايسبس',
        focusEn: 'Pull · Back, Rear Delts & Biceps',
        items: [
          { exerciseId: 'RVwzP10', sets: 3, reps: '10' },
          { exerciseId: 'fUBheHs', sets: 3, reps: '10' },
          { exerciseId: 'myfUsKf', sets: 3, reps: '12' },
          { exerciseId: 'NbVPDMW', sets: 3, reps: '12' },
          { exerciseId: '2NpxjC1', sets: 3, reps: '12' }
        ]
      },
      thu: {
        focusAr: 'أرجل + بطن',
        focusEn: 'Legs & Core',
        items: [
          { exerciseId: '10Z2DXU', sets: 3, reps: '10' },
          { exerciseId: 'rR0LJzx', sets: 3, reps: '10' },
          { exerciseId: 'my33uHU', sets: 3, reps: '12' },
          { exerciseId: 'Zg3XY7P', sets: 3, reps: '12' },
          { exerciseId: 'TFqbd8t', sets: 3, reps: '15' }
        ]
      }
    }
  },
  {
    id: 'upper-lower-4',
    mode: 'gym',
    daysPerWeek: 4,
    levelAr: 'متوسط',
    levelEn: 'Intermediate',
    titleAr: 'علوي / سفلي (4 أيام)',
    titleEn: 'Upper / Lower (4-Day)',
    descAr: 'تدريب الجزء العلوي مرتين والسفلي مرتين أسبوعياً لتطوير القوة والحجم العضلي مع توزيع ذكي للجهد.',
    descEn: 'Train upper body twice and lower body twice each week for strong compound lifts and balanced hypertrophy.',
    days: {
      sun: {
        focusAr: 'علوي A · قوة مركّبة',
        focusEn: 'Upper A · Compound Focus',
        items: [
          { exerciseId: 'EIeI8Vf', sets: 4, reps: '8' },
          { exerciseId: 'RVwzP10', sets: 3, reps: '10' },
          { exerciseId: 'znQUdHY', sets: 3, reps: '10' },
          { exerciseId: '7I6LNUG', sets: 3, reps: '10' },
          { exerciseId: '6TG6x2w', sets: 3, reps: '12' },
          { exerciseId: 'gAwDzB3', sets: 3, reps: '12' }
        ]
      },
      mon: {
        focusAr: 'سفلي A · سكوات وفخذ أمامي',
        focusEn: 'Lower A · Quads & Core',
        items: [
          { exerciseId: 'qXTaZnJ', sets: 4, reps: '8' },
          { exerciseId: 'rR0LJzx', sets: 3, reps: '10' },
          { exerciseId: 'my33uHU', sets: 3, reps: '12' },
          { exerciseId: 'ykUOVze', sets: 3, reps: '15' },
          { exerciseId: 'iny3m5y', sets: 3, reps: '12' }
        ]
      },
      wed: {
        focusAr: 'علوي B · تضخيم وعزل',
        focusEn: 'Upper B · Volume & Isolation',
        items: [
          { exerciseId: 'ns0SIbU', sets: 3, reps: '10' },
          { exerciseId: 'v2DfH14', sets: 3, reps: '10' },
          { exerciseId: 'v3xmPAR', sets: 3, reps: '12' },
          { exerciseId: 'DsgkuIt', sets: 3, reps: '12' },
          { exerciseId: '2NpxjC1', sets: 3, reps: '12' },
          { exerciseId: '2IxROQ1', sets: 3, reps: '12' }
        ]
      },
      thu: {
        focusAr: 'سفلي B · أرداف وفخذ خلفي',
        focusEn: 'Lower B · Hamstrings & Glutes',
        items: [
          { exerciseId: '10Z2DXU', sets: 3, reps: '10' },
          { exerciseId: '17lJ1kr', sets: 3, reps: '12' },
          { exerciseId: 'qKBpF7I', sets: 3, reps: '10' },
          { exerciseId: 'RRWFUcw', sets: 3, reps: '10' },
          { exerciseId: 'nCU1Ekp', sets: 3, reps: '15' }
        ]
      }
    }
  },
  {
    id: 'full-body-3',
    mode: 'gym',
    daysPerWeek: 3,
    levelAr: 'مثالي للمبتدئين',
    levelEn: 'Best for Beginners',
    titleAr: 'جسم كامل للمبتدئين (3 أيام)',
    titleEn: 'Full Body Foundations',
    descAr: 'ثلاث جلسات شاملة وسهلة التنفيذ تستهدف كامل الجسم في كل حصة لبناء العادة والأساس العضلي بسرعة.',
    descEn: 'Three approachable full-body sessions hitting every major muscle group with beginner-friendly machines and dumbbells.',
    days: {
      sun: {
        focusAr: 'جسم كامل A',
        focusEn: 'Full Body A',
        items: [
          { exerciseId: 'DOoWcnA', sets: 3, reps: '10' },
          { exerciseId: 'RVwzP10', sets: 3, reps: '10' },
          { exerciseId: 'yn8yg1r', sets: 3, reps: '10' },
          { exerciseId: 'DsgkuIt', sets: 3, reps: '12' },
          { exerciseId: 'TFqbd8t', sets: 3, reps: '15' }
        ]
      },
      tue: {
        focusAr: 'جسم كامل B',
        focusEn: 'Full Body B',
        items: [
          { exerciseId: 'SpYC0Kp', sets: 3, reps: '10' },
          { exerciseId: 'fUBheHs', sets: 3, reps: '10' },
          { exerciseId: 'rR0LJzx', sets: 3, reps: '10' },
          { exerciseId: 'NbVPDMW', sets: 3, reps: '12' },
          { exerciseId: 'gAwDzB3', sets: 3, reps: '12' }
        ]
      },
      thu: {
        focusAr: 'جسم كامل C',
        focusEn: 'Full Body C',
        items: [
          { exerciseId: 'o17Jfkt', sets: 3, reps: '10' },
          { exerciseId: '7I6LNUG', sets: 3, reps: '10' },
          { exerciseId: '10Z2DXU', sets: 3, reps: '10' },
          { exerciseId: '67n3r98', sets: 3, reps: '10' },
          { exerciseId: 'iny3m5y', sets: 3, reps: '12' }
        ]
      }
    }
  },
  {
    id: 'home-bodyweight-3',
    mode: 'home',
    daysPerWeek: 3,
    levelAr: 'بدون معدات',
    levelEn: 'Zero Equipment',
    titleAr: 'تمرين منزلي بوزن الجسم',
    titleEn: 'Home Bodyweight',
    descAr: 'برنامج بيتي كامل بوزن الجسم فقط، يغطي الجزء العلوي والسفلي والبطن بدون الحاجة لأي أجهزة أو أوزان.',
    descEn: 'A complete 3-day at-home bodyweight plan covering upper body, lower body, and core with no equipment needed.',
    days: {
      sun: {
        focusAr: 'علوي · ضغط وسحب',
        focusEn: 'Upper · Push & Pull',
        items: [
          { exerciseId: 'I4hDWkc', sets: 3, reps: '12' },
          { exerciseId: 'B1EVP9F', sets: 3, reps: '12' },
          { exerciseId: 'bZGHsAZ', sets: 3, reps: '10' },
          { exerciseId: 'RrLske5', sets: 3, reps: '12' },
          { exerciseId: 'yRpV5TC', sets: 3, reps: '14' }
        ]
      },
      tue: {
        focusAr: 'أرجل وأرداف',
        focusEn: 'Lower Body & Glutes',
        items: [
          { exerciseId: '6YUfHPL', sets: 4, reps: '15' },
          { exerciseId: 'u0cNiij', sets: 3, reps: '15' },
          { exerciseId: 'kMzUs9Y', sets: 3, reps: '12' },
          { exerciseId: '9E25EOx', sets: 3, reps: '10' },
          { exerciseId: 'bJYHBIN', sets: 3, reps: '18' }
        ]
      },
      thu: {
        focusAr: 'جسم كامل وبطن',
        focusEn: 'Full Body & Core',
        items: [
          { exerciseId: 'ZOuKWir', sets: 3, reps: '14' },
          { exerciseId: 'wd4ds3s', sets: 3, reps: '15' },
          { exerciseId: 'IZVHb27', sets: 3, reps: '12' },
          { exerciseId: '1ZFqTDN', sets: 3, reps: '16' },
          { exerciseId: 'RJgzwny', sets: 3, reps: '30s' }
        ]
      }
    }
  }
];

export function getTemplateById(id) {
  return STARTER_TEMPLATES.find((tpl) => tpl.id === id) || null;
}
