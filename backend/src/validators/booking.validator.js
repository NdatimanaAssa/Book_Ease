const Joi = require('joi');

const bookingSchema = Joi.object({
  roomId: Joi.string().required(),
  checkIn: Joi.date().iso().min('now').required(),
  checkOut: Joi.date().iso().greater(Joi.ref('checkIn')).required(),
  guests: Joi.number().integer().min(1).required(),
  guestName: Joi.string().min(2).max(100).required(),
  guestEmail: Joi.string().email().required(),
  guestPhone: Joi.string().optional().allow(''),
  specialRequests: Joi.string().max(500).optional().allow(''),
  paymentMethod: Joi.string().valid('MTN_MOBILE_MONEY', 'AIRTEL_MONEY', 'CARD', 'SIMULATED').default('SIMULATED'),
});

module.exports = { bookingSchema };
