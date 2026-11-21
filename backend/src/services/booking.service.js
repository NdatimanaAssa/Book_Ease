const prisma = require('../config/database');
function generateReference() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BK${ts}${rand}`;
}

const createBooking = async ({ roomId, checkIn, checkOut, guests, guestName, guestEmail, guestPhone, specialRequests, paymentMethod }, userId) => {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (checkInDate >= checkOutDate) {
    const err = new Error('Check-out date must be after check-in date.');
    err.statusCode = 400;
    throw err;
  }

  // Use a transaction for atomicity and to prevent double bookings
  return prisma.$transaction(async (tx) => {
    // Serialize bookings for the same room type before checking its inventory.
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${roomId})) IS NULL AS lock_acquired`;

    const room = await tx.room.findFirst({
      where: { id: roomId, isActive: true },
    });

    if (!room) {
      const err = new Error('Room not found or unavailable.');
      err.statusCode = 404;
      throw err;
    }

    if (guests > room.capacity) {
      const err = new Error(`Room capacity is ${room.capacity} guest(s). You requested ${guests}.`);
      err.statusCode = 400;
      throw err;
    }

    const overlappingBookings = await tx.booking.count({
      where: {
        roomId,
        status: { in: ['PENDING', 'CONFIRMED'] },
        checkIn: { lt: checkOutDate },
        checkOut: { gt: checkInDate },
      },
    });

    if (overlappingBookings >= room.totalQuantity) {
      const err = new Error('No rooms of this type are available for the selected dates.');
      err.statusCode = 409;
      throw err;
    }

    const totalNights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const totalPrice = parseFloat(room.pricePerNight) * totalNights;
    const reference = generateReference();

    const booking = await tx.booking.create({
      data: {
        reference,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests,
        totalNights,
        totalPrice,
        status: 'PENDING',
        guestName,
        guestEmail,
        guestPhone,
        specialRequests,
        userId,
        roomId,
      },
      include: {
        room: {
          include: {
            hotel: { select: { id: true, name: true, city: true, address: true } },
            images: { where: { isPrimary: true }, take: 1 },
          },
        },
      },
    });

    // Create payment record
    await tx.payment.create({
      data: {
        amount: totalPrice,
        currency: 'RWF',
        method: paymentMethod || 'SIMULATED',
        status: 'UNPAID',
        bookingId: booking.id,
        notes: `Payment for booking ${reference}`,
      },
    });

    return booking;
  });
};

const getMyBookings = async (userId, { status, page, limit }) => {
  const skip = (page - 1) * limit;
  const where = { userId };
  if (status) where.status = status;

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      skip,
      take: limit,
      include: {
        room: {
          include: {
            hotel: { select: { id: true, name: true, city: true } },
            images: { where: { isPrimary: true }, take: 1 },
          },
        },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.booking.count({ where }),
  ]);

  return { bookings, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const getBookingById = async (id, userId, role) => {
  const where = { id };
  if (role !== 'ADMIN') where.userId = userId;

  const booking = await prisma.booking.findFirst({
    where,
    include: {
      room: {
        include: {
          hotel: { include: { images: { where: { isPrimary: true }, take: 1 }, facilities: true } },
          images: { where: { isPrimary: true }, take: 1 },
        },
      },
      user: { select: { id: true, email: true, firstName: true, lastName: true, phone: true } },
      payment: true,
    },
  });

  if (!booking) {
    const err = new Error('Booking not found.');
    err.statusCode = 404;
    throw err;
  }

  return booking;
};

const cancelBooking = async (id, userId, role) => {
  const where = { id };
  if (role !== 'ADMIN') where.userId = userId;

  const booking = await prisma.booking.findFirst({ where });
  if (!booking) {
    const err = new Error('Booking not found.');
    err.statusCode = 404;
    throw err;
  }

  if (booking.status === 'CANCELLED') {
    const err = new Error('Booking is already cancelled.');
    err.statusCode = 400;
    throw err;
  }

  if (booking.status === 'COMPLETED') {
    const err = new Error('Completed bookings cannot be cancelled.');
    err.statusCode = 400;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: { payment: true },
    });

    if (updated.payment && updated.payment.status === 'PAID') {
      await tx.payment.update({
        where: { bookingId: id },
        data: { status: 'REFUNDED', notes: 'Refund initiated due to cancellation.' },
      });
    } else if (updated.payment) {
      await tx.payment.update({
        where: { bookingId: id },
        data: { status: 'REFUNDED' },
      });
    }

    return updated;
  });
};

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking };
