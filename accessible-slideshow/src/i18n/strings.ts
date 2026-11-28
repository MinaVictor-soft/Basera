/**
 * All user-facing text lives here. Arabic is the source of truth and the default;
 * `en` must provide every key (the compiler enforces it).
 * Rules for translators: keep sentences short, name actions the same way everywhere.
 */
export type Lang = 'ar' | 'en';

const ar = {
  appName: 'Basera',
  skipToMain: 'انتقل إلى المحتوى الرئيسي',
  goHome: 'الذهاب إلى الرئيسية',

  homeLead:
    'حوّل صورك وملفًا صوتيًا واحدًا إلى فيديو عرض شرائح. يمكنك تنفيذ كل خطوة باستخدام قارئ الشاشة. لا حاجة إلى حساب.',
  createSlideshow: 'إنشاء عرض شرائح',
  yourSlideshows: 'عروضك',
  noSlideshows: 'ليس لديك أي عروض بعد. اختر «إنشاء عرض شرائح» لصنع أول عرض.',

  privacyTitle: 'ملفاتك تبقى على جهازك',
  privacy1: 'لا يتم رفع صورك أو ملفاتك الصوتية أبدًا. التطبيق بلا خادم، وبلا حساب، وبلا ميزات مدفوعة.',
  privacy2:
    'تُحفظ المشاريع في مساحة تخزين المتصفح. قد يمسح المتصفح هذه المساحة عندما تقل مساحة الجهاز، أو إذا مسحت بيانات الموقع. صدّر الفيديو النهائي واحفظه للحفاظ عليه.',

  installTitle: 'التثبيت على هاتفك',
  alreadyInstalled: 'التطبيق مثبّت بالفعل على هذا الجهاز.',
  installNowButton: 'تثبيت التطبيق الآن',
  installAccepted: 'جارٍ تثبيت التطبيق.',
  installDismissed: 'تم إلغاء التثبيت. يمكنك المحاولة لاحقًا من هذه الشاشة.',
  androidSummary: 'أندرويد (كروم)',
  androidBody: 'اضغط زر «تثبيت التطبيق الآن» أعلاه. إن لم يظهر، افتح قائمة المتصفح واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
  iosSummary: 'آيفون وآيباد (سفاري)',
  iosBody: 'سفاري لا يوفر زر تثبيت تلقائيًا؛ اضغط زر المشاركة أسفل الشاشة، ثم اختر «إضافة إلى الشاشة الرئيسية».',
  offlineReady: 'التطبيق جاهز للفتح دون اتصال بالإنترنت.',
  offlineNotYet: 'يُجهَّز الاستخدام دون اتصال عند فتح التطبيق لأول مرة وأنت متصل بالإنترنت.',

  updateTitle: 'يتوفر تحديث',
  updateBody: 'إصدار جديد من التطبيق جاهز. التحديث يعيد تشغيل التطبيق، لذا أكمل ما تفعله أولًا.',
  updateButton: 'تحديث وإعادة التشغيل',

  continueSlideshow: 'متابعة عرض الشرائح',

  photosTitle: 'اختيار الصور',
  photosIntro: 'اختر الصور من جهازك. يمكنك إضافة المزيد في أي وقت. تظهر الصور في القائمة بحسب ترتيب إضافتها.',
  choosePhotos: 'اختيار الصور',
  addMorePhotos: 'إضافة صور أخرى',
  noPhotosYet: 'لم تختر أي صور بعد.',
  moveUp: 'نقل لأعلى',
  moveDown: 'نقل لأسفل',
  remove: 'إزالة',
  notSavedYet: 'يُحفَظ العرض تلقائيًا على جهازك. لن يُرفَع إلى أي خادم، وقد يُمسح إذا مسحت بيانات هذا الموقع أو قلّت مساحة التخزين.',
  backHome: 'العودة إلى الرئيسية',
  continueToDurations: 'التالي: مدة عرض كل صورة',

  durationsTitle: 'مدة عرض كل صورة',
  durationsIntro: 'اضبط مدة ظهور كل صورة بالثواني. يمكنك تطبيق المدة نفسها على كل الصور، أو مطابقتها لطول الملفات الصوتية.',
  defaultDurationLabel: 'المدة الافتراضية للصور الجديدة',
  defaultDurationHint: 'تُطبَّق هذه المدة على الصور التي تضيفها لاحقًا فقط، ولا تغيّر مدة الصور الحالية.',
  applyToAllButton: 'تطبيق هذه المدة على كل الصور الآن',
  decreaseDefaultDuration: 'إنقاص المدة الافتراضية',
  increaseDefaultDuration: 'زيادة المدة الافتراضية',
  decreaseDuration: 'إنقاص المدة',
  increaseDuration: 'زيادة المدة',
  moreOptionsSummary: 'خيارات إضافية لضبط المدة',
  randomDurationsTitle: 'مدد عشوائية',
  randomDurationsIntro:
    'بدلًا من ضبط كل صورة يدويًا، يمكنك توليد مدة عشوائية لكل صورة ضمن نطاق تحدده، ثم تعديل أي صورة يدويًا بعد ذلك.',
  minRandomLabel: 'الحد الأدنى',
  maxRandomLabel: 'الحد الأقصى',
  decreaseMinRandom: 'إنقاص الحد الأدنى للمدة العشوائية',
  increaseMinRandom: 'زيادة الحد الأدنى للمدة العشوائية',
  decreaseMaxRandom: 'إنقاص الحد الأقصى للمدة العشوائية',
  increaseMaxRandom: 'زيادة الحد الأقصى للمدة العشوائية',
  generateRandomButton: 'توليد مدد عشوائية',
  targetTotalTitle: 'مطابقة إجمالي مدة مختارة',
  targetTotalIntro:
    'اختر إجمالي مدة العرض الذي تريده (بصرف النظر عن طول الملفات الصوتية)، ثم وزّعه بالتساوي أو عشوائيًا بين الصور.',
  decreaseTargetTotal: 'إنقاص إجمالي المدة المستهدف',
  increaseTargetTotal: 'زيادة إجمالي المدة المستهدف',
  spreadToTotalButton: 'نفس المدة لكل صورة (تطابق هذا الإجمالي)',
  randomizeToTotalButton: 'مدة عشوائية مختلفة لكل صورة (تطابق هذا الإجمالي)',
  continueToAudio: 'التالي: اختيار الملفات الصوتية',
  backToPhotos: 'العودة إلى الصور',

  audioTitle: 'اختيار الملفات الصوتية',
  audioIntro:
    'اختر ملفًا صوتيًا واحدًا أو أكثر من جهازك لتشغيلها أثناء عرض الشرائح. يمكنك ترتيبها بنفس طريقة ترتيب الصور. هذه الخطوة اختيارية.',
  chooseAudio: 'اختيار ملفات صوتية',
  addMoreAudio: 'إضافة ملفات صوتية أخرى',
  noAudioYet: 'لم تختر أي ملف صوتي بعد.',
  distributeTitle: 'مطابقة طول الملفات الصوتية',
  distributeIntro: 'يوزّع هذا الخيار مدة العرض بالتساوي بين كل الصور، بحيث يقارب إجمالي مدة العرض الطول الكلي للملفات الصوتية المختارة. لا يمكن لمدة أي صورة أن تتجاوز هذا الطول الكلي.',
  distributeButton: 'نفس المدة لكل صورة (تطابق طول الملفات الصوتية)',
  randomizeToAudioButton: 'مدة عشوائية مختلفة لكل صورة (تطابق طول الملفات الصوتية)',
  backToAudio: 'العودة إلى اختيار الملفات الصوتية',
  continueToExport: 'التالي: تصدير الفيديو',

  exportTitle: 'تصدير الفيديو',
  exportIntro:
    'هذه الخطوة تجريبية. تُنشئ فيديو من عرضك على جهازك مباشرة، دون رفعه إلى أي خادم. قد يكون الفيديو بصيغة MP4 أو WebM بحسب متصفحك.',
  notSupportedStatus: 'تصدير الفيديو غير مدعوم على هذا المتصفح.',
  startExportButton: 'إنشاء الفيديو',
  cancelExportButton: 'إلغاء التصدير',
  exportDoneStatus: 'تم إنشاء الفيديو.',
  exportCancelledStatus: 'تم إلغاء التصدير.',
  exportFailedStatus: 'تعذّر إنشاء الفيديو على هذا المتصفح.',
  downloadVideoButton: 'تنزيل الفيديو',
  backToDurations: 'العودة إلى مدة العرض',

  announceOffline: 'التطبيق جاهز للعمل دون اتصال.',
  announceUpdate: 'يتوفر تحديث للتطبيق. ستجده أسفل الشاشة الرئيسية.',
  announceLangChanged: 'تم تغيير اللغة إلى العربية',
} as const;

