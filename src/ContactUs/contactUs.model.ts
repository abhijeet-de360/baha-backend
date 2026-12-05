import mongoose, { Document, Schema } from "mongoose";

export interface IContactUs extends Document {
  name: string;
  email: string;
  phone?: string;
  orderId?: string;
  subject: string;
  message: string;
}

const contactUsSchema = new Schema<IContactUs>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    orderId: {
      type: String,
      trim: true,
      default: "",
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const ContactUsModel = mongoose.model<IContactUs>("ContactUs", contactUsSchema);

export default ContactUsModel;
