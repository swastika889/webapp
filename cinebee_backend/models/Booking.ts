import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IBooking extends Document {
  user: Types.ObjectId;
  movie: Types.ObjectId;
  audi: string;
  date: string;
  showtime: string;
  seats: string[];
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  paymentStatus: 'unpaid' | 'pending' | 'paid' | 'failed';
  paymentMethod: 'khalti' | '';
  khaltiPidx: string | null;
  khaltiTransactionId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    movie: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
    audi: { type: String, required: true },
    date: { type: String, required: true },
    showtime: { type: String, required: true },
    seats: { type: [String], required: true },
    totalPrice: { type: Number, required: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    paymentStatus: { type: String, enum: ['unpaid', 'pending', 'paid', 'failed'], default: 'unpaid' },
    paymentMethod: { type: String, enum: ['khalti', ''], default: '' },
    khaltiPidx: { type: String, default: null },
    khaltiTransactionId: { type: String, default: null },
  },
  { timestamps: true }
);

export default (mongoose.models.Booking as Model<IBooking>) ||
  mongoose.model<IBooking>('Booking', BookingSchema);
