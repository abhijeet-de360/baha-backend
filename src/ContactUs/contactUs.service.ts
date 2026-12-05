import ContactUsModel, { IContactUs } from "./contactUs.model";

export const createContactUsService = async (data: Partial<IContactUs>) => {
  const contact = await ContactUsModel.create(data);
  return contact;
};

export const getContactUsListService = async () => {
  const list = await ContactUsModel.find().sort({ createdAt: -1 });
  return list;
};
