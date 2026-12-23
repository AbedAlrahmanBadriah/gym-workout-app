// Curated bilingual exercise catalog (77 Gym slots + 43 Home slots = 95 unique exercises)
// Preserves all verified ExerciseDB media IDs and handcrafted Arabic coaching notes,
// enriched with Arabic display names and English coaching instructions for bilingual search & UI.

export const MUSCLE_GROUPS = [
  { id: 'chest', labelAr: 'الصدر', labelEn: 'Chest', bodyPart: 'chest' },
  { id: 'back', labelAr: 'الظهر', labelEn: 'Back', bodyPart: 'back' },
  { id: 'legs', labelAr: 'الأرجل', labelEn: 'Legs', bodyPart: 'upper legs' },
  { id: 'shoulders', labelAr: 'الأكتاف', labelEn: 'Shoulders', bodyPart: 'shoulders' },
  { id: 'arms', labelAr: 'الذراعان', labelEn: 'Arms', bodyPart: 'upper arms' },
  { id: 'abs', labelAr: 'البطن', labelEn: 'Abs', bodyPart: 'waist' }
];

export const EQUIPMENT_FILTERS = [
  { id: '', labelAr: 'الكل', labelEn: 'All' },
  { id: 'barbell', labelAr: 'بار حديد', labelEn: 'Barbell' },
  { id: 'dumbbell', labelAr: 'دمبل', labelEn: 'Dumbbell' },
  { id: 'cable', labelAr: 'كيبل', labelEn: 'Cable' },
  { id: 'machine', labelAr: 'جهاز', labelEn: 'Machine' },
  { id: 'bodyweight', labelAr: 'وزن الجسم', labelEn: 'Bodyweight' }
];

export const MUSCLE_TRANSLATIONS = {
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
  'delts': 'الأكتاف',
  'deltoids': 'الأكتاف',
  'shoulders': 'الأكتاف',
  'biceps': 'البايسبس',
  'triceps': 'الترايسبس',
  'forearms': 'الساعدان',
  'quads': 'الفخذ الأمامي',
  'quadriceps': 'الفخذ الأمامي',
  'hamstrings': 'الفخذ الخلفي',
  'glutes': 'الأرداف',
  'calves': 'السمانة',
  'adductors': 'العضلات الضامة',
  'abductors': 'العضلات المبعدة',
  'waist': 'الخصر',
  'upper legs': 'الفخذان',
  'upper arms': 'أعلى الذراع'
};

export const MUSCLE_LABELS_EN = {
  'abs': 'Abs',
  'abdominals': 'Abdominals',
  'pectorals': 'Pectorals',
  'chest': 'Chest',
  'latissimus dorsi': 'Lats',
  'lats': 'Lats',
  'upper back': 'Upper Back',
  'spine': 'Lower Back',
  'traps': 'Traps',
  'deltoids': 'Deltoids',
  'biceps': 'Biceps',
  'triceps': 'Triceps',
  'forearms': 'Forearms',
  'quadriceps': 'Quadriceps',
  'hamstrings': 'Hamstrings',
  'glutes': 'Glutes',
  'calves': 'Calves',
  'adductors': 'Adductors',
  'abductors': 'Abductors'
};

export const EQUIPMENT_TRANSLATIONS = {
  'barbell': 'بار حديد',
  'ez barbell': 'بار EZ متعرج',
  'dumbbell': 'دمبل',
  'cable': 'جهاز كيبل',
  'machine': 'جهاز',
  'leverage machine': 'جهاز مساعد',
  'smith machine': 'جهاز سميث',
  'bodyweight': 'وزن الجسم',
  'body weight': 'وزن الجسم'
};

export const EQUIPMENT_LABELS_EN = {
  'barbell': 'Barbell',
  'ez barbell': 'EZ-Bar',
  'dumbbell': 'Dumbbell',
  'cable': 'Cable',
  'machine': 'Machine',
  'leverage machine': 'Assisted Machine',
  'smith machine': 'Smith Machine',
  'bodyweight': 'Bodyweight',
  'body weight': 'Bodyweight'
};

