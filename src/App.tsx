import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

type IconName = 'spark' | 'share' | 'arrow' | 'flame' | 'zap' | 'target' | 'grid' | 'volume' | 'mute' | 'refresh' | 'install' | 'check' | 'clock' | 'calendar' | 'chevron';
type Mystery = { id: string; text: string; year?: number; source: string };
type GameKey = 'word' | 'snakes' | 'merge';
type Direction = 'left' | 'right' | 'up' | 'down';
type LetterState = 'correct' | 'present' | 'absent';
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const starterMysteries: Mystery[] = [
  { id: 'starter-1', text: 'In 1518, hundreds of people in Strasbourg began dancing uncontrollably for weeks. The cause of the strange dancing plague remains debated to this day.', year: 1518, source: 'History Unlocked' },
  { id: 'starter-2', text: 'Cleopatra lived closer in time to the Moon landing than to the construction of the Great Pyramid of Giza.', year: -2560, source: 'Ancient Timelines' },
  { id: 'starter-3', text: 'The shortest war in recorded history lasted between 38 and 45 minutes. It ended when Zanzibar surrendered to Britain in 1896.', year: 1896, source: 'World Records' },
  { id: 'starter-4', text: 'In 1897, a Swedish engineer attempted to reach the North Pole by hydrogen balloon. The team disappeared, and their camp was found 33 years later.', year: 1897, source: 'Polar Mysteries' },
  { id: 'starter-5', text: 'The ancient Romans used urine as a cleaning agent because its ammonia helped whiten clothes. Public collection jars were placed around the city.', year: 100, source: 'Everyday Antiquity' },
  { id: 'starter-6', text: 'A day on Venus is longer than a year on Venus. It takes 243 Earth days to rotate once but just 225 days to orbit the Sun.', source: 'Cosmic Curiosities' },
  { id: 'starter-7', text: 'The Voynich manuscript is a 15th-century book written in an unknown script. Despite a century of study, nobody has reliably decoded it.', year: 1430, source: 'Unsolved Archives' },
  { id: 'starter-8', text: 'In 1969, an Australian town held a funeral for a blue lake after it suddenly turned bright green. The color change was caused by a harmless natural reaction.', year: 1969, source: 'Nature Oddities' },
  { id: 'starter-9', text: 'Honey found in ancient Egyptian tombs can still be edible thousands of years later. Its low moisture and natural acidity make it remarkably durable.', source: 'Kitchen Science' },
  { id: 'starter-10', text: 'The first computer mouse was made of wood and had just one button. It was built in 1964 as a simple way to move a pointer around a screen.', year: 1964, source: 'Tech Origins' },
];

const gameDetails: Record<GameKey, { title: string; rule: string; accent: string; soft: string; icon: IconName; scoreLabel: string }> = {
  word: { title: 'Daily Word Guess', rule: 'Find the five-letter word in six tries.', accent: '#EA580C', soft: 'peach', icon: 'target', scoreLabel: 'Win streak' },
  snakes: { title: 'Snakes & Ladders', rule: 'Roll, climb, slide, and race to 100.', accent: '#0D9488', soft: 'mint', icon: 'grid', scoreLabel: 'Best roll' },
  merge: { title: '2048 Merge', rule: 'Slide matching tiles together to reach 2048.', accent: '#0284C7', soft: 'sky', icon: 'grid', scoreLabel: 'Best score' },
};

const wordList = 'about other which their there would these thing could first sound water small large house world three place every again still found great right think point today never under while might story young being woman light night eight power money music after often order early those until state later group bring close stand learn plant short color carry paper happy heart table white round study front voice reach watch force class clear piece green drive build break scale serve begin north south earth space river horse apple bread chair dream smile train stone beach cloud grass sweet dance laugh write speak sleep visit queen brown black sharp daily magic ocean radio human above below alone alive cause child blood floor party movie phone store truth trust worry guess solve brain smart words vowel spell check touch ready tiger zebra crown amber mouse piano angel anger ankle arena argue arise aside asset audio audit avoid award aware badge basic basis batch belly bench berry birth block board brand brave brick brief brush bunch burst cabin cable camel candy catch chain charm chase cheap chest chief chose civil claim clean clerk climb clock coach coast count court cover cream crime cross crowd'.split(' ');

