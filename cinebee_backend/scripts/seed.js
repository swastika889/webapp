const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cinebee';

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    avatar: { type: String, default: null },
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const AuditoriumSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rows: { type: Number, default: 7 },
    seatsPerRow: { type: Number, default: 8 },
    showtimes: { type: [String], default: [] },
  },
  { _id: false }
);

const MovieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    genre: { type: [String], default: [] },
    description: { type: String, required: true },
    releaseYear: { type: Number, required: true },
    durationMinutes: { type: Number, required: true },
    rating: { type: Number, min: 0, max: 10, default: 0 },
    language: { type: String, default: 'English' },
    poster: { type: String, default: '' },
    trailerUrl: { type: String, default: '' },
    cast: { type: [String], default: [] },
    director: { type: String, default: '' },
    status: { type: String, enum: ['now_showing', 'coming_soon'], default: 'now_showing' },
    auditoriums: { type: [AuditoriumSchema], default: [] },
    price: { type: Number, default: 250 },
  },
  { timestamps: true }
);

const BookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    audi: { type: String, required: true },
    date: { type: String, required: true },
    showtime: { type: String, required: true },
    seats: { type: [String], required: true },
    totalPrice: { type: Number, required: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Movie = mongoose.models.Movie || mongoose.model('Movie', MovieSchema);
const Booking = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);

const users = [
  {
    fullName: 'Binisha Adhikari',
    email: 'binishaadhikari24@gmail.com',
    username: 'binisha',
    password: 'Password123!',
    isAdmin: true,
  },
  {
    fullName: 'CineBee Admin',
    email: 'admin@cinebee.com',
    username: 'admin',
    password: 'Admin123!',
    isAdmin: true,
  },
  {
    fullName: 'Demo Bee',
    email: 'demo@cinebee.com',
    username: 'demobee',
    password: 'Password123!',
    isAdmin: false,
  },
];

