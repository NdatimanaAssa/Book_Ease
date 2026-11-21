const express = require('express');
const router = express.Router();
const { getHotels, getHotelById, createHotel, updateHotel, deleteHotel, getFacilities } = require('../controllers/hotel.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { hotelSchema, updateHotelSchema } = require('../validators/hotel.validator');

router.get('/', getHotels);
router.get('/facilities', getFacilities);
router.get('/:id', getHotelById);
router.post('/', authenticate, authorize('ADMIN'), validate(hotelSchema), createHotel);
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateHotelSchema), updateHotel);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteHotel);

module.exports = router;
