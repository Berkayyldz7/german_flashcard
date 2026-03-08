require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Card = require('../models/Card');

(async () => {
  try {
    await connectDB();

    const sample = [
      {
        wordDe: 'der Bahnhof',
        translationTr: 'tren istasyonu',
        translationEn: 'train station',
        article: 'der',
        plural: 'die Bahnhoefe',
        level: 'A1',
        partOfSpeech: 'noun',
        collocations: ['zum Bahnhof gehen', 'am Bahnhof warten'],
        examples: [
          { de: 'Ich treffe dich am Bahnhof.', tr: 'Seninle istasyonda bulusuyorum.' },
        ],
        tags: ['A1', 'Alltag'],
        topic: 'Reisen',
      },
      {
        wordDe: 'lernen',
        translationTr: 'ogrenmek',
        translationEn: 'to learn',
        level: 'A1',
        partOfSpeech: 'verb',
        collocations: ['Deutsch lernen', 'aus Fehlern lernen'],
        examples: [
          { de: 'Ich lerne jeden Tag neue Woerter.', tr: 'Her gun yeni kelimeler ogreniyorum.' },
        ],
        tags: ['A1', 'Pruefung'],
        topic: 'Bildung',
      },
      {
        wordDe: 'zuverlaessig',
        translationTr: 'guvenilir',
        translationEn: 'reliable',
        level: 'B1',
        partOfSpeech: 'adjective',
        examples: [
          { de: 'Sie ist eine sehr zuverlaessige Kollegin.', tr: 'O cok guvenilir bir is arkadasidir.' },
        ],
        tags: ['B1', 'Arbeit'],
        topic: 'Arbeit',
      },
    ];

    await Card.deleteMany({});
    await Card.insertMany(sample);
    console.log('Seed inserted:', sample.length);
  } catch (e) {
    console.error(e);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
})();
