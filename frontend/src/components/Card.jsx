import React, { useCallback, useEffect, useMemo, useState } from 'react';

function shuffle(items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickField(card) {
  const wordDe = card?.wordDe || card?.term || '';
  const translationTr = card?.translationTr || card?.definitionTr || '';
  const translationEn = card?.translationEn || card?.definitionEn || '';
  return { wordDe, translationTr, translationEn };
}

function pickExample(card) {
  const ex = Array.isArray(card?.examples) && card.examples.length ? card.examples[0] : null;
  if (!ex) return { de: '', tr: '' };
  return {
    de: ex.de || ex.en || '',
    tr: ex.tr || '',
  };
}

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

export default function Card({ cards, mode = 'sequential', direction = 'DE_TR', onScore }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [frontIsGerman, setFrontIsGerman] = useState(true);

  const order = useMemo(() => {
    if (!Array.isArray(cards)) return [];
    return mode === 'random' ? shuffle(cards) : cards;
  }, [cards, mode]);

  const card = order[index] || null;

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [order.length]);

  useEffect(() => {
    if (!card) return;
    if (direction === 'DE_TR') setFrontIsGerman(true);
    else if (direction === 'TR_DE') setFrontIsGerman(false);
    else setFrontIsGerman(Math.random() >= 0.5);
    setFlipped(false);
  }, [direction, index, card]);

  const next = useCallback(() => {
    if (!order.length) return;
    setFlipped(false);
    setIndex((i) => (i + 1) % order.length);
  }, [order.length]);

  const prev = useCallback(() => {
    if (!order.length) return;
    setFlipped(false);
    setIndex((i) => (i - 1 + order.length) % order.length);
  }, [order.length]);

  const flip = useCallback(() => {
    setFlipped((v) => !v);
  }, []);

  const handleScore = useCallback(
    async (score) => {
      if (!card || !onScore) return;
      await onScore(card, score);
      next();
    },
    [card, next, onScore]
  );

  useEffect(() => {
    function onKey(e) {
      if (!order.length) return;
      if (e.code === 'Space') {
        e.preventDefault();
        flip();
      }
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'n') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === '1') handleScore('again');
      if (e.key === '2') handleScore('hard');
      if (e.key === '3') handleScore('good');
      if (e.key === '4') handleScore('easy');
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flip, next, prev, order.length, handleScore]);

  if (!order.length) {
    return (
      <div className="rounded-xl border p-8 text-center text-gray-500 dark:text-gray-400">
        Kart yok. Yonet sayfasindan Almanca kart ekleyebilirsin.
      </div>
    );
  }

  const { wordDe, translationTr, translationEn } = pickField(card);
  const displayWord = formatGermanWord(wordDe, card?.article);
  const example = pickExample(card);
  const showGermanFace = flipped ? !frontIsGerman : frontIsGerman;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-3">
      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow p-4 sm:p-6 min-h-72">
        {showGermanFace ? (
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-wide text-indigo-700/80">Almanca</div>
            <div className="text-2xl sm:text-3xl font-semibold break-words">{displayWord}</div>
            {card?.plural ? <div className="text-sm text-gray-600 dark:text-gray-300">Plural: {card.plural}</div> : null}
            {card?.partOfSpeech ? <div className="text-sm text-gray-600 dark:text-gray-300">Tur: {card.partOfSpeech}</div> : null}
            {card?.ipa ? <div className="text-sm text-gray-500">{card.ipa}</div> : null}
            {translationEn ? <div className="text-sm text-gray-500 dark:text-gray-400">EN: {translationEn}</div> : null}
            {card?.collocations?.length ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {card.collocations.slice(0, 5).map((item, i) => (
                  <span key={`${item}-${i}`} className="px-2 py-1 text-xs rounded-full border border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-200">
                    {item}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-wide text-emerald-700/80">Turkce</div>
            <div className="text-2xl sm:text-3xl font-semibold break-words">{translationTr || '-'}</div>
            {example.tr ? <div className="text-sm text-gray-600 dark:text-gray-300">Ornek: {example.tr}</div> : null}
            {example.de ? <div className="text-sm text-gray-500 dark:text-gray-400">DE: {example.de}</div> : null}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button onClick={prev} className="px-3 py-2 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800">Onceki</button>
        <button onClick={flip} className="px-3 py-2 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800">On/Arka</button>
        <button onClick={next} className="px-3 py-2 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800">Sonraki</button>
        <div className="px-3 py-2 rounded-lg border text-center text-sm text-gray-500 dark:text-gray-400">{index + 1} / {order.length}</div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <ScoreButton onClick={() => handleScore('again')} label="Again" hotkey="1" />
        <ScoreButton onClick={() => handleScore('hard')} label="Hard" hotkey="2" />
        <ScoreButton onClick={() => handleScore('good')} label="Good" hotkey="3" />
        <ScoreButton onClick={() => handleScore('easy')} label="Easy" hotkey="4" />
      </div>

      <div className="text-xs text-gray-500 dark:text-gray-400">Kisayollar: Space=cevir, Sol/Sag=gez, 1-4=puan</div>
    </div>
  );
}

function ScoreButton({ onClick, label, hotkey }) {
  return (
    <button onClick={onClick} className="px-3 py-2 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 text-sm" title={`${label} (${hotkey})`}>
      {label} ({hotkey})
    </button>
  );
}
