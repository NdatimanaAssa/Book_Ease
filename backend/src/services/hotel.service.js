const prisma = require('../config/database');

const getHotels = async ({ search, city, minRating, maxRating, facilities, minPrice, maxPrice, sortBy, sortOrder, page, limit }) => {
  const skip = (page - 1) * limit;

  const where = { isActive: true };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { city: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (city) {
    where.city = { contains: city, mode: 'insensitive' };
  }

  if (minRating) where.starRating = { ...where.starRating, gte: parseInt(minRating) };
  if (maxRating) where.starRating = { ...where.starRating, lte: parseInt(maxRating) };

  if (facilities && facilities.length > 0) {
    where.facilities = { some: { name: { in: facilities } } };
  }

  // Filter by price range (rooms)
  if (minPrice || maxPrice) {
    where.rooms = {
      some: {
        isActive: true,
        ...(minPrice && { pricePerNight: { gte: parseFloat(minPrice) } }),
        ...(maxPrice && { pricePerNight: { lte: parseFloat(maxPrice) } }),
      },
    };
  }

  const orderByMap = {
    rating: { starRating: sortOrder || 'desc' },
    name: { name: sortOrder || 'asc' },
    price: undefined, // handled below
  };

  const [hotels, total] = await Promise.all([
    prisma.hotel.findMany({
      where,
      skip,
      take: limit,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        facilities: { select: { id: true, name: true, icon: true } },
        rooms: {
          where: { isActive: true },
          select: { id: true, category: true, pricePerNight: true, capacity: true, totalQuantity: true },
          orderBy: { pricePerNight: 'asc' },
        },
        _count: { select: { rooms: { where: { isActive: true } } } },
      },
      orderBy: orderByMap[sortBy] || { createdAt: 'desc' },
    }),
    prisma.hotel.count({ where }),
  ]);

  // If sort by price, sort in-memory by minimum room price
  let result = hotels.map((h) => ({
    ...h,
    minPrice: h.rooms.length > 0 ? Math.min(...h.rooms.map((r) => parseFloat(r.pricePerNight))) : null,
  }));

  if (sortBy === 'price') {
    result.sort((a, b) => {
      if (a.minPrice === null) return 1;
      if (b.minPrice === null) return -1;
      return sortOrder === 'desc' ? b.minPrice - a.minPrice : a.minPrice - b.minPrice;
    });
  }

  return { hotels: result, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const getHotelById = async (id) => {
  const hotel = await prisma.hotel.findFirst({
    where: { id, isActive: true },
    include: {
      images: { orderBy: { isPrimary: 'desc' } },
      facilities: true,
      rooms: {
        where: { isActive: true },
        include: {
          images: { orderBy: { isPrimary: 'desc' } },
        },
        orderBy: { pricePerNight: 'asc' },
      },
      reviews: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!hotel) {
    const err = new Error('Hotel not found.');
    err.statusCode = 404;
    throw err;
  }
  return hotel;
};

const createHotel = async ({ facilityIds, images, ...data }) => {
  return prisma.hotel.create({
    data: {
      ...data,
      facilities: facilityIds ? { connect: facilityIds.map((id) => ({ id })) } : undefined,
      images: images ? { create: images } : undefined,
    },
    include: { images: true, facilities: true },
  });
};

const updateHotel = async (id, { facilityIds, images, ...data }) => {
  const hotel = await prisma.hotel.findUnique({ where: { id } });
  if (!hotel) {
    const err = new Error('Hotel not found.');
    err.statusCode = 404;
    throw err;
  }

  return prisma.hotel.update({
    where: { id },
    data: {
      ...data,
      facilities: facilityIds
        ? { set: [], connect: facilityIds.map((fid) => ({ id: fid })) }
        : undefined,
      images: images ? { create: images } : undefined,
    },
    include: { images: true, facilities: true, rooms: true },
  });
};

const deleteHotel = async (id) => {
  const hotel = await prisma.hotel.findUnique({ where: { id } });
  if (!hotel) {
    const err = new Error('Hotel not found.');
    err.statusCode = 404;
    throw err;
  }
  await prisma.hotel.delete({ where: { id } });
};

const getFacilities = async () => {
  return prisma.facility.findMany({ orderBy: { name: 'asc' } });
};

module.exports = { getHotels, getHotelById, createHotel, updateHotel, deleteHotel, getFacilities };