const movies = [
  {
    title: 'Inception',
    genre: ['Sci-Fi', 'Thriller'],
    description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.',
    releaseYear: 2010,
    durationMinutes: 148,
    rating: 8.8,
    language: 'English',
    poster: '/posters/inception.svg',
    trailerUrl: '',
    cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page'],
    director: 'Christopher Nolan',
    status: 'now_showing',
    auditoriums: [
      { name: 'Audi 1', rows: 7, seatsPerRow: 8, showtimes: ['10:30 AM', '2:00 PM'] },
      { name: 'Audi 2', rows: 7, seatsPerRow: 8, showtimes: ['6:15 PM', '9:45 PM'] },
    ],
    price: 350,
  },
  {
    title: 'The Dark Knight',
    genre: ['Action', 'Crime'],
    description: 'When the menace known as the Joker wreaks havoc on Gotham, Batman must accept one of the greatest psychological tests of his ability to fight injustice.',
    releaseYear: 2008,
    durationMinutes: 152,
    rating: 9.0,
    language: 'English',
    poster: '/posters/the-dark-knight.svg',
    trailerUrl: '',
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'],
    director: 'Christopher Nolan',
    status: 'now_showing',
    auditoriums: [
      { name: 'Audi 1', rows: 7, seatsPerRow: 8, showtimes: ['11:00 AM', '3:30 PM'] },
      { name: 'Audi 3', rows: 6, seatsPerRow: 8, showtimes: ['7:00 PM'] },
    ],
    price: 340,
  },
  {
    title: 'Interstellar',
    genre: ['Sci-Fi', 'Drama'],
    description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    releaseYear: 2014,
    durationMinutes: 169,
    rating: 8.7,
    language: 'English',
    poster: '/posters/interstellar.svg',
    trailerUrl: '',
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
    director: 'Christopher Nolan',
    status: 'now_showing',
    auditoriums: [
      { name: 'Audi 2', rows: 7, seatsPerRow: 8, showtimes: ['12:15 PM', '4:45 PM'] },
      { name: 'Audi 3', rows: 6, seatsPerRow: 8, showtimes: ['8:30 PM', '11:00 PM'] },
    ],
    price: 360,
  },
  {
    title: 'Oppenheimer',
    genre: ['Biography', 'Drama'],
    description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
    releaseYear: 2023,
    durationMinutes: 180,
    rating: 8.4,
    language: 'English',
    poster: '/posters/oppenheimer.svg',
    trailerUrl: '',
    cast: ['Cillian Murphy', 'Emily Blunt', 'Robert Downey Jr.'],
    director: 'Christopher Nolan',
    status: 'coming_soon',
    auditoriums: [],
    price: 320,
  },
  {
    title: 'Dangal',
    genre: ['Sport', 'Drama'],
    description: 'Former wrestler Mahavir Singh Phogat trains his daughters to become world-class wrestlers against all odds.',
    releaseYear: 2016,
    durationMinutes: 161,
    rating: 8.4,
    language: 'Hindi',
    poster: '/posters/dangal.svg',
    trailerUrl: '',
    cast: ['Aamir Khan', 'Fatima Sana Shaikh', 'Sanya Malhotra'],
    director: 'Nitesh Tiwari',
    status: 'now_showing',
    auditoriums: [
      { name: 'Audi 1', rows: 7, seatsPerRow: 8, showtimes: ['10:00 AM', '2:30 PM'] },
      { name: 'Audi 2', rows: 7, seatsPerRow: 8, showtimes: ['6:30 PM', '9:30 PM'] },
    ],
    price: 300,
  },
  {
    title: '3 Idiots',
    genre: ['Comedy', 'Drama'],
    description: 'Two friends search for their long lost companion, reminiscing about their college days and the trouble they used to get into.',
    releaseYear: 2009,
    durationMinutes: 170,
    rating: 8.4,
    language: 'Hindi',
    poster: '/posters/3-idiots.svg',
    trailerUrl: '',
    cast: ['Aamir Khan', 'R. Madhavan', 'Sharman Joshi'],
    director: 'Rajkumar Hirani',
    status: 'now_showing',
    auditoriums: [
      { name: 'Audi 2', rows: 7, seatsPerRow: 8, showtimes: ['11:30 AM', '3:00 PM'] },
      { name: 'Audi 3', rows: 6, seatsPerRow: 8, showtimes: ['7:15 PM'] },
    ],
    price: 280,
  },
  {
    title: 'Gully Boy',
    genre: ['Music', 'Drama'],
    description: 'A street rapper from the slums of Mumbai chases his dream of becoming a hip-hop artist, drawing from his own life for inspiration.',
    releaseYear: 2019,
    durationMinutes: 154,
    rating: 8.0,
    language: 'Hindi',
    poster: '/posters/gully-boy.svg',
    trailerUrl: '',
    cast: ['Ranveer Singh', 'Alia Bhatt', 'Siddhant Chaturvedi'],
    director: 'Zoya Akhtar',
    status: 'now_showing',
    auditoriums: [
      { name: 'Audi 1', rows: 7, seatsPerRow: 8, showtimes: ['1:00 PM', '5:15 PM'] },
    ],
    price: 260,
  },
  {
    title: 'Pathaan',
    genre: ['Action', 'Thriller'],
    description: 'An Indian spy must stop a mercenary group threatening his country, teaming up with a former enemy along the way.',
    releaseYear: 2023,
    durationMinutes: 146,
    rating: 7.0,
    language: 'Hindi',
    poster: '/posters/pathaan.svg',
    trailerUrl: '',
    cast: ['Shah Rukh Khan', 'Deepika Padukone', 'John Abraham'],
    director: 'Siddharth Anand',
    status: 'coming_soon',
    auditoriums: [],
    price: 310,
  },
  {
    title: 'Kabaddi',
    genre: ['Comedy', 'Romance'],
    description: 'A light-hearted village romance built around the traditional sport of Kabaddi, blending humor with heartfelt drama.',
    releaseYear: 2014,
    durationMinutes: 138,
    rating: 6.9,
    language: 'Nepali',
    poster: '/posters/kabaddi.svg',
    trailerUrl: '',
    cast: ['Dayahang Rai', 'Miruna Magar', 'Bijay Baral'],
    director: 'Rajan Kirant',
    status: 'now_showing',
    auditoriums: [
      { name: 'Audi 2', rows: 7, seatsPerRow: 8, showtimes: ['10:15 AM', '1:30 PM'] },
      { name: 'Audi 3', rows: 6, seatsPerRow: 8, showtimes: ['5:00 PM'] },
    ],
    price: 220,
  },
  {
    title: 'Loot',
    genre: ['Crime', 'Thriller'],
    description: 'A group of small-time crooks plan an ambitious bank robbery, only for things to spiral wildly out of control.',
    releaseYear: 2012,
    durationMinutes: 135,
    rating: 7.4,
    language: 'Nepali',
    poster: '/posters/loot.svg',
    trailerUrl: '',
    cast: ['Dayahang Rai', 'Sushil Sitaula', 'Namrata Shrestha'],
    director: 'Nischal Basnet',
    status: 'now_showing',
    auditoriums: [
      { name: 'Audi 1', rows: 7, seatsPerRow: 8, showtimes: ['9:30 PM', '11:45 PM'] },
    ],
    price: 230,
  },
  {
    title: 'Chhakka Panja',
    genre: ['Comedy', 'Family'],
    description: 'A dysfunctional family reunites in their home village, leading to a chain of comic misunderstandings.',
    releaseYear: 2016,
    durationMinutes: 141,
    rating: 6.8,
    language: 'Nepali',
    poster: '/posters/chhakka-panja.svg',
    trailerUrl: '',
    cast: ['Deepak Raj Giri', 'Priyanka Karki', 'Jeetu Nepal'],
    director: 'Deepa Shree Niraula',
    status: 'now_showing',
    auditoriums: [
      { name: 'Audi 2', rows: 7, seatsPerRow: 8, showtimes: ['12:00 PM', '4:00 PM'] },
      { name: 'Audi 3', rows: 6, seatsPerRow: 8, showtimes: ['8:00 PM'] },
    ],
    price: 210,
  },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log(`Connected to ${MONGODB_URI}`);

  await Movie.deleteMany({});
  const insertedMovies = await Movie.insertMany(movies);
  console.log(`Inserted ${insertedMovies.length} movies`);

  const userDocs = {};
  for (const u of users) {
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      if (existing.isAdmin !== u.isAdmin) {
        existing.isAdmin = u.isAdmin;
        await existing.save();
      }
      userDocs[u.email] = existing;
      console.log(`User already exists: ${u.email} (isAdmin: ${existing.isAdmin})`);
      continue;
    }
    const hashedPassword = await bcrypt.hash(u.password, 10);
    const created = await User.create({ ...u, password: hashedPassword });
    userDocs[u.email] = created;
    console.log(`Inserted user ${u.email} (password: ${u.password}, isAdmin: ${u.isAdmin})`);
  }

  await Booking.deleteMany({});
  const demoUser = userDocs['demo@cinebee.com'];
  const binisha = userDocs['binishaadhikari24@gmail.com'];
  const today = new Date().toISOString().slice(0, 10);
  const bookings = [
    {
      user: demoUser._id,
      movie: insertedMovies[0]._id,
      audi: 'Audi 1',
      date: today,
      showtime: '10:30 AM',
      seats: ['A1', 'A2'],
      totalPrice: insertedMovies[0].price * 2,
      status: 'confirmed',
    },
    {
      user: demoUser._id,
      movie: insertedMovies[2]._id,
      audi: 'Audi 2',
      date: today,
      showtime: '4:45 PM',
      seats: ['C4'],
      totalPrice: insertedMovies[2].price,
      status: 'confirmed',
    },
    {
      user: binisha._id,
      movie: insertedMovies[4]._id,
      audi: 'Audi 3',
      date: today,
      showtime: '5:30 PM',
      seats: ['B5', 'B6', 'B7'],
      totalPrice: insertedMovies[4].price * 3,
      status: 'confirmed',
    },
    {
      user: binisha._id,
      movie: insertedMovies[1]._id,
      audi: 'Audi 1',
      date: today,
      showtime: '11:00 AM',
      seats: ['D2'],
      totalPrice: insertedMovies[1].price,
      status: 'cancelled',
    },
  ];
  const insertedBookings = await Booking.insertMany(bookings);
  console.log(`Inserted ${insertedBookings.length} bookings`);

  await mongoose.disconnect();
  console.log('Seed complete.');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
