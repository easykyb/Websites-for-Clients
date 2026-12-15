import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const u = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

const IMG = {
  greenSofa: "1555041469-a586c61ea9bc",
  yellowChairRoom: "1586023492125-27b2c045efd7",
  whiteTufted: "1567538096630-e0c55bd6374c",
  greySofaRoom: "1493663284031-b7e3aefcae8e",
  brightLounge: "1524758631624-e2822e304c36",
  bedroomWarm: "1505693416388-ac5ce068fe85",
  bedroomBench: "1540518614846-7eded433c457",
  diningGreen: "1617806118233-18e1de247200",
  loftLounge: "1538688525198-9b88f6f53126",
  woodStool: "1503602642458-232111445657",
  blackChair: "1592078615290-033ee584e267",
  yellowChairOttoman: "1550226891-ef816aed4a98",
  blueSofaRoom: "1484101403633-562f891dc89a",
  whiteBedroom: "1595526114035-0d45ed16cfbf",
  plantLounge: "1600210492486-724fe5c67fb0",
  livingOrange: "1618220179428-22790b461013",
  roundTable: "1519710164239-da123dc03ef4",
  sideTable: "1532372320572-cda25653a26d",
  barStool: "1581539250439-c96689b516dd",
  orangeSofa: "1567016432779-094069958ea5",
  beigeLiving: "1631679706909-1844bbd07221",
  darkLiving: "1600121848594-d8644e57abab",
  wallShelves: "1594026112284-02bb6f3352fe",
  blueArmchair: "1611967164521-abae8fba4668",
  sideboard: "1556020685-ae41abfc9365",
  leatherSofa: "1540574163026-643ea20ade25",
  creamSofa: "1512212621149-107ffe572d2f",
  brightLiving: "1616486338812-3dadae4b4ace",
  plantBedroom: "1615874959474-d609969a20ed",
  bedOrangeThrow: "1616627561839-074385245ff6",
  greyDiningChair: "1598300042247-d088f8ab3a91",
  orangeSofaRoom: "1554995207-c18c203602cb",
  openLiving: "1522708323590-d24dbb6b0267",
  apartmentLiving: "1560448204-e02f11c3d0e2",
  moodyChair: "1549497538-303791108f95",
} as const;

type Seed = {
  name: string;
  cat: string;
  price: number;
  was?: number;
  imgs: (keyof typeof IMG)[];
  material: string;
  colour: string;
  dimensions: string;
  short: string;
  featured?: boolean;
};

