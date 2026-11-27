import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    const leadId = Number(id);

    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
    });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // 1. Create customer from lead
    const customer = await prisma.customer.create({
      data: {
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        company: lead.company,
        status: "ACTIVE",
        totalValue: lead.value,
        notes: `Converted from lead (${lead.source}). Original notes: ${lead.notes || "None"}`,
        assignedToId: lead.assignedToId,
      },
    });

    // 2. If lead had a deal value, create a Deal for this customer
    if (lead.value > 0) {
      await prisma.deal.create({
        data: {
          title: `${lead.company || lead.name} - Initial Agreement`,
          value: lead.value,
          stage: "QUALIFIED",
          probability: 50,
          customerId: customer.id,
          leadId: lead.id,
          assignedToId: lead.assignedToId,
          notes: "Auto-created upon lead conversion.",
        },
      });
    }

    // 3. Update lead status to CONVERTED
    await prisma.lead.update({
      where: { id: lead.id },
      data: { status: "CONVERTED" },
    });

    // 4. Log activity
    await prisma.activity.create({
      data: {
        title: "Lead Converted to Customer",
        description: `${lead.name} (${lead.company || "Individual"}) was converted to an active Customer.`,
        type: "STATUS_CHANGE",
        userId: session?.id || null,
        customerId: customer.id,
      },
    });

    return NextResponse.json({ success: true, customerId: customer.id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error converting lead";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