const en: Record<keyof typeof ar, string> = {
  appName: 'Basera',
  skipToMain: 'Skip to main content',
  goHome: 'Go to home',

  homeLead:
    'Turn your photos and one audio file into a video slideshow. You can do every step with a screen reader. No account is needed.',
  createSlideshow: 'Create slideshow',
  yourSlideshows: 'Your slideshows',
  noSlideshows: 'You have no slideshows yet. Choose Create slideshow to make your first one.',

  privacyTitle: 'Your files stay on your device',
  privacy1: 'Your photos and audio are never uploaded. The app has no server, no account and no paid features.',
  privacy2:
    'Projects are kept in your browser’s storage. Your browser can clear that storage when the device is low on space, or if you clear site data. Export and save your finished video to keep it safe.',

  installTitle: 'Install on your phone',
  alreadyInstalled: 'The app is already installed on this device.',
  installNowButton: 'Install app now',
  installAccepted: 'Installing the app.',
  installDismissed: 'Install cancelled. You can try again from this screen later.',
  androidSummary: 'Android (Chrome)',
  androidBody: 'Choose Install app now above. If it does not appear, open the browser menu and choose Install app, or Add to Home screen.',
  iosSummary: 'iPhone and iPad (Safari)',
  iosBody: 'Safari does not offer an automatic install button; choose the Share button at the bottom of the screen, then Add to Home Screen.',
  offlineReady: 'The app is ready to open without an internet connection.',
  offlineNotYet: 'Offline use is set up the first time you open the app online.',

  updateTitle: 'Update available',
  updateBody: 'A new version of the app is ready. Updating restarts the app, so finish what you are doing first.',
  updateButton: 'Update and restart',

  continueSlideshow: 'Continue slideshow',

  photosTitle: 'Choose photos',
  photosIntro: 'Choose photos from your device. You can add more at any time. Photos are listed in the order you added them.',
  choosePhotos: 'Choose photos',
  addMorePhotos: 'Add more photos',
  noPhotosYet: 'You have not chosen any photos yet.',
  moveUp: 'Move up',
  moveDown: 'Move down',
  remove: 'Remove',
  notSavedYet:
    'Your slideshow is saved automatically on this device. It is never uploaded, and it can be cleared if you clear this site\u2019s data or the device runs low on storage.',
  backHome: 'Back to home',
  continueToDurations: 'Next: photo durations',

  durationsTitle: 'Photo durations',
  durationsIntro:
    'Set how many seconds each photo shows for. You can apply the same duration to every photo, or match it to the length of the audio files.',
  defaultDurationLabel: 'Default duration for new photos',
  defaultDurationHint: 'This only applies to photos you add after changing it; it does not change existing photos.',
  applyToAllButton: 'Apply this duration to all photos now',
  decreaseDefaultDuration: 'Decrease default duration',
  increaseDefaultDuration: 'Increase default duration',
  decreaseDuration: 'Decrease duration',
  increaseDuration: 'Increase duration',
  moreOptionsSummary: 'More ways to set durations',
  randomDurationsTitle: 'Random durations',
  randomDurationsIntro:
    'Instead of setting each photo by hand, you can generate a random duration for every photo within a range you choose, then fine-tune any photo manually afterwards.',
  minRandomLabel: 'Minimum',
  maxRandomLabel: 'Maximum',
  decreaseMinRandom: 'Decrease minimum random duration',
  increaseMinRandom: 'Increase minimum random duration',
  decreaseMaxRandom: 'Decrease maximum random duration',
  increaseMaxRandom: 'Increase maximum random duration',
  generateRandomButton: 'Generate random durations',
  targetTotalTitle: 'Match a chosen total length',
  targetTotalIntro:
    'Choose the total slideshow length you want (regardless of the audio files), then spread it evenly or randomly across the photos.',
  decreaseTargetTotal: 'Decrease target total length',
  increaseTargetTotal: 'Increase target total length',
  spreadToTotalButton: 'Same duration for every photo (matches this total)',
  randomizeToTotalButton: 'Different random duration for every photo (matches this total)',
  continueToAudio: 'Next: choose audio',
  backToPhotos: 'Back to photos',

  audioTitle: 'Choose audio files',
  audioIntro:
    'Choose one or more audio files from your device to play during the slideshow. You can reorder them the same way as photos. This step is optional.',
  chooseAudio: 'Choose audio files',
  addMoreAudio: 'Add more audio files',
  noAudioYet: 'You have not chosen any audio files yet.',
  distributeTitle: 'Match the audio files\u2019 length',
  distributeIntro:
    'This spreads the photo durations evenly so the total slideshow length is close to the combined length of the chosen audio files. No single photo can be longer than that combined length.',
  distributeButton: 'Same duration for every photo (matches the audio length)',
  randomizeToAudioButton: 'Different random duration for every photo (matches the audio length)',
  backToAudio: 'Back to choose audio',
  continueToExport: 'Next: export video',

  exportTitle: 'Export video',
  exportIntro:
    'This step is experimental. It creates a video from your slideshow directly on your device, without uploading it anywhere. The video may be MP4 or WebM depending on your browser.',
  notSupportedStatus: 'Video export is not supported on this browser.',
  startExportButton: 'Create video',
  cancelExportButton: 'Cancel export',
  exportDoneStatus: 'Video created.',
  exportCancelledStatus: 'Export cancelled.',
  exportFailedStatus: 'Could not create the video on this browser.',
  downloadVideoButton: 'Download video',
  backToDurations: 'Back to photo durations',

  announceOffline: 'The app is ready to work offline.',
  announceUpdate: 'An app update is available. You can find it at the bottom of the home screen.',
  announceLangChanged: 'Language changed to English',
};

