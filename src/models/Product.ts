import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductDocument extends Document {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: 'active' | 'inactive' | 'hidden';
  image: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProductDocument>(
  {
    id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    sku: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, index: true },
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive', 'hidden'], default: 'active', index: true },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  {
    timestamps: true,
    collection: 'products',
  }
);

// Prevent mongoose model overwrite compilation error in Next.js development hot-reloading
export const ProductModel: Model<IProductDocument> =
  (mongoose.models && mongoose.models.Product) ||
  mongoose.model<IProductDocument>('Product', ProductSchema);
