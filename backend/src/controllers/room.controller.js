const roomService = require('../services/room.service');

const getRooms = async (req, res) => {
  const { hotelId, category, minPrice, maxPrice, minCapacity, checkIn, checkOut, page = 1, limit = 20 } = req.query;
  const result = await roomService.getRooms({
    hotelId, category, minPrice, maxPrice, minCapacity, checkIn, checkOut,
    page: parseInt(page), limit: parseInt(limit),
  });
  res.json({ success: true, data: result });
};

const getRoomById = async (req, res) => {
  const room = await roomService.getRoomById(req.params.id);
  res.json({ success: true, data: { room } });
};

const checkAvailability = async (req, res) => {
  const { checkIn, checkOut } = req.query;
  if (!checkIn || !checkOut) {
    return res.status(400).json({ success: false, message: 'checkIn and checkOut are required.' });
  }
  const availableQuantity = await roomService.checkRoomAvailability(req.params.id, checkIn, checkOut);
  res.json({ success: true, data: { available: availableQuantity > 0, availableQuantity } });
};

const createRoom = async (req, res) => {
  const room = await roomService.createRoom(req.body);
  res.status(201).json({ success: true, message: 'Room created.', data: { room } });
};

const updateRoom = async (req, res) => {
  const room = await roomService.updateRoom(req.params.id, req.body);
  res.json({ success: true, message: 'Room updated.', data: { room } });
};

const deleteRoom = async (req, res) => {
  await roomService.deleteRoom(req.params.id);
  res.json({ success: true, message: 'Room deleted.' });
};

module.exports = { getRooms, getRoomById, checkAvailability, createRoom, updateRoom, deleteRoom };
