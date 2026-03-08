import React, { useState } from 'react';
import { createCard } from '../services/api';
import { topics } from '../context/TopicContext';

const toArray = (s) =>
  !s
    ? []
    : s
        .split(/[|;,\n]/)
        .map((x) => x.trim())
        .filter(Boolean);

export default function CardForm({ onCreated, defaultTopic = '' }) {
  const [form, setForm] = useState({
    wordDe: '',
    translationTr: '',
    translationEn: '',
    article: '',
    plural: '',
    level: 'A1',
    partOfSpeech: '',
    ipa: '',
    collocations: '',
    tags: '',
    exampleDe: '',
    exampleTr: '',
    topic: defaultTopic,
  });
  const [loading, setLoading] = useState(false);

  function set(k, v) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        wordDe: form.wordDe,
        translationTr: form.translationTr,
        translationEn: form.translationEn || undefined,
        article: form.article || undefined,
        plural: form.plural || undefined,
        level: form.level || undefined,
        partOfSpeech: form.partOfSpeech || undefined,
        ipa: form.ipa || undefined,
        collocations: toArray(form.collocations),
        tags: toArray(form.tags),
        topic: form.topic || undefined,
        examples: form.exampleDe || form.exampleTr ? [{ de: form.exampleDe || undefined, tr: form.exampleTr || undefined }] : [],
      };

      const created = await createCard(payload);
      onCreated?.(created);

      setForm({
        wordDe: '',
        translationTr: '',
        translationEn: '',
        article: '',
        plural: '',
        level: 'A1',
        partOfSpeech: '',
        ipa: '',
        collocations: '',
        tags: '',
        exampleDe: '',
        exampleTr: '',
        topic: defaultTopic,
      });
    } catch (err) {
      alert(err.message || 'Hata');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input label="Almanca Kelime*" value={form.wordDe} onChange={(e) => set('wordDe', e.target.value)} required />

        <label className="block text-sm">
          <span className="text-gray-600 dark:text-gray-300">Artikel</span>
          <select value={form.article} onChange={(e) => set('article', e.target.value)}>
            <option value="">Secimsiz</option>
            <option value="der">der</option>
            <option value="die">die</option>
            <option value="das">das</option>
          </select>
        </label>

        <Input label="Turkce Anlam*" value={form.translationTr} onChange={(e) => set('translationTr', e.target.value)} required />
        <Input label="Ingilizce Anlam" value={form.translationEn} onChange={(e) => set('translationEn', e.target.value)} />

        <Input label="Plural" value={form.plural} onChange={(e) => set('plural', e.target.value)} />
        <Input label="Tur (noun/verb...)" value={form.partOfSpeech} onChange={(e) => set('partOfSpeech', e.target.value)} />

        <label className="block text-sm">
          <span className="text-gray-600 dark:text-gray-300">Seviye</span>
          <select value={form.level} onChange={(e) => set('level', e.target.value)}>
            <option value="A1">A1</option>
            <option value="A2">A2</option>
            <option value="B1">B1</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
            <option value="C2">C2</option>
          </select>
        </label>

        <Input label="IPA" value={form.ipa} onChange={(e) => set('ipa', e.target.value)} />

        <Input label="Collocations (; , | ile ayir)" value={form.collocations} onChange={(e) => set('collocations', e.target.value)} />
        <Input label="Etiketler (; , | ile ayir)" value={form.tags} onChange={(e) => set('tags', e.target.value)} />

        <Input label="Ornek (DE)" value={form.exampleDe} onChange={(e) => set('exampleDe', e.target.value)} />
        <Input label="Ornek (TR)" value={form.exampleTr} onChange={(e) => set('exampleTr', e.target.value)} />

        <label className="block text-sm sm:col-span-2">
          <span className="text-gray-600 dark:text-gray-300">Konu</span>
          <select value={form.topic} onChange={(e) => set('topic', e.target.value)}>
            <option value="">Secimsiz</option>
            {topics
              .filter((t) => t !== 'All')
              .map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
          </select>
        </label>
      </div>

      <button disabled={loading} className="w-full sm:w-auto px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60">
        {loading ? 'Kaydediliyor...' : 'Kart Ekle'}
      </button>
    </form>
  );
}

function Input({ label, ...rest }) {
  return (
    <label className="block text-sm">
      <span className="text-gray-600 dark:text-gray-300">{label}</span>
      <input {...rest} />
    </label>
  );
}