const products: Seed[] = [
  { name: "Ashby 3-Seater Velvet Sofa", cat: "sofas", price: 1899, imgs: ["greenSofa", "greySofaRoom"], material: "Velvet", colour: "Forest green", dimensions: "W 210 × D 92 × H 82 cm", short: "Deep-seated velvet sofa with solid oak legs and feather-wrapped cushions.", featured: true },
  { name: "Marlo 2.5-Seater Sofa", cat: "sofas", price: 1549, imgs: ["orangeSofa", "orangeSofaRoom"], material: "Woven fabric", colour: "Burnt orange", dimensions: "W 185 × D 88 × H 80 cm", short: "A compact, mid-century shape that suits apartments and studies.", featured: true },
  { name: "Hudson Leather Sofa", cat: "sofas", price: 2799, was: 3199, imgs: ["leatherSofa", "openLiving"], material: "Leather", colour: "Tan", dimensions: "W 220 × D 95 × H 84 cm", short: "Full-grain leather that softens and deepens in colour with age.", featured: true },
  { name: "Coastal 3-Seater Sofa", cat: "sofas", price: 1699, imgs: ["creamSofa", "beigeLiving"], material: "Linen blend", colour: "Oat", dimensions: "W 205 × D 96 × H 78 cm", short: "Relaxed linen-blend sofa with removable, washable covers." },
  { name: "Bondi Modular Sofa", cat: "sofas", price: 1749, imgs: ["blueSofaRoom", "brightLiving"], material: "Performance fabric", colour: "Harbour blue", dimensions: "W 230 × D 98 × H 80 cm", short: "Stain-resistant modular sofa built for kids, pets and long weekends." },
  { name: "Wren Accent Chair", cat: "armchairs", price: 649, imgs: ["yellowChairRoom", "yellowChairOttoman"], material: "Bouclé", colour: "Mustard", dimensions: "W 72 × D 78 × H 86 cm", short: "A cheerful reading chair with a high back and tapered timber legs.", featured: true },
  { name: "Elodie Tufted Chair", cat: "armchairs", price: 549, imgs: ["whiteTufted"], material: "Cotton blend", colour: "Ivory", dimensions: "W 64 × D 66 × H 84 cm", short: "Button-tufted occasional chair for bedrooms and dressing areas." },
  { name: "Isla Lounge Armchair", cat: "armchairs", price: 799, imgs: ["blueArmchair"], material: "Chenille", colour: "Powder blue", dimensions: "W 86 × D 84 × H 80 cm", short: "Wide, low lounge chair with soft rounded arms." },
  { name: "Somerset Upholstered Bed", cat: "bedroom", price: 1399, imgs: ["bedroomWarm", "plantBedroom"], material: "Linen blend", colour: "Stone", dimensions: "Queen · W 168 × L 218 × H 120 cm", short: "Padded bedhead and slatted base, ready for any standard queen mattress.", featured: true },
  { name: "Kirra Timber Bed Frame", cat: "bedroom", price: 1199, imgs: ["bedOrangeThrow", "whiteBedroom"], material: "Solid oak", colour: "Natural oak", dimensions: "Queen · W 165 × L 212 × H 95 cm", short: "Clean-lined solid oak frame with a low profile." },
  { name: "Noosa King Bed", cat: "bedroom", price: 1599, imgs: ["bedroomBench"], material: "Bouclé", colour: "Cloud white", dimensions: "King · W 200 × L 220 × H 115 cm", short: "Generous king bed with a channel-stitched bedhead." },
  { name: "Lune Round Dining Table", cat: "dining", price: 699, imgs: ["roundTable"], material: "Ash timber", colour: "White wash", dimensions: "Ø 100 × H 75 cm", short: "Seats four comfortably, with a pedestal base for easy legroom.", featured: true },
  { name: "Ortega Dining Chair", cat: "dining", price: 229, imgs: ["greyDiningChair", "diningGreen"], material: "Fabric & oak", colour: "Dove grey", dimensions: "W 50 × D 55 × H 80 cm", short: "Upholstered seat and back on solid oak legs. Sold individually." },
  { name: "Arlo Moulded Chair", cat: "dining", price: 189, imgs: ["blackChair"], material: "Polypropylene & beech", colour: "Black", dimensions: "W 47 × D 53 × H 81 cm", short: "Wipe-clean moulded seat — easy for busy kitchens." },
  { name: "Fenwick Sideboard", cat: "storage", price: 1099, imgs: ["sideboard"], material: "American oak veneer", colour: "Light oak", dimensions: "W 180 × D 45 × H 75 cm", short: "Three soft-close doors and adjustable shelves behind a slatted front.", featured: true },
  { name: "Linear Wall Shelf Set", cat: "storage", price: 449, imgs: ["wallShelves"], material: "Engineered timber", colour: "White & oak", dimensions: "3 shelves · W 120 × D 22 cm", short: "Floating shelves with hidden brackets. Set of three." },
  { name: "Tasman Side Table", cat: "occasional", price: 329, imgs: ["sideTable"], material: "Recycled timber", colour: "Weathered oak", dimensions: "W 60 × D 40 × H 55 cm", short: "Open-shelf side table with a magazine nook." },
  { name: "Nord Bar Stool", cat: "occasional", price: 179, imgs: ["barStool"], material: "Polypropylene & beech", colour: "Black", dimensions: "Seat H 75 cm", short: "Counter-height stool with a beech footrest ring." },
  { name: "Birch Kitchen Stool", cat: "occasional", price: 129, was: 159, imgs: ["woodStool"], material: "Birch", colour: "Natural", dimensions: "Seat H 63 cm", short: "Lightweight solid birch stool that doubles as a plant stand." },
];

const categories = [
  { slug: "sofas", name: "Sofas", description: "Sink-in comfort for every living room.", image: u(IMG.greySofaRoom, 1200) },
  { slug: "armchairs", name: "Armchairs", description: "Reading nooks, statement pieces and lounge chairs.", image: u(IMG.yellowChairOttoman, 1200) },
  { slug: "bedroom", name: "Bedroom", description: "Beds and bedheads built for better sleep.", image: u(IMG.bedroomWarm, 1200) },
  { slug: "dining", name: "Dining", description: "Tables and chairs for long lunches.", image: u(IMG.diningGreen, 1200) },
  { slug: "storage", name: "Storage", description: "Sideboards and shelving that tidy without trying.", image: u(IMG.sideboard, 1200) },
  { slug: "occasional", name: "Occasional", description: "Side tables, stools and finishing touches.", image: u(IMG.sideTable, 1200) },
];

const gallery: { img: keyof typeof IMG; caption: string; room: string }[] = [
  { img: "livingOrange", caption: "Warm neutrals with a burnt-orange accent", room: "Living" },
  { img: "plantLounge", caption: "A plant-filled lounge in Paddington", room: "Living" },
  { img: "loftLounge", caption: "Loft living with the Hudson Leather Sofa", room: "Living" },
  { img: "bedroomBench", caption: "Noosa King Bed with an end-of-bed bench", room: "Bedroom" },
  { img: "diningGreen", caption: "Ortega chairs around an oval dining table", room: "Dining" },
  { img: "beigeLiving", caption: "Soft, layered textures with the Coastal Sofa", room: "Living" },
  { img: "darkLiving", caption: "Moody tones for a city apartment", room: "Living" },
  { img: "plantBedroom", caption: "The Somerset Bed in a calm, green bedroom", room: "Bedroom" },
  { img: "brightLounge", caption: "Light and airy with mixed accent chairs", room: "Living" },
  { img: "orangeSofaRoom", caption: "The Marlo Sofa in a sunny studio", room: "Living" },
  { img: "apartmentLiving", caption: "An open-plan apartment, styled for entertaining", room: "Living" },
  { img: "moodyChair", caption: "A single chair, lit for evening", room: "Details" },
];

