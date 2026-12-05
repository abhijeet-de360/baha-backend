import mongoose, { Document, Schema } from "mongoose";

export interface INewsletter extends Document {
  email: string;
}

const newsletterSchema = new Schema<INewsletter>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

const NewsletterModel = mongoose.model<INewsletter>("Newsletter", newsletterSchema);

export default NewsletterModel;