const GROUP_SLOTS = {
  gym: {
    chest: [
      ['DOoWcnA', 'Machine Chest Press', 'machine', 'pectorals'],
      ['SpYC0Kp', 'Dumbbell Bench Press', 'dumbbell', 'pectorals'],
      ['EIeI8Vf', 'Barbell Bench Press', 'barbell', 'pectorals'],
      ['ns0SIbU', 'Dumbbell Incline Bench Press', 'dumbbell', 'pectorals'],
      ['o17Jfkt', 'Machine Incline Chest Press', 'machine', 'pectorals'],
      ['v3xmPAR', 'Machine Seated Fly', 'machine', 'pectorals'],
      ['0CXGHya', 'Cable Crossover', 'cable', 'pectorals'],
      ['yz9nUhF', 'Dumbbell Fly', 'dumbbell', 'pectorals'],
      ['trqKQv2', 'Smith Bench Press', 'smith machine', 'pectorals'],
      ['I4hDWkc', 'Push-Up', 'bodyweight', 'pectorals'],
      ['B1EVP9F', 'Incline Push-Up', 'bodyweight', 'pectorals'],
      ['PAgTVaK', 'Assisted Chest Dip (Kneeling)', 'leverage machine', 'pectorals']
    ],
    back: [
      ['RVwzP10', 'Cable Lat Pulldown', 'cable', 'latissimus dorsi'],
      ['7F1DVzn', 'Machine Front Pulldown', 'machine', 'upper back'],
      ['fUBheHs', 'Cable Seated Row', 'cable', 'upper back'],
      ['7I6LNUG', 'Machine Seated Row', 'machine', 'upper back'],
      ['v2DfH14', 'Single-Arm Dumbbell Bent-Over Row', 'dumbbell', 'upper back'],
      ['aaXr7ld', 'Machine T Bar Row', 'machine', 'upper back'],
      ['kiJ4Z2K', 'Assisted Pull-Up', 'leverage machine', 'latissimus dorsi'],
      ['x69MAlq', 'Cable Straight Arm Pulldown', 'cable', 'upper back'],
      ['myfUsKf', 'Machine Seated Reverse Fly', 'machine', 'upper back'],
      ['EAs3xL9', 'Dumbbell Reverse Fly', 'dumbbell', 'upper back'],
      ['bZGHsAZ', 'Inverted Row', 'bodyweight', 'upper back'],
      ['zhMwOwE', 'Hyperextension', 'bodyweight', 'spine'],
      ['rUXfn3R', 'Machine Back Extension', 'machine', 'spine']
    ],
    legs: [
      ['10Z2DXU', 'Sled 45° Leg Press', 'machine', 'glutes'],
      ['yn8yg1r', 'Dumbbell Goblet Squat', 'dumbbell', 'glutes'],
      ['qXTaZnJ', 'Barbell Full Squat', 'barbell', 'glutes'],
      ['my33uHU', 'Machine Leg Extension', 'machine', 'quadriceps'],
      ['Zg3XY7P', 'Machine Seated Leg Curl', 'machine', 'hamstrings'],
      ['17lJ1kr', 'Machine Lying Leg Curl', 'machine', 'hamstrings'],
      ['rR0LJzx', 'Dumbbell Romanian Deadlift', 'dumbbell', 'hamstrings'],
      ['qKBpF7I', 'Barbell Glute Bridge', 'barbell', 'glutes'],
      ['RRWFUcw', 'Dumbbell Lunge', 'dumbbell', 'glutes'],
      ['aXtJhlg', 'Dumbbell Step-Up', 'dumbbell', 'glutes'],
      ['CHpahtl', 'Machine Seated Hip Abduction', 'machine', 'abductors'],
      ['oHsrypV', 'Machine Seated Hip Adduction', 'machine', 'adductors'],
      ['HEJ6DIX', 'Cable Kickback', 'cable', 'glutes'],
      ['ykUOVze', 'Machine Standing Calf Raise', 'machine', 'calves']
    ],
    shoulders: [
      ['znQUdHY', 'Dumbbell Seated Shoulder Press', 'dumbbell', 'deltoids'],
      ['67n3r98', 'Machine Shoulder Press', 'machine', 'deltoids'],
      ['PzQanLE', 'Cable Shoulder Press', 'cable', 'deltoids'],
      ['kTbSH9h', 'Barbell Seated Overhead Press', 'barbell', 'deltoids'],
      ['DsgkuIt', 'Dumbbell Lateral Raise', 'dumbbell', 'deltoids'],
      ['goJ6ezq', 'Cable Lateral Raise', 'cable', 'deltoids'],
      ['dRTfGZT', 'Machine Lateral Raise', 'machine', 'deltoids'],
      ['myfUsKf', 'Machine Seated Reverse Fly', 'machine', 'deltoids'],
      ['EAs3xL9', 'Dumbbell Reverse Fly', 'dumbbell', 'deltoids'],
      ['3eGE2JC', 'Dumbbell Front Raise', 'dumbbell', 'deltoids'],
      ['NJzBsGJ', 'Dumbbell Shrug', 'dumbbell', 'traps'],
      ['dG7tG5y', 'Barbell Shrug', 'barbell', 'traps']
    ],
    arms: [
      ['NbVPDMW', 'Dumbbell Biceps Curl', 'dumbbell', 'biceps'],
      ['25GPyDY', 'Barbell Curl', 'barbell', 'biceps'],
      ['6TG6x2w', 'EZ-Bar Curl', 'ez barbell', 'biceps'],
      ['G08RZcQ', 'Cable Curl', 'cable', 'biceps'],
      ['2NpxjC1', 'Dumbbell Hammer Curl', 'dumbbell', 'biceps'],
      ['ye84CTU', 'Machine Preacher Curl', 'machine', 'biceps'],
      ['gAwDzB3', 'Cable Triceps Pushdown (V-Bar)', 'cable', 'triceps'],
      ['2IxROQ1', 'Cable Overhead Triceps Extension (Rope Attachment)', 'cable', 'triceps'],
      ['Ser9eQp', 'Machine Triceps Extension', 'machine', 'triceps'],
      ['J6Dx1Mu', 'Barbell Close-Grip Bench Press', 'barbell', 'triceps'],
      ['RrLske5', 'Bench Dip (Knees Bent)', 'bodyweight', 'triceps'],
      ['x6KpKpq', 'Close-Grip Push-Up', 'bodyweight', 'triceps'],
      ['82LxxkW', 'Barbell Wrist Curl', 'barbell', 'forearms'],
      ['0IgNjSM', 'Dumbbell Standing Reverse Curl', 'dumbbell', 'forearms']
    ],
    abs: [
      ['TFqbd8t', 'Crunch', 'bodyweight', 'abdominals'],
      ['nCU1Ekp', 'Reverse Crunch', 'bodyweight', 'abdominals'],
      ['1ZFqTDN', 'Bicycle Crunch', 'bodyweight', 'abdominals'],
      ['2gPfomN', '3/4 Sit-Up', 'bodyweight', 'abdominals'],
      ['iny3m5y', 'Dead Bug', 'bodyweight', 'abdominals'],
      ['5VXmnV5', 'Incline Side Plank', 'bodyweight', 'abdominals'],
      ['h1ezqSu', 'Kneeling Plank Tap Shoulder', 'bodyweight', 'abdominals'],
      ['9IxJdtC', 'Lying Leg-Hip Raise', 'bodyweight', 'abdominals'],
      ['03lzqwk', 'Assisted Hanging Knee Raise', 'machine', 'abdominals'],
      ['XVDdcoj', 'Russian Twist', 'bodyweight', 'abdominals'],
      ['RJgzwny', 'Mountain Climber', 'bodyweight', 'abdominals'],
      ['BMMolZ3', 'Tuck Crunch', 'bodyweight', 'abdominals']
    ]
  },
  home: {
    chest: [
      ['NCmbLCw', 'Wall Push-Up', 'bodyweight', 'pectorals'],
      ['ZOuKWir', 'Kneeling Push-Up', 'bodyweight', 'pectorals'],
      ['B1EVP9F', 'Incline Push-Up', 'bodyweight', 'pectorals'],
      ['I4hDWkc', 'Push-Up', 'bodyweight', 'pectorals'],
      ['JmMVpR3', 'Wide Hand Push-Up', 'bodyweight', 'pectorals'],
      ['x6KpKpq', 'Close-Grip Push-Up', 'bodyweight', 'pectorals']
    ],
    back: [
      ['VPPtusI', 'Inverted Row (Bent Knees)', 'bodyweight', 'upper back'],
      ['bZGHsAZ', 'Inverted Row', 'bodyweight', 'upper back'],
      ['wd4ds3s', 'Bodyweight Standing Row', 'bodyweight', 'upper back'],
      ['3xK09Sk', 'Bodyweight Squatting Row', 'bodyweight', 'upper back'],
      ['zhMwOwE', 'Hyperextension', 'bodyweight', 'spine']
    ],
    legs: [
      ['6YUfHPL', 'Bodyweight Squat', 'bodyweight', 'quadriceps'],
      ['u0cNiij', 'Glute Bridge', 'bodyweight', 'glutes'],
      ['kMzUs9Y', 'Forward Lunge', 'bodyweight', 'glutes'],
      ['IZVHb27', 'Walking Lunge', 'bodyweight', 'glutes'],
      ['9E25EOx', 'Split Squats', 'bodyweight', 'quadriceps'],
      ['7WaDzyL', 'Side Hip Abduction', 'bodyweight', 'abductors'],
      ['c8f5cSY', 'Side-Lying Hip Adduction', 'bodyweight', 'adductors'],
      ['bJYHBIN', 'Bodyweight Standing Calf Raise', 'bodyweight', 'calves'],
      ['6HmFgmx', 'Standing Calf Raise (On A Staircase)', 'bodyweight', 'calves']
    ],
    shoulders: [
      ['NCmbLCw', 'Wall Push-Up', 'bodyweight', 'deltoids'],
      ['B1EVP9F', 'Incline Push-Up', 'bodyweight', 'deltoids'],
      ['I4hDWkc', 'Push-Up', 'bodyweight', 'deltoids'],
      ['i5cEhka', 'Decline Push-Up', 'bodyweight', 'deltoids'],
      ['yRpV5TC', 'Shoulder Tap', 'bodyweight', 'deltoids'],
      ['h1ezqSu', 'Kneeling Plank Tap Shoulder', 'bodyweight', 'deltoids']
    ],
    arms: [
      ['ZOuKWir', 'Kneeling Push-Up', 'bodyweight', 'triceps'],
      ['x6KpKpq', 'Close-Grip Push-Up', 'bodyweight', 'triceps'],
      ['soIB2rj', 'Diamond Push-Up', 'bodyweight', 'triceps'],
      ['RrLske5', 'Bench Dip (Knees Bent)', 'bodyweight', 'triceps'],
      ['9RT8oQW', 'Bench Dip On Floor', 'bodyweight', 'triceps'],
      ['s0HKO2I', 'Bodyweight Kneeling Triceps Extension', 'bodyweight', 'triceps']
    ],
    abs: [
      ['TFqbd8t', 'Crunch', 'bodyweight', 'abdominals'],
      ['nCU1Ekp', 'Reverse Crunch', 'bodyweight', 'abdominals'],
      ['1ZFqTDN', 'Bicycle Crunch', 'bodyweight', 'abdominals'],
      ['2gPfomN', '3/4 Sit-Up', 'bodyweight', 'abdominals'],
      ['iny3m5y', 'Dead Bug', 'bodyweight', 'abdominals'],
      ['5VXmnV5', 'Incline Side Plank', 'bodyweight', 'abdominals'],
      ['h1ezqSu', 'Kneeling Plank Tap Shoulder', 'bodyweight', 'abdominals'],
      ['9IxJdtC', 'Lying Leg-Hip Raise', 'bodyweight', 'abdominals'],
      ['XVDdcoj', 'Russian Twist', 'bodyweight', 'abdominals'],
      ['RJgzwny', 'Mountain Climber', 'bodyweight', 'abdominals'],
      ['BMMolZ3', 'Tuck Crunch', 'bodyweight', 'abdominals']
    ]
  }
};

