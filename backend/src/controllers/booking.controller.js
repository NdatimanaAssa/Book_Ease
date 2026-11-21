const bookingService = require('../services/booking.service');

const createBooking = async (req, res) => {
  const booking = await bookingService.createBooking(req.body, req.user.id);
  res.status(201).json({ success: true, message: 'Booking created successfully.', data: { booking } });
};

const getMyBookings = async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const result = await bookingService.getMyBookings(req.user.id, { status, page: parseInt(page), limit: parseInt(limit) });
  res.json({ success: true, data: result });
};

const getBookingById = async (req, res) => {
  const booking = await bookingService.getBookingById(req.params.id, req.user.id, req.user.role);
  res.json({ success: true, data: { booking } });
};

const cancelBooking = async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, req.user.id, req.user.role);
  res.json({ success: true, message: 'Booking cancelled successfully.', data: { booking } });
};

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking };
