import type { FriendItem } from './types';

export type GroupLetter =
  | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'
  | 'H' | 'I' | 'J' | 'K' | 'L' | 'M' | 'N'
  | 'O' | 'P' | 'Q' | 'R' | 'S' | 'T' | 'U'
  | 'V' | 'W' | 'X' | 'Y' | 'Z' | '#';

/** Letters shown in the contacts index bar (A–Z, then # for symbols/numbers). */
export const GROUP_LETTERS: GroupLetter[] = [
  ...('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('') as GroupLetter[]),
  '#',
];

/**
 * Lower boundary Chinese character for each pinyin initial, matched against
 * the browser's zh-CN (pinyin) ICU collation. I / U / V never start a pinyin
 * syllable, so they are omitted.
 */
const PINYIN_BOUNDARIES = [
  '阿', '八', '嚓', '哒', '妸', '发', '旮', '哈', '丌', '咔', '垃', '妈',
  '拿', '哦', '啪', '七', '然', '撒', '塌', '挖', '昔', '压', '匝',
];
const PINYIN_LETTERS = 'ABCDEFGHJKLMNOPQRSTWXYZ';

/** Common polyphonic surnames: use the reading people expect for a contact name. */
const SURNAME_OVERRIDES: Record<string, GroupLetter> = {
  曾: 'Z',
  单: 'S',
  解: 'X',
  仇: 'Q',
  区: 'O',
  查: 'Z',
  翟: 'Z',
  覃: 'Q',
  乐: 'Y',
  朴: 'P',
  缪: 'M',
  尉: 'Y',
  召: 'S',
  折: 'S',
  繁: 'P',
  员: 'Y',
  秘: 'B',
  种: 'C',
  藏: 'Z',
};

/** Compound surnames whose first character alone would pick the wrong reading. */
const COMPOUND_SURNAME_OVERRIDES: Record<string, GroupLetter> = {
  万俟: 'M',
  单于: 'C',
  尉迟: 'Y',
  长孙: 'Z',
};

const collator = new Intl.Collator('zh-CN');
const HAN_RE = /^[㐀-鿿豈-﫿]$/;

function getHanInitial(char: string): GroupLetter {
  const override = SURNAME_OVERRIDES[char];
  if (override) return override;

  for (let index = PINYIN_BOUNDARIES.length - 1; index >= 0; index -= 1) {
    if (collator.compare(char, PINYIN_BOUNDARIES[index] ?? '阿') >= 0) {
      return (PINYIN_LETTERS[index] ?? 'A') as GroupLetter;
    }
  }
  return '#';
}

/**
 * Resolve which letter section a contact belongs to.
 *
 * - Leading spaces, punctuation and emoji are skipped, matching WeChat
 *   behaviour such as "(雅迪.九号)…" being filed under Y (雅).
 * - Latin letters group by their uppercase letter (a–z → A–Z).
 * - Chinese characters group by the first pinyin letter of the character.
 * - Digits, or names with no letters at all, go to "#".
 */
export function getFriendGroup(name: string): GroupLetter {
  const trimmed = name.trim();
  if (!trimmed) return '#';

  const compound = COMPOUND_SURNAME_OVERRIDES[Array.from(trimmed).slice(0, 2).join('')];
  if (compound) return compound;

  for (const char of Array.from(trimmed)) {
    if (/[A-Za-z]/.test(char)) return char.toUpperCase() as GroupLetter;
    if (HAN_RE.test(char)) return getHanInitial(char);
    if (/[0-9]/.test(char)) return '#';
    // Skip whitespace, punctuation, symbols and emoji.
  }
  return '#';
}

export interface FriendGroup {
  letter: GroupLetter;
  friends: FriendItem[];
}

/**
 * Group friends by their first-character pinyin initial, sorted A–Z with "#"
 * last. Friends inside the same section keep the order they were entered in.
 */
export function groupFriends(friends: FriendItem[]): FriendGroup[] {
  const buckets = new Map<GroupLetter, FriendItem[]>();

  for (const friend of friends) {
    const letter = getFriendGroup(friend.name);
    const bucket = buckets.get(letter);
    if (bucket) bucket.push(friend);
    else buckets.set(letter, [friend]);
  }

  const groups: FriendGroup[] = [];
  for (const letter of GROUP_LETTERS) {
    const bucket = buckets.get(letter);
    if (bucket && bucket.length > 0) groups.push({ letter, friends: bucket });
  }
  return groups;
}
