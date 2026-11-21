const adminService = require('../services/admin.service');

const getDashboard = async (req, res) => {
  const stats = await adminService.getDashboardStats();
  res.json({ success: true, data: stats });
};

const getAdminBookings = async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const result = await adminService.getAdminBookings({ status, search, page: parseInt(page), limit: parseInt(limit) });
  res.json({ success: true, data: result });
};

const updateBookingStatus = async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(', ')}` });
  }
  const booking = await adminService.updateBookingStatus(req.params.id, status);
  res.json({ success: true, message: 'Booking status updated.', data: { booking } });
};

const getCustomers = async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  const result = await adminService.getCustomers({ search, page: parseInt(page), limit: parseInt(limit) });
  res.json({ success: true, data: result });
};

module.exports = { getDashboard, getAdminBookings, updateBookingStatus, getCustomers };
