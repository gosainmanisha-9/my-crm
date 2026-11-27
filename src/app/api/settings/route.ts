import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { seedDatabase } from "@/lib/seed";

export async function GET() {
  try {
    let settings = await prisma.companySetting.findFirst();
    if (!settings) {
      settings = await prisma.companySetting.create({
        data: {
          companyName: "MyCRM Enterprise Ltd",
          email: "contact@mycrm.com",
          phone: "+91 98765 43210",
          address: "Level 12, Express Towers, Nariman Point, Mumbai 400021",
          currency: "₹",
          timezone: "Asia/Kolkata",
        },
      });
    }

    return NextResponse.json({ settings });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error fetching settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    let settings = await prisma.companySetting.findFirst();

    if (!settings) {
      settings = await prisma.companySetting.create({
        data: {
          companyName: body.companyName || "MyCRM Enterprise",
          email: body.email || "contact@mycrm.com",
          phone: body.phone || "+91 98765 43210",
          address: body.address || "Mumbai, India",
          currency: body.currency || "₹",
          timezone: body.timezone || "Asia/Kolkata",
        },
      });
    } else {
      settings = await prisma.companySetting.update({
        where: { id: settings.id },
        data: {
          companyName: body.companyName ?? settings.companyName,
          email: body.email ?? settings.email,
          phone: body.phone ?? settings.phone,
          address: body.address ?? settings.address,
          currency: body.currency ?? settings.currency,
          timezone: body.timezone ?? settings.timezone,
        },
      });
    }

    return NextResponse.json({ settings });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST endpoint to trigger demo reseed
export async function POST() {
  try {
    await seedDatabase();
    return NextResponse.json({ success: true, message: "Demo data reseeded successfully" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error reseeding data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
