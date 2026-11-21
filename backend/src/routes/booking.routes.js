const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, getBookingById, cancelBooking } = require('../controllers/booking.controller');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { bookingSchema } = require('../validators/booking.validator');

router.use(authenticate);

router.post('/', validate(bookingSchema), createBooking);
router.get('/my-bookings', getMyBookings);
router.get('/:id', getBookingById);
router.patch('/:id/cancel', cancelBooking);

module.exports = router;
