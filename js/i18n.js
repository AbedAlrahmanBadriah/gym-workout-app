// Bilingual Arabic (RTL) & English (LTR) Localization Engine

export const DAYS = [
  { id: 'sun', labelAr: 'الأحد', shortAr: 'أحد', letterAr: 'ح', labelEn: 'Sunday', shortEn: 'Sun', letterEn: 'S' },
  { id: 'mon', labelAr: 'الإثنين', shortAr: 'إثنين', letterAr: 'ن', labelEn: 'Monday', shortEn: 'Mon', letterEn: 'M' },
  { id: 'tue', labelAr: 'الثلاثاء', shortAr: 'ثلاثاء', letterAr: 'ث', labelEn: 'Tuesday', shortEn: 'Tue', letterEn: 'T' },
  { id: 'wed', labelAr: 'الأربعاء', shortAr: 'أربعاء', letterAr: 'ر', labelEn: 'Wednesday', shortEn: 'Wed', letterEn: 'W' },
  { id: 'thu', labelAr: 'الخميس', shortAr: 'خميس', letterAr: 'خ', labelEn: 'Thursday', shortEn: 'Thu', letterEn: 'T' },
  { id: 'fri', labelAr: 'الجمعة', shortAr: 'جمعة', letterAr: 'ج', labelEn: 'Friday', shortEn: 'Fri', letterEn: 'F' },
  { id: 'sat', labelAr: 'السبت', shortAr: 'سبت', letterAr: 'س', labelEn: 'Saturday', shortEn: 'Sat', letterEn: 'S' }
];

export const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

