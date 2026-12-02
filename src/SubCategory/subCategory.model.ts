import mongoose, { Document, Schema, Types } from "mongoose";

export interface ISubCategory extends Document {
  slug: string;
  name: string;
  priority?: number;
  status: "active" | "inactive" | "deleted";
  category: Types.ObjectId;
  image?: string;
  imageFileId?: string;
}

const SubCategorySchema = new Schema<ISubCategory>(
  {
    slug: {
      type: String,
    },
    name: {
      type: String,
      required: true,
    },
    priority: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "deleted"],
      default: "active",
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    image: {
      type: String,
    },
    imageFileId: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

export const SubCategory = mongoose.model<ISubCategory>(
  "SubCategory",
  SubCategorySchema,
);
