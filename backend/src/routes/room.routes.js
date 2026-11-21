const express = require('express');
const router = express.Router();
const { getRooms, getRoomById, checkAvailability, createRoom, updateRoom, deleteRoom } = require('../controllers/room.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validate } = require('../middleware/validate');
const { roomSchema, updateRoomSchema } = require('../validators/room.validator');

router.get('/', getRooms);
router.get('/:id', getRoomById);
router.get('/:id/availability', checkAvailability);
router.post('/', authenticate, authorize('ADMIN'), validate(roomSchema), createRoom);
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateRoomSchema), updateRoom);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteRoom);

module.exports = router;
