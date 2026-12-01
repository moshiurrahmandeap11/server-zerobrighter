import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required in .env to run seed.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@zerobrighter.com";
  const adminPassword =
    process.env.ADMIN_PASSWORD || "Admin@ZeroBrighter2026";

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {
      name: "Zero Brighter Admin",
      passwordHash,
      isActive: true,
    },
    create: {
      email: adminEmail,
      name: "Zero Brighter Admin",
      passwordHash,
      isActive: true,
    },
  });

  console.log(`Seeded admin: ${admin.email}`);

  const defaultCmsSections = [
    {
      key: "hero",
      page: "home",
      title: "Zero Brighter",
      subtitle: "Creative & Digital Solutions Built to Stand Out",
      content: {
        ctaPrimaryText: "Explore Services",
        ctaPrimaryHref: "/services",
        ctaSecondaryText: "Contact Us",
        ctaSecondaryHref: "/contact",
      },
      isPublished: true,
      sortOrder: 1,
    },
    {
      key: "about",
      page: "home",
      title: "Who We Are",
      subtitle: "Engineering clarity, craft, and measurable growth",
      content: {
        description:
          "Zero Brighter partners with ambitious brands to design and ship high-impact digital products.",
      },
      isPublished: true,
      sortOrder: 2,
    },
  ];

  for (const section of defaultCmsSections) {
    await prisma.cmsSection.upsert({
      where: { key: section.key },
      update: section,
      create: section,
    });
  }

  console.log("Seeded default CMS sections.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