export const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DICT = {
  ar: {
    'meta.title': 'تمريني — استوديو التدريب اليومي ومخطط الأسبوع',
    'meta.description': 'تطبيق تدريب حديث بالعربية والإنجليزية: دليل تمارين مصور للنادي والبيت، خطط جاهزة بضغطة واحدة، وضع تمرين مباشر مع مؤقت راحة، وسجل إنجاز حقيقي.',
    'brand.title': 'تمريني',
    'brand.tagline': 'استوديو التدريب',
    'a11y.skip': 'انتقل إلى المحتوى الرئيسي',
    'a11y.toggleTheme': 'تبديل الوضع الليلي والنهاري',
    'a11y.switchLang': 'التبديل إلى الإنجليزية',
    'a11y.close': 'إغلاق',

    'nav.today': 'اليوم',
    'nav.exercises': 'التمارين',
    'nav.planner': 'الأسبوع',
    'nav.livePill': 'تمرين جارٍ',

    'greeting.morning': 'صباح النشاط',
    'greeting.afternoon': 'يومك مليء بالقوة',
    'greeting.evening': 'مساء التمرين',

    'today.eyebrow': 'حصّة اليوم',
    'today.inProgress': 'تمرين قيد التنفيذ',
    'today.resumeWorkout': 'متابعة التمرين',
    'today.startWorkout': 'ابدأ تمرين اليوم',
    'today.editDay': 'تعديل اليوم',
    'today.restTitle': 'يوم راحة واستشفاء',
    'today.restDescEmpty': 'جدولك الأسبوعي فارغ بعد. اختر خطة جاهزة بضغطة واحدة أو تصفح التمارين لبناء أسبوعك.',
    'today.restDescNext': 'لا توجد تمارين مجدولة اليوم. التمرين القادم يوم {day} ({split}).',
    'today.pickStarterPlan': 'اختر خطة جاهزة',
    'today.browseExercises': 'تصفح التمارين',
    'today.startNextDay': 'ابدأ تمرين {day} الآن',
    'today.estimatedMin': '~{min} دقيقة',
    'today.moreExercises': '+{count} تمارين أخرى',

    'today.momentumTitle': 'زخم الأسبوع',
    'today.momentumSub': 'التزامك وتخطيطك هذا الأسبوع',
    'today.metricActiveDays': 'أيام مخططة',
    'today.metricCompletedWeek': 'جلسات مكتملة',
    'today.metricStreak': 'سلسلة التزام',
    'today.metricWeeklyReps': 'تكرارات مخططة',

    'today.calendarTitle': 'سجل النشاط الشهري',
    'today.calendarSub': 'الأيام المنجزة فعلياً وأيام خطتك',
    'today.legendDone': 'تمرين مكتمل',
    'today.legendPlanned': 'مخطط أسبوعياً',
    'today.legendToday': 'اليوم',
    'today.recentTitle': 'آخر الجلسات المكتملة',
    'today.noHistory': 'أكمل أول تمرين مباشر ليظهر سجل إنجازك الحقيقي هنا.',

    'today.prTitle': 'أرقامي القياسية (PR)',
    'today.prSub': 'أعلى وزن بالـ كغ للرفعات الأساسية الثلاث',
    'today.prBench': 'ضغط الصدر',
    'today.prBenchSub': 'Bench Press',
    'today.prDeadlift': 'الديدليفت',
    'today.prDeadliftSub': 'Deadlift',
    'today.prSquat': 'السكوات',
    'today.prSquatSub': 'Squat',
    'today.prTotal': 'مجموع الرفعات الثلاث',
    'today.prSaved': 'تم حفظ الرقم القياسي',

    'today.quickPlansTitle': 'خطط جاهزة للانطلاق بضغطة واحدة',
    'today.quickPlansSub': 'توزيع احترافي يملأ أسبوعك فوراً ويمكنك تعديله لاحقاً',
    'today.viewAllPlans': 'عرض كل الخطط',
    'today.ringGoalSub': 'أسبوعك',
    'today.selectedDayEyebrow': 'جدول {day}',
    'today.startSelectedDay': 'ابدأ تمرين {day}',
    'today.bodyMapTitle': 'جسمك اليوم',
    'today.bodyMapSub': 'اكبس أي عضلة عشان تشوف تمارينها وحالتها',
    'today.bodyLegendDay': 'جاهز اليوم',
    'today.bodyLegendWeek': 'مخططة هالأسبوع',
    'today.muscleRecovering': 'بيتعافى',
    'today.muscleRested': 'مرتاح',
    'today.bodyFront': 'أمامي',
    'today.bodyBack': 'خلفي',
    'today.level': 'المستوى',
    'today.statActiveDays': 'أيام نشطة هالأسبوع',
    'today.statWeeklyVolume': 'حجم الأسبوع',
    'today.statDeadlift': 'ديدلفت PR',
    'today.volumeTitle': 'حجم التمرين الأسبوعي',
    'today.volumeSub': 'عدد المجموعات لكل يوم + مؤقت راحة سريع',
    'today.quickTimerTitle': 'مؤقت راحة سريع',
    'today.quickTimerIdle': 'اضغط للبدء فوراً',
    'today.prNextGoal': 'الهدف القادم: {kg} كغ',

    'exercises.title': 'مكتبة التمارين',
    'exercises.subtitle': 'تمارين أساسية مختارة بعناية مع شرح واضح للنادي والبيت.',
    'exercises.modeGym': 'النادي',
    'exercises.modeHome': 'البيت',
    'exercises.searchPlaceholder': 'ابحث بالتمرين أو العضلة (صدر، bench)...',
    'exercises.allMuscles': 'الكل',
    'exercises.clearSearch': 'مسح البحث',
    'exercises.resultsCount': '{count} متاح',
    'exercises.inSchedule': 'في جدولك · {days}',
    'exercises.tapDetails': 'اضغط للتفاصيل',
    'exercises.emptyTitle': 'لا توجد تمارين مطابقة',
    'exercises.emptyDesc': 'جرّب تغيير الفلتر أو البحث بكلمة أبسط بالعربية أو الإنجليزية.',
    'exercises.resetFilters': 'إعادة ضبط الفلاتر',
    'exercises.fallbackCaption': 'عرض توضيحي للتمرين',

    'modal.detailsTitle': 'تفاصيل التمرين',
    'modal.addTitle': 'أضف إلى جدولك الأسبوعي',
    'modal.targetMuscle': 'العضلة المستهدفة',
    'modal.equipment': 'الأداة / المعدات',
    'modal.scheduledIn': 'مجدول في: {days}',
    'modal.chooseDay': 'اختر اليوم',
    'modal.sets': 'المجموعات',
    'modal.reps': 'التكرارات',
    'modal.addBtn': 'أضف إلى الجدول',
    'modal.addedBtn': 'تمت الإضافة',
    'modal.coachingTitle': 'طريقة الأداء الصحيحة',
    'modal.coachingLangBadge': 'بالعربية',

    'planner.title': 'مخطط الأسبوع',
    'planner.subtitle': 'رتّب أيامك، عدّل المجموعات والتكرارات، أو طبّق خطة جاهزة.',
    'planner.tabDay': 'يوم بيوم',
    'planner.tabWeek': 'الأسبوع كاملاً',
    'planner.tabTemplates': 'خطط جاهزة',
    'planner.storageNotice': 'التخزين المحلي غير متاح حالياً. ستبقى التعديلات في هذه الجلسة فقط.',
    'planner.totalExercises': 'إجمالي التمارين',
    'planner.totalSets': 'إجمالي المجموعات',
    'planner.activeDays': 'الأيام النشطة',
    'planner.todayBadge': 'اليوم',
    'planner.startThisDay': 'ابدأ هذا التمرين',
    'planner.clearDay': 'مسح اليوم',
    'planner.clearConfirm': 'هل تريد مسح جميع تمارين يوم {day}؟',
    'planner.confirmDelete': 'تأكيد المسح',
    'planner.cancel': 'إلغاء',
    'planner.emptyDayTitle': 'لا توجد تمارين في يوم {day}',
    'planner.emptyDayDesc': 'أضف تمارين من المكتبة أو اختر خطة جاهزة لتعبئة أسبوعك فوراً.',
    'planner.restDayLabel': 'يوم راحة — لا توجد تمارين',
    'planner.moveTo': 'نقل إلى...',
    'planner.moveUp': 'تحريك للأعلى',
    'planner.moveDown': 'تحريك للأسفل',
    'planner.remove': 'حذف التمرين',
    'planner.applyPlan': 'تطبيق الخطة',
    'planner.replaceConfirm': 'لديك تمارين مجدولة حالياً. تطبيق "{name}" سيستبدل جدول الأسبوع الحالي.',
    'planner.confirmReplace': 'نعم، استبدل الجدول',
    'planner.planApplied': 'تم تطبيق خطة "{name}" على أسبوعك',
    'planner.modeGymBadge': 'النادي',
    'planner.modeHomeBadge': 'البيت',
    'planner.daysPerWeek': '{count} أيام / أسبوع',

    'workout.liveLabel': 'تمرين مباشر',
    'workout.minimize': 'تصغير',
    'workout.finish': 'إنهاء التمرين',
    'workout.discard': 'إلغاء',
    'workout.discardConfirm': 'هل تريد إلغاء هذه الجلسة دون حفظها؟',
    'workout.confirmDiscard': 'إلغاء الجلسة',
    'workout.keepGoing': 'متابعة التمرين',
    'workout.setsProgress': '{done} / {total} مجموعات',
    'workout.colSet': '#',
    'workout.colWeight': 'الوزن (كغ)',
    'workout.colReps': 'التكرارات',
    'workout.colDone': 'تم',
    'workout.addSet': '+ مجموعة إضافية',
    'workout.viewGuide': 'الشرح',
    'workout.restTitle': 'مؤقت الراحة',
    'workout.restReady': 'جاهز للمجموعة التالية',
    'workout.restRunning': 'استرح قليلاً...',
    'workout.restDone': 'انتهت الراحة! انطلق للمجموعة التالية',
    'workout.restPause': 'إيقاف',
    'workout.restResume': 'استئناف',
    'workout.restSkip': 'تخطي',
    'workout.soundOn': 'الصوت مفعل',
    'workout.soundOff': 'الصوت مكتوم',

    'summary.title': 'أحسنت! اكتمل التمرين',
    'summary.subtitle': 'تم تسجيل جلستك في سجل النشاط الشهري.',
    'summary.duration': 'المدة',
    'summary.setsDone': 'المجموعات المنجزة',
    'summary.volume': 'إجمالي الحجم',
    'summary.prDetectedTitle': 'رقم قياسي جديد!',
    'summary.prDetectedDesc': 'سجّلت {kg} كغ في {lift} (السابق: {prev} كغ).',
    'summary.prUpdateBtn': 'تحديث PR الآن',
    'summary.prUpdated': 'تم التحديث!',
    'summary.doneBtn': 'العودة إلى اليوم',

    'toast.added': 'تمت الإضافة إلى {day}',
    'toast.moved': 'تم نقل التمرين إلى {day}',
    'toast.removed': 'تم حذف التمرين',
    'toast.dayCleared': 'تم مسح تمارين يوم {day}',
    'toast.workoutStarted': 'بدأت الجلسة — بالتوفيق!',
    'toast.workoutSaved': 'تم حفظ التمرين في سجلك!',

    'pwa.installBtn': 'تثبيت',
    'pwa.installAria': 'تثبيت تمريني كتطبيق على الآيفون',
    'pwa.modalEyebrow': 'تطبيق على هاتفك',
    'pwa.modalTitle': 'ثبّت تمريني على الآيفون',
    'pwa.modalSubtitle': 'افتحه من الشاشة الرئيسية بملء الشاشة ويعمل حتى بدون إنترنت داخل النادي.',
    'pwa.perkOffline': 'يعمل بدون إنترنت',
    'pwa.perkFullscreen': 'شاشة كاملة',
    'pwa.perkWakeLock': 'شاشة صاحية أثناء التمرين',
    'pwa.installNow': 'تثبيت التطبيق الآن',
    'pwa.iosStep1Title': 'افتح زر المشاركة في Safari',
    'pwa.iosStep1Desc': 'اضغط أيقونة المشاركة (المربع مع السهم للأعلى) في شريط سفاري السفلي.',
    'pwa.iosStep2Title': 'اختر «إضافة إلى الشاشة الرئيسية»',
    'pwa.iosStep2Desc': 'مرّر القائمة للأسفل واختر «إضافة إلى الشاشة الرئيسية» أو \u2066Add to Home Screen\u2069',
    'pwa.iosStep3Title': 'اضغط «إضافة» وابدأ التمرين',
    'pwa.iosStep3Desc': 'ستظهر أيقونة تمريني على شاشتك الرئيسية وتُحدَّث تلقائياً.',
    'pwa.gotIt': 'حسناً، فهمت',
    'pwa.installedToast': 'تم تثبيت تمريني على جهازك!',

    'nav.progress': 'التقدّم',
    'today.setsToday': 'مجموعة مجدولة',
    'today.last7Days': 'آخر 7 أيام',
    'today.thisMonth': 'هذا الشهر',
    'today.thisYear': 'هذه السنة',
    'today.thisWeek': 'هذا الأسبوع',
    'today.summary': 'الملخّص',
    'today.viewAll': 'عرض الكل',
    'today.duration': 'مدة الأسبوع',
    'today.volumeLoad': 'حجم التدريب',
    'today.streakDays': 'سلسلة الالتزام',
    'today.onboardingHint': 'اختر خطتك وابدأ خلال 5 ثوانٍ',
    'today.sessionExercises': 'تمارين الحصّة',
    'exercises.quickTarget': 'الإضافة السريعة إلى:',
    'exercises.quickAdded': 'تمت الإضافة السريعة إلى {day}',
    'progress.title': 'التقدّم والأداء',
    'progress.subtitle': 'خريطة العضلات، الأرقام القياسية، وسجلّك التدريبي',
    'progress.weeklySetsChart': 'المجموعات المخططة هذا الأسبوع',
    'progress.sessionsLabel': 'جلسات مكتملة',
    'workout.prevLift': 'آخر مرة: {weight} كغ × {reps}',
    'workout.weightShort': 'كغ',
    'workout.repsShort': 'تكرار',
    'workout.sessionProgress': 'تقدّم الجلسة'
  },
  en: {
    'meta.title': 'Tamrini — Daily Training Studio & Weekly Planner',
    'meta.description': 'Modern bilingual gym & home workout studio with curated exercises, one-tap starter plans, live workout mode with rest timer, and real training history.',
    'brand.title': 'Tamrini',
    'brand.tagline': 'Training Studio',
    'a11y.skip': 'Skip to main content',
    'a11y.toggleTheme': 'Toggle light and dark theme',
    'a11y.switchLang': 'Switch to Arabic',
    'a11y.close': 'Close',

    'nav.today': 'Today',
    'nav.exercises': 'Exercises',
    'nav.planner': 'Week',
    'nav.livePill': 'Live Session',

    'greeting.morning': 'Good morning',
    'greeting.afternoon': 'Ready to train',
    'greeting.evening': 'Evening session',

    'today.eyebrow': "Today's Session",
    'today.inProgress': 'Workout in progress',
    'today.resumeWorkout': 'Resume Workout',
    'today.startWorkout': "Start Today's Workout",
    'today.editDay': 'Edit Day',
    'today.restTitle': 'Rest & Recovery Day',
    'today.restDescEmpty': 'Your weekly plan is empty. Apply a one-tap starter split or browse exercises to build your routine.',
    'today.restDescNext': 'No workout scheduled today. Up next is {day} ({split}).',
    'today.pickStarterPlan': 'Choose a Starter Plan',
    'today.browseExercises': 'Browse Exercises',
    'today.startNextDay': 'Train {day} Now',
    'today.estimatedMin': '~{min} min',
    'today.moreExercises': '+{count} more',

    'today.momentumTitle': 'Weekly Momentum',
    'today.momentumSub': 'Consistency and planned volume this week',
    'today.metricActiveDays': 'Planned Days',
    'today.metricCompletedWeek': 'Completed',
    'today.metricStreak': 'Day Streak',
    'today.metricWeeklyReps': 'Planned Reps',

    'today.calendarTitle': 'Monthly Activity Log',
    'today.calendarSub': 'Real completed sessions and scheduled training days',
    'today.legendDone': 'Completed',
    'today.legendPlanned': 'Planned day',
    'today.legendToday': 'Today',
    'today.recentTitle': 'Recent Completed Sessions',
    'today.noHistory': 'Finish your first live workout to start building your training history.',

    'today.prTitle': 'Personal Records (PR)',
    'today.prSub': 'Best weight in kg for the Big 3 lifts',
    'today.prBench': 'Bench Press',
    'today.prBenchSub': 'Chest compound',
    'today.prDeadlift': 'Deadlift',
    'today.prDeadliftSub': 'Posterior chain',
    'today.prSquat': 'Back Squat',
    'today.prSquatSub': 'Lower body',
    'today.prTotal': 'Big 3 Combined Total',
    'today.prSaved': 'Personal record saved',

    'today.quickPlansTitle': 'One-Tap Starter Plans',
    'today.quickPlansSub': 'Balanced splits that populate your week instantly — customize anytime',
    'today.viewAllPlans': 'Explore all plans',
    'today.ringGoalSub': 'week goal',
    'today.selectedDayEyebrow': "{day}'s Session",
    'today.startSelectedDay': 'Start {day} Workout',
    'today.bodyMapTitle': 'Your Body Today',
    'today.bodyMapSub': 'Tap any muscle group to jump straight to its exercises',
    'today.bodyLegendDay': 'Ready today',
    'today.bodyLegendWeek': 'Planned this week',
    'today.muscleRecovering': 'Recovering',
    'today.muscleRested': 'Rested',
    'today.bodyFront': 'Front',
    'today.bodyBack': 'Back',
    'today.level': 'Level',
    'today.statActiveDays': 'Active days this week',
    'today.statWeeklyVolume': 'Weekly volume',
    'today.statDeadlift': 'Deadlift PR',
    'today.volumeTitle': 'Weekly Training Volume',
    'today.volumeSub': 'Planned sets per day + instant quick rest timer',
    'today.quickTimerTitle': 'Quick Rest Timer',
    'today.quickTimerIdle': 'Tap a preset to start',
    'today.prNextGoal': 'Next milestone: {kg} kg',

    'exercises.title': 'Exercise Library',
    'exercises.subtitle': 'Curated beginner-friendly essentials for both gym and home workouts.',
    'exercises.modeGym': 'Gym',
    'exercises.modeHome': 'Home',
    'exercises.searchPlaceholder': 'Search exercise or muscle (bench, صدر)...',
    'exercises.allMuscles': 'All',
    'exercises.clearSearch': 'Clear search',
    'exercises.resultsCount': '{count} available',
    'exercises.inSchedule': 'Scheduled · {days}',
    'exercises.tapDetails': 'Tap for form guide',
    'exercises.emptyTitle': 'No matching exercises',
    'exercises.emptyDesc': 'Try adjusting your muscle or equipment filter, or search with a shorter keyword.',
    'exercises.resetFilters': 'Reset Filters',
    'exercises.fallbackCaption': 'Exercise movement guide',

    'modal.detailsTitle': 'Exercise Details',
    'modal.addTitle': 'Add to Weekly Plan',
    'modal.targetMuscle': 'Target Muscle',
    'modal.equipment': 'Equipment',
    'modal.scheduledIn': 'Scheduled on: {days}',
    'modal.chooseDay': 'Choose Day',
    'modal.sets': 'Sets',
    'modal.reps': 'Reps',
    'modal.addBtn': 'Add to Plan',
    'modal.addedBtn': 'Added to Plan',
    'modal.coachingTitle': 'Form & Execution',
    'modal.coachingLangBadge': 'English',

    'planner.title': 'Weekly Plan',
    'planner.subtitle': 'Organize your days, fine-tune sets & reps, or load a starter split.',
    'planner.tabDay': 'Day View',
    'planner.tabWeek': 'Full Week',
    'planner.tabTemplates': 'Starter Plans',
    'planner.storageNotice': 'Local storage is unavailable in this browser. Changes will stay for this session only.',
    'planner.totalExercises': 'Total Exercises',
    'planner.totalSets': 'Total Sets',
    'planner.activeDays': 'Active Days',
    'planner.todayBadge': 'Today',
    'planner.startThisDay': 'Start Workout',
    'planner.clearDay': 'Clear Day',
    'planner.clearConfirm': 'Remove all scheduled exercises from {day}?',
    'planner.confirmDelete': 'Clear Day',
    'planner.cancel': 'Cancel',
    'planner.emptyDayTitle': 'Nothing planned for {day}',
    'planner.emptyDayDesc': 'Add movements from the library or apply a starter plan to fill your week.',
    'planner.restDayLabel': 'Rest day — no exercises',
    'planner.moveTo': 'Move to...',
    'planner.moveUp': 'Move up',
    'planner.moveDown': 'Move down',
    'planner.remove': 'Remove exercise',
    'planner.applyPlan': 'Apply Plan',
    'planner.replaceConfirm': 'You already have exercises scheduled. Applying "{name}" will replace your current week.',
    'planner.confirmReplace': 'Replace My Week',
    'planner.planApplied': 'Applied "{name}" to your weekly plan',
    'planner.modeGymBadge': 'Gym',
    'planner.modeHomeBadge': 'Home',
    'planner.daysPerWeek': '{count} days / wk',

    'workout.liveLabel': 'Live Workout',
    'workout.minimize': 'Minimize',
    'workout.finish': 'Finish Workout',
    'workout.discard': 'Discard',
    'workout.discardConfirm': 'Discard this active workout without saving?',
    'workout.confirmDiscard': 'Discard Session',
    'workout.keepGoing': 'Keep Training',
    'workout.setsProgress': '{done} / {total} sets',
    'workout.colSet': 'Set',
    'workout.colWeight': 'Weight (kg)',
    'workout.colReps': 'Reps',
    'workout.colDone': 'Done',
    'workout.addSet': '+ Add Set',
    'workout.viewGuide': 'Guide',
    'workout.restTitle': 'Rest Timer',
    'workout.restReady': 'Ready for next set',
    'workout.restRunning': 'Recovering...',
    'workout.restDone': 'Rest complete — time to lift!',
    'workout.restPause': 'Pause',
    'workout.restResume': 'Resume',
    'workout.restSkip': 'Skip',
    'workout.soundOn': 'Chime on',
    'workout.soundOff': 'Chime muted',

    'summary.title': 'Workout Complete!',
    'summary.subtitle': 'Your session has been logged to your monthly activity calendar.',
    'summary.duration': 'Duration',
    'summary.setsDone': 'Sets Done',
    'summary.volume': 'Total Volume',
    'summary.prDetectedTitle': 'New Personal Record!',
    'summary.prDetectedDesc': 'You hit {kg} kg on {lift} (previous: {prev} kg).',
    'summary.prUpdateBtn': 'Update PR',
    'summary.prUpdated': 'Updated!',
    'summary.doneBtn': 'Back to Today',

    'toast.added': 'Added to {day}',
    'toast.moved': 'Moved exercise to {day}',
    'toast.removed': 'Exercise removed',
    'toast.dayCleared': 'Cleared {day}',
    'toast.workoutStarted': 'Session started — let’s go!',
    'toast.workoutSaved': 'Workout logged to history!',

    'pwa.installBtn': 'Install',
    'pwa.installAria': 'Install Tamrini as an iPhone app',
    'pwa.modalEyebrow': 'Phone App',
    'pwa.modalTitle': 'Install Tamrini on iPhone',
    'pwa.modalSubtitle': 'Launch full-screen right from your Home Screen — works offline inside the gym.',
    'pwa.perkOffline': 'Works offline',
    'pwa.perkFullscreen': 'Full-screen app',
    'pwa.perkWakeLock': 'Screen stays awake',
    'pwa.installNow': 'Install App Now',
    'pwa.iosStep1Title': 'Tap Share in Safari',
    'pwa.iosStep1Desc': 'Tap the Share button (square with upward arrow) at the bottom of Safari.',
    'pwa.iosStep2Title': 'Tap “Add to Home Screen”',
    'pwa.iosStep2Desc': 'Scroll the sheet down and select “Add to Home Screen”.',
    'pwa.iosStep3Title': 'Tap “Add” & launch',
    'pwa.iosStep3Desc': 'Tamrini appears on your Home Screen as a standalone app and updates automatically.',
    'pwa.gotIt': 'Got it',
    'pwa.installedToast': 'Tamrini installed on your device!',

    'nav.progress': 'Progress',
    'today.setsToday': 'Planned sets',
    'today.last7Days': 'Last 7 days',
    'today.thisMonth': 'This month',
    'today.thisYear': 'This year',
    'today.thisWeek': 'This week',
    'today.summary': 'Summary',
    'today.viewAll': 'View all',
    'today.duration': 'Week Duration',
    'today.volumeLoad': 'Volume Load',
    'today.streakDays': 'Streak',
    'today.onboardingHint': 'Pick a split and start in 5 seconds',
    'today.sessionExercises': 'Session Exercises',
    'exercises.quickTarget': 'Quick-add to:',
    'exercises.quickAdded': 'Quick-added to {day}',
    'progress.title': 'Progress & Stats',
    'progress.subtitle': 'Muscle recovery map, personal records & history',
    'progress.weeklySetsChart': 'Weekly Sets Breakdown',
    'progress.sessionsLabel': 'Completed Sessions',
    'workout.prevLift': 'Last time: {weight} kg × {reps}',
    'workout.weightShort': 'kg',
    'workout.repsShort': 'reps',
    'workout.sessionProgress': 'Session Progress'
  }
};

