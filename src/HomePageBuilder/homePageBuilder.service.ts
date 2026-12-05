import HomePageBuilderModel, { IHomePageBuilder } from "./homePageBuilder.model";
import { Product } from "../Product/product.model";

export const getHomePageBuilderService = async () => {
  let doc = await HomePageBuilderModel.findOne()
    .populate("section1.products", "name price images")
    .populate("section2.categories", "name slug")
    .populate("section2.subCategories", "name slug category")
    .populate("section3.categories", "name slug")
    .populate("section3.subCategories", "name slug category");

  if (!doc) {
    doc = await HomePageBuilderModel.create({});
  }

  return doc;
};

export const updateHomePageBuilderService = async (
  data: Partial<IHomePageBuilder>
) => {
  let doc = await HomePageBuilderModel.findOne();
  if (!doc) {
    doc = await HomePageBuilderModel.create(data);
  } else {
    doc = await HomePageBuilderModel.findByIdAndUpdate(
      doc._id,
      { $set: data },
      { new: true }
    );
  }
  return doc;
};

export const getUserHomePageBuilderService = async () => {
  const doc = await HomePageBuilderModel.findOne()
    .populate("section1.products")
    .populate("section2.categories", "name slug")
    .populate("section2.subCategories", "name slug category")
    .populate("section3.categories", "name slug")
    .populate("section3.subCategories", "name slug category")
    .lean();

  if (!doc) {
    return {
      section1: { titleLine1: "Arrivals for", titleLine2: "New Born Baby's", products: [] },
      section2: { titleLine1: "Cord Sets", titleLine2: "Collections", categories: [], subCategories: [], products: [] },
      section3: { titleLine1: "Summer", titleLine2: "Collection's", categories: [], subCategories: [], products: [] },
    };
  }

  const buildFilter = (cats: any[] = [], subs: any[] = []) => {
    const or: any[] = [];
    const catIds = cats.map((c: any) => c?._id || c).filter(Boolean);
    const subIds = subs.map((s: any) => s?._id || s).filter(Boolean);
    if (catIds.length > 0) or.push({ category: { $in: catIds } });
    if (subIds.length > 0) or.push({ subCategory: { $in: subIds } });
    return or.length > 0 ? { $or: or, status: "active" as const } : null;
  };

  const sec2Filter = buildFilter(doc.section2?.categories, doc.section2?.subCategories);
  const sec3Filter = buildFilter(doc.section3?.categories, doc.section3?.subCategories);

  const [sec2Products, sec3Products] = await Promise.all([
    sec2Filter ? Product.find(sec2Filter).limit(12).lean() : Promise.resolve([]),
    sec3Filter ? Product.find(sec3Filter).limit(12).lean() : Promise.resolve([]),
  ]);

  return {
    section1: doc.section1,
    section2: { ...doc.section2, products: sec2Products },
    section3: { ...doc.section3, products: sec3Products },
  };
};
