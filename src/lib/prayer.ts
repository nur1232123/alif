import AsyncStorage from '@react-native-async-storage/async-storage';
import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PrayerTimes, Qibla } from 'adhan';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Время намаза считается на телефоне по координатам: местоположение никуда не отправляется

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const PRAYERS: { key: PrayerKey; ru: string; ar: string }[] = [
  { key: 'fajr', ru: 'Фаджр', ar: 'الفَجْر' },
  { key: 'sunrise', ru: 'Восход', ar: 'الشُّرُوق' },
  { key: 'dhuhr', ru: 'Зухр', ar: 'الظُّهْر' },
  { key: 'asr', ru: 'Аср', ar: 'العَصْر' },
  { key: 'maghrib', ru: 'Магриб', ar: 'المَغْرِب' },
  { key: 'isha', ru: 'Иша', ar: 'العِشَاء' },
];
/** Пять обязательных намазов: восход — не намаз, а конец времени фаджра */
export const FARD: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export type MethodId = 'auto' | 'Jordan' | 'Russia' | 'France' | 'Malaysia' | 'Indonesia' | 'Tunisia' | 'Algeria' | 'Morocco' | 'Singapore' | 'Tehran' | 'MuslimWorldLeague' | 'UmmAlQura' | 'Egyptian' | 'Karachi' | 'Dubai' | 'Turkey' | 'Kuwait' | 'Qatar' | 'MoonsightingCommittee' | 'NorthAmerica';
export const METHODS: { id: MethodId; ru: string }[] = [
  { id: 'auto', ru: 'Автоматически по стране' },
  { id: 'Jordan', ru: 'Иордания (министерство вакуфов)' },
  { id: 'Russia', ru: 'Россия (ДУМ России)' },
  { id: 'France', ru: 'Франция (UOIF)' },
  { id: 'Malaysia', ru: 'Малайзия (JAKIM)' },
  { id: 'Indonesia', ru: 'Индонезия (KEMENAG)' },
  { id: 'Singapore', ru: 'Сингапур (MUIS)' },
  { id: 'Tunisia', ru: 'Тунис' },
  { id: 'Algeria', ru: 'Алжир' },
  { id: 'Morocco', ru: 'Марокко' },
  { id: 'Tehran', ru: 'Иран (Тегеранский университет)' },
  { id: 'MuslimWorldLeague', ru: 'Всемирная исламская лига' },
  { id: 'UmmAlQura', ru: 'Умм аль-Кура (Мекка)' },
  { id: 'Egyptian', ru: 'Египет' },
  { id: 'Karachi', ru: 'Карачи' },
  { id: 'Dubai', ru: 'Дубай' },
  { id: 'Turkey', ru: 'Турция (Диянет)' },
  { id: 'Kuwait', ru: 'Кувейт' },
  { id: 'Qatar', ru: 'Катар' },
  { id: 'MoonsightingCommittee', ru: 'Комитет по наблюдению луны' },
  { id: 'NorthAmerica', ru: 'Северная Америка (ISNA)' },
];

export type Sound = 'full' | 'short' | 'plain';
/** cc — код страны ISO (JO, RU…): по нему выбирается метод расчёта */
export type Place = { lat: number; lng: number; name: string; cc?: string };
export type PrayerSettings = {
  place: Place | null;
  method: MethodId;
  madhab: 'shafi' | 'hanafi';
  notify: boolean;
  sound: Sound;
  on: Record<PrayerKey, boolean>;
  /** За сколько минут до намаза предупредить, 0 — не предупреждать */
  before: number;
  /** Один раз перевели всех на автоматический выбор метода */
  autoSet?: boolean;
};

const KEY = 'alif.prayer.v1';
const TRACK_KEY = 'alif.prayer.track.v1';

/** Метод и мазхаб по умолчанию по часовому поясу телефона */
function defaults(): PrayerSettings {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  // В России и Средней Азии чаще следуют ханафитскому мазхабу: аср позже
  const hanafi = /^(Europe\/(Moscow|Samara|Volgograd|Kirov|Ulyanovsk|Saratov|Astrakhan|Simferopol)|Asia\/(Tashkent|Samarkand|Bishkek|Almaty|Qostanay|Aqtobe|Dushanbe|Ashgabat|Yekaterinburg|Omsk|Novosibirsk|Kabul|Karachi))/.test(tz);
  return {
    place: null,
    method: 'auto',
    madhab: hanafi ? 'hanafi' : 'shafi',
    notify: false,
    sound: 'full',
    on: { fajr: true, sunrise: false, dhuhr: true, asr: true, maghrib: true, isha: true },
    before: 0,
    autoSet: true,
  };
}

