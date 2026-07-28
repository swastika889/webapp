import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAuditorium {
  name: string;
  rows: number;
  seatsPerRow: number;
  showtimes: string[];
}

export interface IMovie extends Document {
  title: string;
  genre: string[];
  description: string;
  releaseYear: number;
  durationMinutes: number;
  rating: number;
  language: string;
  poster: string;
  trailerUrl: string;
  cast: string[];
  director: string;
  status: 'now_showing' | 'coming_soon';
  auditoriums: IAuditorium[];
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

const AuditoriumSchema = new Schema<IAuditorium>(
  {
    name: { type: String, required: true, trim: true },
    rows: { type: Number, default: 7 },
    seatsPerRow: { type: Number, default: 8 },
    showtimes: { type: [String], default: [] },
  },
  { _id: false }
);

const MovieSchema = new Schema<IMovie>(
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

export default (mongoose.models.Movie as Model<IMovie>) ||
  mongoose.model<IMovie>('Movie', MovieSchema);