// Bilingual metadata: [nameAr, descriptionAr, descriptionEn]
const EXERCISE_COPY = {
  DOoWcnA: [
    'ضغط صدر على الجهاز',
    'اجلس على الجهاز وثبّت ظهرك على المسند، ثم ادفع المقبضين إلى الأمام حتى تقترب ذراعاك من الاستقامة دون قفل المرفقين. ارجع ببطء إلى وضع البداية وحافظ على صدرك مفتوحاً وكتفيك ثابتين.',
    'Sit tall with your upper back planted against the pad. Press the handles forward until your arms are nearly extended without locking your elbows, then return slowly under control.'
  ],
  SpYC0Kp: [
    'ضغط صدر بالدمبل مستوٍ',
    'استلقِ على مقعد مستوٍ وامسك دمبلاً في كل يد فوق صدرك. أنزل الدمبلين ببطء إلى جانبي الصدر مع ثني المرفقين، ثم ادفعهما إلى الأعلى حتى يعودا فوق الصدر دون أن يتصادما.',
    'Lie flat on a bench holding a dumbbell in each hand above your chest. Lower both weights smoothly to chest level with elbows angled slightly in, then press back up steadily.'
  ],
  EIeI8Vf: [
    'ضغط صدر بالبار (بنش برس)',
    'استلقِ على المقعد وثبّت قدميك على الأرض، وامسك البار بقبضة أوسع قليلاً من الكتفين. أنزل البار بتحكم إلى منتصف الصدر، ثم ادفعه إلى الأعلى مع إبقاء معصميك مستقيمين وظهرك ثابتاً.',
    'Lie on a flat bench with feet firmly planted and grip the bar slightly wider than shoulder-width. Lower the bar under control to mid-chest, then drive it straight back up with stacked wrists.'
  ],
  ns0SIbU: [
    'ضغط صدر عالٍ بالدمبل',
    'استلقِ على مقعد مائل وامسك دمبلاً في كل يد فوق أعلى صدرك. أنزل الوزنين ببطء إلى جانبي الصدر، ثم ادفعهما إلى الأعلى وضمّهما قليلاً دون قفل المرفقين.',
    'Lie on an incline bench holding dumbbells above your upper chest. Lower them slowly beside your chest, then press upward in a slight arc without banging the weights together.'
  ],
  o17Jfkt: [
    'ضغط صدر عالٍ على الجهاز',
    'اجلس على جهاز الصدر المائل وثبّت ظهرك، ثم ادفع المقبضين إلى الأمام والأعلى بحركة ثابتة. ارجع ببطء حتى تشعر بتمدد خفيف في أعلى الصدر دون أن ترخي كتفيك.',
    'Sit back on the incline chest press machine and grip the handles evenly. Press forward and upward smoothly, then lower with control until you feel a light stretch across the upper chest.'
  ],
  v3xmPAR: [
    'تفتيح صدر على جهاز الفراشة',
    'اجلس على جهاز الفراشة وضع ساعديك أو يديك على المقبضين بحسب تصميم الجهاز. قرّب ذراعيك أمام صدرك مع عصر عضلات الصدر، ثم افتحهما ببطء إلى وضع البداية دون دفع الوزن بكتفيك.',
    'Sit upright on the pec deck with your back supported. Bring the arms together in front of your chest, squeezing your pectorals for a beat before opening slowly back to the start.'
  ],
  '0CXGHya': [
    'تفتيح صدر بالكيبل (كروس أوفر)',
    'قف بين بكرتين عاليتين وامسك مقبضاً في كل يد مع ميل بسيط إلى الأمام. قرّب يديك أمام أسفل صدرك بحركة قوسية، ثم افتح ذراعيك ببطء مع إبقاء ثنية خفيفة ثابتة في المرفقين.',
    'Stand centered between high cable pulleys with a slight forward lean. Sweep both handles together in a smooth arc in front of your lower chest while keeping a soft bend in your elbows.'
  ],
  yz9nUhF: [
    'تفتيح صدر بالدمبل',
    'استلقِ على مقعد وامسك دمبلاً في كل يد فوق صدرك مع ثنية خفيفة في المرفقين. افتح ذراعيك إلى الجانبين ببطء حتى مستوى الصدر تقريباً، ثم قرّبهما من جديد كأنك تحتضن شجرة كبيرة.',
    'Lie flat holding dumbbells above your chest with slightly bent elbows. Open your arms wide to chest level until you feel a gentle stretch, then hug the weights back together.'
  ],
  trqKQv2: [
    'ضغط صدر على جهاز سميث',
    'استلقِ على مقعد تحت بار جهاز سميث وثبّت قدميك على الأرض. أنزل البار بتحكم إلى منتصف الصدر، ثم ادفعه إلى الأعلى على مسار الجهاز دون قفل المرفقين بقوة.',
    'Position a flat bench beneath the Smith bar with feet planted. Unlatch the bar, lower it steadily to mid-chest along the guided track, and press back up smoothly.'
  ],
  I4hDWkc: [
    'تمرين الضغط (بوش أب)',
    'ضع يديك على الأرض تحت كتفيك واجعل جسمك خطاً مستقيماً من الرأس إلى الكعبين. اثنِ مرفقيك وأنزل صدرك نحو الأرض، ثم ادفع الأرض بيديك للعودة دون أن يهبط خصرك.',
    'Place your hands under your shoulders and hold a rigid line from head to heels. Bend your elbows to lower your chest toward the floor, then push back up without letting your hips sag.'
  ],
  B1EVP9F: [
    'ضغط مائل على سطح مرتفع',
    'ضع يديك على مقعد أو سطح مرتفع ثابت واجعل جسمك مستقيماً. أنزل صدرك نحو السطح بثني المرفقين، ثم ادفع بيديك للعودة؛ كلما ارتفع السطح صار التمرين أسهل.',
    'Place your hands on a sturdy bench or elevated surface with your body in a straight plank. Lower your chest toward the edge and press back up cleanly.'
  ],
  PAgTVaK: [
    'غطس صدر مساعد على الجهاز',
    'اركع على مسند جهاز المساعدة وامسك المقبضين، ثم انزل بجسمك ببطء مع ميل خفيف إلى الأمام حتى تشعر بتمدد في الصدر. ادفع بيديك للعودة إلى الأعلى دون هزّ الكتفين.',
    'Kneel on the assisted dip pad and lean slightly forward. Lower yourself smoothly until your shoulders align near elbow height, then press back up while keeping shoulders down.'
  ],
  RVwzP10: [
    'سحب علوي للظهر بالكيبل',
    'اجلس أمام جهاز الكيبل وامسك البار بقبضة واسعة وذراعاك ممدودتان إلى الأعلى. اسحب البار إلى أعلى صدرك مع تقريب لوحي الكتف، ثم ارجع ببطء حتى تتمدد عضلات ظهرك.',
    'Sit secured under the thigh pad and grip the wide bar overhead. Pull the bar down to your upper chest by driving your elbows downward, then extend back up with control.'
  ],
  '7F1DVzn': [
    'سحب علوي على الجهاز',
    'اجلس على جهاز السحب الأمامي وثبّت فخذيك تحت المسند. اسحب المقبضين إلى الأسفل نحو أعلى الصدر مع إبقاء جذعك ثابتاً، ثم ارفعهما ببطء إلى وضع البداية.',
    'Lock your thighs under the support pad and keep your torso upright. Pull the handles down toward your upper chest, squeeze your lats, and return slowly.'
  ],
  fUBheHs: [
    'تجديف جالس بالكيبل',
    'اجلس أمام الكيبل المنخفض وضع قدميك على المسند وامسك المقبض بذراعين ممدودتين. اسحب المقبض نحو بطنك مع تقريب لوحي الكتف، ثم مدّ ذراعيك ببطء دون أن ينحني ظهرك.',
    'Sit tall with feet braced on the platform and a neutral spine. Pull the handle toward your midsection while squeezing your shoulder blades together, then extend smoothly.'
  ],
  '7I6LNUG': [
    'تجديف جالس على الجهاز',
    'اجلس على جهاز التجديف وثبّت صدرك أو قدميك بحسب تصميم الجهاز. اسحب المقبضين نحو جانبي بطنك مع عصر أعلى الظهر، ثم ارجع ببطء حتى تتمدد ذراعاك.',
    'Brace your chest against the pad and grab the handles. Drive your elbows back beside your ribs to squeeze your upper back, then lengthen your arms slowly.'
  ],
  v2DfH14: [
    'سحب دمبل بذراع واحدة للظهر',
    'ضع ركبة ويداً على مقعد، وامسك دمبلاً باليد الأخرى وظهرك مستقيم. اسحب الدمبل نحو جانب بطنك مع إبقاء مرفقك قريباً من جسمك، ثم أنزله ببطء وكرر بالجهة الأخرى.',
    'Support one knee and hand on a bench with a flat back. Row the dumbbell toward your hip keeping your elbow tucked close, lower smoothly, and switch sides.'
  ],
  aaXr7ld: [
    'تجديف T-Bar على الجهاز',
    'قف أو اجلس على جهاز التجديف بحسب تصميمه وامسك المقبضين وظهرك مستقيم. اسحب الوزن نحو بطنك مع تقريب لوحي الكتف، ثم ارجع ببطء دون أن تدور بجذعك.',
    'Set your chest on the support pad with a tall spine. Pull the handles toward your lower chest while pinching your shoulder blades, then lower without swinging.'
  ],
  kiJ4Z2K: [
    'عقلة مساعدة على الجهاز',
    'اصعد على جهاز العقلة المساعد وضع ركبتيك أو قدميك على المسند وامسك المقبضين. اسحب جسمك إلى الأعلى حتى يقترب ذقنك من المقبضين، ثم انزل ببطء؛ زيادة الوزن المساعد تجعل التمرين أسهل.',
    'Kneel or stand on the assisted platform and grip the overhead handles. Pull your chest toward the bar until your chin nears the handles, then lower all the way down smoothly.'
  ],
  x69MAlq: [
    'سحب كيبل بذراعين مستقيمتين',
    'قف أمام بكرة عالية وامسك البار بذراعين ممدودتين وميّل جذعك قليلاً إلى الأمام. اسحب البار إلى الأسفل نحو فخذيك مع إبقاء مرفقيك شبه مستقيمين، ثم ارجع ببطء.',
    'Stand facing a high pulley with a slight hip hinge and near-straight arms. Sweep the bar down to your thighs using your lats, pause briefly, and return slowly.'
  ],
  myfUsKf: [
    'فراشة عكسية للكتف الخلفي والظهر',
    'اجلس مواجهاً جهاز الفراشة العكسي وامسك المقبضين أمامك. افتح ذراعيك إلى الخلف مع عصر أعلى الظهر والكتف الخلفي، ثم قرّبهما ببطء دون رفع كتفيك نحو أذنيك.',
    'Sit facing the reverse fly pad and grasp the handles at shoulder height. Open your arms outward and back while keeping shoulders relaxed, then return with control.'
  ],
  EAs3xL9: [
    'تفتيح خلفي بالدمبل',
    'انحنِ من الوركين مع ظهر مستقيم وامسك دمبلاً في كل يد تحت صدرك. ارفع ذراعيك إلى الجانبين مع ثنية خفيفة في المرفقين، ثم أنزلهما ببطء دون تأرجح الجذع.',
    'Hinge forward at the hips with a flat back and dumbbells hanging beneath your chest. Raise your arms out to the sides with softly bent elbows, then lower slowly.'
  ],
  bZGHsAZ: [
    'تجديف معكوس بوزن الجسم',
    'امسك باراً منخفضاً أو حافة طاولة ثابتة واستلقِ تحتها وجسمك مستقيم. اسحب صدرك نحو البار مع تقريب لوحي الكتف، ثم انزل ببطء؛ كلما كان جسمك أكثر ميلاً صار التمرين أصعب.',
    'Grip a sturdy low bar or table edge and hang underneath with a straight body. Pull your chest up to the bar while squeezing your upper back, then lower under control.'
  ],
  zhMwOwE: [
    'تمديد أسفل الظهر (هايبر إكستنشن)',
    'ثبّت وركيك على مسند التمرين واجعل جذعك حراً وظهرك مستقيماً. انحنِ من الوركين إلى الأسفل ببطء، ثم ارفع جذعك حتى يستقيم جسمك دون المبالغة في تقويس أسفل الظهر.',
    'Anchor your hips on the pad with a straight spine. Hinge down smoothly from the hips, then raise your torso back to a neutral line without hyperextending your lower back.'
  ],
  rUXfn3R: [
    'تمديد الظهر على الجهاز',
    'اجلس على جهاز تمديد الظهر وثبّت قدميك وظهرك على المسند. ادفع المسند إلى الخلف بحركة بطيئة من الوركين والظهر، ثم ارجع إلى الأمام بتحكم دون استخدام الزخم.',
    'Sit firmly on the back extension machine with feet braced. Push back smoothly against the roller pad through your hips and spine, then return forward without momentum.'
  ],
  '10Z2DXU': [
    'دفع الأرجل على الجهاز (ليج برس)',
    'اجلس على جهاز دفع الأرجل وضع قدميك على المنصة بعرض الكتفين. ادفع المنصة حتى تقترب ركبتاك من الاستقامة دون قفلهما، ثم أنزلها ببطء حتى تنثني ركبتاك بزاوية مريحة.',
    'Sit with your lower back pressed into the pad and feet shoulder-width on the sled. Lower the platform under control to a comfortable depth, then press up without locking your knees.'
  ],
  yn8yg1r: [
    'سكوات جوبلت بالدمبل',
    'امسك دمبلاً أمام صدرك وقف وقدماك بعرض الكتفين. انزل بالوركين إلى الخلف والأسفل مع إبقاء صدرك مرتفعاً وركبتيك باتجاه أصابع قدميك، ثم ادفع الأرض بقدميك للوقوف.',
    'Hold one dumbbell vertically at chest height with feet shoulder-width apart. Sit your hips back and down keeping your chest tall, then drive through your whole foot to stand.'
  ],
  qXTaZnJ: [
    'سكوات كامل بالبار',
    'ضع البار على أعلى ظهرك وقف وقدماك بعرض الكتفين. انزل بالوركين إلى الخلف والأسفل مع ظهر مستقيم وصدر مرتفع، ثم ادفع الأرض بقدميك للعودة إلى الوقوف.',
    'Rest the barbell securely across your upper traps with feet shoulder-width apart. Brace your core, squat down smoothly with knees tracking over toes, and drive back up.'
  ],
  my33uHU: [
    'تمديد الفخذ الأمامي على الجهاز',
    'اجلس على جهاز تمديد الأرجل وضع المسند فوق كاحليك. مدّ ركبتيك لرفع الوزن حتى تستقيم ساقاك تقريباً، ثم أنزل الوزن ببطء دون أن يرتطم ببقية الأوزان.',
    'Align your knees with the machine pivot and set the pad above your ankles. Extend your legs smoothly to squeeze the quads at the top, then lower slowly.'
  ],
  Zg3XY7P: [
    'ثني الفخذ الخلفي جالساً',
    'اجلس على جهاز ثني الأرجل الخلفي وضع المسند خلف كاحليك. اسحب كعبيك إلى الأسفل والخلف مع تثبيت فخذيك، ثم ارجع ببطء حتى تتمدد عضلات الفخذ الخلفية.',
    'Secure the thigh pad snugly above your knees with the roller behind your ankles. Curl your heels underneath you to engage the hamstrings, then return smoothly.'
  ],
  '17lJ1kr': [
    'ثني الفخذ الخلفي مستلقياً',
    'استلقِ على جهاز ثني الأرجل وضع المسند خلف كاحليك. اثنِ ركبتيك لرفع الوزن نحو الأرداف، ثم أنزله ببطء مع إبقاء وركيك ملتصقين بالمقعد.',
    'Lie face-down with your hips pressed into the bench and the pad resting above your heels. Curl your legs toward your glutes, pause briefly, and lower with control.'
  ],
  rR0LJzx: [
    'ديدليفت روماني بالدمبل',
    'امسك دمبلاً في كل يد أمام فخذيك واثنِ ركبتيك قليلاً. ادفع وركيك إلى الخلف وأنزل الدمبلين قرب ساقيك مع ظهر مستقيم، ثم ادفع وركيك إلى الأمام للوقوف وعصر الأرداف.',
    'Hold dumbbells in front of your thighs with soft knees. Hinge your hips straight back keeping the weights close to your legs until you feel a hamstring stretch, then stand tall.'
  ],
  qKBpF7I: [
    'رفع الورك بالبار (جلوت بريدج)',
    'اجلس على الأرض وظهرك العلوي مسنود إلى مقعد، وضع البار فوق وركيك. ادفع الأرض بكعبيك وارفع وركيك حتى يستقيم جسمك من الكتفين إلى الركبتين، ثم انزل ببطء.',
    'Rest your upper back against a bench with a padded barbell across your hips. Drive through your heels to lift your hips to a straight tabletop, squeeze your glutes, and lower slowly.'
  ],
  RRWFUcw: [
    'طعنات بالدمبل (لنجز)',
    'امسك دمبلاً في كل يد واخطُ خطوة إلى الأمام. انزل حتى تنثني الركبتان بزاوية مريحة وجذعك مستقيم، ثم ادفع بقدمك الأمامية للعودة وكرر بالساق الأخرى.',
    'Hold a dumbbell in each hand and step forward into a lunge. Lower your back knee smoothly with an upright torso, push off your front foot to return, and alternate legs.'
  ],
  aXtJhlg: [
    'صعود الدرجة بالدمبل',
    'قف أمام صندوق أو درجة ثابتة وامسك دمبلاً في كل يد. اصعد بقدم واحدة وادفع بكعبك حتى تقف فوق الصندوق، ثم انزل ببطء وكرر؛ بدّل الساق بعد إنهاء التكرارات أو بالتناوب.',
    'Stand before a sturdy box holding dumbbells at your sides. Plant one full foot on top, drive through your heel to stand tall, step down slowly, and alternate sides.'
  ],
  CHpahtl: [
    'إبعاد الورك على الجهاز',
    'اجلس على جهاز إبعاد الورك وضع المسندين على الجهة الخارجية من ركبتيك. افتح ساقيك إلى الخارج مع تثبيت جذعك، ثم قرّبهما ببطء دون أن يرتطم الوزن.',
    'Sit tall with the pads against your outer knees. Press your legs outward smoothly using your outer glutes, pause briefly, and return slowly without slamming the stack.'
  ],
  oHsrypV: [
    'تقريب الورك على الجهاز',
    'اجلس على جهاز تقريب الورك وضع المسندين على الجهة الداخلية من ركبتيك. قرّب ساقيك إلى الداخل بعصر العضلات الضامة، ثم افتحهما ببطء إلى وضع البداية.',
    'Sit upright with the pads resting inside your knees. Squeeze your thighs together smoothly to work the inner thighs, then open back slowly to a comfortable stretch.'
  ],
  HEJ6DIX: [
    'ركلة خلفية للأرداف بالكيبل',
    'ثبّت حزام الكيبل حول كاحلك وقف ممسكاً بالجهاز للتوازن. ادفع ساقك إلى الخلف من الورك مع إبقاء ركبتك شبه مستقيمة، ثم ارجع ببطء دون تقويس أسفل ظهرك.',
    'Attach an ankle cuff to a low cable and hold the frame for balance. Extend your leg straight back from the hip without arching your lower back, then return smoothly.'
  ],
  ykUOVze: [
    'رفع السمانة واقفاً على الجهاز',
    'قف على جهاز رفع السمانة وضع مقدمة قدميك على الحافة وكتفيك تحت المسند. ارفع كعبيك إلى أعلى ما تستطيع، ثم أنزلهما ببطء حتى تشعر بتمدد في السمانة.',
    'Stand with the balls of your feet on the platform and shoulders under the pads. Press onto your toes for a full calf squeeze, then lower your heels slowly into a stretch.'
  ],
  znQUdHY: [
    'ضغط أكتاف جالس بالدمبل',
    'اجلس على مقعد له مسند ظهر وامسك دمبلاً في كل يد بجانب كتفيك. ادفع الدمبلين إلى الأعلى حتى تقترب ذراعاك من الاستقامة، ثم أنزلهما ببطء إلى مستوى الأذنين تقريباً.',
    'Sit tall with back support and dumbbells held at ear level. Press both weights overhead smoothly without locking your elbows, then lower back with control.'
  ],
  '67n3r98': [
    'ضغط أكتاف على الجهاز',
    'اجلس على جهاز ضغط الكتفين وثبّت ظهرك على المسند. ادفع المقبضين إلى الأعلى بحركة ثابتة دون قفل المرفقين، ثم ارجع ببطء إلى مستوى الكتفين.',
    'Adjust the seat so handles sit near shoulder height. Press overhead smoothly with your back against the pad, then return gently to the starting position.'
  ],
  PzQanLE: [
    'ضغط أكتاف بالكيبل',
    'قف أو اجلس بين بكرة كيبل منخفضة وامسك مقبضاً في كل يد بجانب كتفيك. ادفع المقبضين إلى الأعلى حتى تستقيم ذراعاك تقريباً، ثم أنزلهما ببطء مع تثبيت جذعك.',
    'Hold handles attached to low pulleys at shoulder height. Brace your core, press upward until your arms near full extension, and lower smoothly under constant tension.'
  ],
  kTbSH9h: [
    'ضغط أكتاف بالبار جالساً',
    'اجلس على مقعد وامسك البار أمام أعلى صدرك بقبضة بعرض الكتفين. ادفع البار إلى الأعلى فوق رأسك مع تثبيت جذعك، ثم أنزله ببطء إلى مستوى الذقن أو أعلى الصدر.',
    'Sit supported with a barbell resting in front of your upper chest. Press the bar straight overhead keeping ribs stacked, then lower steadily back to chin or collarbone height.'
  ],
  DsgkuIt: [
    'رفرفة جانبية بالدمبل',
    'قف وامسك دمبلاً في كل يد بجانب فخذيك مع ثنية خفيفة في المرفقين. ارفع ذراعيك إلى الجانبين حتى مستوى الكتفين، ثم أنزلهما ببطء دون تأرجح جسمك.',
    'Stand tall with dumbbells at your sides and a slight bend in your elbows. Raise your arms out to shoulder height without swinging, then lower slowly.'
  ],
  goJ6ezq: [
    'رفرفة جانبية بالكيبل',
    'قف بجانب بكرة كيبل منخفضة وامسك المقبض باليد البعيدة عن الجهاز. ارفع ذراعك إلى الجانب حتى مستوى الكتف، ثم أنزلها ببطء وكرر بالجهة الأخرى.',
    'Stand sideways to a low cable and grab the handle with your outside hand. Sweep your arm out to shoulder height smoothly, lower under control, and switch sides.'
  ],
  dRTfGZT: [
    'رفرفة جانبية على الجهاز',
    'اجلس على جهاز الرفع الجانبي وضع ذراعيك على المسندين. ارفع المسندين إلى الجانبين حتى مستوى الكتفين، ثم ارجع ببطء دون رفع كتفيك نحو أذنيك.',
    'Sit upright with your forearms against the pads. Lift your elbows outward to shoulder level keeping traps relaxed, then return slowly.'
  ],
  '3eGE2JC': [
    'رفرفة أمامية بالدمبل',
    'قف وامسك دمبلاً في كل يد أمام فخذيك. ارفع ذراعيك إلى الأمام حتى مستوى الكتفين مع ثنية خفيفة في المرفقين، ثم أنزلهما ببطء دون دفع الوزن بظهرك.',
    'Stand with dumbbells resting in front of your thighs. Raise your arms straight ahead to shoulder height with soft elbows, then lower slowly without leaning back.'
  ],
  NJzBsGJ: [
    'رفع الترابيس بالدمبل (شراجز)',
    'قف وامسك دمبلاً في كل يد بجانب جسمك وذراعاك مستقيمتان. ارفع كتفيك نحو أذنيك لعصر عضلات الترابيس، ثم أنزلهما ببطء دون تدوير الكتفين.',
    'Hold dumbbells at your sides with relaxed arms. Shrug your shoulders straight up toward your ears, hold briefly at the top, and lower smoothly without rolling.'
  ],
  dG7tG5y: [
    'رفع الترابيس بالبار',
    'قف وامسك البار أمام فخذيك بقبضة بعرض الكتفين. ارفع كتفيك نحو أذنيك مع إبقاء ذراعيك مستقيمتين، ثم أنزل البار ببطء إلى وضع البداية.',
    'Grip a barbell shoulder-width apart in front of your thighs. Lift your shoulders straight upward to contract the upper traps, pause, and lower slowly.'
  ],
  NbVPDMW: [
    'كيرل بايسبس بالدمبل',
    'قف وامسك دمبلاً في كل يد بجانب جسمك وراحتا يديك إلى الأمام. اثنِ مرفقيك لرفع الدمبلين نحو كتفيك مع تثبيت عضديك، ثم أنزلهما ببطء حتى تستقيم ذراعاك.',
    'Stand tall holding dumbbells with palms facing forward. Keep your upper arms tucked at your sides as you curl toward your shoulders, then lower all the way down slowly.'
  ],
  '25GPyDY': [
    'كيرل بايسبس بالبار',
    'قف وامسك البار أمام فخذيك بقبضة بعرض الكتفين وراحتا يديك إلى الأمام. ارفع البار بثني المرفقين دون تحريك الكتفين، ثم أنزله ببطء إلى وضع البداية.',
    'Hold a barbell shoulder-width with an underhand grip. Curl the bar smoothly toward your shoulders without swinging your torso, then lower under full control.'
  ],
  '6TG6x2w': [
    'كيرل بايسبس بالبار المتعرج (EZ)',
    'امسك البار المتعرج من مواضع الانحناء المريحة لمعصميك وذراعاك بجانب جسمك. ارفع البار بثني المرفقين نحو صدرك، ثم أنزله ببطء مع تثبيت عضديك.',
    'Grip the angled handles of an EZ-bar for wrist comfort. Keep elbows pinned near your ribs, curl up smoothly to squeeze the biceps, and lower slowly.'
  ],
  G08RZcQ: [
    'كيرل بايسبس بالكيبل',
    'قف أمام بكرة كيبل منخفضة وامسك البار أو المقبض وذراعاك ممدودتان. اثنِ مرفقيك لسحب الوزن نحو كتفيك، ثم ارجع ببطء دون أن يتحرك جذعك.',
    'Stand facing a low cable attachment with arms extended. Curl the handle toward your shoulders while keeping elbows stationary, then lower slowly against steady cable tension.'
  ],
  '2NpxjC1': [
    'كيرل مطرقة بالدمبل (هامر كيرل)',
    'امسك دمبلاً في كل يد وراحتا يديك متقابلتان كأنك تمسك مطرقة. ارفع الدمبلين بثني المرفقين مع تثبيت عضديك، ثم أنزلهما ببطء إلى جانبي جسمك.',
    'Hold dumbbells at your sides with palms facing each other (neutral grip). Curl smoothly toward your shoulders keeping elbows tucked, then lower with control.'
  ],
  ye84CTU: [
    'كيرل بايسبس على جهاز البريتشر',
    'اجلس على جهاز العضلة ذات الرأسين وضع عضديك على المسند وامسك المقبضين. اثنِ مرفقيك لرفع الوزن نحو كتفيك، ثم ارجع ببطء حتى تتمدد ذراعاك دون قفلهما بقوة.',
    'Rest the backs of your upper arms firmly on the angled pad. Curl the handles smoothly toward your shoulders, then lower nearly to full extension without snapping your elbows.'
  ],
  gAwDzB3: [
    'دفع ترايسبس بالكيبل (V-Bar)',
    'قف أمام بكرة عالية وامسك مقبضاً على شكل حرف في ومرفقاك بجانب جسمك. ادفع المقبض إلى الأسفل حتى تستقيم ذراعاك، ثم ارجع ببطء دون أن يبتعد مرفقاك عن جذعك.',
    'Stand facing a high pulley with elbows locked close to your sides. Press the V-bar down until your arms fully straighten, squeeze your triceps, and return smoothly.'
  ],
  '2IxROQ1': [
    'تمديد ترايسبس فوق الرأس بالحبل',
    'قف وظهرك إلى جهاز الكيبل وامسك الحبل خلف رأسك ومرفقاك إلى الأمام. مدّ ذراعيك إلى الأعلى والأمام حتى تستقيما، ثم اثنِ المرفقين ببطء للعودة خلف الرأس.',
    'Face away from the cable holding the rope overhead with elbows pointing forward. Extend your forearms smoothly until straight, then bend back slowly behind your head.'
  ],
  Ser9eQp: [
    'تمديد ترايسبس على الجهاز',
    'اجلس على جهاز تمديد العضلة ثلاثية الرؤوس وثبّت عضديك على المسند. ادفع المقبضين إلى الأسفل أو الأمام حتى تستقيم ذراعاك، ثم ارجع ببطء دون رفع الكتفين.',
    'Sit tall with your upper arms anchored on the pad. Press the handles smoothly until your arms straighten, then bend back under control keeping shoulders relaxed.'
  ],
  J6Dx1Mu: [
    'ضغط صدر بقبضة ضيقة للترايسبس',
    'استلقِ على مقعد وامسك البار بقبضة أضيق من الكتفين قليلاً ومرفقاك قريبان من جسمك. أنزل البار إلى أسفل صدرك بتحكم، ثم ادفعه إلى الأعلى لتشغيل الصدر والعضلة ثلاثية الرؤوس.',
    'Lie on a flat bench gripping the barbell slightly narrower than shoulder-width. Lower the bar to your lower chest with elbows tucked, then press powerfully back up.'
  ],
  RrLske5: [
    'غطس ترايسبس على المقعد',
    'ضع يديك على حافة مقعد خلفك وقدماك على الأرض وركبتاك مثنيتان. انزل بجسمك بثني المرفقين إلى الخلف، ثم ادفع بيديك للعودة دون أن تبتعد كتفاك عن المقعد كثيراً.',
    'Place your palms on the edge of a bench behind you with knees bent and feet planted. Lower your hips straight down by bending your elbows back, then press up smoothly.'
  ],
  x6KpKpq: [
    'ضغط بقبضة ضيقة (ترايسبس)',
    'ضع يديك على الأرض تحت صدرك وأقرب من المعتاد واجعل جسمك مستقيماً. انزل بثني المرفقين قريباً من جسمك، ثم ادفع الأرض بيديك للعودة مع تثبيت الخصر.',
    'Start in a plank with hands set narrower than shoulder-width. Keep your elbows brushing close to your ribs as you lower your chest, then press cleanly back up.'
  ],
  '82LxxkW': [
    'تمرين الساعد بالبار',
    'اجلس وضع ساعديك على فخذيك أو مقعد وامسك البار وراحتا يديك إلى الأعلى. حرّك معصميك فقط لرفع البار إلى الأعلى، ثم أنزله ببطء دون تحريك الساعدين.',
    'Sit with your forearms resting on your thighs or a bench, palms facing up. Curl the barbell upward using only your wrists, then lower smoothly into your fingertips.'
  ],
  '0IgNjSM': [
    'كيرل معكوس بالدمبل للساعد',
    'قف وامسك دمبلاً في كل يد وراحتا يديك إلى الخلف. ارفع الدمبلين بثني المرفقين مع تثبيت عضديك، ثم أنزلهما ببطء؛ يركز هذا التمرين على الساعدين والعضلة العضدية.',
    'Stand holding dumbbells with palms facing backward (overhand grip). Keep elbows pinned at your sides, curl the weights upward smoothly, and lower under control.'
  ],
  TFqbd8t: [
    'طحن البطن (كرنش)',
    'استلقِ على ظهرك واثنِ ركبتيك وضع قدميك على الأرض ويديك قرب رأسك أو صدرك. ارفع رأسك وكتفيك عن الأرض بعصر عضلات البطن، ثم انزل ببطء دون شدّ رقبتك بيديك.',
    'Lie on your back with knees bent and feet flat. Curl your shoulder blades off the mat by contracting your abs—not pulling your neck—then lower slowly.'
  ],
  nCU1Ekp: [
    'كرنش عكسي لأسفل البطن',
    'استلقِ على ظهرك وارفع ساقيك مع ثني الركبتين قليلاً. اسحب ركبتيك نحو صدرك وارفع وركيك قليلاً عن الأرض، ثم ارجع ببطء دون أن تسقط ساقاك.',
    'Lie flat with knees bent and lifted above your hips. Curl your knees toward your chest to gently lift your tailbone off the floor, then lower with control.'
  ],
  '1ZFqTDN': [
    'كرنش الدراجة للبطن والخواصر',
    'استلقِ على ظهرك وضع يديك خلف رأسك وارفع ساقيك. قرّب مرفقك الأيمن من ركبتك اليسرى مع مدّ الساق الأخرى، ثم بدّل الجهتين بحركة ثابتة دون شدّ الرقبة.',
    'Lie on your back with fingertips lightly behind your ears. Rotate one shoulder toward the opposite knee while extending the other leg, alternating in a controlled rhythm.'
  ],
  '2gPfomN': [
    'جلوس جزئي للبطن (3/4 سيت أب)',
    'استلقِ على ظهرك واثنِ ركبتيك وضع قدميك على الأرض. ارفع جذعك حتى نحو ثلاثة أرباع المسافة إلى وضع الجلوس، ثم انزل ببطء مع إبقاء أسفل ظهرك متحكماً بالحركة.',
    'Lie with knees bent and feet anchored. Smoothly curl your torso up roughly three-quarters of the way toward seated, pause, and roll back down slowly.'
  ],
  iny3m5y: [
    'تمرين الحشرة الميتة للثبات (ديد باغ)',
    'استلقِ على ظهرك وارفع ذراعيك نحو السقف واثنِ وركيك وركبتيك بزاوية قائمة. أنزل ذراعاً والساق المقابلة لها ببطء مع تثبيت أسفل ظهرك، ثم ارجع وبدّل الجهتين.',
    'Lie on your back with arms raised and knees bent at 90°. Press your lower back into the mat as you slowly extend one arm and the opposite leg, then return and switch.'
  ],
  '5VXmnV5': [
    'بلانك جانبي مائل',
    'استند بساعدك على سطح مرتفع واجعل جسمك خطاً مستقيماً على جانب واحد. ثبّت وركيك مرتفعين وشدّ عضلات بطنك وخواصرك، ثم بدّل الجانب بعد انتهاء الوقت.',
    'Support your forearm on a sturdy elevated surface with your body stacked in a straight line. Lift your hips, brace your obliques steadily, and repeat on the opposite side.'
  ],
  h1ezqSu: [
    'بلانك على الركبتين مع لمس الكتف',
    'اتخذ وضع البلانك على يديك مع وضع ركبتيك على الأرض وجسمك مستقيماً. المس كتفك اليسرى بيدك اليمنى دون أن يدور وركاك، ثم بدّل اليدين بالتناوب ببطء.',
    'Hold a kneeling plank with hands under shoulders and core braced. Tap one hand to the opposite shoulder slowly while keeping your hips square and steady.'
  ],
  '9IxJdtC': [
    'رفع الساقين مستلقياً',
    'استلقِ على ظهرك وساقاك ممدودتان ويداك بجانب جسمك. ارفع ساقيك ووركيك قليلاً عن الأرض بعصر أسفل البطن، ثم أنزلهما ببطء دون أن ترخي ظهرك فجأة.',
    'Lie flat with hands beside your hips and legs extended. Raise your legs up and gently lift your hips using your lower abs, then lower smoothly keeping your lower back anchored.'
  ],
  '03lzqwk': [
    'رفع الركبتين معلقاً على الجهاز',
    'ثبّت ظهرك على مسند جهاز رفع الركبتين وامسك المقبضين وساقاك متدليتان. ارفع ركبتيك نحو صدرك بعصر عضلات البطن، ثم أنزلهما ببطء دون التأرجح.',
    'Brace your back and forearms on the captain’s chair pads. Curl your knees up toward your chest by engaging your abs, pause, and lower slowly without swinging.'
  ],
  XVDdcoj: [
    'الالتفاف الروسي للخواصر',
    'اجلس على الأرض واثنِ ركبتيك وميّل جذعك إلى الخلف قليلاً مع ظهر مستقيم. أدر جذعك ويديك من جهة إلى أخرى ببطء، وحافظ على صدرك مفتوحاً وتنفسك ثابتاً.',
    'Sit with knees bent and lean back slightly with a tall chest. Rotate your ribcage steadily from side to side with controlled breathing.'
  ],
  RJgzwny: [
    'متسلق الجبال للبطن واللياقة',
    'اتخذ وضع الضغط ويداك تحت كتفيك وجسمك مستقيم. قرّب ركبة نحو صدرك ثم بدّلها بسرعة بالركبة الأخرى كأنك تركض في مكانك، مع تثبيت الوركين قدر الإمكان.',
    'Start in a high plank with hands stacked under shoulders. Drive one knee toward your chest then alternate briskly while keeping your hips level and core tight.'
  ],
  BMMolZ3: [
    'ضم الركبتين للبطن جالساً',
    'اجلس على الأرض وميّل جذعك إلى الخلف قليلاً وارفع قدميك عن الأرض. قرّب ركبتيك وصدرك من بعضهما بعصر البطن، ثم مدّ جسمك ببطء دون أن تلمس قدماك الأرض.',
    'Sit balanced on your sit bones with feet lifted off the floor. Draw your knees and chest together smoothly, then extend back out under control without dropping your heels.'
  ],
  NCmbLCw: [
    'ضغط على الحائط للمبتدئين',
    'قف أمام حائط وضع يديك عليه بمستوى الصدر وابتعد خطوة إلى الخلف. اثنِ مرفقيك وقرّب صدرك من الحائط مع جسم مستقيم، ثم ادفع بيديك للعودة؛ هذا أخف أشكال الضغط.',
    'Stand an arm’s length from a wall with palms placed at chest height. Bend your elbows to lean your chest toward the wall in a straight line, then press back smoothly.'
  ],
  ZOuKWir: [
    'ضغط على الركبتين',
    'اتخذ وضع الضغط مع وضع ركبتيك على الأرض وجسمك مستقيماً من الرأس إلى الركبتين. أنزل صدرك نحو الأرض بثني المرفقين، ثم ادفع بيديك للعودة دون هبوط الخصر.',
    'Set up in a kneeling push-up with a straight line from head to knees. Lower your chest smoothly between your hands, then push back up keeping your core braced.'
  ],
  JmMVpR3: [
    'ضغط بقبضة واسعة للصدر',
    'ضع يديك على الأرض أوسع من الكتفين واجعل جسمك مستقيماً. انزل بصدرك نحو الأرض مع فتح المرفقين إلى الجانبين قليلاً، ثم ادفع للعودة مع تثبيت البطن والوركين.',
    'Set your hands wider than shoulder-width in a solid plank. Lower your chest under control until close to the floor, then push straight back up.'
  ],
  VPPtusI: [
    'تجديف معكوس بركبتين مثنيتين',
    'امسك باراً منخفضاً أو حافة ثابتة واستلقِ تحتها وركبتاك مثنيتان وقدماك على الأرض. اسحب صدرك نحو البار مع تقريب لوحي الكتف، ثم انزل ببطء؛ ثني الركبتين يجعل التمرين أسهل.',
    'Hang beneath a sturdy low bar or edge with knees bent and feet flat on the floor. Pull your chest up while pinching your shoulder blades, then lower smoothly.'
  ],
  wd4ds3s: [
    'تجديف واقف بوزن الجسم',
    'قف وميّل جذعك قليلاً إلى الأمام ومدّ ذراعيك أمامك. اسحب مرفقيك إلى الخلف مع عصر لوحي الكتف كأنك تجدّف، ثم مدّ ذراعيك ببطء؛ ركّز على شدّ عضلات الظهر رغم عدم وجود وزن.',
    'Stand with a slight forward hinge and arms reaching ahead. Drive your elbows back firmly, squeezing your shoulder blades together for a beat before reaching forward again.'
  ],
  '3xK09Sk': [
    'تجديف من وضع القرفصاء الجزئي',
    'انزل إلى وضع قرفصاء جزئي ومدّ ذراعيك أمامك وظهرك مستقيم. اسحب مرفقيك إلى الخلف مع عصر لوحي الكتف، ثم مدّ ذراعيك ببطء وابقَ ثابتاً في وضع القرفصاء.',
    'Hold a steady partial squat with your spine tall and arms extended forward. Pull your elbows back forcefully to activate your upper back, then extend smoothly.'
  ],
  '6YUfHPL': [
    'سكوات بوزن الجسم',
    'قف وقدماك بعرض الكتفين ومدّ ذراعيك أمامك للتوازن. انزل بالوركين إلى الخلف والأسفل مع صدر مرتفع وركبتين باتجاه أصابع قدميك، ثم ادفع الأرض بقدميك للوقوف.',
    'Stand with feet shoulder-width apart and arms forward for balance. Sit your hips back and down keeping your chest lifted, then drive through your feet to stand tall.'
  ],
  u0cNiij: [
    'جسر الأرداف على الأرض (جلوت بريدج)',
    'استلقِ على ظهرك واثنِ ركبتيك وضع قدميك على الأرض قرب وركيك. ادفع بكعبيك وارفع وركيك حتى يستقيم جسمك من الكتفين إلى الركبتين، ثم انزل ببطء.',
    'Lie on your back with knees bent and heels close to your glutes. Drive through your heels to lift your hips into a straight line, squeeze your glutes, and lower slowly.'
  ],
  kMzUs9Y: [
    'طعنات أمامية بوزن الجسم',
    'قف واخطُ خطوة إلى الأمام بوزن جسمك. انزل حتى تنثني الركبتان بزاوية مريحة وجذعك مستقيم، ثم ادفع بقدمك الأمامية للعودة وكرر بالساق الأخرى.',
    'Step forward into a lunge and lower smoothly until both knees bend comfortably with an upright torso. Push back through your front foot and switch sides.'
  ],
  IZVHb27: [
    'طعنات مشي بوزن الجسم',
    'اخطُ خطوة إلى الأمام وانزل حتى تنثني الركبتان بزاوية مريحة. ادفع بقدمك الأمامية وانتقل مباشرة إلى خطوة بالساق الأخرى، وحافظ على جذعك مستقيماً وخطواتك ثابتة.',
    'Step forward into a lunge, then push through your lead leg to flow directly into the next step with the opposite leg. Keep your chest tall and balance steady.'
  ],
  '9E25EOx': [
    'سكوات منقسم ثابت (سبلت سكوات)',
    'قف بقدم أمام الأخرى بمسافة مريحة واجعل جذعك مستقيماً. انزل عمودياً بثني الركبتين حتى تقترب الركبة الخلفية من الأرض، ثم ادفع بالقدم الأمامية للعودة وبدّل الجهة.',
    'Take a staggered stance with torso upright. Drop straight down until your back knee hovers near the floor, then drive up through your front foot before switching legs.'
  ],
  '7WaDzyL': [
    'رفع الساق الجانبي للأرداف',
    'استلقِ على جانبك وساقاك ممدودتان وجسمك مستقيم. ارفع الساق العلوية إلى الأعلى دون تدوير الورك، ثم أنزلها ببطء وكرر قبل التبديل إلى الجانب الآخر.',
    'Lie on your side with legs stacked in a straight line. Lift your top leg smoothly without rolling your hip back, lower under control, then repeat on the other side.'
  ],
  c8f5cSY: [
    'رفع الساق السفلية للعضلات الضامة',
    'استلقِ على جانبك وضع قدم الساق العلوية أمام الساق السفلية على الأرض. ارفع الساق السفلية قليلاً بعصر العضلات الداخلية للفخذ، ثم أنزلها ببطء وكرر قبل تبديل الجانب.',
    'Lie on your side with your top foot planted in front of your bottom leg. Lift the straight bottom leg using your inner thigh, pause briefly, and lower smoothly.'
  ],
  bJYHBIN: [
    'رفع السمانة واقفاً بوزن الجسم',
    'قف ممسكاً بحائط أو كرسي للتوازن وقدماك بعرض الوركين. ارفع كعبيك إلى أعلى ما تستطيع مع إبقاء ركبتيك مستقيمتين، ثم أنزلهما ببطء حتى تلامسا الأرض.',
    'Stand hip-width apart lightly touching a wall or chair for balance. Rise high onto the balls of your feet, pause for a full squeeze, and lower slowly.'
  ],
  '6HmFgmx': [
    'رفع السمانة على حافة الدرج',
    'قف بمقدمة قدميك على حافة درجة ثابتة وكعباك خارج الحافة، وامسك شيئاً ثابتاً للتوازن. ارفع كعبيك إلى الأعلى، ثم أنزلهما ببطء حتى تشعر بتمدد في السمانة.',
    'Stand with the balls of your feet on a sturdy step and heels hanging free. Press high onto your toes, then lower your heels below step level for a deep stretch.'
  ],
  i5cEhka: [
    'ضغط مائل للأسفل (أقدام مرتفعة)',
    'ضع قدميك على سطح مرتفع ويديك على الأرض تحت كتفيك وجسمك مستقيم. أنزل صدرك نحو الأرض بثني المرفقين، ثم ادفع بيديك للعودة؛ هذا الشكل أصعب ويركز أكثر على الكتفين وأعلى الصدر.',
    'Elevate your feet on a sturdy bench with hands planted under shoulders. Lower your chest smoothly with a rigid core, then press back up targeting upper chest and shoulders.'
  ],
  yRpV5TC: [
    'بلانك عالٍ مع لمس الكتف',
    'اتخذ وضع البلانك على يديك وجسمك مستقيماً وقدماك متباعدتين قليلاً للثبات. المس كتفك المقابلة بيد واحدة دون أن يدور وركاك، ثم بدّل اليدين ببطء.',
    'Hold a high plank with feet set slightly wider for stability. Alternate tapping each hand to the opposite shoulder slowly while keeping your hips completely still.'
  ],
  soIB2rj: [
    'ضغط الماسة للترايسبس (دايموند)',
    'ضع يديك على الأرض تحت صدرك بحيث يتلامس إبهاماك وسبابتاك على شكل معين. انزل بجسمك المستقيم بثني المرفقين قريباً من جسمك، ثم ادفع للعودة؛ هذا الشكل يركز على العضلة ثلاثية الرؤوس.',
    'Form a diamond beneath your chest with thumbs and index fingers. Keep your elbows tucked close as you lower slowly, then press back up focusing on the triceps.'
  ],
  '9RT8oQW': [
    'غطس ترايسبس على الأرض',
    'اجلس على الأرض وضع يديك خلفك وأصابعك باتجاه قدميك وركبتاك مثنيتان. ارفع وركيك قليلاً ثم انزل بثني المرفقين إلى الخلف، وادفع بيديك للعودة دون إجهاد الكتفين.',
    'Sit on the floor with hands planted behind you, fingers pointing forward, knees bent. Lift your hips slightly, bend your elbows backward smoothly, and press back up.'
  ],
  s0HKO2I: [
    'تمديد ترايسبس بوزن الجسم على الركبتين',
    'اركع وضع يديك على الأرض أمامك وجسمك مستقيماً من الرأس إلى الركبتين. اثنِ مرفقيك وأنزل ساعديك نحو الأرض ببطء، ثم ادفع بيديك للعودة مع تثبيت البطن والوركين.',
    'Kneel with hands planted slightly ahead of your shoulders and core tight. Lower your forearms smoothly toward the floor by bending your elbows, then press back up through your palms.'
  ]
};