/** Официальный метод страны (коды ISO). Остальные страны — Всемирная исламская лига */
type Method = Exclude<MethodId, 'auto'>;
const BY_COUNTRY: Record<string, Method> = {
  SA: 'UmmAlQura', AE: 'Dubai', OM: 'Dubai', TR: 'Turkey', EG: 'Egyptian', PK: 'Karachi', AF: 'Karachi', IN: 'Karachi', BD: 'Karachi',
  KW: 'Kuwait', QA: 'Qatar', BH: 'Qatar', US: 'NorthAmerica', CA: 'NorthAmerica', SG: 'Singapore', IR: 'Tehran', JO: 'Jordan',
  RU: 'Russia', FR: 'France', MY: 'Malaysia', ID: 'Indonesia', TN: 'Tunisia', DZ: 'Algeria', MA: 'Morocco',
};

const RUSSIA_ZONES = /^(Europe\/(Moscow|Samara|Volgograd|Kirov|Ulyanovsk|Saratov|Astrakhan|Kaliningrad)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Sakhalin|Magadan|Srednekolymsk|Kamchatka|Anadyr))$/;

/** Метод по часовому поясу телефона: когда страна места неизвестна */
function methodByZone(): Method {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  return tz === 'Asia/Amman' ? 'Jordan' : tz === 'Asia/Riyadh' ? 'UmmAlQura' : tz === 'Asia/Dubai' || tz === 'Asia/Muscat' ? 'Dubai' : tz === 'Europe/Istanbul' ? 'Turkey'
    : tz === 'Africa/Cairo' ? 'Egyptian' : tz === 'Asia/Karachi' ? 'Karachi' : tz === 'Asia/Kuwait' ? 'Kuwait' : tz === 'Asia/Qatar' || tz === 'Asia/Bahrain' ? 'Qatar'
      : tz.startsWith('America/') ? 'NorthAmerica' : RUSSIA_ZONES.test(tz) ? 'Russia' : 'MuslimWorldLeague';
}

/** Метод, по которому реально считается время: выбранный вручную или по стране места */
export function resolveMethod(s: PrayerSettings): Method {
  if (s.method !== 'auto') return s.method;
  const cc = s.place?.cc?.toUpperCase();
  if (!cc) return methodByZone();
  return BY_COUNTRY[cc] ?? 'MuslimWorldLeague';
}

let cache: PrayerSettings | null = null;

export async function loadPrayer(): Promise<PrayerSettings> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const d = defaults();
    cache = raw ? { ...d, ...JSON.parse(raw), on: { ...d.on, ...JSON.parse(raw).on } } : d;
    // Раньше метод ставился по часовому поясу и сохранялся: переводим всех на автоматический выбор по стране один раз
    if (!cache!.autoSet) {
      cache = { ...cache!, method: 'auto', autoSet: true };
      await savePrayer(cache);
    }
  } catch {
    cache = defaults();
  }
  return cache!;
}

export async function savePrayer(next: PrayerSettings) {
  cache = next;
  try { await AsyncStorage.setItem(KEY, JSON.stringify(next)); } catch { /* настройки не обязательны */ }
}

export function timesFor(s: PrayerSettings, day: Date): Record<PrayerKey, Date> | null {
  if (!s.place) return null;
  const c = new Coordinates(s.place.lat, s.place.lng);
  const m = resolveMethod(s);
  const p = m in ANGLES ? anglesParams(m as keyof typeof ANGLES) : CalculationMethod[m as Exclude<Method, keyof typeof ANGLES>]();
  p.madhab = s.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  p.highLatitudeRule = HighLatitudeRule.recommended(c);
  const t = new PrayerTimes(c, day, p);
  return { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha };
}

/** Методы, которых нет в библиотеке adhan: углы фаджра и иши, у Иордании магриб через 5 минут после заката (параметры AlAdhan) */
const ANGLES = {
  Jordan: { fajr: 18, isha: 18, maghrib: 5 },
  Russia: { fajr: 16, isha: 15, maghrib: 0 },
  France: { fajr: 12, isha: 12, maghrib: 0 },
  Malaysia: { fajr: 20, isha: 18, maghrib: 0 },
  Indonesia: { fajr: 20, isha: 18, maghrib: 0 },
  Tunisia: { fajr: 18, isha: 18, maghrib: 0 },
  Algeria: { fajr: 18, isha: 17, maghrib: 0 },
  Morocco: { fajr: 19, isha: 17, maghrib: 0 },
} as const;