const faqs = [
  { group: "Buying", question: "Can I buy online?", answer: "We don't take payments online. Send us an enquiry, message us on WhatsApp or give us a call and we'll confirm stock, delivery and payment options with you directly." },
  { group: "Buying", question: "Can I see pieces in person?", answer: "Yes — most pieces are on display in our showroom. Let us know which items you'd like to see and we'll make sure they're on the floor when you visit." },
  { group: "Buying", question: "Do you offer custom fabrics or sizes?", answer: "Many of our sofas, beds and armchairs can be made to order in other fabrics and sizes. Ask about the piece you like and we'll send swatches and a quote." },
  { group: "Delivery", question: "Where do you deliver?", answer: "We deliver across the Sydney metro area with our own team, and Australia-wide through trusted freight partners." },
  { group: "Delivery", question: "How long does delivery take?", answer: "In-stock items are usually delivered within 1–2 weeks. Made-to-order pieces take 8–12 weeks. We'll give you a firm date when you order." },
  { group: "Delivery", question: "Do you assemble and remove packaging?", answer: "Yes. Our Sydney delivery team places, assembles and takes the packaging away at no extra charge." },
  { group: "Care & warranty", question: "What warranty do you offer?", answer: "All furniture comes with a 5-year structural warranty and a 1-year warranty on fabrics and finishes, on top of your rights under Australian Consumer Law." },
  { group: "Care & warranty", question: "How do I care for velvet and linen?", answer: "Vacuum gently with a soft brush attachment each week, rotate cushions regularly and blot spills straight away. Full care cards come with every piece." },
];

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding");

  await db.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name: "Store owner", passwordHash: await bcrypt.hash(password, 12) },
  });

  await db.siteSettings.upsert({
    where: { id: "site" },
    update: {},
    create: {
      storeName: "Haven & Hearth",
      tagline: "Considered furniture for Australian homes",
      announcement: "Free Sydney metro delivery on orders over $1,500",
      phone: "02 9000 1234",
      whatsapp: "0412 345 678",
      email: "hello@havenandhearth.example",
      address: "48 Oxford Street, Paddington NSW 2021",
      hours: "Mon–Fri 10am–6pm\nSat 9am–5pm\nSun 10am–4pm",
      mapQuery: "48 Oxford Street, Paddington NSW 2021",
      heroTitle: "Furniture made for slow Sunday mornings",
      heroSubtitle: "Sofas, beds and dining pieces designed for real Australian homes. See something you love? Enquire and we'll take care of the rest.",
      heroImage: u(IMG.livingOrange, 2000),
      heroCtaLabel: "Shop the collection",
      aboutTitle: "A family showroom, since 2009",
      aboutBody: "Haven & Hearth started as a small workshop in Sydney's inner east. Today we work with a handful of makers in Australia and abroad to bring you furniture that's comfortable, honest and built to last.\n\nWe don't sell online because we'd rather talk to you. Every enquiry is answered by someone on our showroom floor who can tell you how a sofa really sits, send fabric swatches and organise delivery that suits you.",
      aboutImage: u(IMG.loftLounge, 1600),
      deliveryInfo: "Sydney metro: delivered, placed and assembled by our own team.\nAustralia-wide: delivered by freight partners — we'll quote at enquiry.\nIn-stock: 1–2 weeks. Made-to-order: 8–12 weeks.",
    },
  });

  if ((await db.category.count()) > 0) {
    console.log("Content already present — skipped sample content.");
    return;
  }

  const catIds: Record<string, string> = {};
  for (const [i, c] of categories.entries()) {
    const row = await db.category.create({ data: { ...c, sortOrder: i } });
    catIds[c.slug] = row.id;
  }

  for (const [i, p] of products.entries()) {
    await db.product.create({
      data: {
        name: p.name,
        slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        categoryId: catIds[p.cat],
        priceCents: p.price * 100,
        compareAtCents: p.was ? p.was * 100 : null,
        shortDescription: p.short,
        description: `${p.short}\n\nEvery piece is checked in our showroom before it leaves, and comes with our 5-year structural warranty. Enquire to ask about other colours, fabrics and sizes.`,
        material: p.material,
        colour: p.colour,
        dimensions: p.dimensions,
        leadTime: p.featured ? "In stock · 1–2 weeks" : "Made to order · 8–10 weeks",
        featured: p.featured ?? false,
        sortOrder: i,
        images: { create: p.imgs.map((k, j) => ({ url: u(IMG[k]), alt: `${p.name}${j ? " styled in a room" : ""}`, sortOrder: j })) },
      },
    });
  }

  await db.galleryImage.createMany({ data: gallery.map((g, i) => ({ url: u(IMG[g.img]), caption: g.caption, room: g.room, sortOrder: i })) });
  await db.faq.createMany({ data: faqs.map((f, i) => ({ ...f, sortOrder: i })) });

  console.log(`Seeded ${categories.length} categories, ${products.length} products, ${gallery.length} gallery images, ${faqs.length} FAQs.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
