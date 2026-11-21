const express = require('express');
const router = express.Router();
const { getDashboard, getAdminBookings, updateBookingStatus, getCustomers } = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', getDashboard);
router.get('/bookings', getAdminBookings);
router.patch('/bookings/:id/status', updateBookingStatus);
router.get('/customers', getCustomers);

module.exports = router;
