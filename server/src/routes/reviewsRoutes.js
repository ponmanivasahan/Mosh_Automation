const express = require('express');
const router = express.Router();
const { 
  getReviews, 
  createReview, 
  updateReview, 
  replyReview, 
  toggleFeatured, 
  deleteReview,
  getGoogleReviews
} = require('../controllers/ReviewsController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.get('/', getReviews);
router.get('/google', getGoogleReviews);
router.post('/', authenticate, createReview);
router.put('/:id', authenticate, updateReview);
router.patch('/:id/reply', authenticate, authorizeAdmin, replyReview);
router.patch('/:id/featured', authenticate, authorizeAdmin, toggleFeatured);
router.delete('/:id', authenticate, authorizeAdmin, deleteReview);

module.exports = router;
