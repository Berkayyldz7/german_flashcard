const express = require('express');
const {
  getCards,
  createCard,
  updateCard,
  deleteCard,
  importCardsFromJson,
  exportCardsToJson,
} = require('../controllers/cardController');

const router = express.Router();
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

router.get('/', getCards);
router.post('/', auth, requireRole('admin'), createCard);
router.put('/:id', auth, requireRole('admin'), updateCard);
router.delete('/:id', auth, requireRole('admin'), deleteCard);
router.post('/import', auth, requireRole('admin'), importCardsFromJson);
router.get('/export', auth, requireRole('admin'), exportCardsToJson);

module.exports = router;
