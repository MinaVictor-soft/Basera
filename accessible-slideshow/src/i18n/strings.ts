/**
 * All user-facing text lives here. Arabic is the source of truth and the default;
 * `en` must provide every key (the compiler enforces it).
 * Rules for translators: keep sentences short, name actions the same way everywhere.
 */
export type Lang = 'ar' | 'en';

const ar = {
  appName: 'صانع عرض الصور',
  skipToMain: 'انتقل إلى المحتوى الرئيسي',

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
  androidSummary: 'أندرويد (كروم)',
  androidBody: 'افتح قائمة المتصفح واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
  iosSummary: 'آيفون وآيباد (سفاري)',
  iosBody: 'اضغط زر المشاركة، ثم اختر «إضافة إلى الشاشة الرئيسية».',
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
  remove: 'إزالة',
  notSavedYet: 'حفظ العرض لم يُنفَّذ بعد. إذا أغلقت الصفحة أو أعدت تحميلها، فستفقد اختياراتك.',
  backHome: 'العودة إلى الرئيسية',

  announceOffline: 'التطبيق جاهز للعمل دون اتصال.',
  announceUpdate: 'يتوفر تحديث للتطبيق. ستجده أسفل الشاشة الرئيسية.',
  announceLangChanged: 'تم تغيير اللغة إلى العربية',
} as const;

const en: Record<keyof typeof ar, string> = {
  appName: 'Photo Slideshow Maker',
  skipToMain: 'Skip to main content',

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
  androidSummary: 'Android (Chrome)',
  androidBody: 'Open the browser menu and choose Install app, or Add to Home screen.',
  iosSummary: 'iPhone and iPad (Safari)',
  iosBody: 'Choose the Share button, then Add to Home Screen.',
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
  remove: 'Remove',
  notSavedYet: 'Saving is not built yet. If you close or reload the page, your choices are lost.',
  backHome: 'Back to home',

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
  position(index: number, total: number): string;
  removeLabel(index: number, name: string): string;
  added(added: number, total: number): string;
  skippedNotPhotos(n: number): string;
  skippedDuplicates(n: number): string;
  removed(name: string, remaining: number): string;
  projectSummary(n: number): string;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const FMT: Record<Lang, Fmt> = {
  ar: {
    photosHeading: (n) => `الصور (${n})`,
    position: (i, n) => `صورة ${i} من ${n}`,
    removeLabel: (i, name) => `إزالة الصورة ${i}: ${name}`,
    added: (added, total) => `تمت الإضافة. عدد الصور المضافة ${added}، والإجمالي ${total}.`,
    skippedNotPhotos: (n) => `تم تخطي ${n} من الملفات لأنها ليست صورًا.`,
    skippedDuplicates: (n) => `تم تخطي ${n} من الصور لأنها مضافة مسبقًا.`,
    removed: (name, remaining) =>
      remaining > 0
        ? `تمت إزالة ${name}. عدد الصور المتبقية ${remaining}.`
        : `تمت إزالة ${name}. لم تعد هناك صور.`,
    projectSummary: (n) => `عرض شرائح قيد الإنشاء. عدد الصور: ${n}.`,
  },
  en: {
    photosHeading: (n) => `Photos (${n})`,
    position: (i, n) => `Photo ${i} of ${n}`,
    removeLabel: (i, name) => `Remove photo ${i}: ${name}`,
    added: (added, total) => `${added} ${plural(added, 'photo', 'photos')} added. ${total} in total.`,
    skippedNotPhotos: (n) =>
      `${n} ${plural(n, 'file was', 'files were')} skipped because ${plural(n, 'it is not a photo', 'they are not photos')}.`,
    skippedDuplicates: (n) =>
      `${n} ${plural(n, 'photo was', 'photos were')} skipped because ${plural(n, 'it was', 'they were')} already added.`,
    removed: (name, remaining) =>
      `Removed ${name}. ` +
      (remaining === 0 ? 'No photos remain.' : `${remaining} ${plural(remaining, 'photo remains', 'photos remain')}.`),
    projectSummary: (n) => `Slideshow in progress. Photos: ${n}.`,
  },
};
