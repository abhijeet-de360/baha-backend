import mongoose, { Document, Schema, Types } from "mongoose";

export interface IReel extends Document {
  products: Types.ObjectId[];
  thumbnail: string;
  thumbnailFileId?: string;
  video: string;
  videoFileId?: string;
}

const reelSchema = new Schema<IReel>(
  {
    products: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    thumbnail: {
      type: String,
      required: true,
    },
    thumbnailFileId: {
      type: String,
      default: "",
    },
    video: {
      type: String,
      required: true,
    },
    videoFileId: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const ReelModel = mongoose.model<IReel>("Reel", reelSchema);

export default ReelModel;
