const prisma = require('../config/database');

const getDashboardStats = async () => {
  const [
    totalHotels,
    totalRooms,
    totalCustomers,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    completedBookings,
    revenueResult,
    recentBookings,
    bookingsByMonth,
  ] = await Promise.all([
    prisma.hotel.count({ where: { isActive: true } }),
    prisma.room.count({ where: { isActive: true } }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'PENDING' } }),
    prisma.booking.count({ where: { status: 'CONFIRMED' } }),
    prisma.booking.count({ where: { status: 'CANCELLED' } }),
    prisma.booking.count({ where: { status: 'COMPLETED' } }),
    prisma.payment.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
    prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        room: { include: { hotel: { select: { name: true } } } },
        payment: { select: { status: true, amount: true } },
      },
    }),
    prisma.$queryRaw`
      SELECT 
        TO_CHAR(DATE_TRUNC('month', "createdAt"), 'Mon YYYY') as month,
        COUNT(*)::int as bookings,
        COALESCE(SUM("totalPrice"), 0)::float as revenue
      FROM bookings
      WHERE "createdAt" >= NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY DATE_TRUNC('month', "createdAt") ASC
    `,
  ]);

  return {
    hotels: totalHotels,
    rooms: totalRooms,
    customers: totalCustomers,
    bookings: {
      total: totalBookings,
      pending: pendingBookings,
      confirmed: confirmedBookings,
      cancelled: cancelledBookings,
      completed: completedBookings,
    },
    revenue: parseFloat(revenueResult._sum.amount || 0),
    recentBookings,
    bookingsByMonth,
  };
};

const getAdminBookings = async ({ status, search, page, limit }) => {
  const skip = (page - 1) * limit;
  const where = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { reference: { contains: search, mode: 'insensitive' } },
      { guestName: { contains: search, mode: 'insensitive' } },
      { guestEmail: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
        room: { include: { hotel: { select: { id: true, name: true, city: true } } } },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.booking.count({ where }),
  ]);

  return { bookings, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const updateBookingStatus = async (id, status) => {
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) {
    const err = new Error('Booking not found.');
    err.statusCode = 404;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.booking.update({ where: { id }, data: { status } });

    if (status === 'CONFIRMED') {
      await tx.payment.updateMany({
        where: { bookingId: id, status: 'UNPAID' },
        data: { status: 'PAID', paidAt: new Date(), notes: 'Confirmed by admin (simulated)' },
      });
    } else if (status === 'CANCELLED') {
      await tx.payment.updateMany({
        where: { bookingId: id },
        data: { status: 'REFUNDED' },
      });
    }

    return updated;
  });
};

const getCustomers = async ({ search, page, limit }) => {
  const skip = (page - 1) * limit;
  const where = { role: 'CUSTOMER' };
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [customers, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        createdAt: true,
        _count: { select: { bookings: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  return { customers, total, page, limit, totalPages: Math.ceil(total / limit) };
};

module.exports = { getDashboardStats, getAdminBookings, updateBookingStatus, getCustomers };