function Icon({ name, size = 18, strokeWidth = 2 }: { name: IconName; size?: number; strokeWidth?: number }) {
  const paths: Record<IconName, ReactNode> = {
    spark: <><path d="m12 3-1.35 5.15L6 9.5l4.65 1.35L12 16l1.35-5.15L18 9.5l-4.65-1.35L12 3Z" /><path d="m19 16-.62 2.38L16 19l2.38.62L19 22l.62-2.38L22 19l-2.38-.62L19 16Z" /></>,
    share: <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    flame: <path d="M12 22a7 7 0 0 0 7-7c0-4.35-3.25-6.47-4.1-10.5C13.7 5.7 12.8 4.2 12.8 2c-2.7 2-5.3 5.1-5.3 8.4 0 1.1.3 2.2.8 3.1A3.8 3.8 0 0 1 9.9 11c1.7 1.45 2.1 3.1 2.1 4.5 0 .8-.2 1.55-.6 2.2-.65-.8-1.05-1.85-1.05-3 0-.45.07-.9.2-1.3-1.3 1.1-2.55 2.7-2.55 4.6a7 7 0 0 0 4 6Z" />,
    zap: <path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z" />,
    target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" /><path d="M12 3.5V2M20.5 12H22M12 20.5V22M3.5 12H2" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    volume: <><path d="M4 10v4h4l5 4V6l-5 4H4Z" /><path d="M17 9a4.2 4.2 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11" /></>,
    mute: <><path d="M4 10v4h4l5 4V6l-5 4H4Z" /><path d="m18 9 4 6m0-6-4 6" /></>,
    refresh: <><path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4" /></>,
    install: <><path d="M12 3v11M7 10l5 5 5-5M5 20h14" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    calendar: <><rect x="3" y="4.5" width="18" height="17" rx="2" /><path d="M16 2.5v4M8 2.5v4M3 9.5h18" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function readNumber(key: string, fallback: number) {
  const value = Number(localStorage.getItem(key));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function dayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function seededRandom(seed: string) {
  let value = 2166136261;
  for (let index = 0; index < seed.length; index += 1) value = Math.imul(value ^ seed.charCodeAt(index), 16777619);
  return () => {
    value += value << 13;
    value ^= value >>> 17;
    value += value << 5;
    return ((value >>> 0) % 10000) / 10000;
  };
}

const naturePool = [
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Fronalpstock_big.jpg/1280px-Fronalpstock_big.jpg', 'Alpine lake and mountain light'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Hopetoun_falls.jpg/1280px-Hopetoun_falls.jpg', 'Waterfall in the Otway forest'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Moraine_Lake_17092005.jpg/1280px-Moraine_Lake_17092005.jpg', 'Moraine Lake in Banff'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/YellowstonefallJUN05.JPG/1280px-YellowstonefallJUN05.JPG', 'The Lower Falls of Yellowstone'],
  ['https://upload.wikimedia.org/wikipedia/commons/6/60/CraterLake.jpg', 'Crater Lake in Oregon'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Mount_Everest_as_seen_from_Drukair2_PLW_edit.jpg/1280px-Mount_Everest_as_seen_from_Drukair2_PLW_edit.jpg', 'The high Himalayas from the air'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Grand_Teton.jpg/1280px-Grand_Teton.jpg', 'Grand Teton mountain air'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Grand_Canyon_Hopi_Point.jpg/1280px-Grand_Canyon_Hopi_Point.jpg', 'Layers of the Grand Canyon'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Jokulsarlon_lake%2C_Iceland.jpg/1280px-Jokulsarlon_lake%2C_Iceland.jpg', 'Glacier lagoon in Iceland'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Peyto_Lake_in_winter.jpg/1280px-Peyto_Lake_in_winter.jpg', 'Peyto Lake under winter snow'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Mountains_in_snow%2C_Mountain_lake%2C_Chola_Valley%2C_Nepal%2C_Himalayas.jpg/1280px-Mountains_in_snow%2C_Mountain_lake%2C_Chola_Valley%2C_Nepal%2C_Himalayas.jpg', 'Snowy peaks in the Himalayas'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Zagedan_Lakes%2C_Mountain_cirque%2C_Caucasus_Mountains.jpg/1280px-Zagedan_Lakes%2C_Mountain_cirque%2C_Caucasus_Mountains.jpg', 'Mountain lakes of the Caucasus'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Ergaki%2C_Mountain_lake_Skazka%2C_Rock_formations%2C_Sayan_Mountains%2C_Russia.jpg/1280px-Ergaki%2C_Mountain_lake_Skazka%2C_Rock_formations%2C_Sayan_Mountains%2C_Russia.jpg', 'Rock formations over a still lake'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Beech_Forest_%28AU%29%2C_Great_Otway_National_Park%2C_Beauchamp_Falls_--_2019_--_1271.jpg/1280px-Beech_Forest_%28AU%29%2C_Great_Otway_National_Park%2C_Beauchamp_Falls_--_2019_--_1271.jpg', 'Beauchamp Falls in the beech forest'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Whirinaki_Forest_Iconic_Waterfall.jpg/1280px-Whirinaki_Forest_Iconic_Waterfall.jpg', 'A waterfall deep in Whirinaki Forest'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Sunset_2007-1.jpg/1280px-Sunset_2007-1.jpg', 'A quiet sunset horizon'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Seascape_after_sunset_denoised.jpg/1280px-Seascape_after_sunset_denoised.jpg', 'Seascape after sunset'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Sunset%2C_Kuta%2C_Bali%2C_Indonesia%2C_20220825_1755_0879.jpg/1280px-Sunset%2C_Kuta%2C_Bali%2C_Indonesia%2C_20220825_1755_0879.jpg', 'Sunset over the sea in Bali'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Aurora_borealis_over_Eielson_Air_Force_Base%2C_Alaska.jpg/1280px-Aurora_borealis_over_Eielson_Air_Force_Base%2C_Alaska.jpg', 'Aurora over Alaska'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Aurora_borealis_above_Storfjorden_and_the_Lyngen_Alps_in_moonlight%2C_2012_March.jpg/1280px-Aurora_borealis_above_Storfjorden_and_the_Lyngen_Alps_in_moonlight%2C_2012_March.jpg', 'Northern lights over moonlit fjords'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Lofoten%2C_Norway_%28Unsplash%29.jpg/1280px-Lofoten%2C_Norway_%28Unsplash%29.jpg', 'Lofoten peaks above the fjord'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Aurora_and_perseids.jpg/1280px-Aurora_and_perseids.jpg', 'Aurora and shooting stars'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Mount_Rainier_-_flowers_in_alpine_meadow_at_Paradise_01.jpg/1280px-Mount_Rainier_-_flowers_in_alpine_meadow_at_Paradise_01.jpg', 'Wildflowers on Mount Rainier'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Mount_Rainier_-_flowers_in_alpine_meadow_at_Paradise_02.jpg/1280px-Mount_Rainier_-_flowers_in_alpine_meadow_at_Paradise_02.jpg', 'Meadow blooms beneath the mountain'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Sinai%2C_Egypt%2C_Canyon_through_the_mountains%2C_majestic_desert_landscape.jpg/1280px-Sinai%2C_Egypt%2C_Canyon_through_the_mountains%2C_majestic_desert_landscape.jpg', 'A canyon through the Sinai mountains'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Desert_View_Watchtower_Grand_Canyon_09_2017_5465.jpg/1280px-Desert_View_Watchtower_Grand_Canyon_09_2017_5465.jpg', 'Grand Canyon from Desert View'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Desert_landscape_at_Crack_Canyon_Trailhead_%2853934988117%29.jpg/1280px-Desert_landscape_at_Crack_Canyon_Trailhead_%2853934988117%29.jpg', 'Desert light at Crack Canyon'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Waterfall_Glen_Forest_Preserve.jpg/1280px-Waterfall_Glen_Forest_Preserve.jpg', 'A gentle fall in the forest preserve'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Grenjengan_Kembar_waterfall_in_Magelang_Regency%2C_Indonesia.jpg/1280px-Grenjengan_Kembar_waterfall_in_Magelang_Regency%2C_Indonesia.jpg', 'A twin waterfall in Indonesia'],
  ['https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Rocky_Glen_Waterfall_at_Waterfall_Glen_Forest_Preserve_%2801%29.jpg/1280px-Rocky_Glen_Waterfall_at_Waterfall_Glen_Forest_Preserve_%2801%29.jpg', 'Rocky Glen in soft forest light'],
] as const;

function natureDayIndex(date: Date) { const start = new Date(date.getFullYear(), 0, 0).getTime(); return Math.floor((date.getTime() - start) / 86400000) - 1; }

function NatureBanner() {
  const today = new Date();
  const todayKey = dayKey(today);
  const formattedDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(today);
  const fallbackIndex = ((natureDayIndex(today) % naturePool.length) + naturePool.length) % naturePool.length;
  const [image, setImage] = useState(() => { try { const cached = JSON.parse(localStorage.getItem('mindspark_daily_nature') || 'null') as { date?: string; url?: string; caption?: string } | null; if (cached?.date === todayKey && cached.url) return { url: cached.url, caption: cached.caption || 'Nature in focus', poolIndex: fallbackIndex }; } catch { /* use deterministic fallback */ } return { url: naturePool[fallbackIndex][0], caption: naturePool[fallbackIndex][1], poolIndex: fallbackIndex }; });
  useEffect(() => {
    let active = true;
    async function loadNature() {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const date = String(now.getDate()).padStart(2, '0');
      const response = await fetch(`https://en.wikipedia.org/api/rest_v1/feed/featured/${now.getFullYear()}/${month}/${date}`).catch(() => null);
      if (!active || !response?.ok) return;
      const data = await response.json() as { title?: string; description?: string; thumbnail?: { source?: string }; image?: { thumbnail?: { source?: string } }; tfa?: { title?: string; description?: string; thumbnail?: { source?: string }; image?: { thumbnail?: { source?: string } } } };
      const featured = data.tfa || data;
      const text = `${featured.title || ''} ${featured.description || ''}`.toLowerCase();
      const natureWords = ['landscape', 'mountain', 'forest', 'ocean', 'lake', 'wildlife', 'flower', 'sky', 'sunset'];
      const url = featured.thumbnail?.source || featured.image?.thumbnail?.source || data.thumbnail?.source || data.image?.thumbnail?.source;
      if (url && natureWords.some((word) => text.includes(word))) { const next = { url, caption: featured.title || 'A featured nature view', poolIndex: fallbackIndex }; setImage(next); localStorage.setItem('mindspark_daily_nature', JSON.stringify({ date: todayKey, url: next.url, caption: next.caption })); }
    }
    void loadNature();
    return () => { active = false; };
  }, [fallbackIndex, todayKey]);

  const useFallback = () => { const nextIndex = (image.poolIndex + 1) % naturePool.length; const next = { url: naturePool[nextIndex][0], caption: naturePool[nextIndex][1], poolIndex: nextIndex }; setImage(next); localStorage.setItem('mindspark_daily_nature', JSON.stringify({ date: todayKey, url: next.url, caption: next.caption })); };
  return <section className="nature-banner card-shadow"><img src={image.url} alt={image.caption} onError={useFallback} /><div className="nature-shade" /><div className="nature-caption"><span>🌿 Today&apos;s Nature View</span><small>{formattedDate}</small></div></section>;
}

function Celebration({ show }: { show: boolean }) {
  if (!show) return null;
  return <div className="celebration" aria-live="polite"><div className="celebration-burst">{Array.from({ length: 8 }, (_, index) => <span key={index} className={`celebration-particle particle-${index}`} />)}</div><span className="celebration-message"><Icon name="spark" size={14} /> Personal best!</span></div>;
}

function playTone(frequency: number, duration = 0.1, muted = false) {
  if (muted) return;
  const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return;
  const context = new AudioContextClass();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + duration + 0.02);
}

function formatMystery(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}

function useMysteries() {
  const today = new Date();
  const dayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  const [mysteries, setMysteries] = useState<Mystery[]>(() => {
    try {
      const cached = JSON.parse(localStorage.getItem('mindspark_facts_cache') || '[]') as Mystery[];
      return cached.length ? cached : starterMysteries;
    } catch {
      return starterMysteries;
    }
  });
  const [index, setIndex] = useState(() => Number(localStorage.getItem(`mindspark_mystery_index_${dayKey}`)) || 0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadFeed() {
      const currentDate = new Date();
      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
      const day = String(currentDate.getDate()).padStart(2, '0');
      const wikiUrl = `https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/${month}/${day}`;
      const factsUrl = 'https://uselessfacts.jsph.pl/api/v2/facts/today?language=en';
      const randomUrl = 'https://uselessfacts.jsph.pl/api/v2/facts/random?language=en';
      const results = await Promise.allSettled([fetch(wikiUrl), fetch(factsUrl), fetch(randomUrl)]);
      if (!active) return;
      const fetched: Mystery[] = [];
      const wikiResponse = results[0].status === 'fulfilled' ? results[0].value : null;
      if (wikiResponse?.ok) {
        const wikiData = await wikiResponse.json() as { selected?: Array<{ text?: string; year?: number; pages?: Array<{ titles?: { normalized?: string } }> }> };
        (wikiData.selected || []).slice(0, 12).forEach((event, eventIndex) => {
          if (event.text) fetched.push({ id: `wiki-${dayKey}-${eventIndex}`, text: formatMystery(event.text), year: event.year, source: 'Wikipedia · On this day' });
        });
      }
      for (const [result, label] of [[results[1], 'Daily Fact'], [results[2], 'Curious Fact']] as const) {
        if (result.status === 'fulfilled' && result.value.ok) {
          const data = await result.value.json() as { text?: string };
          if (data.text) fetched.push({ id: `${label}-${dayKey}`, text: formatMystery(data.text), source: label });
        }
      }
      if (fetched.length) {
        setMysteries((current) => {
          const merged = [...fetched, ...starterMysteries, ...current].filter((item, itemIndex, all) => all.findIndex((candidate) => candidate.text === item.text) === itemIndex).slice(0, 30);
          localStorage.setItem('mindspark_facts_cache', JSON.stringify(merged));
          return merged;
        });
      }
      setLoading(false);
    }
    void loadFeed().catch(() => setLoading(false));
    return () => { active = false; };
  }, [dayKey]);

  const next = useCallback(() => {
    setIndex((current) => {
      const nextIndex = (current + 1) % Math.max(mysteries.length, 1);
      localStorage.setItem(`mindspark_mystery_index_${dayKey}`, String(nextIndex));
      return nextIndex;
    });
  }, [dayKey, mysteries.length]);

  return { mysteries, index: index % Math.max(mysteries.length, 1), next, loading };
}

