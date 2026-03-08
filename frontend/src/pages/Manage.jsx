import React, { useEffect, useState, useCallback } from 'react';
import { fetchCards, deleteCard } from '../services/api';
import CardForm from '../components/CardForm';
import CardList from '../components/CardList';
import { useTopic } from '../context/TopicContext';

export default function Manage() {
  const { topic } = useTopic();
  const [cards, setCards] = useState([]);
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

  async function onDelete(card) {
    const label = card.wordDe || card.term || 'kart';
    if (!window.confirm(`Silinsin mi: ${label}?`)) return;
    await deleteCard(card._id);
    setCards((prev) => prev.filter((x) => x._id !== card._id));
    window.dispatchEvent(new CustomEvent('cards:changed'));
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
        <h3 className="font-medium mb-1">Yeni Almanca Kart</h3>
        <p className="text-xs text-gray-500 mb-3">Aktif konu: {topic}</p>
        <CardForm
          defaultTopic={topic !== 'All' ? topic : ''}
          onCreated={() => {
            load();
            window.dispatchEvent(new CustomEvent('cards:changed'));
          }}
        />
      </section>

      <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium">Kartlar</h3>
          <button onClick={load} className="px-3 py-1 rounded border hover:bg-gray-50 dark:hover:bg-gray-800">
            Yenile
          </button>
        </div>
        {loading ? <div className="text-gray-500">Yukleniyor...</div> : null}
        {!loading && loadErr ? <div className="text-sm text-red-600 dark:text-red-400">{loadErr}</div> : null}
        {!loading && !loadErr ? <CardList cards={cards} onDelete={onDelete} /> : null}
      </section>
    </div>
  );
}
