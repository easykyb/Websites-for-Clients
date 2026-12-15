import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const required = (label: string, max = 200) => z.string().trim().min(1, `${label} is required`).max(max);
const money = z
  .string()
  .trim()
  .regex(/^\d{1,3}(,?\d{3})*(\.\d{1,2})?$|^\d+(\.\d{1,2})?$/, "Enter a price like 1299 or 1299.50");
const optionalMoney = z.union([z.literal(""), money]);
const imageUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === "" || v.startsWith("/") || /^https:\/\//.test(v), "Must be an uploaded image or https URL");

export const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const enquirySchema = z
  .object({
    name: required("Name", 120),
    email: z.email("Enter a valid email").max(200),
    phone: text(40),
    preferredContact: z.enum(["email", "phone", "whatsapp"]),
    message: required("Message", 4000),
    productSlug: text(120),
    /** Honeypot: real people leave this empty */
    company: text(200),
  })
  .refine((v) => v.preferredContact === "email" || v.phone.length >= 6, {
    path: ["phone"],
    message: "Add a phone number so we can call or message you",
  });
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const productImageSchema = z.object({
  url: imageUrl.refine((v) => v !== "", "Image is required"),
  alt: text(200),
});

export const productSchema = z.object({
  name: required("Name", 160),
  slug: text(100),
  categoryId: required("Category", 50),
  price: money,
  compareAt: optionalMoney,
  shortDescription: text(300),
  description: text(5000),
  material: text(200),
  colour: text(100),
  dimensions: text(200),
  leadTime: text(120),
  featured: z.boolean(),
  published: z.boolean(),
  images: z.array(productImageSchema).max(20, "Up to 20 images per product"),
});
export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  name: required("Name", 80),
  slug: text(100),
  description: text(400),
  image: imageUrl,
  sortOrder: z.number().int().min(0).max(999),
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const faqSchema = z.object({
  question: required("Question", 300),
  answer: required("Answer", 3000),
  group: required("Group", 60),
  sortOrder: z.number().int().min(0).max(999),
});
export type FaqInput = z.infer<typeof faqSchema>;

export const galleryImageSchema = z.object({
  url: imageUrl.refine((v) => v !== "", "Image is required"),
  caption: text(200),
  room: text(60),
  sortOrder: z.number().int().min(0).max(999),
});
export type GalleryImageInput = z.infer<typeof galleryImageSchema>;

export const settingsSchema = z.object({
  storeName: required("Store name", 80),
  tagline: text(160),
  announcement: text(160),
  phone: text(40),
  whatsapp: text(40),
  email: z.union([z.literal(""), z.email("Enter a valid email")]),
  address: text(300),
  hours: text(600),
  mapQuery: text(300),
  heroTitle: text(120),
  heroSubtitle: text(300),
  heroImage: imageUrl,
  heroCtaLabel: text(40),
  aboutTitle: text(120),
  aboutBody: text(6000),
  aboutImage: imageUrl,
  deliveryInfo: text(4000),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

export const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(10, "Use at least 10 characters"),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "Passwords do not match" });
export type PasswordInput = z.infer<typeof passwordSchema>;