export type StringKey = keyof typeof ar;
export const STRINGS: Record<Lang, Record<StringKey, string>> = { ar, en };

export const DEFAULT_LANG: Lang = 'ar';
export const DIRECTION: Record<Lang, 'rtl' | 'ltr'> = { ar: 'rtl', en: 'ltr' };
/** Each language is named in itself, so it is recognisable whatever the current language is. */
export const LANG_NAME: Record<Lang, string> = { ar: 'العربية', en: 'English' };

/**
 * Messages that contain numbers or names. Written per language (not translated word for word)
 * because Arabic counting grammar differs: these sentences give the number as a label
 * ("عدد الصور المتبقية 3") so no singular/dual/plural form can come out wrong.
 * Digits are Western (1, 2, 3) for now.
 */
export interface Fmt {
  photosHeading(n: number): string;
  durationsHeading(n: number): string;
  position(index: number, total: number): string;
  removeLabel(index: number, name: string): string;
  moveUpLabel(index: number, name: string): string;
  moveDownLabel(index: number, name: string): string;
  decreaseDurationLabel(index: number, name: string): string;
  increaseDurationLabel(index: number, name: string): string;
  durationValue(seconds: number): string;
  durationChanged(name: string, seconds: number): string;
  defaultDurationChanged(seconds: number): string;
  appliedToAll(seconds: number, count: number): string;
  randomGenerated(min: number, max: number): string;
  totalDuration(seconds: number): string;
  targetTotalValue(clockText: string, seconds: number): string;
  spreadToTotal(shareSeconds: number, totalText: string): string;
  randomizedToTotal(totalText: string): string;
  audioListHeading(n: number): string;
  audioPosition(index: number, total: number): string;
  audioMoveUpLabel(index: number, name: string): string;
  audioMoveDownLabel(index: number, name: string): string;
  audioRemoveLabel(index: number, name: string): string;
  audioFilesAdded(added: number, total: number): string;
  skippedNotAudio(n: number): string;
  skippedDuplicateAudio(n: number): string;
  audioTrackRemoved(name: string, remaining: number): string;
  audioLengthSummary(clockText: string, seconds: number, count: number): string;
  audioPreviewLabel(name: string): string;
  distributed(shareSeconds: number, audioLengthText: string): string;
  added(added: number, total: number): string;
  skippedNotPhotos(n: number): string;
  skippedDuplicates(n: number): string;
  removed(name: string, remaining: number): string;
  moved(name: string, position: number, total: number): string;
  projectSummary(n: number): string;
  projectDate(timestampMs: number): string;
  continueProjectLabel(dateText: string): string;
  exportProgress(percent: number): string;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const FMT: Record<Lang, Fmt> = {
  ar: {
    photosHeading: (n) => `الصور (${n})`,
    durationsHeading: (n) => `تخصيص مدة كل صورة (${n})`,
    position: (i, n) => `صورة ${i} من ${n}`,
    removeLabel: (i, name) => `إزالة الصورة ${i}: ${name}`,
    moveUpLabel: (i, name) => `نقل الصورة ${i} لأعلى: ${name}`,
    moveDownLabel: (i, name) => `نقل الصورة ${i} لأسفل: ${name}`,
    decreaseDurationLabel: (i, name) => `إنقاص مدة الصورة ${i}: ${name}`,
    increaseDurationLabel: (i, name) => `زيادة مدة الصورة ${i}: ${name}`,
    durationValue: (seconds) => `${seconds} ثانية`,
    durationChanged: (name, seconds) => `${name} الآن ${seconds} ثانية.`,
    defaultDurationChanged: (seconds) => `المدة الافتراضية للصور الجديدة الآن ${seconds} ثانية.`,
    appliedToAll: (seconds, count) => `تم ضبط ${count} من الصور على ${seconds} ثانية لكل صورة.`,
    randomGenerated: (min, max) => `تم توليد مدد عشوائية بين ${min} و${max} ثانية لكل صورة.`,
    totalDuration: (seconds) => `إجمالي مدة العرض: ${seconds} ثانية.`,
    targetTotalValue: (clockText, seconds) => `${clockText} (${seconds} ثانية)`,
    spreadToTotal: (shareSeconds, totalText) =>
      `تم توزيع المدة بالتساوي. أصبحت كل صورة حوالي ${shareSeconds} ثانية لمطابقة إجمالي ${totalText}.`,
    randomizedToTotal: (totalText) => `تم توليد مدد مختلفة وعشوائية لكل صورة لمطابقة إجمالي ${totalText}.`,
    audioListHeading: (n) => `الملفات الصوتية (${n})`,
    audioPosition: (i, n) => `ملف صوتي ${i} من ${n}`,
    audioMoveUpLabel: (i, name) => `نقل الملف الصوتي ${i} لأعلى: ${name}`,
    audioMoveDownLabel: (i, name) => `نقل الملف الصوتي ${i} لأسفل: ${name}`,
    audioRemoveLabel: (i, name) => `إزالة الملف الصوتي ${i}: ${name}`,
    audioFilesAdded: (added, total) => `تمت الإضافة. عدد الملفات الصوتية المضافة ${added}، والإجمالي ${total}.`,
    skippedNotAudio: (n) => `تم تخطي ${n} من الملفات لأنها ليست ملفات صوتية.`,
    skippedDuplicateAudio: (n) => `تم تخطي ${n} من الملفات الصوتية لأنها مضافة مسبقًا.`,
    audioTrackRemoved: (name, remaining) =>
      remaining > 0
        ? `تمت إزالة ${name}. عدد الملفات الصوتية المتبقية ${remaining}.`
        : `تمت إزالة ${name}. لم تعد هناك ملفات صوتية.`,
    audioLengthSummary: (clockText, seconds, count) =>
      `طول الملفات الصوتية المختارة: ${clockText} (${seconds} ثانية)، عددها ${count}.`,
    audioPreviewLabel: (name) => `معاينة الملف الصوتي: ${name}`,
    distributed: (shareSeconds, audioLengthText) =>
      `تم توزيع المدة. أصبحت كل صورة حوالي ${shareSeconds} ثانية لتطابق طول الملفات الصوتية ${audioLengthText}.`,
    added: (added, total) => `تمت الإضافة. عدد الصور المضافة ${added}، والإجمالي ${total}.`,
    skippedNotPhotos: (n) => `تم تخطي ${n} من الملفات لأنها ليست صورًا.`,
    skippedDuplicates: (n) => `تم تخطي ${n} من الصور لأنها مضافة مسبقًا.`,
    removed: (name, remaining) =>
      remaining > 0
        ? `تمت إزالة ${name}. عدد الصور المتبقية ${remaining}.`
        : `تمت إزالة ${name}. لم تعد هناك صور.`,
    moved: (name, position, total) => `${name} الآن في الموضع ${position} من ${total}.`,
    projectSummary: (n) => `عرض شرائح قيد الإنشاء. عدد الصور: ${n}.`,
    projectDate: (ms) =>
      new Intl.DateTimeFormat('ar', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(
        new Date(ms),
      ),
    continueProjectLabel: (dateText) => `متابعة عرض الشرائح الذي أُنشئ في ${dateText}`,
    exportProgress: (percent) => `جارٍ إنشاء الفيديو... ${percent}٪.`,
  },
  en: {
    photosHeading: (n) => `Photos (${n})`,
    durationsHeading: (n) => `Custom duration for each photo (${n})`,
    position: (i, n) => `Photo ${i} of ${n}`,
    removeLabel: (i, name) => `Remove photo ${i}: ${name}`,
    moveUpLabel: (i, name) => `Move photo ${i} up: ${name}`,
    moveDownLabel: (i, name) => `Move photo ${i} down: ${name}`,
    decreaseDurationLabel: (i, name) => `Decrease duration for photo ${i}: ${name}`,
    increaseDurationLabel: (i, name) => `Increase duration for photo ${i}: ${name}`,
    durationValue: (seconds) => `${seconds} ${plural(seconds, 'second', 'seconds')}`,
    durationChanged: (name, seconds) => `${name} is now ${seconds} ${plural(seconds, 'second', 'seconds')}.`,
    defaultDurationChanged: (seconds) =>
      `Default duration for new photos is now ${seconds} ${plural(seconds, 'second', 'seconds')}.`,
    appliedToAll: (seconds, count) =>
      `Set ${count} ${plural(count, 'photo', 'photos')} to ${seconds} ${plural(seconds, 'second', 'seconds')} each.`,
    randomGenerated: (min, max) => `Random durations generated between ${min} and ${max} seconds for every photo.`,
    totalDuration: (seconds) => `Total slideshow length: ${seconds} ${plural(seconds, 'second', 'seconds')}.`,
    targetTotalValue: (clockText, seconds) => `${clockText} (${seconds} ${plural(seconds, 'second', 'seconds')})`,
    spreadToTotal: (shareSeconds, totalText) =>
      `Durations spread evenly. Each photo is now about ${shareSeconds} ${plural(shareSeconds, 'second', 'seconds')}, matching a total of ${totalText}.`,
    randomizedToTotal: (totalText) => `Different, random durations generated for every photo, matching a total of ${totalText}.`,
    audioListHeading: (n) => `Audio files (${n})`,
    audioPosition: (i, n) => `Audio file ${i} of ${n}`,
    audioMoveUpLabel: (i, name) => `Move audio file ${i} up: ${name}`,
    audioMoveDownLabel: (i, name) => `Move audio file ${i} down: ${name}`,
    audioRemoveLabel: (i, name) => `Remove audio file ${i}: ${name}`,
    audioFilesAdded: (added, total) =>
      `${added} audio ${plural(added, 'file', 'files')} added. ${total} in total.`,
    skippedNotAudio: (n) =>
      `${n} ${plural(n, 'file was', 'files were')} skipped because ${plural(n, 'it is not an audio file', 'they are not audio files')}.`,
    skippedDuplicateAudio: (n) =>
      `${n} audio ${plural(n, 'file was', 'files were')} skipped because ${plural(n, 'it was', 'they were')} already added.`,
    audioTrackRemoved: (name, remaining) =>
      `Removed ${name}. ` +
      (remaining === 0
        ? 'No audio files remain.'
        : `${remaining} audio ${plural(remaining, 'file remains', 'files remain')}.`),
    audioLengthSummary: (clockText, seconds, count) =>
      `Chosen audio length: ${clockText} (${seconds} ${plural(seconds, 'second', 'seconds')}), ${count} ${plural(count, 'file', 'files')}.`,
    audioPreviewLabel: (name) => `Preview of audio file: ${name}`,
    distributed: (shareSeconds, audioLengthText) =>
      `Durations updated. Each photo is now about ${shareSeconds} ${plural(shareSeconds, 'second', 'seconds')}, to match the audio length of ${audioLengthText}.`,
    added: (added, total) => `${added} ${plural(added, 'photo', 'photos')} added. ${total} in total.`,
    skippedNotPhotos: (n) =>
      `${n} ${plural(n, 'file was', 'files were')} skipped because ${plural(n, 'it is not a photo', 'they are not photos')}.`,
    skippedDuplicates: (n) =>
      `${n} ${plural(n, 'photo was', 'photos were')} skipped because ${plural(n, 'it was', 'they were')} already added.`,
    removed: (name, remaining) =>
      `Removed ${name}. ` +
      (remaining === 0 ? 'No photos remain.' : `${remaining} ${plural(remaining, 'photo remains', 'photos remain')}.`),
    moved: (name, position, total) => `${name} is now at position ${position} of ${total}.`,
    projectSummary: (n) => `Slideshow in progress. Photos: ${n}.`,
    projectDate: (ms) =>
      new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(
        new Date(ms),
      ),
    continueProjectLabel: (dateText) => `Continue slideshow created ${dateText}`,
    exportProgress: (percent) => `Creating video... ${percent}%.`,
  },
};
