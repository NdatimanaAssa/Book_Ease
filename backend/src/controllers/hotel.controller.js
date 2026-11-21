const hotelService = require('../services/hotel.service');

const getHotels = async (req, res) => {
  const { search, city, minRating, maxRating, facilities, minPrice, maxPrice, sortBy, sortOrder, page = 1, limit = 12 } = req.query;
  const facilitiesArr = facilities ? facilities.split(',') : [];
  const result = await hotelService.getHotels({
    search, city, minRating, maxRating, facilities: facilitiesArr, minPrice, maxPrice,
    sortBy, sortOrder, page: parseInt(page), limit: parseInt(limit),
  });
  res.json({ success: true, data: result });
};

const getHotelById = async (req, res) => {
  const hotel = await hotelService.getHotelById(req.params.id);
  res.json({ success: true, data: { hotel } });
};

const createHotel = async (req, res) => {
  const hotel = await hotelService.createHotel(req.body);
  res.status(201).json({ success: true, message: 'Hotel created.', data: { hotel } });
};

const updateHotel = async (req, res) => {
  const hotel = await hotelService.updateHotel(req.params.id, req.body);
  res.json({ success: true, message: 'Hotel updated.', data: { hotel } });
};

const deleteHotel = async (req, res) => {
  await hotelService.deleteHotel(req.params.id);
  res.json({ success: true, message: 'Hotel deleted.' });
};

const getFacilities = async (req, res) => {
  const facilities = await hotelService.getFacilities();
  res.json({ success: true, data: { facilities } });
};

module.exports = { getHotels, getHotelById, createHotel, updateHotel, deleteHotel, getFacilities };
