import React from 'react';

function formatGermanWord(wordDe, article) {
  const raw = (wordDe || '').trim();
  const articleNorm = (article || '').trim().toLowerCase();
  if (!raw) return '-';
  if (!articleNorm) return raw;

  const lower = raw.toLowerCase();
  const startsWithArticle = ['der', 'die', 'das'].some(
    (a) => lower.startsWith(`${a} `)
  );

  if (startsWithArticle) return raw;
  return `${articleNorm} ${raw}`;
}

export default function CardList({ cards, onDelete }) {
  if (!cards?.length) {
    return <div className="rounded-lg border p-4 text-gray-600 dark:text-gray-300">Kart yok.</div>;
  }

  return (
    <ul className="rounded-lg border divide-y divide-gray-200 dark:divide-gray-800 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      {cards.map((card) => {
        const wordDe = card.wordDe || card.term || '-';
        const translationTr = card.translationTr || card.definitionTr || '-';
        const displayWord = formatGermanWord(wordDe, card.article);

        return (
          <li key={card._id} className="p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="min-w-0">
              <div className="font-medium break-words">{displayWord}</div>
              <div className="text-sm text-gray-700 dark:text-gray-200 break-words">{translationTr}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 flex flex-wrap gap-2 mt-1">
                {card.level ? <span>Seviye: {card.level}</span> : null}
                {card.topic ? <span>Konu: {card.topic}</span> : null}
                {card.partOfSpeech ? <span>Tur: {card.partOfSpeech}</span> : null}
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onDelete?.(card)}
                className="px-3 py-1.5 rounded-md border border-red-300 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-700/50 dark:bg-red-900/20 dark:text-red-300 dark:hover:bg-red-900/30"
              >
                Sil
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
