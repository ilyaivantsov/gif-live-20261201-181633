import type { GifProvider } from '../core/contract.ts';

const entries = [
  { words: ['кот', 'кошка', 'cat'], url: '/media/cat.gif', title: 'Кот моргает' },
  { words: ['лиса', 'fox', "рыжая лиса"], url: '/media/fox.gif', title: 'Лиса шевелит ушами' },
];

export const catalog: GifProvider = async (query) => {
  const item = entries.find(entry => entry.words.includes(query.trim().toLowerCase()));
  return item ? { url: item.url, title: item.title, source: null } : null;
};