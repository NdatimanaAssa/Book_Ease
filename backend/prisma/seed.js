/**
 * BookEase — Database Seed Script
 * ================================
 * Safe to run multiple times — uses upsert / skipDuplicates throughout.
 * Run with:  npm run db:seed
 *
 * NOTE: All hotel/room photographs are from Unsplash (unsplash.com) and are
 * used under the Unsplash License. They are ILLUSTRATIVE images representing
 * accommodation in Rwanda and are NOT official photographs of the named
 * demonstration properties. These are fictional sample listings for local
 * development only.
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// ─── Booking reference generator ─────────────────────────────────────────────
function generateRef() {
  return 'BK' + Date.now().toString(36).toUpperCase() +
         Math.random().toString(36).substring(2, 6).toUpperCase();
}

// ─── Image pools ──────────────────────────────────────────────────────────────
// Each hotel has its own image set. All sourced from Unsplash (free licence).

const HOTEL_IMAGES = {
  // ── Kigali ──────────────────────────────────────────────────────────────────
  grandKigali: [
    { url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1400&q=85', caption: 'Grand Kigali Hotel — Exterior', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80', caption: 'Superior King Room' },
    { url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80', caption: 'Outdoor Swimming Pool' },
    { url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80', caption: 'Fine Dining Restaurant' },
    { url: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=1200&q=80', caption: 'Presidential Suite' },
    { url: 'https://images.unsplash.com/photo-1521783593447-5702b9bfd267?w=1200&q=80', caption: 'Hotel Lobby' },
  ],
  cityPlaza: [
    { url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1400&q=85', caption: 'City Plaza — Facade', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80', caption: 'Deluxe Guest Room' },
    { url: 'https://images.unsplash.com/photo-1562778612-e1e0cda9915c?w=1200&q=80', caption: 'Rooftop Pool' },
    { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80', caption: 'Conference Hall' },
    { url: 'https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?w=1200&q=80', caption: 'Cocktail Bar & Lounge' },
  ],
  hilltopBoutique: [
    { url: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=1400&q=85', caption: 'Hilltop Boutique — Garden View', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1455587734955-081b22074882?w=1200&q=80', caption: 'Infinity Pool with City Views' },
    { url: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=1200&q=80', caption: 'Garden Suite' },
    { url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80', caption: 'Garden Restaurant' },
    { url: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&q=80', caption: 'Terrace Dining' },
  ],
  kigaliLodge: [
    { url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1400&q=85', caption: 'Kigali Lodge — Exterior', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1522798514-97ceb8c4f1c8?w=1200&q=80', caption: 'Standard Room' },
    { url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=1200&q=80', caption: 'Restaurant' },
    { url: 'https://images.unsplash.com/photo-1529290130-4ca3753253ae?w=1200&q=80', caption: 'Wellness Area' },
    { url: 'https://images.unsplash.com/photo-1521783593447-5702b9bfd267?w=1200&q=80', caption: 'Guest Lounge' },
  ],
  // ── Musanze ─────────────────────────────────────────────────────────────────
  volcanoView: [
    { url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1400&q=85', caption: 'Volcano View Lodge — Exterior', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=1200&q=80', caption: 'Luxury Tented Bungalow' },
    { url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=1200&q=80', caption: 'Panoramic Mountain Scenery' },
    { url: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=1200&q=80', caption: 'Outdoor Dining Terrace' },
    { url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80', caption: 'Twin Lakes at Sunrise' },
  ],
  musanzeGuesthouse: [
    { url: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1400&q=85', caption: 'Musanze Guesthouse — Exterior', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&q=80', caption: 'Cozy Guest Room' },
    { url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=1200&q=80', caption: 'Dining Area' },
    { url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80', caption: 'Garden & Views' },
    { url: 'https://images.unsplash.com/photo-1521783593447-5702b9bfd267?w=1200&q=80', caption: 'Guest Lounge' },
  ],
  // ── Rubavu (Lake Kivu) ───────────────────────────────────────────────────────
  lakeKivuResort: [
    { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1400&q=85', caption: 'Lake Kivu Resort — Waterfront', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80', caption: 'Infinity Pool Overlooking Lake' },
    { url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80', caption: 'Lake-View Guest Room' },
    { url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80', caption: 'Lakeside Restaurant' },
    { url: 'https://images.unsplash.com/photo-1529290130-4ca3753253ae?w=1200&q=80', caption: 'Spa & Wellness' },
    { url: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&q=80', caption: 'Sundowner Terrace' },
  ],
  gisenyiBeach: [
    { url: 'https://images.unsplash.com/photo-1455587734955-081b22074882?w=1400&q=85', caption: 'Gisenyi Beach Hotel — Lake View', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80', caption: 'Deluxe Room' },
    { url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80', caption: 'Swimming Pool' },
    { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80', caption: 'Events Venue' },
    { url: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&q=80', caption: 'Lakeside Terrace' },
  ],
  // ── Huye ────────────────────────────────────────────────────────────────────
  huyeMountain: [
    { url: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1400&q=85', caption: 'Huye Mountain Hotel — Exterior', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1522798514-97ceb8c4f1c8?w=1200&q=80', caption: 'Comfortable Standard Room' },
    { url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=1200&q=80', caption: 'Hotel Restaurant' },
    { url: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=80', caption: 'Conference Facility' },
    { url: 'https://images.unsplash.com/photo-1521783593447-5702b9bfd267?w=1200&q=80', caption: 'Guest Lounge' },
  ],
  nyungweForest: [
    { url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?w=1400&q=85', caption: 'Nyungwe Forest Lodge — Main Building', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1570213489059-0aac6626cade?w=1200&q=80', caption: 'Forest Villa Interior' },
    { url: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&q=80', caption: 'Forest-Edge Infinity Pool' },
    { url: 'https://images.unsplash.com/photo-1529290130-4ca3753253ae?w=1200&q=80', caption: 'Luxury Spa & Wellness' },
    { url: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&q=80', caption: 'Tea Estate Dining Pavilion' },
    { url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80', caption: 'Nyungwe Forest Canopy Walk' },
  ],
  // ── Nyagatare ───────────────────────────────────────────────────────────────
  akageraSafari: [
    { url: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=1400&q=85', caption: 'Akagera Safari Lodge — At Dusk', isPrimary: true },
    { url: 'https://images.unsplash.com/photo-1510419434527-37e958e9a695?w=1200&q=80', caption: 'Premium Safari Tent' },
    { url: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80', caption: 'Savannah & Wildlife Views' },
    { url: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=1200&q=80', caption: 'Bush Dining Experience' },
    { url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80', caption: 'Sundowner Safari Drive' },
  ],
};

// ─── Room image pools per category ───────────────────────────────────────────
// Rotated per hotel so rooms look distinct across properties.
const ROOM_IMGS = {
  'Standard Room': [
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80',
    'https://images.unsplash.com/photo-1522798514-97ceb8c4f1c8?w=900&q=80',
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900&q=80',
    'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=900&q=80',
    'https://images.unsplash.com/photo-1510419434527-37e958e9a695?w=900&q=80',
  ],
  'Deluxe Room': [
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=900&q=80',
    'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=900&q=80',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=900&q=80',
    'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=900&q=80',
    'https://images.unsplash.com/photo-1455587734955-081b22074882?w=900&q=80',
  ],
  'Executive Room': [
    'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=900&q=80',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=900&q=80',
    'https://images.unsplash.com/photo-1562438668-bcf0ca6578f0?w=900&q=80',
    'https://images.unsplash.com/photo-1587985064135-0366536eab42?w=900&q=80',
    'https://images.unsplash.com/photo-1521783593447-5702b9bfd267?w=900&q=80',
  ],
  'Family Room': [
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&q=80',
    'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=900&q=80',
    'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=900&q=80',
    'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=900&q=80',
    'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=900&q=80',
  ],
  'Presidential Suite': [
    'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=900&q=80',
    'https://images.unsplash.com/photo-1570213489059-0aac6626cade?w=900&q=80',
    'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=900&q=80',
    'https://images.unsplash.com/photo-1529290130-4ca3753253ae?w=900&q=80',
    'https://images.unsplash.com/photo-1562778612-e1e0cda9915c?w=900&q=80',
  ],
};

const _roomImgCounters = {};
function roomImg(category, hotelKey) {
  const key = `${hotelKey}:${category}`;
  if (_roomImgCounters[key] === undefined) {
    const hash = [...key].reduce((a, c) => a + c.charCodeAt(0), 0);
    _roomImgCounters[key] = hash % (ROOM_IMGS[category]?.length ?? 1);
  }
  const pool = ROOM_IMGS[category] ?? ROOM_IMGS['Standard Room'];
  return pool[_roomImgCounters[key] % pool.length];
}

// ─── Helper: attach room images to a list of rooms ────────────────────────────
async function attachRoomImages(rooms, hotelKey) {
  for (const room of rooms) {
    // skip if already has image (idempotency)
    const existing = await prisma.roomImage.findFirst({ where: { roomId: room.id } });
    if (existing) continue;
    await prisma.roomImage.create({
      data: {
        url: roomImg(room.category, hotelKey),
        caption: `${room.category} — illustrative photo`,
        isPrimary: true,
        roomId: room.id,
      },
    });
  }
}

// ─── Helper: upsert a hotel with its images and rooms ────────────────────────
async function upsertHotel({ name, ...rest }, images, rooms, facilityIds, hotelKey, displayName) {
  name = name || displayName;
  let hotel = await prisma.hotel.findFirst({ where: { name } });

  if (!hotel) {
    hotel = await prisma.hotel.create({
      data: {
        name,
        ...rest,
        isActive: true,
        isSample: true,
        facilities: { connect: facilityIds.map(id => ({ id })) },
        images: { create: images },
      },
    });
    console.log(`  ✅ Created hotel: ${name}`);
  } else {
    hotel = await prisma.hotel.update({
      where: { id: hotel.id },
      data: {
        ...rest,
        isActive: true,
        isSample: true,
        facilities: { set: [], connect: facilityIds.map(id => ({ id })) },
      },
    });
    for (const image of images) {
      const existingImage = await prisma.hotelImage.findFirst({
        where: { hotelId: hotel.id, url: image.url },
      });
      if (!existingImage) {
        await prisma.hotelImage.create({ data: { ...image, hotelId: hotel.id } });
      }
    }
    console.log(`  🔄 Updated sample hotel: ${name}`);
  }

  const requiredCategories = [
    { category: 'Standard Room', pricePerNight: 35000, capacity: 2, bedType: 'Queen', size: 24 },
    { category: 'Deluxe Room', pricePerNight: 55000, capacity: 2, bedType: 'King', size: 36 },
    { category: 'Executive Room', pricePerNight: 85000, capacity: 2, bedType: 'King', size: 48 },
  ];
  const seedRooms = [...rooms];
  for (const [index, defaults] of requiredCategories.entries()) {
    if (!seedRooms.some(room => room.category === defaults.category)) {
      seedRooms.push({
        ...defaults,
        roomNumber: `SAMPLE-${index + 1}`,
        description: `${defaults.category} with comfortable furnishings and a private bathroom.`,
      });
    }
  }

  for (const roomData of seedRooms) {
    const categoryPrice = {
      'Standard Room': 35000,
      'Deluxe Room': 55000,
      'Executive Room': 85000,
    };
    const roomValues = {
      ...roomData,
      pricePerNight: categoryPrice[roomData.category] || roomData.pricePerNight,
      totalQuantity: 3,
      isActive: true,
    };
    await prisma.room.upsert({
      where: {
        hotelId_roomNumber: { hotelId: hotel.id, roomNumber: roomData.roomNumber },
      },
      update: roomValues,
      create: { ...roomValues, hotelId: hotel.id },
    });
  }

  const allRooms = await prisma.room.findMany({ where: { hotelId: hotel.id } });
  await attachRoomImages(allRooms, hotelKey);

  return hotel;
}

// ═══════════════════════════════════════════════════════════════════════════════
async function main() {
  console.log('\n🌱  BookEase — Database Seed');
  console.log('══════════════════════════════════════════════════════\n');

  // ─── 1. Facilities (upsert by name) ─────────────────────────────────────────
  const facilityDefs = [
    { name: 'Wi-Fi',           icon: 'wifi' },
    { name: 'Swimming Pool',   icon: 'waves' },
    { name: 'Restaurant',      icon: 'utensils' },
    { name: 'Parking',         icon: 'car' },
    { name: 'Airport Shuttle', icon: 'plane' },
    { name: 'Gym',             icon: 'dumbbell' },
    { name: 'Air Conditioning',icon: 'wind' },
    { name: 'Spa',             icon: 'sparkles' },
    { name: 'Bar',             icon: 'glass-water' },
    { name: 'Conference Room', icon: 'presentation' },
  ];

  const facilityMap = {};
  for (const def of facilityDefs) {
    const f = await prisma.facility.upsert({
      where: { name: def.name },
      update: {},
      create: def,
    });
    facilityMap[def.name] = f.id;
  }

  const F = facilityMap; // shorthand
  console.log('✅ Facilities ready\n');

  // ─── 2. Users (upsert by email) ──────────────────────────────────────────────
  const adminPwd    = await bcrypt.hash('Admin@123',    12);
  const customerPwd = await bcrypt.hash('Customer@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@bookease.rw' },
    update: {},
    create: { email: 'admin@bookease.rw', password: adminPwd, firstName: 'Admin', lastName: 'BookEase', phone: '+250788000001', role: 'ADMIN' },
  });

  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: { email: 'alice@example.com', password: customerPwd, firstName: 'Alice', lastName: 'Uwimana', phone: '+250788000002', role: 'CUSTOMER' },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: { email: 'bob@example.com', password: customerPwd, firstName: 'Bob', lastName: 'Nkurunziza', phone: '+250788000003', role: 'CUSTOMER' },
  });

  const claire = await prisma.user.upsert({
    where: { email: 'claire@example.com' },
    update: {},
    create: { email: 'claire@example.com', password: customerPwd, firstName: 'Claire', lastName: 'Mukamana', phone: '+250788000004', role: 'CUSTOMER' },
  });

  console.log('✅ Users ready\n');

  // ─── 3. Hotels ───────────────────────────────────────────────────────────────
  console.log('🏨 Seeding hotels...\n');

  // ── 1. Grand Kigali Hotel (5★, Kigali) ──────────────────────────────────────
  const h1 = await upsertHotel(
    {
      description: 'A landmark five-star demonstration hotel in Kigali City Centre offering world-class amenities, panoramic city views, and exceptional service. NOTE: This is a fictional sample listing for demonstration purposes only.',
      address: 'KN 3 Avenue, City Centre',
      city: 'Kigali',
      starRating: 5,
      phone: '[Sample] +250 788 310 000',
      email: 'sample@grandkigali.demo',
    },
    HOTEL_IMAGES.grandKigali,
    [
      { roomNumber: '101', category: 'Standard Room',      description: 'City-view room with king bed, rainfall shower and minibar.',                       pricePerNight: 65000,  capacity: 2, bedType: 'King',       floorNumber: 1, size: 32 },
      { roomNumber: '201', category: 'Deluxe Room',        description: 'Spacious deluxe room with panoramic views and sitting area.',                       pricePerNight: 95000,  capacity: 2, bedType: 'King',       floorNumber: 2, size: 45 },
      { roomNumber: '301', category: 'Executive Room',     description: 'Executive room with lounge access, workspace and premium toiletries.',              pricePerNight: 140000, capacity: 2, bedType: 'King',       floorNumber: 3, size: 55 },
      { roomNumber: '401', category: 'Family Room',        description: 'Family room with two queen beds, connecting lounge.',                               pricePerNight: 180000, capacity: 4, bedType: 'Two Queens', floorNumber: 4, size: 65 },
      { roomNumber: '501', category: 'Presidential Suite', description: 'Full suite with separate living and dining areas, butler and private terrace.',     pricePerNight: 450000, capacity: 4, bedType: 'King',       floorNumber: 5, size: 150 },
    ],
    [F['Wi-Fi'], F['Swimming Pool'], F['Restaurant'], F['Parking'], F['Airport Shuttle'], F['Gym'], F['Air Conditioning'], F['Spa'], F['Bar'], F['Conference Room']],
    'grandKigali',
    'Grand Kigali Hotel',
  );

  // ── 2. City Plaza Kigali (4★, Kigali) ───────────────────────────────────────
  const h2 = await upsertHotel(
    {
      description: 'A smart business hotel in the heart of Kigali with a rooftop pool, modern conference facilities and outstanding international dining. Sample demonstration property.',
      address: 'KG 2 Roundabout, Nyarugenge',
      city: 'Kigali',
      starRating: 4,
      phone: '[Sample] +250 788 550 000',
      email: 'sample@cityplaza.demo',
    },
    HOTEL_IMAGES.cityPlaza,
    [
      { roomNumber: '101', category: 'Standard Room',  description: 'Modern room with floor-to-ceiling windows, premium linen and high-speed Wi-Fi.',       pricePerNight: 55000,  capacity: 2, bedType: 'Queen',      floorNumber: 1, size: 30 },
      { roomNumber: '201', category: 'Deluxe Room',    description: 'Upgraded room with city-view balcony and Nespresso machine.',                           pricePerNight: 85000,  capacity: 2, bedType: 'King',       floorNumber: 2, size: 42 },
      { roomNumber: '301', category: 'Executive Room', description: 'Business room with desk, lounge access and complimentary evening cocktails.',           pricePerNight: 125000, capacity: 3, bedType: 'King',       floorNumber: 3, size: 52 },
      { roomNumber: '401', category: 'Family Room',    description: 'Two-bedroom family suite with connecting lounge.',                                      pricePerNight: 160000, capacity: 4, bedType: 'Two Queens', floorNumber: 4, size: 60 },
    ],
    [F['Wi-Fi'], F['Swimming Pool'], F['Restaurant'], F['Parking'], F['Gym'], F['Air Conditioning'], F['Bar'], F['Conference Room']],
    'cityPlaza',
    'City Plaza Kigali',
  );

  // ── 3. Hilltop Boutique Hotel (4★, Kigali) ──────────────────────────────────
  const h3 = await upsertHotel(
    {
      description: 'A charming boutique hotel perched in the Kiyovu hills with lush gardens, an award-winning restaurant and an infinity pool overlooking Kigali. Sample demonstration property.',
      address: 'KG 603 St, Kiyovu',
      city: 'Kigali',
      starRating: 4,
      phone: '[Sample] +250 788 255 540',
      email: 'sample@hilltopboutique.demo',
    },
    HOTEL_IMAGES.hilltopBoutique,
    [
      { roomNumber: '01', category: 'Standard Room',      description: 'Cosy garden room with handcrafted local décor and private terrace.',                pricePerNight: 45000,  capacity: 2, bedType: 'Queen', floorNumber: 1, size: 28 },
      { roomNumber: '02', category: 'Deluxe Room',        description: 'Garden villa with king bed, claw-foot bath and courtyard access.',                   pricePerNight: 72000,  capacity: 2, bedType: 'King',  floorNumber: 1, size: 38 },
      { roomNumber: '03', category: 'Executive Room',     description: 'Hilltop room with panoramic views, roll-top bath and bespoke furnishings.',          pricePerNight: 110000, capacity: 2, bedType: 'King',  floorNumber: 2, size: 48 },
      { roomNumber: '04', category: 'Presidential Suite', description: 'Private garden suite with plunge pool, outdoor shower and butler.',                  pricePerNight: 280000, capacity: 4, bedType: 'King',  floorNumber: 2, size: 120 },
    ],
    [F['Wi-Fi'], F['Swimming Pool'], F['Restaurant'], F['Parking'], F['Air Conditioning'], F['Bar']],
    'hilltopBoutique',
    'Hilltop Boutique Hotel',
  );

  // ── 4. Kigali Urban Lodge (3★, Kigali) ──────────────────────────────────────
  const h4 = await upsertHotel(
    {
      description: 'An affordable city-centre lodge with clean rooms, friendly service and easy access to Kigali\'s main attractions. Great value for budget-conscious travellers. Sample demonstration property.',
      address: 'KN 47 St, Nyamirambo',
      city: 'Kigali',
      starRating: 3,
      phone: '[Sample] +250 788 400 000',
      email: 'sample@kigalilodge.demo',
    },
    HOTEL_IMAGES.kigaliLodge,
    [
      { roomNumber: '101', category: 'Standard Room', description: 'Clean, comfortable room with private bathroom and work desk.',              pricePerNight: 28000, capacity: 2, bedType: 'Double', floorNumber: 1, size: 20 },
      { roomNumber: '201', category: 'Deluxe Room',   description: 'Spacious room with king bed, improved fixtures and garden view.',          pricePerNight: 42000, capacity: 2, bedType: 'King',   floorNumber: 2, size: 28 },
      { roomNumber: '301', category: 'Family Room',   description: 'Family room with two double beds, sitting area and ample storage.',        pricePerNight: 65000, capacity: 4, bedType: 'Two Doubles', floorNumber: 3, size: 40 },
    ],
    [F['Wi-Fi'], F['Restaurant'], F['Parking'], F['Air Conditioning']],
    'kigaliLodge',
    'Kigali Urban Lodge',
  );

  // ── 5. Volcano View Lodge (5★, Musanze) ─────────────────────────────────────
  const h5 = await upsertHotel(
    {
      description: 'An eco-lodge perched on a ridge with 360° views of the Virunga volcanoes and twin lakes. The ideal base for gorilla trekking. Sustainable luxury in northern Rwanda. Sample demonstration property.',
      address: 'Kinigi, Near Volcanoes National Park',
      city: 'Musanze',
      starRating: 5,
      phone: '[Sample] +250 788 461 840',
      email: 'sample@volcanoview.demo',
    },
    HOTEL_IMAGES.volcanoView,
    [
      { roomNumber: 'B01', category: 'Standard Room',      description: 'Stone-and-thatch bungalow with volcano views and solar-powered amenities.',       pricePerNight: 150000, capacity: 2, bedType: 'King',      floorNumber: 1, size: 40 },
      { roomNumber: 'B02', category: 'Deluxe Room',        description: 'Ridge bungalow with outdoor shower, freestanding bath and elevated views.',       pricePerNight: 220000, capacity: 2, bedType: 'King',      floorNumber: 1, size: 55 },
      { roomNumber: 'B03', category: 'Family Room',        description: 'Two-bedroom bungalow with twin lake views and family-friendly layout.',           pricePerNight: 320000, capacity: 4, bedType: 'Two Kings', floorNumber: 1, size: 80 },
      { roomNumber: 'S01', category: 'Presidential Suite', description: 'Private suite with 360° volcanic views, outdoor bath and gorilla-trek priority.', pricePerNight: 550000, capacity: 2, bedType: 'King',      floorNumber: 1, size: 100 },
    ],
    [F['Wi-Fi'], F['Restaurant'], F['Parking'], F['Bar']],
    'volcanoView',
    'Volcano View Lodge',
  );

  // ── 6. Musanze Gorilla Guesthouse (3★, Musanze) ──────────────────────────────
  const h6 = await upsertHotel(
    {
      description: 'A welcoming guesthouse close to Volcanoes National Park, offering simple but comfortable rooms, hearty home-cooked meals and guided trekking arrangements. Sample demonstration property.',
      address: 'Ruhengeri Town Centre, Musanze',
      city: 'Musanze',
      starRating: 3,
      phone: '[Sample] +250 788 300 100',
      email: 'sample@gorillaguest.demo',
    },
    HOTEL_IMAGES.musanzeGuesthouse,
    [
      { roomNumber: '01', category: 'Standard Room', description: 'Simple, clean room with garden view and en-suite bathroom.',    pricePerNight: 35000, capacity: 2, bedType: 'Double', floorNumber: 1, size: 20 },
      { roomNumber: '02', category: 'Deluxe Room',   description: 'Superior room with private terrace and mountain views.',        pricePerNight: 55000, capacity: 2, bedType: 'Queen', floorNumber: 1, size: 28 },
      { roomNumber: '03', category: 'Family Room',   description: 'Family suite with two bedrooms and shared lounge.',            pricePerNight: 85000, capacity: 4, bedType: 'Mixed', floorNumber: 2, size: 50 },
    ],
    [F['Wi-Fi'], F['Restaurant'], F['Parking']],
    'musanzeGuesthouse',
    'Musanze Gorilla Guesthouse',
  );

  // ── 7. Lake Kivu Resort (5★, Rubavu) ────────────────────────────────────────
  const h7 = await upsertHotel(
    {
      description: 'A five-star resort on the shores of Lake Kivu where the infinity pool merges with the sparkling lake. Superb dining, water sports and a full-service spa. Sample demonstration property.',
      address: 'Gisenyi Beach, Lake Kivu',
      city: 'Rubavu',
      starRating: 5,
      phone: '[Sample] +250 788 304 304',
      email: 'sample@lakekiresort.demo',
    },
    HOTEL_IMAGES.lakeKivuResort,
    [
      { roomNumber: '101', category: 'Standard Room',      description: 'Garden-view room with lake access and local artwork.',                               pricePerNight: 80000,  capacity: 2, bedType: 'Queen',  floorNumber: 1, size: 32 },
      { roomNumber: '201', category: 'Deluxe Room',        description: 'Partial lake-view room with balcony and artisan toiletries.',                        pricePerNight: 125000, capacity: 2, bedType: 'King',   floorNumber: 2, size: 45 },
      { roomNumber: '301', category: 'Executive Room',     description: 'Full lake panorama with private balcony, minibar and lounge access.',                pricePerNight: 180000, capacity: 2, bedType: 'King',   floorNumber: 3, size: 55 },
      { roomNumber: '401', category: 'Family Room',        description: 'Two-bedroom lake-view suite with living area and bunk beds for children.',           pricePerNight: 250000, capacity: 5, bedType: 'Mixed',  floorNumber: 4, size: 75 },
      { roomNumber: '501', category: 'Presidential Suite', description: 'Over-water terrace suite with private jacuzzi, dining room and butler.',             pricePerNight: 500000, capacity: 4, bedType: 'King',   floorNumber: 5, size: 160 },
    ],
    [F['Wi-Fi'], F['Swimming Pool'], F['Restaurant'], F['Parking'], F['Gym'], F['Air Conditioning'], F['Bar'], F['Spa']],
    'lakeKivuResort',
    'Lake Kivu Resort',
  );

  // ── 8. Gisenyi Beach Hotel (3★, Rubavu) ─────────────────────────────────────
  const h8 = await upsertHotel(
    {
      description: 'A relaxed mid-range hotel directly on the Lake Kivu shoreline. Ideal for families and travellers who want lake access without five-star prices. Sample demonstration property.',
      address: 'Rubavu Beach Road, Gisenyi',
      city: 'Rubavu',
      starRating: 3,
      phone: '[Sample] +250 788 200 300',
      email: 'sample@gisenyibeach.demo',
    },
    HOTEL_IMAGES.gisenyiBeach,
    [
      { roomNumber: '101', category: 'Standard Room', description: 'Lake-facing room with ceiling fan, en-suite shower and mosquito net.',   pricePerNight: 32000, capacity: 2, bedType: 'Double', floorNumber: 1, size: 22 },
      { roomNumber: '201', category: 'Deluxe Room',   description: 'Upgraded room with AC, private balcony and partial lake view.',         pricePerNight: 52000, capacity: 2, bedType: 'Queen', floorNumber: 2, size: 30 },
      { roomNumber: '301', category: 'Family Room',   description: 'Ground-floor family bungalow with direct garden and lake access.',      pricePerNight: 78000, capacity: 4, bedType: 'Mixed', floorNumber: 1, size: 45 },
    ],
    [F['Wi-Fi'], F['Swimming Pool'], F['Restaurant'], F['Parking'], F['Bar']],
    'gisenyiBeach',
    'Gisenyi Beach Hotel',
  );

  // ── 9. Huye Mountain Hotel (3★, Huye) ───────────────────────────────────────
  const h9 = await upsertHotel(
    {
      description: 'A reliable mid-range hotel in the university city of Huye, with comfortable rooms, conference facilities and easy access to the National Museum of Rwanda. Sample demonstration property.',
      address: 'Avenue de la République, Huye',
      city: 'Huye',
      starRating: 3,
      phone: '[Sample] +250 788 530 000',
      email: 'sample@huyemountain.demo',
    },
    HOTEL_IMAGES.huyeMountain,
    [
      { roomNumber: '101', category: 'Standard Room', description: 'Comfortable room with mountain views, private bathroom and work desk.',           pricePerNight: 30000, capacity: 2, bedType: 'Double',      floorNumber: 1, size: 22 },
      { roomNumber: '201', category: 'Deluxe Room',   description: 'Upgraded room with king bed, improved amenities and garden view.',               pricePerNight: 48000, capacity: 2, bedType: 'King',         floorNumber: 2, size: 32 },
      { roomNumber: '301', category: 'Family Room',   description: 'Family room with two double beds, sitting area and ample storage.',             pricePerNight: 72000, capacity: 4, bedType: 'Two Doubles',   floorNumber: 3, size: 48 },
      { roomNumber: '401', category: 'Executive Room',description: 'Executive room with premium linens, breakfast included and business amenities.',pricePerNight: 65000, capacity: 2, bedType: 'King',         floorNumber: 4, size: 38 },
    ],
    [F['Wi-Fi'], F['Restaurant'], F['Parking'], F['Air Conditioning'], F['Conference Room']],
    'huyeMountain',
    'Huye Mountain Hotel',
  );

  // ── 10. Nyungwe Forest Lodge (5★, Huye) ─────────────────────────────────────
  const h10 = await upsertHotel(
    {
      description: 'Set among rolling tea plantations on the edge of Nyungwe Forest, this luxury lodge offers chimpanzee trekking, canopy walks and a world-class spa. Sample demonstration property.',
      address: 'Nyungwe Forest Edge, Kitabi',
      city: 'Huye',
      starRating: 5,
      phone: '[Sample] +250 788 750 000',
      email: 'sample@nyungweforest.demo',
    },
    HOTEL_IMAGES.nyungweForest,
    [
      { roomNumber: 'V01', category: 'Deluxe Room',        description: 'Forest villa with private deck, rainforest views and artisan furnishings.',           pricePerNight: 260000, capacity: 2, bedType: 'King',     floorNumber: 1, size: 60 },
      { roomNumber: 'V02', category: 'Executive Room',     description: 'Premium villa with plunge pool, indoor-outdoor bathroom and forest terrace.',         pricePerNight: 380000, capacity: 2, bedType: 'King',     floorNumber: 1, size: 80 },
      { roomNumber: 'V03', category: 'Family Room',        description: 'Two-bedroom villa with tea-estate views and dedicated butler.',                       pricePerNight: 520000, capacity: 4, bedType: 'Two Kings', floorNumber: 1, size: 120 },
      { roomNumber: 'V04', category: 'Presidential Suite', description: 'Private estate with infinity pool, dining pavilion and exclusive chimpanzee trek.',   pricePerNight: 850000, capacity: 6, bedType: 'King',     floorNumber: 1, size: 200 },
    ],
    [F['Wi-Fi'], F['Swimming Pool'], F['Restaurant'], F['Parking'], F['Spa'], F['Bar'], F['Gym']],
    'nyungweForest',
    'Nyungwe Forest Lodge',
  );

  // ── 11. Akagera Safari Lodge (4★, Nyagatare) ────────────────────────────────
  const h11 = await upsertHotel(
    {
      description: 'Your gateway to Akagera National Park — Rwanda\'s Big Five wilderness. Eco-designed safari tents and villas sit within the savannah for guided game drives and authentic bush dining. Sample demonstration property.',
      address: 'Near Akagera National Park, Nyagatare',
      city: 'Nyagatare',
      starRating: 4,
      phone: '[Sample] +250 788 650 000',
      email: 'sample@akagerasafari.demo',
    },
    HOTEL_IMAGES.akageraSafari,
    [
      { roomNumber: 'T01', category: 'Standard Room',      description: 'Canvas safari tent with king bed, en-suite shower and savannah-view deck.',     pricePerNight: 100000, capacity: 2, bedType: 'Queen', floorNumber: 1, size: 35 },
      { roomNumber: 'T02', category: 'Deluxe Room',        description: 'Premium tent with elevated deck, freestanding bath and game-drive priority.',   pricePerNight: 165000, capacity: 2, bedType: 'King',  floorNumber: 1, size: 48 },
      { roomNumber: 'T03', category: 'Family Room',        description: 'Two-room family tent with separate children\'s area and shared veranda.',       pricePerNight: 220000, capacity: 4, bedType: 'Mixed', floorNumber: 1, size: 65 },
      { roomNumber: 'V01', category: 'Presidential Suite', description: 'Private bush villa with plunge pool, butler service and open-air dining.',      pricePerNight: 420000, capacity: 4, bedType: 'King',  floorNumber: 1, size: 110 },
    ],
    [F['Wi-Fi'], F['Restaurant'], F['Parking'], F['Bar']],
    'akageraSafari',
    'Akagera Safari Lodge',
  );

  const sampleReviews = [
    { reviewerName: 'Amina K.', rating: 5, comment: 'A comfortable stay with welcoming service and a lovely setting.' },
    { reviewerName: 'Jean-Paul M.', rating: 4, comment: 'Enjoyed the room, convenient location and thoughtful amenities.' },
  ];
  for (const hotel of [h1, h2, h3, h4, h5, h6, h7, h8, h9, h10, h11]) {
    for (const review of sampleReviews) {
      await prisma.review.upsert({
        where: {
          hotelId_reviewerName: { hotelId: hotel.id, reviewerName: review.reviewerName },
        },
        update: { rating: review.rating, comment: review.comment, isSample: true },
        create: { ...review, isSample: true, hotelId: hotel.id },
      });
    }
  }

  console.log('\n✅ All hotels and sample reviews seeded\n');

  // ─── 4. Sample bookings (only create if none exist for the user) ─────────────
  console.log('📅 Seeding sample bookings...\n');

  const aliceBookings = await prisma.booking.count({ where: { userId: alice.id } });
  if (aliceBookings === 0) {
    // Find a Deluxe Room at Grand Kigali
    const h1Deluxe = await prisma.room.findFirst({ where: { hotelId: h1.id, category: 'Deluxe Room' } });
    if (h1Deluxe) {
      const nights = 5;
      const price  = parseFloat(h1Deluxe.pricePerNight) * nights;
      const bk1    = await prisma.booking.create({
        data: {
          reference: generateRef(),
          checkIn:   new Date('2026-02-10'),
          checkOut:  new Date('2026-02-15'),
          guests: 2, totalNights: nights, totalPrice: price,
          status: 'CONFIRMED',
          guestName: 'Alice Uwimana', guestEmail: 'alice@example.com', guestPhone: '+250788000002',
          userId: alice.id, roomId: h1Deluxe.id,
          specialRequests: 'High floor, city view preferred',
        },
      });
      await prisma.payment.create({
        data: { amount: price, currency: 'RWF', method: 'SIMULATED', status: 'PAID',
                transactionId: 'SIM-' + Date.now(), paidAt: new Date(),
                notes: 'Simulated payment — seed data', bookingId: bk1.id },
      });
      console.log('  ✅ Created booking for Alice (Grand Kigali, Deluxe Room)');
    }
  } else {
    console.log('  ⏭  Skipped Alice bookings (already exist)');
  }

  const bobBookings = await prisma.booking.count({ where: { userId: bob.id } });
  if (bobBookings === 0) {
    // Find a Standard Room at Lake Kivu Resort
    const h7Standard = await prisma.room.findFirst({ where: { hotelId: h7.id, category: 'Standard Room' } });
    if (h7Standard) {
      const nights = 3;
      const price  = parseFloat(h7Standard.pricePerNight) * nights;
      const bk2    = await prisma.booking.create({
        data: {
          reference: generateRef(),
          checkIn:   new Date('2026-03-01'),
          checkOut:  new Date('2026-03-04'),
          guests: 2, totalNights: nights, totalPrice: price,
          status: 'PENDING',
          guestName: 'Bob Nkurunziza', guestEmail: 'bob@example.com', guestPhone: '+250788000003',
          userId: bob.id, roomId: h7Standard.id,
        },
      });
      await prisma.payment.create({
        data: { amount: price, currency: 'RWF', method: 'MTN_MOBILE_MONEY', status: 'UNPAID',
                notes: 'Awaiting MTN MoMo confirmation', bookingId: bk2.id },
      });
      console.log('  ✅ Created booking for Bob (Lake Kivu Resort, Standard Room)');
    }
  } else {
    console.log('  ⏭  Skipped Bob bookings (already exist)');
  }

  const claireBookings = await prisma.booking.count({ where: { userId: claire.id } });
  if (claireBookings === 0) {
    const h5Deluxe = await prisma.room.findFirst({ where: { hotelId: h5.id, category: 'Deluxe Room' } });
    if (h5Deluxe) {
      const nights = 2;
      const price  = parseFloat(h5Deluxe.pricePerNight) * nights;
      const bk3    = await prisma.booking.create({
        data: {
          reference: generateRef(),
          checkIn:   new Date('2026-04-15'),
          checkOut:  new Date('2026-04-17'),
          guests: 2, totalNights: nights, totalPrice: price,
          status: 'CONFIRMED',
          guestName: 'Claire Mukamana', guestEmail: 'claire@example.com', guestPhone: '+250788000004',
          userId: claire.id, roomId: h5Deluxe.id,
          specialRequests: 'Gorilla trekking permit assistance requested',
        },
      });
      await prisma.payment.create({
        data: { amount: price, currency: 'RWF', method: 'CARD', status: 'PAID',
                transactionId: 'SIM-CARD-' + (Date.now() + 1), paidAt: new Date(),
                notes: 'Simulated card payment — seed data', bookingId: bk3.id },
      });
      console.log('  ✅ Created booking for Claire (Volcano View Lodge, Deluxe Room)');
    }
  } else {
    console.log('  ⏭  Skipped Claire bookings (already exist)');
  }

  // ─── Summary ─────────────────────────────────────────────────────────────────
  const [hotelCount, roomCount, bookingCount] = await Promise.all([
    prisma.hotel.count(),
    prisma.room.count(),
    prisma.booking.count(),
  ]);

  console.log('\n══════════════════════════════════════════════════════');
  console.log('  🎉  Seed complete!');
  console.log('══════════════════════════════════════════════════════');
  console.log(`  Hotels   : ${hotelCount}`);
  console.log(`  Rooms    : ${roomCount}`);
  console.log(`  Bookings : ${bookingCount}`);
  console.log('══════════════════════════════════════════════════════');
  console.log('  NOTE: All hotel listings are fictional sample data');
  console.log('  for local development only. Photos from Unsplash.');
  console.log('══════════════════════════════════════════════════════\n');
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('❌ Seed failed:', e.message);
    await prisma.$disconnect();
    process.exit(1);
  });