export function normalizeArabic(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function translateMuscle(term, lang = 'ar') {
  const key = String(term || '').trim().toLowerCase();
  if (!key) return '';
  if (lang === 'en') {
    return MUSCLE_LABELS_EN[key] || key.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  }
  return MUSCLE_TRANSLATIONS[key] || key;
}

export function translateEquipment(term, lang = 'ar') {
  const key = String(term || '').trim().toLowerCase();
  if (!key) return '';
  if (lang === 'en') {
    return EQUIPMENT_LABELS_EN[key] || key.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  }
  return EQUIPMENT_TRANSLATIONS[key] || key;
}

function buildExercise(group, tuple) {
  const [id, name, equipment, target] = tuple;
  const copy = EXERCISE_COPY[id] || [name, '', ''];
  const nameAr = copy[0];
  const descriptionAr = copy[1];
  const descriptionEn = copy[2];

  const searchTokens = [
    name,
    nameAr,
    group.labelEn,
    group.labelAr,
    equipment,
    translateEquipment(equipment, 'ar'),
    translateEquipment(equipment, 'en'),
    target,
    translateMuscle(target, 'ar'),
    translateMuscle(target, 'en')
  ].join(' ');

  return {
    id,
    name,
    nameAr,
    groupId: group.id,
    gifUrl: `https://static.exercisedb.dev/media/${id}.gif`,
    targetMuscles: [target],
    bodyParts: [group.bodyPart],
    equipments: [equipment],
    secondaryMuscles: [],
    descriptionAr,
    descriptionEn,
    searchKey: normalizeArabic(searchTokens)
  };
}

// Prebuild lookup tables once
const GROUP_BY_ID = Object.fromEntries(MUSCLE_GROUPS.map((g) => [g.id, g]));
const CATALOG_BY_MODE = { gym: {}, home: {} };
const EXERCISE_BY_ID = new Map();

for (const mode of ['gym', 'home']) {
  for (const group of MUSCLE_GROUPS) {
    const tuples = GROUP_SLOTS[mode][group.id] || [];
    const items = tuples.map((tuple) => {
      const ex = buildExercise(group, tuple);
      if (!EXERCISE_BY_ID.has(ex.id)) {
        EXERCISE_BY_ID.set(ex.id, ex);
      }
      return ex;
    });
    CATALOG_BY_MODE[mode][group.id] = items;
  }
}

export function equipmentMatches(exercise, equipmentFilter) {
  if (!equipmentFilter) return true;
  const wanted = String(equipmentFilter).trim().toLowerCase();
  return exercise.equipments.some((eq) => {
    const val = eq.toLowerCase();
    if (val === wanted) return true;
    if (wanted === 'machine' && /(^|\s)machine$/.test(val)) return true;
    if (wanted === 'barbell' && /(^|\s)barbell$/.test(val)) return true;
    if (wanted === 'bodyweight' && (val === 'bodyweight' || val === 'body weight')) return true;
    return false;
  });
}

export function getGroupCounts(mode = 'gym') {
  const safeMode = mode === 'home' ? 'home' : 'gym';
  const counts = {};
  let totalUnique = 0;
  const seen = new Set();
  for (const group of MUSCLE_GROUPS) {
    const list = CATALOG_BY_MODE[safeMode][group.id] || [];
    counts[group.id] = list.length;
    for (const item of list) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        totalUnique += 1;
      }
    }
  }
  counts.all = totalUnique;
  return counts;
}

export function getExercises({ mode = 'gym', groupId = 'all', equipment = '', query = '' } = {}) {
  const safeMode = mode === 'home' ? 'home' : 'gym';
  const safeEquip = safeMode === 'home' ? '' : String(equipment || '').trim().toLowerCase();
  const normalizedQuery = normalizeArabic(query);
  const terms = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];

  let pool = [];
  if (groupId && groupId !== 'all' && GROUP_BY_ID[groupId]) {
    pool = CATALOG_BY_MODE[safeMode][groupId] || [];
  } else {
    const seen = new Set();
    for (const group of MUSCLE_GROUPS) {
      for (const item of CATALOG_BY_MODE[safeMode][group.id] || []) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          pool.push(item);
        }
      }
    }
  }

  return pool.filter((ex) => {
    if (!equipmentMatches(ex, safeEquip)) return false;
    if (!terms.length) return true;
    return terms.every((term) => ex.searchKey.includes(term));
  });
}

export function getExerciseById(id) {
  const clean = String(id || '').trim();
  return EXERCISE_BY_ID.get(clean) || null;
}

export function getAllUniqueExercises() {
  return Array.from(EXERCISE_BY_ID.values());
}