export function t(lang, key, vars = {}) {
  const safeLang = lang === 'en' ? 'en' : 'ar';
  const table = DICT[safeLang] || DICT.ar;
  let template = table[key] ?? DICT.ar[key] ?? key;
  for (const [varName, val] of Object.entries(vars)) {
    template = template.replaceAll(`{${varName}}`, String(val));
  }
  return template;
}

export function getDayInfo(dayId) {
  return DAYS.find((d) => d.id === dayId) || DAYS[0];
}

export function getDayLabel(dayId, lang = 'ar', short = false) {
  const day = getDayInfo(dayId);
  if (lang === 'en') return short ? day.shortEn : day.labelEn;
  return short ? day.shortAr : day.labelAr;
}

export function getMonthLabel(monthIndex, year, lang = 'ar') {
  const names = lang === 'en' ? MONTHS_EN : MONTHS_AR;
  return `${names[monthIndex] || ''} ${year}`;
}

export function formatExerciseCount(count, lang = 'ar') {
  const n = Number(count) || 0;
  if (lang === 'en') {
    return n === 1 ? '1 exercise' : `${n} exercises`;
  }
  if (n === 0) return 'لا تمارين';
  if (n === 1) return 'تمرين واحد';
  if (n === 2) return 'تمرينان';
  if (n >= 3 && n <= 10) return `${n} تمارين`;
  return `${n} تمريناً`;
}

