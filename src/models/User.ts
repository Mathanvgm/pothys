import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISavedAddress {
  id: string;
  label: 'Home' | 'Work' | 'Office' | 'Other';
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  createdAt?: string;
}

export interface IOrderItem {
  productId: string;
  title: string;
  price: string;
  image: string;
  quantity: number;
}

export interface IUserOrder {
  id: string;
  orderNumber: string;
  date: string;
  total: number;
  status: 'Confirmed' | 'Processing' | 'Dispatched' | 'Delivered' | 'Returned';
  trackingNumber?: string;
  courier?: string;
  items: IOrderItem[];
}

export interface IUserDocument extends Document {
  id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  dob?: string;
  marketingConsent: boolean;
  termsAccepted: boolean;
  memberSince: string;
  wishlist: string[];
  addresses: ISavedAddress[];
  orders: IUserOrder[];
  createdAt: Date;
  updatedAt: Date;
}

const SavedAddressSchema = new Schema<ISavedAddress>(
  {
    id: { type: String, required: true },
    label: { type: String, enum: ['Home', 'Work', 'Office', 'Other'], default: 'Home' },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String, default: '' },
    landmark: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { _id: false }
);

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: String, required: true },
    title: { type: String, required: true },
    price: { type: String, required: true },
    image: { type: String, default: '' },
    quantity: { type: Number, default: 1 },
  },
  { _id: false }
);

const UserOrderSchema = new Schema<IUserOrder>(
  {
    id: { type: String, required: true },
    orderNumber: { type: String, required: true },
    date: { type: String, required: true },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Returned'],
      default: 'Confirmed',
    },
    trackingNumber: { type: String, default: '' },
    courier: { type: String, default: 'BlueDart Air Express' },
    items: [OrderItemSchema],
  },
  { _id: false }
);

const UserSchema = new Schema<IUserDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    phone: { type: String, index: true, trim: true },
    passwordHash: { type: String },
    dob: { type: String, default: '' },
    marketingConsent: { type: Boolean, default: false },
    termsAccepted: { type: Boolean, default: true },
    memberSince: { type: String, default: '2026' },
    wishlist: [{ type: String }],
    addresses: [SavedAddressSchema],
    orders: [UserOrderSchema],
  },
  {
    timestamps: true,
    collection: 'customers',
  }
);

export const UserModel: Model<IUserDocument> =
  (mongoose.models && mongoose.models.User) ||
  mongoose.model<IUserDocument>('User', UserSchema);