function anglesParams(m: keyof typeof ANGLES) {
  const a = ANGLES[m];
  const p = CalculationMethod.MuslimWorldLeague();
  p.fajrAngle = a.fajr;
  p.ishaAngle = a.isha;
  p.methodAdjustments = { ...p.methodAdjustments, maghrib: a.maghrib };
  return p;
}

/** Следующий намаз (без восхода) и сколько до него осталось */
export function nextPrayer(s: PrayerSettings, now = new Date()): { key: PrayerKey; at: Date } | null {
  for (let d = 0; d < 2; d++) {
    const day = new Date(now); day.setDate(now.getDate() + d);
    const t = timesFor(s, day); if (!t) return null;
    for (const k of FARD) if (t[k] > now) return { key: k, at: t[k] };
  }
  return null;
}

export const qiblaBearing = (p: Place) => Qibla(new Coordinates(p.lat, p.lng));

export const fmtTime = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** Местоположение по GPS. Точные координаты, чтобы время совпадало с мечетями города, а не с центром области */
export async function locate(): Promise<Place | 'denied' | 'error'> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) return 'denied';
    // Точный GPS за 15 секунд; если спутники не поймались (например, в помещении), берём примерное местоположение
    const pos = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
      new Promise<never>((_, fail) => setTimeout(() => fail(new Error('timeout')), 15000)),
    ]).catch(() => Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));
    let name = 'Моё местоположение';
    let cc: string | undefined;
    try {
      const [g] = await Location.reverseGeocodeAsync({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      name = g?.city || g?.subregion || g?.region || name;
      cc = g?.isoCountryCode ?? undefined;
    } catch { /* без названия города тоже работает: метод возьмётся по часовому поясу */ }
    return { lat: pos.coords.latitude, lng: pos.coords.longitude, name, cc };
  } catch {
    return 'error';
  }
}

// ---- Уведомления: свой канал для каждого звука, потому что у канала Android звук не меняется ----

// Азан звучит как будильник: громкостью будильника, даже когда телефон на беззвучном или вибрации.
// Звук канала после создания не меняется, поэтому у новых каналов новые id, а старые удаляются
const CHANNELS: Record<Sound, { id: string; name: string; sound?: string; alarm?: boolean }> = {
  full: { id: 'prayer-adhan-full-v2', name: 'Азан (полный)', sound: 'adhan_full.mp3', alarm: true },
  short: { id: 'prayer-adhan-short-v2', name: 'Азан (короткий)', sound: 'adhan_short.mp3', alarm: true },
  plain: { id: 'prayer-plain', name: 'Намаз: обычный звук' },
};
const OLD_CHANNELS = ['prayer-adhan-full', 'prayer-adhan-short'];
export const CATEGORY = 'prayer';
export const ACTION_OFF = 'adhan-off';
const DAYS_AHEAD = 7;

async function ensureChannels() {
  if (Platform.OS !== 'android') return;
  for (const id of OLD_CHANNELS) await Notifications.deleteNotificationChannelAsync(id).catch(() => {});
  for (const ch of Object.values(CHANNELS)) {
    await Notifications.setNotificationChannelAsync(ch.id, {
      name: ch.name,
      // eslint-disable-next-line import/namespace -- значение есть в библиотеке, правило не видит реэкспорт
      importance: ch.alarm ? Notifications.AndroidImportance.MAX : Notifications.AndroidImportance.HIGH,
      sound: ch.sound ?? 'default',
      vibrationPattern: [0, 300, 200, 300],
      // eslint-disable-next-line import/namespace
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      ...(ch.alarm
        ? {
            bypassDnd: true,
            // eslint-disable-next-line import/namespace
            audioAttributes: { usage: Notifications.AndroidAudioUsage.ALARM, contentType: Notifications.AndroidAudioContentType.SONIFICATION },
          }
        : null),
    });
  }
  await Notifications.setNotificationCategoryAsync(CATEGORY, [
    { identifier: ACTION_OFF, buttonTitle: 'Отключить азан', options: { opensAppToForeground: true } },
  ]);
}

async function cancelPrayerNotifications() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(all.filter((n) => n.identifier.startsWith('prayer-')).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}

