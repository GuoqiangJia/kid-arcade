// 英语词库 —— 五个分类，来自小学低年级常见词。
// 想换成自己孩子的课本？直接改下面这个数组即可，游戏会自动跟着变。
import type { QuizCard } from '../engine/types'

export type CategoryId = 'animals' | 'colors' | 'numbers' | 'food' | 'common'

export interface WordEntry {
  word: string
  zh: string
  emoji: string
  category: CategoryId
}

export interface Category {
  id: CategoryId
  label: string
  emoji: string
}

export const CATEGORIES: Category[] = [
  { id: 'animals', label: '动物', emoji: '🐾' },
  { id: 'colors', label: '颜色', emoji: '🎨' },
  { id: 'numbers', label: '数字', emoji: '🔢' },
  { id: 'food', label: '食物', emoji: '🍎' },
  { id: 'common', label: '日常', emoji: '🏫' },
]

export const WORDS: WordEntry[] = [
  // 动物 Animals
  { word: 'cat', zh: '猫', emoji: '🐱', category: 'animals' },
  { word: 'dog', zh: '狗', emoji: '🐶', category: 'animals' },
  { word: 'bird', zh: '鸟', emoji: '🐦', category: 'animals' },
  { word: 'fish', zh: '鱼', emoji: '🐟', category: 'animals' },
  { word: 'rabbit', zh: '兔子', emoji: '🐰', category: 'animals' },
  { word: 'cow', zh: '奶牛', emoji: '🐮', category: 'animals' },
  { word: 'pig', zh: '猪', emoji: '🐷', category: 'animals' },
  { word: 'lion', zh: '狮子', emoji: '🦁', category: 'animals' },
  { word: 'bear', zh: '熊', emoji: '🐻', category: 'animals' },
  { word: 'monkey', zh: '猴子', emoji: '🐵', category: 'animals' },

  // 颜色 Colors
  { word: 'red', zh: '红色', emoji: '🔴', category: 'colors' },
  { word: 'blue', zh: '蓝色', emoji: '🔵', category: 'colors' },
  { word: 'green', zh: '绿色', emoji: '🟢', category: 'colors' },
  { word: 'yellow', zh: '黄色', emoji: '🟡', category: 'colors' },
  { word: 'orange', zh: '橙色', emoji: '🟠', category: 'colors' },
  { word: 'purple', zh: '紫色', emoji: '🟣', category: 'colors' },
  { word: 'black', zh: '黑色', emoji: '⚫', category: 'colors' },
  { word: 'white', zh: '白色', emoji: '⚪', category: 'colors' },
  { word: 'pink', zh: '粉色', emoji: '🌸', category: 'colors' },
  { word: 'brown', zh: '棕色', emoji: '🟤', category: 'colors' },

  // 数字 Numbers
  { word: 'one', zh: '一', emoji: '1️⃣', category: 'numbers' },
  { word: 'two', zh: '二', emoji: '2️⃣', category: 'numbers' },
  { word: 'three', zh: '三', emoji: '3️⃣', category: 'numbers' },
  { word: 'four', zh: '四', emoji: '4️⃣', category: 'numbers' },
  { word: 'five', zh: '五', emoji: '5️⃣', category: 'numbers' },
  { word: 'six', zh: '六', emoji: '6️⃣', category: 'numbers' },
  { word: 'seven', zh: '七', emoji: '7️⃣', category: 'numbers' },
  { word: 'eight', zh: '八', emoji: '8️⃣', category: 'numbers' },
  { word: 'nine', zh: '九', emoji: '9️⃣', category: 'numbers' },
  { word: 'ten', zh: '十', emoji: '🔟', category: 'numbers' },

  // 食物 Food
  { word: 'apple', zh: '苹果', emoji: '🍎', category: 'food' },
  { word: 'banana', zh: '香蕉', emoji: '🍌', category: 'food' },
  { word: 'milk', zh: '牛奶', emoji: '🥛', category: 'food' },
  { word: 'bread', zh: '面包', emoji: '🍞', category: 'food' },
  { word: 'egg', zh: '鸡蛋', emoji: '🥚', category: 'food' },
  { word: 'rice', zh: '米饭', emoji: '🍚', category: 'food' },
  { word: 'cake', zh: '蛋糕', emoji: '🍰', category: 'food' },
  { word: 'pear', zh: '梨', emoji: '🍐', category: 'food' },
  { word: 'grape', zh: '葡萄', emoji: '🍇', category: 'food' },
  { word: 'noodles', zh: '面条', emoji: '🍜', category: 'food' },
  { word: 'water', zh: '水', emoji: '💧', category: 'food' },

  // 常用词 Everyday
  { word: 'sun', zh: '太阳', emoji: '☀️', category: 'common' },
  { word: 'moon', zh: '月亮', emoji: '🌙', category: 'common' },
  { word: 'star', zh: '星星', emoji: '⭐', category: 'common' },
  { word: 'book', zh: '书', emoji: '📖', category: 'common' },
  { word: 'pen', zh: '笔', emoji: '🖊️', category: 'common' },
  { word: 'bag', zh: '书包', emoji: '🎒', category: 'common' },
  { word: 'ball', zh: '球', emoji: '⚽', category: 'common' },
  { word: 'tree', zh: '树', emoji: '🌳', category: 'common' },
  { word: 'car', zh: '小汽车', emoji: '🚗', category: 'common' },
  { word: 'house', zh: '房子', emoji: '🏠', category: 'common' },
]

/** 转成引擎用的卡片。id 用单词本身，保证同一局内不重复。 */
export function wordsDeck(category: CategoryId | 'all'): QuizCard[] {
  const list = category === 'all' ? WORDS : WORDS.filter((w) => w.category === category)
  return list.map((w) => ({
    id: w.word,
    label: w.word,
    sub: w.zh,
    emoji: w.emoji,
    say: w.word,
    answer: w.word,
  }))
}

export function wordCount(category: CategoryId | 'all'): number {
  return category === 'all' ? WORDS.length : WORDS.filter((w) => w.category === category).length
}
