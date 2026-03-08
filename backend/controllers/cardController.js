const Card = require('../models/Card');

function toArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((x) => `${x}`.trim()).filter(Boolean);
  return `${value}`
    .split(/[|;,\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

function toOptionalString(value) {
  if (value === undefined || value === null) return undefined;
  const s = `${value}`.trim();
  return s || undefined;
}

function normalizeInput(raw) {
  const wordDe = raw.wordDe || raw.term;
  const translationTr = raw.translationTr || raw.definitionTr;
  const translationEn = raw.translationEn || raw.definitionEn;

  const examples = Array.isArray(raw.examples)
    ? raw.examples
        .map((ex) => ({
          de: ex.de || ex.en || undefined,
          tr: ex.tr || undefined,
          en: ex.en || undefined,
        }))
        .filter((ex) => ex.de || ex.tr || ex.en)
    : [];

  return {
    wordDe,
    translationTr,
    translationEn,
    article: toOptionalString(raw.article),
    plural: toOptionalString(raw.plural),
    level: toOptionalString(raw.level),
    partOfSpeech: toOptionalString(raw.partOfSpeech),
    collocations: toArray(raw.collocations),
    phraseBank: toArray(raw.phraseBank),
    examples,
    ipa: toOptionalString(raw.ipa),
    tags: toArray(raw.tags),
    topic: toOptionalString(raw.topic),
    box: raw.box,
    interval: raw.interval,
    dueAt: raw.dueAt,
    reps: raw.reps,
    lapses: raw.lapses,
    lastReviewedAt: raw.lastReviewedAt,
    // compatibility mirror fields
    term: wordDe,
    definitionTr: translationTr,
    definitionEn: translationEn,
  };
}

function normalizePatch(raw) {
  const patch = {};
  const has = (k) => Object.prototype.hasOwnProperty.call(raw, k);

  if (has('wordDe') || has('term')) {
    patch.wordDe = raw.wordDe || raw.term;
    patch.term = patch.wordDe;
  }
  if (has('translationTr') || has('definitionTr')) {
    patch.translationTr = raw.translationTr || raw.definitionTr;
    patch.definitionTr = patch.translationTr;
  }
  if (has('translationEn') || has('definitionEn')) {
    patch.translationEn = raw.translationEn || raw.definitionEn;
    patch.definitionEn = patch.translationEn;
  }

  if (has('article')) patch.article = toOptionalString(raw.article);
  if (has('plural')) patch.plural = toOptionalString(raw.plural);
  if (has('level')) patch.level = toOptionalString(raw.level);
  if (has('partOfSpeech')) patch.partOfSpeech = toOptionalString(raw.partOfSpeech);
  if (has('collocations')) patch.collocations = toArray(raw.collocations);
  if (has('phraseBank')) patch.phraseBank = toArray(raw.phraseBank);
  if (has('ipa')) patch.ipa = toOptionalString(raw.ipa);
  if (has('tags')) patch.tags = toArray(raw.tags);
  if (has('topic')) patch.topic = toOptionalString(raw.topic);
  if (has('box')) patch.box = raw.box;
  if (has('interval')) patch.interval = raw.interval;
  if (has('dueAt')) patch.dueAt = raw.dueAt;
  if (has('reps')) patch.reps = raw.reps;
  if (has('lapses')) patch.lapses = raw.lapses;
  if (has('lastReviewedAt')) patch.lastReviewedAt = raw.lastReviewedAt;
  if (has('examples') && Array.isArray(raw.examples)) {
    patch.examples = raw.examples
      .map((ex) => ({
        de: ex.de || ex.en || undefined,
        tr: ex.tr || undefined,
        en: ex.en || undefined,
      }))
      .filter((ex) => ex.de || ex.tr || ex.en);
  }

  return patch;
}

function normalizeOutput(card) {
  const obj = card.toObject ? card.toObject() : card;
  const wordDe = obj.wordDe || obj.term || '';
  const translationTr = obj.translationTr || obj.definitionTr || '';
  const translationEn = obj.translationEn || obj.definitionEn || '';

  return {
    ...obj,
    wordDe,
    translationTr,
    translationEn,
    term: wordDe,
    definitionTr: translationTr,
    definitionEn: translationEn,
    examples: (obj.examples || []).map((ex) => ({
      ...ex,
      de: ex.de || ex.en || '',
      tr: ex.tr || '',
      en: ex.en || ex.de || '',
    })),
  };
}

const getCards = async (req, res) => {
  try {
    const topic = req.query.topic;
    const filter = topic && topic !== 'All' ? { topic } : {};
    const cards = await Card.find(filter).sort({ createdAt: -1 });
    res.json(cards.map(normalizeOutput));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cards' });
  }
};

const createCard = async (req, res) => {
  try {
    const payload = normalizeInput(req.body || {});
    const card = new Card(payload);
    await card.save();
    res.status(201).json(normalizeOutput(card));
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to create card' });
  }
};

const updateCard = async (req, res) => {
  try {
    const payload = normalizePatch(req.body || {});
    const card = await Card.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!card) return res.status(404).json({ error: 'Card not found' });
    res.json(normalizeOutput(card));
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to update card' });
  }
};

const deleteCard = async (req, res) => {
  try {
    const deleted = await Card.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Card not found' });
    res.json({ message: 'Card deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete card' });
  }
};

const importCardsFromJson = async (req, res) => {
  try {
    const cards = req.body;
    if (!Array.isArray(cards)) {
      return res.status(400).json({ error: 'Body must be an array of cards' });
    }
    const payload = cards.map(normalizeInput);
    const results = await Promise.allSettled(
      payload.map((item) => {
        const doc = new Card(item);
        return doc.save();
      })
    );

    const inserted = [];
    const failures = [];
    results.forEach((r, idx) => {
      if (r.status === 'fulfilled') {
        inserted.push(r.value);
      } else {
        failures.push({
          index: idx,
          wordDe: payload[idx]?.wordDe || null,
          error: r.reason?.message || 'Import failed',
        });
      }
    });

    const status = failures.length ? 207 : 201;
    res.status(status).json({
      message: 'Cards imported',
      count: inserted.length,
      failed: failures.length,
      failures: failures.slice(0, 20),
    });
  } catch (error) {
    res.status(400).json({ error: error.message || 'Failed to import cards' });
  }
};

const exportCardsToJson = async (req, res) => {
  try {
    const cards = await Card.find().sort({ createdAt: -1 });
    res.json(cards.map(normalizeOutput));
  } catch (error) {
    res.status(500).json({ error: 'Failed to export cards' });
  }
};

module.exports = {
  getCards,
  createCard,
  updateCard,
  deleteCard,
  importCardsFromJson,
  exportCardsToJson,
};
