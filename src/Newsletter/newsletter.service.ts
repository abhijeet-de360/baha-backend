import NewsletterModel from "./newsletter.model";

export const createNewsletterService = async (email: string) => {
  const existing = await NewsletterModel.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return existing;
  }

  const newsletter = await NewsletterModel.create({ email });
  return newsletter;
};

export const getNewsletterListService = async () => {
  const list = await NewsletterModel.find().sort({ createdAt: -1 });
  return list;
};
