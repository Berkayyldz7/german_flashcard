import React, { useEffect, useState, useCallback } from 'react';
import { fetchCards, updateCard } from '../services/api';
import Card from '../components/Card';
import { useTopic } from '../context/TopicContext';

export default function Practice() {
  const { topic } = useTopic();
  const [cards, setCards] = useState([]);
  const [orderMode, setOrderMode] = useState('sequential');
  const [direction, setDirection] = useState('DE_TR');
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setLoadErr('');
    try {
      const data = await fetchCards(topic);
      setCards(data);
    } catch (err) {
      setLoadErr(err.message || 'Kartlar yuklenemedi');
      setCards([]);
    } finally {
      setLoading(false);
    }
  }, [topic]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const h = () => load();
    window.addEventListener('cards:changed', h);
    return () => window.removeEventListener('cards:changed', h);
  }, [load]);

  async function onScore(card, score) {
    const patch = {
      reps: (card.reps || 0) + 1,
      lastReviewedAt: new Date().toISOString(),
    };

    if (score === 'again') {
      patch.box = 1;
      patch.lapses = (card.lapses || 0) + 1;
    }

    const updated = await updateCard(card._id, patch);
    setCards((prev) => prev.map((x) => (x._id === card._id ? updated : x)));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <h2 className="text-lg font-semibold">
          Almanca Pratik <span className="text-gray-500 text-sm">({topic})</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full lg:w-auto">
          <select
            value={orderMode}
            onChange={(e) => setOrderMode(e.target.value)}
            aria-label="Kart sirasi"
            className="min-w-40"
          >
            <option value="sequential">Sirali</option>
            <option value="random">Rastgele</option>
          </select>

          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            aria-label="Ceviri yonu"
            className="min-w-40"
          >
            <option value="DE_TR">DE - TR</option>
            <option value="TR_DE">TR - DE</option>
            <option value="MIXED">Karisik</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border p-8 text-center text-gray-500 dark:text-gray-400">Yukleniyor...</div>
      ) : loadErr ? (
        <div className="rounded-xl border p-6 text-center text-red-600 dark:text-red-400">{loadErr}</div>
      ) : (
        <Card cards={cards} mode={orderMode} direction={direction} onScore={onScore} />
      )}
    </div>
  );
}
