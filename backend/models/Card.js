const mongoose = require('mongoose');

const ExampleSchema = new mongoose.Schema(
  {
    de: { type: String, trim: true },
    tr: { type: String, trim: true },
    en: { type: String, trim: true },
  },
  { _id: false }
);

const TOPICS = [
  'Alltag',
  'Reisen',
  'Arbeit',
  'Gesundheit',
  'Bildung',
  'Technologie',
  'Einkaufen',
  'Essen',
  'Kultur',
  'Pruefung',
  'Sonstiges',
];

const cardSchema = new mongoose.Schema(
  {
    deckId: { type: mongoose.Schema.Types.ObjectId, ref: 'Deck' },

    // New DE/TR model
    wordDe: { type: String, trim: true },
    translationTr: { type: String, trim: true },
    translationEn: { type: String, trim: true },
    article: { type: String, enum: ['der', 'die', 'das'] },
    plural: { type: String, trim: true },
    level: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },

    partOfSpeech: { type: String, trim: true },
    collocations: [{ type: String, trim: true }],
    phraseBank: [{ type: String, trim: true }],
    examples: { type: [ExampleSchema], default: [] },
    ipa: { type: String, trim: true },
    tags: [{ type: String, trim: true }],
    topic: { type: String, enum: TOPICS },

    // Legacy EN/TR model compatibility
    term: { type: String, trim: true },
    definitionEn: { type: String, trim: true },
    definitionTr: { type: String, trim: true },

    // SRS
    box: { type: Number, default: 1 },
    interval: { type: Number, default: 1 },
    dueAt: { type: Date, default: () => new Date() },
    reps: { type: Number, default: 0 },
    lapses: { type: Number, default: 0 },
    lastReviewedAt: { type: Date },
  },
  { timestamps: true }
);

cardSchema.pre('validate', function syncLegacyAndNewFields(next) {
  if (!this.wordDe && this.term) this.wordDe = this.term;
  if (!this.translationTr && this.definitionTr) this.translationTr = this.definitionTr;
  if (!this.translationEn && this.definitionEn) this.translationEn = this.definitionEn;

  if (!this.term && this.wordDe) this.term = this.wordDe;
  if (!this.definitionTr && this.translationTr) this.definitionTr = this.translationTr;
  if (!this.definitionEn && this.translationEn) this.definitionEn = this.translationEn;

  if (!this.wordDe || !this.translationTr) {
    return next(new Error('wordDe ve translationTr zorunludur'));
  }

  return next();
});

module.exports = mongoose.model('Card', cardSchema);
module.exports.TOPICS = TOPICS;
