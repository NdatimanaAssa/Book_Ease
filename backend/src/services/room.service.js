const prisma = require('../config/database');

const getRooms = async ({ hotelId, category, minPrice, maxPrice, minCapacity, checkIn, checkOut, page, limit }) => {
  const where = { isActive: true };

  if (hotelId) where.hotelId = hotelId;
  if (category) where.category = category;
  if (minPrice) where.pricePerNight = { ...where.pricePerNight, gte: parseFloat(minPrice) };
  if (maxPrice) where.pricePerNight = { ...where.pricePerNight, lte: parseFloat(maxPrice) };
  if (minCapacity) where.capacity = { gte: parseInt(minCapacity) };

  const hasDateRange = Boolean(checkIn && checkOut);
  if (Boolean(checkIn) !== Boolean(checkOut)) {
    const err = new Error('Both checkIn and checkOut are required to filter availability.');
    err.statusCode = 400;
    throw err;
  }

  if (hasDateRange) {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime()) || checkInDate >= checkOutDate) {
      const err = new Error('A valid check-in date before check-out is required.');
      err.statusCode = 400;
      throw err;
    }
  }

  const rooms = await prisma.room.findMany({
    where,
    include: {
      images: { orderBy: { isPrimary: 'desc' } },
      hotel: { select: { id: true, name: true, city: true, starRating: true } },
      bookings: hasDateRange
        ? {
            where: {
              status: { in: ['PENDING', 'CONFIRMED'] },
              checkIn: { lt: new Date(checkOut) },
              checkOut: { gt: new Date(checkIn) },
            },
            select: { id: true },
          }
        : false,
    },
    orderBy: { pricePerNight: 'asc' },
  });

  const withAvailability = rooms
    .map(({ bookings, ...room }) => ({
      ...room,
      availableQuantity: Math.max(0, room.totalQuantity - (bookings?.length || 0)),
    }))
    .filter((room) => !hasDateRange || room.availableQuantity > 0);

  const skip = (page - 1) * limit;
  const total = withAvailability.length;

  return {
    rooms: withAvailability.slice(skip, skip + limit),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

const getRoomById = async (id) => {
  const room = await prisma.room.findFirst({
    where: { id, isActive: true },
    include: {
      images: { orderBy: { isPrimary: 'desc' } },
      hotel: { include: { images: { where: { isPrimary: true }, take: 1 }, facilities: true } },
    },
  });
  if (!room) {
    const err = new Error('Room not found.');
    err.statusCode = 404;
    throw err;
  }
  return room;
};

const checkRoomAvailability = async (roomId, checkIn, checkOut) => {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime()) || checkInDate >= checkOutDate) {
    const err = new Error('A valid check-in date before check-out is required.');
    err.statusCode = 400;
    throw err;
  }

  const room = await prisma.room.findFirst({ where: { id: roomId, isActive: true } });
  if (!room) {
    const err = new Error('Room not found or unavailable.');
    err.statusCode = 404;
    throw err;
  }

  const overlappingBookings = await prisma.booking.count({
    where: {
      roomId,
      status: { in: ['PENDING', 'CONFIRMED'] },
      checkIn: { lt: checkOutDate },
      checkOut: { gt: checkInDate },
    },
  });
  return Math.max(0, room.totalQuantity - overlappingBookings);
};

const createRoom = async ({ images, ...data }) => {
  return prisma.room.create({
    data: {
      ...data,
      pricePerNight: parseFloat(data.pricePerNight),
      images: images ? { create: images } : undefined,
    },
    include: { images: true, hotel: { select: { id: true, name: true } } },
  });
};

const updateRoom = async (id, { images, ...data }) => {
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) {
    const err = new Error('Room not found.');
    err.statusCode = 404;
    throw err;
  }
  return prisma.room.update({
    where: { id },
    data: {
      ...data,
      ...(data.pricePerNight && { pricePerNight: parseFloat(data.pricePerNight) }),
      images: images ? { create: images } : undefined,
    },
    include: { images: true },
  });
};

const deleteRoom = async (id) => {
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) {
    const err = new Error('Room not found.');
    err.statusCode = 404;
    throw err;
  }
  await prisma.room.delete({ where: { id } });
};

module.exports = { getRooms, getRoomById, checkRoomAvailability, createRoom, updateRoom, deleteRoom };