function TopBar({ streak, onInstall, canInstall }: { streak: number; onInstall: () => void; canInstall: boolean }) {
  return <header className="flex items-center justify-between gap-3 pb-7">
    <div className="flex items-center gap-2.5">
      <div className="brand-mark"><Icon name="spark" size={19} strokeWidth={2.3} /></div>
      <div className="brand-lockup"><p className="brand-title">MindSpark Daily</p><span className="brand-badge"><Icon name="spark" size={11} /> curious by nature</span></div>
    </div>
    <div className="flex items-center gap-2">
      {canInstall && <button onClick={onInstall} className="install-button"><Icon name="install" size={14} /> <span>Install</span></button>}
      <div className="streak-pill"><Icon name="flame" size={15} strokeWidth={2.2} /><span>{streak} day streak</span></div>
    </div>
  </header>;
}

function MysteryCard({ mystery, index, total, loading, onNext, onShare }: { mystery: Mystery; index: number; total: number; loading: boolean; onNext: () => void; onShare: () => void }) {
  return <section className="mystery-card card-shadow">
    <div className="mystery-orb mystery-orb-one" /><div className="mystery-orb mystery-orb-two" /><div className="mystery-ring" />
    <div className="relative">
      <div className="mb-7 flex items-center justify-between gap-2"><span className="eyebrow-chip"><Icon name="spark" size={12} /> Mystery of the day</span><button aria-label="Share this mystery" onClick={onShare} className="glass-icon-button"><Icon name="share" size={16} /></button></div>
      <div className="min-h-[174px]">
        <div className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-100"><span className="h-px w-5 bg-white/45" />{mystery.source}</div>
        <p className="max-w-[31rem] text-[18px] font-semibold leading-[1.48] tracking-[-0.025em] text-white">{mystery.text}</p>
        {mystery.year && <p className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-indigo-100"><Icon name="calendar" size={13} /> {mystery.year < 0 ? `${Math.abs(mystery.year)} BCE` : mystery.year}</p>}
        {loading && <div className="mt-3 flex items-center gap-2 text-xs font-medium text-indigo-100"><span className="loading-dot light-dot" />Refreshing today's feed</div>}
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4"><span className="text-xs font-bold text-indigo-100">{index + 1} <span className="mx-1 text-white/50">of</span> {total} <span className="ml-1 uppercase tracking-[0.12em] text-[9px]">mysteries</span></span><button onClick={onNext} className="soft-action">Next mystery <Icon name="arrow" size={15} /></button></div>
    </div>
  </section>;
}

function GameCard({ game, best, onPlay }: { game: GameKey; best: number; onPlay: () => void }) {
  const detail = gameDetails[game];
  const bestText = best ? game === 'word' ? `${best} days` : game === 'snakes' ? `${best} rolls` : `${best} pts` : 'Not played yet';
  return <button onClick={onPlay} className={`game-card ${detail.soft}-card group text-left`}>
    <div className="flex items-start justify-between gap-2"><span className="game-icon"><Icon name={detail.icon} size={22} /></span><span className="play-circle"><Icon name="arrow" size={16} /></span></div>
    <div className="mt-5"><div className="daily-seed">New daily seed <span>{dayKey()}</span></div><h3 className="mt-3 text-[20px] font-black tracking-[-0.035em] text-white">{detail.title}</h3><p className="mt-1.5 min-h-[38px] text-[12px] font-semibold leading-[1.55] text-white/80">{detail.rule}</p></div>
    <div className="mt-5 flex items-center justify-between gap-2"><span className="best-pill">{detail.scoreLabel}: <strong>{bestText}</strong></span><span className="card-play-label">Play <Icon name="arrow" size={13} /></span></div>
  </button>;
}

function GameHeader({ title, muted, onMute, onBack }: { title: string; muted: boolean; onMute: () => void; onBack: () => void }) {
  return <div className="flex items-center justify-between gap-3"><button onClick={onBack} className="back-button"><Icon name="arrow" size={17} /> <span>Back</span></button><div className="text-center"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">MindSpark game</p><h1 className="mt-0.5 text-[17px] font-bold text-slate-800">{title}</h1></div><button aria-label={muted ? 'Turn sound on' : 'Mute sound'} onClick={onMute} className="icon-button bg-white"><Icon name={muted ? 'mute' : 'volume'} size={17} /></button></div>;
}

function GameStats({ score, round }: { score: string; round: string }) {
  return <div className="mt-7 grid grid-cols-2 gap-3"><div className="stat-box"><span>Score</span><strong>{score}</strong></div><div className="stat-box"><span>Round</span><strong>{round}</strong></div></div>;
}

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result = Array<LetterState>(5).fill('absent');
  const remaining = target.split('');
  guess.split('').forEach((letter, index) => { if (letter === target[index]) { result[index] = 'correct'; remaining[index] = ''; } });
  guess.split('').forEach((letter, index) => { if (result[index] === 'correct') return; const found = remaining.indexOf(letter); if (found >= 0) { result[index] = 'present'; remaining[found] = ''; } });
  return result;
}

const keyboardRows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

function DailyWordGame({ onBack }: { onBack: () => void }) {
  const [muted, setMuted] = useState(false);
  const [target, setTarget] = useState(() => wordList[Math.floor(seededRandom(`${dayKey()}-word`)() * wordList.length)]);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [practice, setPractice] = useState(false);
  const [notice, setNotice] = useState('Find today’s five-letter word.');
  const [streak, setStreak] = useState(() => readNumber('mindspark_word_streak', 0));
  const [celebrating, setCelebrating] = useState(false);
  const reset = (isPractice: boolean) => { setTarget(isPractice ? wordList[Math.floor(Math.random() * wordList.length)] : wordList[Math.floor(seededRandom(`${dayKey()}-word`)() * wordList.length)]); setGuesses([]); setCurrent(''); setStatus('playing'); setPractice(isPractice); setNotice(isPractice ? 'Practice round. Take your time.' : 'Find today’s five-letter word.'); };
  const finishWin = () => { setStatus('won'); setNotice(practice ? 'Nice solve. Try another practice word.' : 'Daily word solved. Come back tomorrow.'); playTone(690, .14, muted); if (!practice && localStorage.getItem('mindspark_word_last_win') !== dayKey()) { const last = localStorage.getItem('mindspark_word_last_win'); const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1); const nextStreak = last === dayKey(yesterday) ? streak + 1 : 1; setStreak(nextStreak); localStorage.setItem('mindspark_word_streak', String(nextStreak)); localStorage.setItem('mindspark_word_last_win', dayKey()); } setCelebrating(true); window.setTimeout(() => setCelebrating(false), 1600); };
  const submit = () => { if (status !== 'playing') return; if (current.length !== 5) { setNotice('Five letters, then enter.'); return; } if (!wordList.includes(current)) { setNotice('That word is not in the offline list.'); return; } const next = [...guesses, current]; setGuesses(next); setCurrent(''); if (current === target) finishWin(); else if (next.length === 6) { setStatus('lost'); setNotice(`The word was ${target.toUpperCase()}.`); playTone(170, .14, muted); } else { setNotice('Keep going.'); playTone(430, .06, muted); } };
  const press = (key: string) => { if (status !== 'playing') return; if (key === 'ENTER') submit(); else if (key === 'BACK') setCurrent((value) => value.slice(0, -1)); else if (current.length < 5) setCurrent((value) => value + key.toLowerCase()); };
  useEffect(() => { const handler = (event: KeyboardEvent) => { if (/^[a-zA-Z]$/.test(event.key)) press(event.key.toUpperCase()); else if (event.key === 'Enter') press('ENTER'); else if (event.key === 'Backspace') press('BACK'); }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); });
  const keyStates: Record<string, LetterState> = {};
  guesses.forEach((guess) => evaluateGuess(guess, target).forEach((state, index) => { const letter = guess[index].toUpperCase(); if (state === 'correct' || !keyStates[letter]) keyStates[letter] = state; else if (state === 'present' && keyStates[letter] === 'absent') keyStates[letter] = state; }));
  return <main className="game-screen word-screen"><GameHeader title="Daily Word Guess" muted={muted} onMute={() => setMuted(!muted)} onBack={onBack} /><Celebration show={celebrating} /><GameStats score={`${streak} days`} round={practice ? 'Practice' : 'Daily'} /><div className="word-panel card-shadow"><div className="word-mode"><span>{practice ? 'Practice word' : 'Today’s word'}</span><button onClick={() => reset(!practice)}>{practice ? 'Play daily' : 'Practice word'}</button></div><div className="word-board">{Array.from({ length: 6 }, (_, row) => { const guess = guesses[row] || (row === guesses.length ? current : ''); const states = guesses[row] ? evaluateGuess(guesses[row], target) : []; return <div className="word-row" key={row}>{Array.from({ length: 5 }, (_, column) => <div key={column} className={`word-tile ${states[column] || ''} ${guess[column] ? 'filled' : ''}`}>{guess[column]?.toUpperCase() || ''}</div>)}</div>; })}</div><p className="word-notice">{notice}</p>{status !== 'playing' && <button onClick={() => reset(practice)} className="game-start-button word-again">{status === 'won' ? 'Play again' : 'Try again'} <Icon name="arrow" size={15} /></button>}</div><div className="word-keyboard">{keyboardRows.map((row, rowIndex) => <div className="keyboard-row" key={row}>{rowIndex === 2 && <button onClick={() => press('BACK')} className="word-key wide-key">Back</button>}{row.split('').map((key) => <button key={key} onClick={() => press(key)} className={`word-key ${keyStates[key] || ''}`}>{key}</button>)}{rowIndex === 2 && <button onClick={() => press('ENTER')} className="word-key wide-key">Enter</button>}</div>)}</div></main>;
}

