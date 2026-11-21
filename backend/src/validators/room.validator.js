const Joi = require('joi');

const roomSchema = Joi.object({
  roomNumber: Joi.string().required(),
  category: Joi.string().valid('Standard Room', 'Deluxe Room', 'Executive Room', 'Family Room', 'Presidential Suite').required(),
  description: Joi.string().optional().allow(''),
  pricePerNight: Joi.number().positive().required(),
  capacity: Joi.number().integer().min(1).max(20).required(),
  totalQuantity: Joi.number().integer().min(1),
  bedType: Joi.string().optional().allow(''),
  floorNumber: Joi.number().integer().optional(),
  size: Joi.number().positive().optional(),
  isActive: Joi.boolean().default(true),
  hotelId: Joi.string().required(),
  images: Joi.array().items(
    Joi.object({
      url: Joi.string().uri().required(),
      caption: Joi.string().optional().allow(''),
      isPrimary: Joi.boolean().default(false),
    })
  ).optional(),
});

const updateRoomSchema = roomSchema.fork(
  ['roomNumber', 'category', 'pricePerNight', 'capacity', 'hotelId'],
  (field) => field.optional()
);

module.exports = { roomSchema, updateRoomSchema };
