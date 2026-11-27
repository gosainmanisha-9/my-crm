import { seedDatabase } from "../src/lib/seed";

seedDatabase()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  });