const snakes = [[16, 6], [48, 26], [49, 11], [56, 53], [62, 19], [64, 60], [87, 24], [93, 73], [95, 75], [98, 78]] as const;
const ladders = [[2, 38], [7, 14], [8, 31], [15, 26], [21, 42], [28, 84], [36, 44], [51, 67], [71, 91], [78, 98]] as const;
const jumps = new Map<number, number>([...snakes, ...ladders]);

function boardCell(position: number) { const row = Math.floor((position - 1) / 10); const column = (row % 2 === 0 ? (position - 1) % 10 : 9 - ((position - 1) % 10)); return { row: 10 - row, column: column + 1 }; }
function boardPoint(position: number) { const cell = boardCell(position); return { x: cell.column * 10 - 5, y: cell.row * 10 - 5 }; }
function playDiceRattle(muted: boolean) { [180, 260, 210].forEach((frequency, index) => window.setTimeout(() => playTone(frequency, .06, muted), index * 65)); }

function SnakesGame({ onBack }: { onBack: () => void }) {
  const [muted, setMuted] = useState(false);
  const [mode, setMode] = useState<'bot' | 'players'>('bot');
  const [positions, setPositions] = useState([1, 1]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [dice, setDice] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [moving, setMoving] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const timers = useRef<number[]>([]);
  const clearTimers = () => { timers.current.forEach((timer) => window.clearTimeout(timer)); timers.current = []; };
  useEffect(() => () => clearTimers(), []);
  const reset = (nextMode: 'bot' | 'players' = mode) => { clearTimers(); setMode(nextMode); setPositions([1, 1]); setCurrentPlayer(0); setDice(0); setRolling(false); setMoving(false); setWinner(null); setCelebrating(false); };
  const finishMove = useCallback((player: number, destination: number) => { if (destination === 100) { setMoving(false); setWinner(player); setCelebrating(true); playTone(780, .2, muted); window.setTimeout(() => setCelebrating(false), 1800); return; } setMoving(false); setCurrentPlayer(player === 0 ? 1 : 0); }, [muted]);
  const rollDice = useCallback(() => { const movePiece = (player: number, amount: number) => { const start = positions[player]; const destination = start + amount > 100 ? start : start + amount; setMoving(true); const step = (position: number) => { setPositions((current) => current.map((value, index) => index === player ? position : value)); if (position < destination) { const timer = window.setTimeout(() => step(position + 1), 220); timers.current.push(timer); return; } const jump = jumps.get(destination); if (jump) { const timer = window.setTimeout(() => { setPositions((current) => current.map((value, index) => index === player ? jump : value)); playTone(jump > destination ? 570 : 190, .16, muted); finishMove(player, jump); }, 420); timers.current.push(timer); } else finishMove(player, destination); }; step(start); }; if (moving || rolling || winner !== null || (mode === 'bot' && currentPlayer === 1)) return; setRolling(true); playDiceRattle(muted); const value = Math.floor(Math.random() * 6) + 1; window.setTimeout(() => { setDice(value); setRolling(false); movePiece(currentPlayer, value); }, 360); }, [currentPlayer, finishMove, mode, moving, muted, positions, rolling, winner]);
  useEffect(() => { if (mode !== 'bot' || currentPlayer !== 1 || moving || rolling || winner !== null) return; const timer = window.setTimeout(() => rollDice(), 720); return () => window.clearTimeout(timer); }, [currentPlayer, mode, moving, rolling, rollDice, winner]);
  return <main className="game-screen snakes-screen"><GameHeader title="Snakes & Ladders" muted={muted} onMute={() => setMuted(!muted)} onBack={onBack} /><Celebration show={celebrating} /><GameStats score={dice ? `Roll ${dice}` : 'Ready'} round={winner === null ? `Player ${currentPlayer + 1}` : `Player ${winner + 1} wins`} /><div className="mode-switch"><button className={mode === 'bot' ? 'selected' : ''} onClick={() => reset('bot')}>Smart Bot</button><button className={mode === 'players' ? 'selected' : ''} onClick={() => reset('players')}>2 Players</button></div><div className="snake-board card-shadow"><svg className="board-lines" viewBox="0 0 100 100" aria-hidden="true">{ladders.map(([from, to]) => { const start = boardPoint(from); const end = boardPoint(to); return <g key={`${from}-${to}`} className="ladder-line"><line x1={start.x - 1.4} y1={start.y} x2={end.x - 1.4} y2={end.y} /><line x1={start.x + 1.4} y1={start.y} x2={end.x + 1.4} y2={end.y} />{[.25, .5, .75].map((step) => <line key={step} x1={start.x - 1.8 + (end.x - start.x) * step} y1={start.y + (end.y - start.y) * step} x2={start.x + 1.8 + (end.x - start.x) * step} y2={start.y + (end.y - start.y) * step} />)}</g>; })}{snakes.map(([from, to]) => { const start = boardPoint(from); const end = boardPoint(to); const midX = (start.x + end.x) / 2 + (from % 2 ? 12 : -12); const midY = (start.y + end.y) / 2; return <path key={`${from}-${to}`} className="snake-line" d={`M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`} />; })}</svg>{Array.from({ length: 100 }, (_, index) => { const position = index + 1; const cell = boardCell(position); return <div key={position} className={`board-cell ${position % 2 ? 'odd' : 'even'} ${jumps.has(position) ? 'jump-cell' : ''}`} style={{ gridColumn: cell.column, gridRow: cell.row }}><span>{position}</span>{positions.map((piece, pieceIndex) => piece === position && <i key={pieceIndex} className={`board-piece player-${pieceIndex + 1}`} />)}</div>; })}</div>{winner === null ? <button onClick={rollDice} disabled={moving || rolling || (mode === 'bot' && currentPlayer === 1)} className={`game-start-button dice-button ${rolling ? 'rolling' : ''}`}>{rolling ? 'Rolling…' : mode === 'bot' && currentPlayer === 1 ? 'Bot is rolling…' : 'Roll dice'} <span className="dice-face">{dice || '?'}</span></button> : <button onClick={() => reset()} className="game-start-button">Play again <Icon name="refresh" size={15} /></button>}<p className="game-help">{winner === null ? 'Land on a ladder to climb. Land on a snake to slide.' : `Player ${winner + 1} reached the finish.`}</p></main>;
}

function createMergeBoard(random: () => number = Math.random) {
  const board = Array(16).fill(0) as number[];
  return addMergeTile(addMergeTile(board, random), random);
}
function addMergeTile(board: number[], random: () => number) { const next = [...board]; const free = next.map((value, index) => value === 0 ? index : -1).filter((index) => index >= 0); if (!free.length) return next; next[free[Math.floor(random() * free.length)]] = random() < .9 ? 2 : 4; return next; }
function mergeLine(line: number[]) { const compact = line.filter(Boolean); const merged: number[] = []; let gained = 0; for (let index = 0; index < compact.length; index += 1) { if (compact[index] === compact[index + 1]) { const value = compact[index] * 2; merged.push(value); gained += value; index += 1; } else merged.push(compact[index]); } while (merged.length < 4) merged.push(0); return { line: merged, gained }; }
function moveMergeBoard(board: number[], direction: Direction) { const next = [...board]; let moved = false; let gained = 0; for (let lineIndex = 0; lineIndex < 4; lineIndex += 1) { const indices = direction === 'left' ? [0, 1, 2, 3].map((offset) => lineIndex * 4 + offset) : direction === 'right' ? [3, 2, 1, 0].map((offset) => lineIndex * 4 + offset) : direction === 'up' ? [0, 1, 2, 3].map((offset) => lineIndex + offset * 4) : [3, 2, 1, 0].map((offset) => lineIndex + offset * 4); const values = indices.map((index) => board[index]); const result = mergeLine(values); result.line.forEach((value, index) => { next[indices[index]] = value; }); if (values.some((value, index) => value !== result.line[index])) moved = true; gained += result.gained; } return { board: next, moved, gained }; }
function canMerge(board: number[]) { return board.some((value, index) => value === 0 || (index % 4 < 3 && value === board[index + 1]) || (index < 12 && value === board[index + 4])); }

function MergeGame({ onBack }: { onBack: () => void }) {
  const [muted, setMuted] = useState(false);
  const [board, setBoard] = useState(() => createMergeBoard(seededRandom(`${dayKey()}-merge`)));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readNumber('mindspark_merge_best', 0));
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [moveTick, setMoveTick] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const reset = () => { setBoard(createMergeBoard(seededRandom(`${dayKey()}-merge`))); setScore(0); setOver(false); setWon(false); setMoveTick(0); };
  const move = useCallback((direction: Direction) => { if (over) return; const result = moveMergeBoard(board, direction); if (!result.moved) { if (!canMerge(board)) setOver(true); return; } const nextScore = score + result.gained; const nextBoard = addMergeTile(result.board, Math.random); setBoard(nextBoard); setScore(nextScore); setMoveTick((value) => value + 1); playTone(result.gained ? 540 : 280, .08, muted); if (nextScore > best) { setBest(nextScore); localStorage.setItem('mindspark_merge_best', String(nextScore)); setCelebrating(true); window.setTimeout(() => setCelebrating(false), 1600); } if (nextBoard.includes(2048) && !won) { setWon(true); setCelebrating(true); window.setTimeout(() => setCelebrating(false), 1800); } if (!canMerge(nextBoard)) setOver(true); }, [best, board, muted, over, score, won]);
  useEffect(() => { const handler = (event: KeyboardEvent) => { const directions: Record<string, Direction> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }; if (directions[event.key]) { event.preventDefault(); move(directions[event.key]); } }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); }, [move]);
  const touchEnd = (event: React.TouchEvent<HTMLDivElement>) => { if (!touchStart.current) return; const dx = event.changedTouches[0].clientX - touchStart.current.x; const dy = event.changedTouches[0].clientY - touchStart.current.y; touchStart.current = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left'); else move(dy > 0 ? 'down' : 'up'); };
  return <main className="game-screen merge-screen"><GameHeader title="2048 Merge" muted={muted} onMute={() => setMuted(!muted)} onBack={onBack} /><Celebration show={celebrating} /><GameStats score={`${score} pts`} round={over ? 'Game over' : won ? '2048!' : 'Keep merging'} /><div className="merge-panel card-shadow"><div className="merge-topline"><span>Best <strong>{best}</strong></span><button onClick={reset}><Icon name="refresh" size={14} /> New game</button></div><div className="merge-grid" onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }} onTouchEnd={touchEnd}>{board.map((value, index) => <div className="merge-cell" key={index}>{value > 0 && <div key={`${index}-${moveTick}`} className={`merge-tile tile-value-${value > 2048 ? 'high' : value}`}>{value}</div>}</div>)}</div><p className="merge-message">{over ? 'No more moves. Give it another go.' : won ? 'You reached 2048. Keep going if you like.' : 'Swipe, use the arrows, and merge matching numbers.'}</p>{(over || won) && <button onClick={reset} className="game-start-button">New game <Icon name="refresh" size={15} /></button>}</div><div className="merge-controls"><button onClick={() => move('up')} aria-label="Move up">↑</button><div><button onClick={() => move('left')} aria-label="Move left">←</button><button onClick={() => move('down')} aria-label="Move down">↓</button><button onClick={() => move('right')} aria-label="Move right">→</button></div></div></main>;
}

