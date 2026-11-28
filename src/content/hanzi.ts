// 汉字卡组 —— 小学低年级常用字，按主题分组。
// 同一组内刻意避开了同音字（否则"听拼音点字"会出现两个都对）。
// 想换成本地教材的字表？改下面 HANZI 即可流。
import type { QuizCard } from '../engine/types'

export interface HanziEntry {
  char: string
  pinyin: string
}

export interface HanziGroup {
  id: string
  label: string
  emoji: string
  chars: HanziEntry[]
}

const g = (id: string, label: string, emoji: string, pairs: [string, string][]): HanziGroup => ({
  id,
  label,
  emoji,
  chars: pairs.map(([char, pinyin]) => ({ char, pinyin })),
})

export const HANZI_GROUPS: HanziGroup[] = [
  g('basic', '基础字', '🔢', [
    ['一', 'yī'],
    ['二', 'èr'],
    ['三', 'sān'],
    ['上', 'shàng'],
    ['下', 'xià'],
    ['大', 'dà'],
    ['小', 'xiǎo'],
    ['人', 'rén'],
    ['天', 'tiān'],
  ]),
  g('nature', '大自然', '🌿', [
    ['山', 'shān'],
    ['水', 'shuǐ'],
    ['火', 'huǒ'],
    ['木', 'mù'],
    ['土', 'tǔ'],
    ['日', 'rì'],
    ['月', 'yuè'],
    ['云', 'yún'],
    ['雨', 'yǔ'],
    ['风', 'fēng'],
  ]),
  g('animals', '小动物', '🐾', [
    ['鸟', 'niǎo'],
    ['虫', 'chóng'],
    ['鱼', 'yú'],
    ['马', 'mǎ'],
    ['牛', 'niú'],
    ['羊', 'yáng'],
    ['猫', 'māo'],
    ['狗', 'gǒu'],
  ]),
  g('body', '身体', '🙋', [
    ['手', 'shǒu'],
    ['口', 'kǒu'],
    ['耳', 'ěr'],
    ['目', 'mù'],
    ['心', 'xīn'],
    ['头', 'tóu'],
    ['足', 'zú'],
  ]),
  g('family', '家人', '👨‍👩‍👦', [
    ['爸', 'bà'],
    ['妈', 'mā'],
    ['哥', 'gē'],
    ['姐', 'jiě'],
    ['弟', 'dì'],
    ['妹', 'mèi'],
    ['我', 'wǒ'],
    ['你', 'nǐ'],
    ['他', 'tā'],
  ]),
  g('action', '动作', '🏃', [
    ['走', 'zǒu'],
    ['跑', 'pǎo'],
    ['看', 'kàn'],
    ['听', 'tīng'],
    ['说', 'shuō'],
    ['飞', 'fēi'],
  ]),
  g('color', '颜色', '🎨', [
    ['白', 'bái'],
    ['黑', 'hēi'],
    ['红', 'hóng'],
    ['黄', 'huáng'],
    ['绿', 'lǜ'],
  ]),
]

/** 一组的卡片：label 显示汉字，prompt 用拼音出题。 */
export function hanziDeck(groupId: string): QuizCard[] {
  const group = HANZI_GROUPS.find((x) => x.id === groupId) ?? HANZI_GROUPS[0]
  return group.chars.map((c) => ({
    id: `${group.id}-${c.char}`,
    label: c.char,
    pinyin: c.pinyin,
    say: c.char,
    answer: c.char,
  }))
}

/** 组内随机抽 n 个字（用于"听音选字"，不出拼音提示）。 */
export function hanziById(id: string): HanziGroup {
  return HANZI_GROUPS.find((x) => x.id === id) ?? HANZI_GROUPS[0]
}