/** Перепланирует уведомления на неделю вперёд. Вызывается при запуске и после изменения настроек */
export async function schedulePrayers(s: PrayerSettings): Promise<'ok' | 'denied' | 'off'> {
  if (Platform.OS === 'web') return 'off';
  try {
    await cancelPrayerNotifications();
    if (!s.notify || !s.place) return 'off';
    await ensureChannels();
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return 'denied';
    const now = new Date();
    const jobs: Promise<string>[] = [];
    for (let d = 0; d < DAYS_AHEAD; d++) {
      const day = new Date(now); day.setDate(now.getDate() + d);
      const t = timesFor(s, day)!;
      for (const p of PRAYERS) {
        if (!s.on[p.key]) continue;
        const at = t[p.key];
        const stamp = `${day.getFullYear()}${day.getMonth()}${day.getDate()}-${p.key}`;
        if (at > now) {
          const isPrayer = p.key !== 'sunrise';
          jobs.push(Notifications.scheduleNotificationAsync({
            identifier: `prayer-${stamp}`,
            content: {
              title: isPrayer ? `${p.ru} · ${p.ar}` : `Восход · ${p.ar}`,
              body: isPrayer ? `Время намаза ${p.ru} — ${fmtTime(at)}. ${s.place.name}` : `Время фаджра закончилось — ${fmtTime(at)}`,
              categoryIdentifier: isPrayer ? CATEGORY : undefined,
              sound: isPrayer ? CHANNELS[s.sound].sound ?? 'default' : 'default',
              priority: isPrayer ? Notifications.AndroidNotificationPriority.MAX : Notifications.AndroidNotificationPriority.HIGH,
              data: { kind: 'prayer', key: p.key },
            },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: isPrayer ? CHANNELS[s.sound].id : CHANNELS.plain.id },
          }));
        }
        const pre = new Date(at.getTime() - s.before * 60_000);
        if (s.before > 0 && p.key !== 'sunrise' && pre > now) {
          jobs.push(Notifications.scheduleNotificationAsync({
            identifier: `prayer-pre-${stamp}`,
            content: { title: `Скоро ${p.ru}`, body: `Через ${s.before} минут, в ${fmtTime(at)}`, data: { kind: 'prayer-pre', key: p.key } },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: pre, channelId: CHANNELS.plain.id },
          }));
        }
      }
    }
    await Promise.all(jobs);
    return 'ok';
  } catch {
    return 'off';
  }
}

export type AdhanTest = 'ok' | 'denied' | 'muted' | 'error';

/** Проверка: азан через 5 секунд. Заодно смотрит, не выключен ли звук канала в настройках телефона */
export async function testAdhan(sound: Sound): Promise<AdhanTest> {
  if (Platform.OS === 'web') return 'error';
  try {
    await ensureChannels();
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return 'denied';
    const ch = CHANNELS[sound];
    await Notifications.scheduleNotificationAsync({
      identifier: 'prayer-test',
      content: {
        title: 'Проверка азана · الأَذَان',
        body: 'Так будет звучать напоминание о намазе',
        categoryIdentifier: CATEGORY,
        sound: ch.sound ?? 'default',
        priority: Notifications.AndroidNotificationPriority.MAX,
        data: { kind: 'prayer-test' },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: ch.id },
    });
    if (Platform.OS === 'android') {
      const got = await Notifications.getNotificationChannelAsync(ch.id);
      // eslint-disable-next-line import/namespace
      if (got && (got.sound === null || got.importance < Notifications.AndroidImportance.DEFAULT)) return 'muted';
    }
    return 'ok';
  } catch {
    return 'error';
  }
}

// ---- Отметки прочитанных намазов ----

export type Track = Record<string, PrayerKey[]>;
export const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export async function loadTrack(): Promise<Track> {
  try { return JSON.parse((await AsyncStorage.getItem(TRACK_KEY)) ?? '{}'); } catch { return {}; }
}
export async function saveTrack(t: Track) {
  // Храним только последние 60 дней
  const keys = Object.keys(t).sort().slice(-60);
  const trimmed = Object.fromEntries(keys.map((k) => [k, t[k]]));
  try { await AsyncStorage.setItem(TRACK_KEY, JSON.stringify(trimmed)); } catch { /* не страшно */ }
}
/** Сколько дней подряд прочитаны все пять намазов (сегодня считается, если уже все пять) */
export function trackStreak(t: Track, now = new Date()): number {
  let n = 0;
  const d = new Date(now);
  if ((t[dayStr(d)]?.length ?? 0) < FARD.length) d.setDate(d.getDate() - 1);
  while ((t[dayStr(d)]?.length ?? 0) >= FARD.length) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
