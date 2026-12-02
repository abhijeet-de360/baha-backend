import { SubCategory, ISubCategory } from "./subCategory.model";
import { slugify } from "../utils/helper";
import { Category } from "../Category/category.model";
import { deletefromBunny, uploadToBunny } from "../utils/bunnyUploader";

// Create sub category service function
export const createSubCategoryService = async (
  data: Partial<ISubCategory>,
  file?: Express.Multer.File,
) => {
  const { name, slug, category, priority } = data;

  // auto generated slug from name if not provided
  const resolvedSlug = slug || slugify(name!);

  // Check if category is valid
  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    throw new Error("Category not found");
  }

  let imageUrl = "";
  let imageFileId = "";

  if (file) {
    const uploadResponse = await uploadToBunny(
      file.path,
      file.originalname,
      "subcategories",
    );
    if (!uploadResponse) {
      throw new Error("SubCategory image upload failed");
    }
    imageUrl = uploadResponse.url;
    imageFileId = uploadResponse.fileName;
  }

  const subCategory = new SubCategory({
    name,
    slug: resolvedSlug,
    category,
    priority: priority ?? 0,
    ...(imageUrl ? { image: imageUrl, imageFileId } : {}),
  });

  const subCategoryResult = await (await subCategory.save()).populate("category", "name");

  return subCategoryResult;
};

// Update sub category service function
export const updateSubCategoryService = async (
  id: string,
  data: Partial<ISubCategory>,
  file?: Express.Multer.File,
) => {
  const subCategory = await SubCategory.findById(id);
  if (!subCategory) {
    throw new Error("Sub category not found");
  }

  const { name, slug, category, status, priority } = data;

  if (file) {
    const uploadResponse = await uploadToBunny(
      file.path,
      file.originalname,
      "subcategories",
    );
    if (!uploadResponse) {
      throw new Error("SubCategory image upload failed");
    }
    if (subCategory.imageFileId) {
      await deletefromBunny(subCategory.imageFileId, "subcategories").catch(() => {});
    }
    subCategory.image = uploadResponse.url;
    subCategory.imageFileId = uploadResponse.fileName;
  }

  const resolvedSlug = slug || slugify(name || subCategory.name);

  if (resolvedSlug !== subCategory.slug) {
    const slugExists = await SubCategory.exists({ slug: resolvedSlug });
    if (slugExists) {
      throw new Error("Slug already exists");
    }
  }

  if (category) {
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      throw new Error("Category not found");
    }
  }

  subCategory.name = name || subCategory.name;
  subCategory.slug = resolvedSlug;
  subCategory.category = category || subCategory.category;
  subCategory.status = status || subCategory.status;
  if (priority !== undefined) subCategory.priority = priority;

  const subCategoryResult = await (await subCategory.save()).populate("category", "name");

  return subCategoryResult;
};

// Get all sub categories service function
export const getAllSubCategoriesService = async (
  keyword: string,
  limit: number,
  offset: number,
  status: string,
  categoryId?: string,
) => {
  const query: Record<string, any> = {
    status: { $ne: "deleted" }
  };

  if (keyword?.trim()) {
    query.$or = [
      { name: { $regex: keyword.trim(), $options: "i" } },
      { slug: { $regex: keyword.trim(), $options: "i" } },
    ];
  }

  if (status && status !== "all") {
    query.status = status;
  }

  if (categoryId && categoryId !== "all") {
    query.category = categoryId;
  }

  const result = await SubCategory.find(query)
    .sort({ createdAt: -1 })
    .skip(offset)
    .limit(limit)
    .populate("category", "name");

  const total = await SubCategory.countDocuments(query);

  return {
    result,
    total,
  };
};

// Delete sub category service function
export const deleteSubCategoryService = async (id: string) => {
  const deletedSubCategory = await SubCategory.findByIdAndUpdate(
    id,
    {
      status: "deleted",
    },
    { new: true },
  );

  if (!deletedSubCategory) {
    throw new Error("Sub category not found");
  }

  return deletedSubCategory;
};
