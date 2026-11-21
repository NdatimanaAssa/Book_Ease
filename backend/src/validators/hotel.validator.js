const Joi = require('joi');

const hotelSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().min(10).required(),
  address: Joi.string().required(),
  city: Joi.string().required(),
  country: Joi.string().default('Rwanda'),
  starRating: Joi.number().integer().min(1).max(5).required(),
  phone: Joi.string().optional().allow(''),
  email: Joi.string().email().optional().allow(''),
  website: Joi.string().uri().optional().allow(''),
  latitude: Joi.number().optional(),
  longitude: Joi.number().optional(),
  isActive: Joi.boolean().default(true),
  facilityIds: Joi.array().items(Joi.string()).optional(),
  images: Joi.array().items(
    Joi.object({
      url: Joi.string().uri().required(),
      caption: Joi.string().optional().allow(''),
      isPrimary: Joi.boolean().default(false),
    })
  ).optional(),
});

const updateHotelSchema = hotelSchema.fork(
  ['name', 'description', 'address', 'city', 'starRating'],
  (field) => field.optional()
);

module.exports = { hotelSchema, updateHotelSchema };
