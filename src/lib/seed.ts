import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = "mycrm_salt_2025";
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

export async function seedDatabase() {
  console.log("Starting database seed...");

  // 1. Company Settings
  await prisma.companySetting.deleteMany();
  await prisma.companySetting.create({
    data: {
      companyName: "MyCRM Enterprise Ltd",
      email: "contact@mycrm.com",
      phone: "+91 98765 43210",
      address: "Level 12, Express Towers, Nariman Point, Mumbai 400021",
      currency: "₹",
      timezone: "Asia/Kolkata",
    },
  });

  // 2. Clear old data cleanly
  await prisma.activity.deleteMany();
  await prisma.task.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  // 3. Create Users
  const defaultPassword = hashPassword("password123");

  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@mycrm.com",
      password: defaultPassword,
      role: "ADMIN",
      department: "Executive",
      phone: "+91 98200 12345",
      status: "ACTIVE",
    },
  });

  const manager = await prisma.user.create({
    data: {
      name: "Pooja Sharma",
      email: "pooja@mycrm.com",
      password: defaultPassword,
      role: "MANAGER",
      department: "Sales",
      phone: "+91 98111 23456",
      status: "ACTIVE",
    },
  });

  const rep1 = await prisma.user.create({
    data: {
      name: "Vikram Malhotra",
      email: "vikram@mycrm.com",
      password: defaultPassword,
      role: "EMPLOYEE",
      department: "Sales",
      phone: "+91 98333 45678",
      status: "ACTIVE",
    },
  });

  const rep2 = await prisma.user.create({
    data: {
      name: "Ananya Patel",
      email: "ananya@mycrm.com",
      password: defaultPassword,
      role: "EMPLOYEE",
      department: "Sales",
      phone: "+91 98444 56789",
      status: "ACTIVE",
    },
  });

  const supportRep = await prisma.user.create({
    data: {
      name: "Rohan Mehta",
      email: "rohan@mycrm.com",
      password: defaultPassword,
      role: "EMPLOYEE",
      department: "Support",
      phone: "+91 98555 67890",
      status: "ACTIVE",
    },
  });

  // 4. Create Customers
  const customerReliance = await prisma.customer.create({
    data: {
      name: "Reliance Digital Solutions",
      email: "mukesh@reliancecorp.in",
      phone: "+91 22 3555 1000",
      company: "Reliance Industries",
      status: "ACTIVE",
      industry: "Enterprise Retail & Telecom",
      city: "Mumbai",
      address: "Maker Chambers IV, Nariman Point",
      totalValue: 680000,
      notes: "Key enterprise client with nationwide POS rollout.",
      assignedToId: rep1.id,
    },
  });

  const customerTCS = await prisma.customer.create({
    data: {
      name: "Tata Consultancy Services",
      email: "rajesh@tataconsultancy.in",
      phone: "+91 22 6778 2000",
      company: "Tata Group",
      status: "ACTIVE",
      industry: "Information Technology",
      city: "Mumbai",
      address: "TCS House, Raveline Street, Fort",
      totalValue: 450000,
      notes: "Cloud ERP contract ongoing. Looking to add CRM modules.",
      assignedToId: rep1.id,
    },
  });

  const customerInfosys = await prisma.customer.create({
    data: {
      name: "Infosys Global Solutions",
      email: "salil@infosysworld.in",
      phone: "+91 80 2852 3000",
      company: "Infosys Ltd",
      status: "ACTIVE",
      industry: "Software & Cloud Services",
      city: "Bengaluru",
      address: "Electronics City, Hosur Road",
      totalValue: 380000,
      notes: "Multi-year subscription renewals active.",
      assignedToId: rep2.id,
    },
  });

  const customerZomato = await prisma.customer.create({
    data: {
      name: "Zomato Media Logistics",
      email: "deepinder@zomatomedia.in",
      phone: "+91 11 4156 5000",
      company: "Zomato Ltd",
      status: "ACTIVE",
      industry: "Food Logistics & Q-Commerce",
      city: "Gurugram",
      address: "Ground Floor, Tower C, Pioneer Urban Square",
      totalValue: 240000,
      notes: "Expanded CRM seats for regional partner operations.",
      assignedToId: manager.id,
    },
  });

  const customerFlipkart = await prisma.customer.create({
    data: {
      name: "Flipkart Internet Retail",
      email: "kalyan@flipkartindia.in",
      phone: "+91 80 4356 7000",
      company: "Flipkart Group",
      status: "ACTIVE",
      industry: "E-Commerce",
      city: "Bengaluru",
      address: "Embassy Tech Village, Outer Ring Road",
      totalValue: 520000,
      notes: "Logistics tracking integration in testing.",
      assignedToId: rep2.id,
    },
  });

  const customerHDFC = await prisma.customer.create({
    data: {
      name: "HDFC Financial Services",
      email: "sashi@hdfcfin.in",
      phone: "+91 22 4080 8000",
      company: "HDFC Bank",
      status: "ACTIVE",
      industry: "Banking & FinTech",
      city: "Mumbai",
      address: "HDFC Bank House, Senapati Bapat Marg, Lower Parel",
      totalValue: 750000,
      notes: "High security tier requirements met.",
      assignedToId: manager.id,
    },
  });

  const customerRazorpay = await prisma.customer.create({
    data: {
      name: "Razorpay Software Labs",
      email: "harshil@razorpayindia.in",
      phone: "+91 80 4666 9000",
      company: "Razorpay",
      status: "NEW",
      industry: "FinTech & Payments",
      city: "Bengaluru",
      address: "SJR Cyber, Hosur Road, Koramangala",
      totalValue: 180000,
      notes: "Newly onboarded. Assigned to sales rep for kickoff.",
      assignedToId: rep1.id,
    },
  });

  const customerSwiggy = await prisma.customer.create({
    data: {
      name: "Swiggy Bundl Technologies",
      email: "sriharsha@swiggyindia.in",
      phone: "+91 80 6745 1100",
      company: "Bundl Technologies",
      status: "INACTIVE",
      industry: "Food & Grocery Delivery",
      city: "Bengaluru",
      address: "Devarabisanahalli, Bellandur",
      totalValue: 95000,
      notes: "Account paused during internal restructuring.",
      assignedToId: supportRep.id,
    },
  });

  // 5. Create Leads
  const lead1 = await prisma.lead.create({
    data: {
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      phone: "+91 98765 11223",
      company: "Apex Cloud Ventures",
      source: "Website",
      status: "NEW",
      value: 85000,
      notes: "Inquired via contact form on landing page about team pricing.",
      assignedToId: rep1.id,
    },
  });

  const lead2 = await prisma.lead.create({
    data: {
      name: "Priya Verma",
      email: "priya@gmail.com",
      phone: "+91 98765 22334",
      company: "FinEdge Capital",
      source: "Facebook",
      status: "CONTACTED",
      value: 145000,
      notes: "Followed up via telephone. Requested product overview brochure.",
      assignedToId: rep2.id,
    },
  });

  const lead3 = await prisma.lead.create({
    data: {
      name: "Amit Kumar",
      email: "amit@gmail.com",
      phone: "+91 98765 33445",
      company: "Stellar Media Works",
      source: "Referral",
      status: "QUALIFIED",
      value: 265000,
      notes: "Referred by TCS account. Budget approved for 50 seats.",
      assignedToId: rep1.id,
    },
  });

  const lead4 = await prisma.lead.create({
    data: {
      name: "Neha Singh",
      email: "neha@gmail.com",
      phone: "+91 98765 44556",
      company: "HealthFirst Clinic",
      source: "Instagram",
      status: "PROPOSAL",
      value: 120000,
      notes: "Proposal submitted. Awaiting board review next Tuesday.",
      assignedToId: rep2.id,
    },
  });

  const lead5 = await prisma.lead.create({
    data: {
      name: "Siddharth Rao",
      email: "siddharth@raotech.in",
      phone: "+91 98765 55667",
      company: "Rao Logistics & Supply",
      source: "LinkedIn",
      status: "NEW",
      value: 310000,
      notes: "Connected on LinkedIn. Interested in fleet & lead tracking.",
      assignedToId: rep1.id,
    },
  });

  const lead6 = await prisma.lead.create({
    data: {
      name: "Kavita Nair",
      email: "kavita@greenco.in",
      phone: "+91 98765 66778",
      company: "GreenCo Solar Energy",
      source: "Event",
      status: "QUALIFIED",
      value: 450000,
      notes: "Met at TechSparks 2025 conference. Highly interested in API suite.",
      assignedToId: manager.id,
    },
  });

  const lead7 = await prisma.lead.create({
    data: {
      name: "Arjun Kapoor",
      email: "arjun@kapoormedia.in",
      phone: "+91 98765 77889",
      company: "Kapoor Digital Media",
      source: "Website",
      status: "CONTACTED",
      value: 95000,
      notes: "Initial discovery call conducted.",
      assignedToId: rep2.id,
    },
  });

  const lead8 = await prisma.lead.create({
    data: {
      name: "Divya Iyer",
      email: "divya@iyerconsult.in",
      phone: "+91 98765 88990",
      company: "Iyer Management Consulting",
      source: "Referral",
      status: "CONVERTED",
      value: 175000,
      notes: "Converted into client. Onboarding scheduled.",
      assignedToId: rep1.id,
    },
  });

  // 6. Create Deals (Sales Funnel)
  const now = new Date();
  const inDays = (d: number) => new Date(now.getTime() + d * 86400000);

  await prisma.deal.createMany({
    data: [
      {
        title: "Enterprise Cloud ERP Modernization",
        value: 450000,
        stage: "NEGOTIATION",
        probability: 80,
        expectedCloseDate: inDays(15),
        customerId: customerTCS.id,
        assignedToId: rep1.id,
        notes: "Final contract redlines with procurement team.",
      },
      {
        title: "Payment Gateway Integration Suite",
        value: 380000,
        stage: "PROPOSAL",
        probability: 60,
        expectedCloseDate: inDays(25),
        customerId: customerHDFC.id,
        assignedToId: manager.id,
        notes: "Detailed architecture diagram submitted.",
      },
      {
        title: "Fleet Management SaaS Rollout",
        value: 240000,
        stage: "WON",
        probability: 100,
        expectedCloseDate: inDays(-5),
        customerId: customerZomato.id,
        assignedToId: manager.id,
        notes: "Contract signed and first invoice cleared.",
      },
      {
        title: "Supply Chain Analytics Dashboard",
        value: 520000,
        stage: "QUALIFIED",
        probability: 40,
        expectedCloseDate: inDays(30),
        customerId: customerFlipkart.id,
        assignedToId: rep2.id,
        notes: "Requirements finalized with analytics department.",
      },
      {
        title: "Nationwide Corporate CRM License",
        value: 680000,
        stage: "WON",
        probability: 100,
        expectedCloseDate: inDays(-12),
        customerId: customerReliance.id,
        assignedToId: rep1.id,
        notes: "Major win! 500 employee enterprise deployment.",
      },
      {
        title: "Omnichannel Customer Support Hub",
        value: 180000,
        stage: "PROSPECT",
        probability: 20,
        expectedCloseDate: inDays(45),
        customerId: customerRazorpay.id,
        assignedToId: rep1.id,
        notes: "Initial demo scheduled for next month.",
      },
      {
        title: "AI Chatbot & Workflow Automation",
        value: 150000,
        stage: "QUALIFIED",
        probability: 50,
        expectedCloseDate: inDays(20),
        leadId: lead6.id,
        assignedToId: manager.id,
        notes: "POC demonstrated with positive executive response.",
      },
      {
        title: "Marketing Automation Pipeline",
        value: 95000,
        stage: "LOST",
        probability: 0,
        expectedCloseDate: inDays(-3),
        leadId: lead7.id,
        assignedToId: rep2.id,
        notes: "Competitor offered lower upfront pricing.",
      },
    ],
  });

  // 7. Create Tasks
  await prisma.task.createMany({
    data: [
      {
        title: "Follow up on ERP proposal with Rajesh at TCS",
        description: "Address questions regarding SLA guarantees and uptime penalties.",
        status: "PENDING",
        priority: "HIGH",
        dueDate: inDays(1),
        assignedToId: rep1.id,
        customerId: customerTCS.id,
      },
      {
        title: "Schedule contract signing meeting with HDFC team",
        description: "Coordinate with legal & compliance team for signature on mutual NDA.",
        status: "IN_PROGRESS",
        priority: "URGENT",
        dueDate: inDays(0),
        assignedToId: manager.id,
        customerId: customerHDFC.id,
      },
      {
        title: "Send customized SLA deck to Reliance Digital",
        description: "Include regional support numbers and escalation matrix.",
        status: "PENDING",
        priority: "MEDIUM",
        dueDate: inDays(3),
        assignedToId: rep1.id,
        customerId: customerReliance.id,
      },
      {
        title: "Conduct live CRM demo for Rahul Sharma (Apex Cloud)",
        description: "Highlight pipeline management and automated task delegation.",
        status: "PENDING",
        priority: "HIGH",
        dueDate: inDays(0),
        assignedToId: rep2.id,
        leadId: lead1.id,
      },
      {
        title: "Quarterly client check-in call with Zomato",
        description: "Review system usage analytics and gather feature requests.",
        status: "PENDING",
        priority: "LOW",
        dueDate: inDays(5),
        assignedToId: supportRep.id,
        customerId: customerZomato.id,
      },
      {
        title: "Prepare quarterly sales forecast report for Q4",
        description: "Aggregate pipeline stages and expected closing values.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: inDays(2),
        assignedToId: manager.id,
      },
      {
        title: "Onboard new support tickets for Swiggy account",
        description: "Ensure ticket categories are mapped correctly in the system.",
        status: "COMPLETED",
        priority: "MEDIUM",
        dueDate: inDays(-2),
        assignedToId: supportRep.id,
        customerId: customerSwiggy.id,
      },
      {
        title: "Review proposal contract terms with legal counsel",
        description: "Check IP clauses and indemnity limits for enterprise deals.",
        status: "COMPLETED",
        priority: "MEDIUM",
        dueDate: inDays(-1),
        assignedToId: rep1.id,
      },
    ],
  });

  // 8. Create Activities
  await prisma.activity.createMany({
    data: [
      {
        title: "Deal Won: Nationwide Corporate CRM License",
        description: "₹6,80,000 deal closed successfully with Reliance Digital.",
        type: "DEAL_WON",
        userId: rep1.id,
        customerId: customerReliance.id,
      },
      {
        title: "New Lead Added: Siddharth Rao",
        description: "Inbound inquiry from LinkedIn for Rao Logistics & Supply.",
        type: "NOTE",
        userId: rep1.id,
      },
      {
        title: "Discovery Call Logged",
        description: "Productive 45-minute technical discovery call with HDFC team.",
        type: "CALL",
        userId: manager.id,
        customerId: customerHDFC.id,
      },
      {
        title: "Proposal Sent to Tata Consultancy Services",
        description: "Comprehensive Cloud ERP modernization proposal worth ₹4,50,000 dispatched.",
        type: "EMAIL",
        userId: rep1.id,
        customerId: customerTCS.id,
      },
      {
        title: "Task Completed: Onboard support tickets",
        description: "Rohan Mehta completed configuration for Swiggy ticket routing.",
        type: "TASK_COMPLETED",
        userId: supportRep.id,
        customerId: customerSwiggy.id,
      },
      {
        title: "Status Updated for Neha Singh",
        description: "Lead moved from Contacted to Proposal stage.",
        type: "STATUS_CHANGE",
        userId: rep2.id,
      },
      {
        title: "Executive Meeting Held",
        description: "Quarterly review with Infosys leadership team in Bengaluru.",
        type: "MEETING",
        userId: manager.id,
        customerId: customerInfosys.id,
      },
    ],
  });

  console.log("Database seeded successfully!");
}