export function formatSetCount(count, lang = 'ar') {
  const n = Number(count) || 0;
  if (lang === 'en') {
    return n === 1 ? '1 set' : `${n} sets`;
  }
  if (n === 0) return '0 مجموعات';
  if (n === 1) return 'مجموعة واحدة';
  if (n === 2) return 'مجموعتان';
  if (n >= 3 && n <= 10) return `${n} مجموعات`;
  return `${n} مجموعة`;
}

export function formatDurationClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatVolume(volumeKg, lang = 'ar') {
  const rounded = Math.round(Number(volumeKg) || 0);
  return lang === 'en' ? `${rounded.toLocaleString('en-US')} kg` : `${rounded.toLocaleString('en-US')} كغ`;
}

export function formatTodayDate(date, lang = 'ar') {
  const d = date instanceof Date ? date : new Date();
  const dayObj = DAYS[d.getDay()] || DAYS[0];
  const dayNum = d.getDate();
  if (lang === 'en') {
    return `${dayObj.labelEn}, ${MONTHS_EN[d.getMonth()]} ${dayNum}`;
  }
  return `${dayObj.labelAr}، ${dayNum} ${MONTHS_AR[d.getMonth()]}`;
}

export function getGreeting(lang = 'ar', hour = new Date().getHours()) {
  if (hour < 12) return t(lang, 'greeting.morning');
  if (hour < 18) return t(lang, 'greeting.afternoon');
  return t(lang, 'greeting.evening');
}

export function applyDocumentLocale(lang) {
  if (typeof document === 'undefined') return;
  const safeLang = lang === 'en' ? 'en' : 'ar';
  const root = document.documentElement;
  root.setAttribute('lang', safeLang);
  root.setAttribute('dir', safeLang === 'ar' ? 'rtl' : 'ltr');
  document.title = t(safeLang, 'meta.title');
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t(safeLang, 'meta.description'));
}