function App() {
  const { mysteries, index, next, loading } = useMysteries();
  const [game, setGame] = useState<GameKey | null>(null);
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [streak] = useState(() => readNumber('mindspark_streak', 4));
  useEffect(() => { const handler = (event: Event) => { event.preventDefault(); setInstallEvent(event as InstallEvent); }; window.addEventListener('beforeinstallprompt', handler); return () => window.removeEventListener('beforeinstallprompt', handler); }, []);
  useEffect(() => { if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js'); }, []);
  const install = async () => { if (!installEvent) return; await installEvent.prompt(); setInstallEvent(null); };
  const share = async () => { const mystery = mysteries[index]; const shareText = `MindSpark Daily: ${mystery.text}`; if (navigator.share) await navigator.share({ title: 'MindSpark Daily', text: shareText }); else await navigator.clipboard?.writeText(shareText); };
  if (game === 'word') return <DailyWordGame onBack={() => setGame(null)} />;
  if (game === 'snakes') return <SnakesGame onBack={() => setGame(null)} />;
  if (game === 'merge') return <MergeGame onBack={() => setGame(null)} />;
  return <main className="app-shell"><TopBar streak={streak} canInstall={Boolean(installEvent)} onInstall={() => void install()} /><NatureBanner /><div className="mb-5 flex items-end justify-between"><div><p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-500">A tiny spark for your day</p><h1 className="text-[27px] font-bold leading-tight tracking-[-0.04em] text-slate-800">Stay curious.</h1></div><div className="date-chip"><Icon name="calendar" size={13} /> {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date())}</div></div><MysteryCard mystery={mysteries[index] || starterMysteries[0]} index={index} total={mysteries.length} loading={loading} onNext={next} onShare={() => void share()} /><div className="section-rule"><span /> <span>Classic offline games</span> <span /></div><div className="mb-4 flex items-end justify-between"><div><h2 className="text-[19px] font-bold tracking-[-0.03em] text-slate-800">Play a little smarter</h2><p className="mt-1 text-[12px] font-medium text-slate-400">Wordplay, board strategy, and number puzzles.</p></div><Icon name="spark" size={20} /></div><div className="grid gap-3.5">{(['word', 'snakes', 'merge'] as GameKey[]).map((key) => <GameCard key={key} game={key} best={readNumber(key === 'word' ? 'mindspark_word_streak' : key === 'snakes' ? 'mindspark_snakes_best' : 'mindspark_merge_best', 0)} onPlay={() => setGame(key)} />)}</div><p className="pb-2 pt-7 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-300">MindSpark Daily · keep your mind gently moving</p></main>;
}

export default App;
