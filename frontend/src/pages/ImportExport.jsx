import React, { useRef, useState } from 'react';
import { importCards, exportCards } from '../services/api';

export default function ImportExport() {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setBusy(true);
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await importCards(json);
      const failed = Number(res.failed || 0);
      if (failed > 0) {
        const sample = Array.isArray(res.failures) && res.failures.length
          ? `\nOrnek hata: ${res.failures[0].wordDe || 'kayit'} -> ${res.failures[0].error}`
          : '';
        alert(`Kismi import: ${res.count || 0} basarili, ${failed} basarisiz.${sample}`);
      } else {
        alert(`Ice aktarildi: ${res.count || json.length} kart`);
      }
      window.dispatchEvent(new CustomEvent('cards:changed'));
    } catch {
      alert('JSON okunamadi veya import hatasi olustu');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  }

  async function handleExport() {
    try {
      setBusy(true);
      const data = await exportCards();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'deutsch-cards-export.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Export hatasi');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Ice / Disa Aktarim</h2>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          className="px-4 py-2 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800"
          disabled={busy}
        >
          JSON Ice Aktar
        </button>
        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleFile} />

        <button
          onClick={handleExport}
          className="px-4 py-2 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800"
          disabled={busy}
        >
          JSON Disa Aktar
        </button>
      </div>

      <div className="text-sm text-gray-500 dark:text-gray-400">
        Ornek format:
        <pre className="mt-2 p-3 rounded-lg border bg-gray-50 dark:bg-gray-900 overflow-auto text-xs">
{`[
  {
    "wordDe": "der Bahnhof",
    "translationTr": "tren istasyonu",
    "translationEn": "train station",
    "article": "der",
    "plural": "die Bahnhoefe",
    "level": "A1",
    "partOfSpeech": "noun",
    "ipa": "/deːɐ̯ ˈbaːnˌhoːf/",
    "topic": "Reisen",
    "collocations": ["am Bahnhof warten", "zum Bahnhof gehen"],
    "phraseBank": ["Ich warte am Bahnhof.", "Wann faehrt der Zug ab?"],
    "examples": [{ "de": "Ich warte am Bahnhof.", "tr": "Istasyonda bekliyorum." }],
    "tags": ["A1", "Alltag"],
    "box": 1,
    "interval": 1
  },
  {
    "wordDe": "reisen",
    "translationTr": "seyahat etmek",
    "translationEn": "to travel",
    "level": "A1",
    "partOfSpeech": "verb",
    "topic": "Reisen",
    "collocations": ["nach Deutschland reisen", "viel reisen"],
    "examples": [{ "de": "Ich reise morgen nach Berlin.", "tr": "Yarin Berlin'e seyahat ediyorum." }],
    "tags": ["A1", "verb"]
  }
]`}
        </pre>
        <div className="mt-2 text-xs">
          Zorunlu alanlar: <code>wordDe</code>, <code>translationTr</code>. Diger alanlar opsiyoneldir.
        </div>
      </div>
    </div>
  );
}
