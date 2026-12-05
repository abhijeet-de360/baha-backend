import mongoose, { Document, Schema, Types } from "mongoose";

export interface IHomePageBuilder extends Document {
  section1: {
    titleLine1: string;
    titleLine2: string;
    products: Types.ObjectId[];
  };
  section2: {
    titleLine1: string;
    titleLine2: string;
    categories: Types.ObjectId[];
    subCategories: Types.ObjectId[];
  };
  section3: {
    titleLine1: string;
    titleLine2: string;
    categories: Types.ObjectId[];
    subCategories: Types.ObjectId[];
  };
}

const homePageBuilderSchema = new Schema<IHomePageBuilder>(
  {
    section1: {
      titleLine1: { type: String, default: "Arrivals for", trim: true },
      titleLine2: { type: String, default: "New Born Baby's", trim: true },
      products: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    },
    section2: {
      titleLine1: { type: String, default: "Cord Sets", trim: true },
      titleLine2: { type: String, default: "Collections", trim: true },
      categories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
      subCategories: [{ type: Schema.Types.ObjectId, ref: "SubCategory" }],
    },
    section3: {
      titleLine1: { type: String, default: "Summer", trim: true },
      titleLine2: { type: String, default: "Collection's", trim: true },
      categories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
      subCategories: [{ type: Schema.Types.ObjectId, ref: "SubCategory" }],
    },
  },
  {
    timestamps: true,
  }
);

const HomePageBuilderModel = mongoose.model<IHomePageBuilder>(
  "HomePageBuilder",
  homePageBuilderSchema
);

export default HomePageBuilderModel;
