import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { redirect, notFound } from "next/navigation";
import { dbConnect } from "@/lib/db/mongoose";
import { Executive } from "@/models/Executive";
import { Position } from "@/models/Position";
import { OrganizationConfig } from "@/models/OrganizationConfig";
import { YearExecutivesAdmin } from "./components/YearExecutivesAdmin";

export const metadata = {
  title: "Manage Year Executives | Admin",
  description: "Manage executive panel members for a specific year"
};

// Position ordering function (same as public page)
function getPositionOrder(position: string): number {
  const positionLower = position.toLowerCase();
  
  // Moderators (highest priority)
  if (positionLower.includes('moderator') && !positionLower.includes('deputy')) return 1;
  if (positionLower.includes('deputy moderator')) return 2;
  
  // Leadership
  if (positionLower.includes('president') || positionLower.includes('chair')) {
    if (positionLower.includes('vice') || positionLower.includes('deputy')) return 11;
    return 10;
  }
  
  // General Secretary
  if (positionLower.includes('general secretary')) {
    if (positionLower.includes('joint') || positionLower.includes('deputy')) return 21;
    return 20;
  }
  
  // Treasurer
  if (positionLower.includes('treasurer')) {
    if (positionLower.includes('joint') || positionLower.includes('deputy')) return 31;
    return 30;
  }
  
  // Organizing Secretary
  if (positionLower.includes('organizing')) {
    if (positionLower.includes('joint') || positionLower.includes('deputy')) return 41;
    return 40;
  }
  
  // Programming/Development
  if (positionLower.includes('programming') || positionLower.includes('development')) {
    if (positionLower.includes('joint') || positionLower.includes('deputy')) return 51;
    return 50;
  }
  
  // Information
  if (positionLower.includes('information') && !positionLower.includes('joint') && !positionLower.includes('deputy')) return 60;
  if (positionLower.includes('joint information') || positionLower.includes('deputy information')) return 61;
  
  // Publication
  if (positionLower.includes('publication') && !positionLower.includes('joint') && !positionLower.includes('deputy')) return 70;
  if (positionLower.includes('joint publication') || positionLower.includes('deputy publication')) return 71;
  
  // Cultural
  if (positionLower.includes('cultural') && !positionLower.includes('joint') && !positionLower.includes('deputy')) return 80;
  if (positionLower.includes('joint cultural') || positionLower.includes('deputy cultural')) return 81;
  
  // Sports
  if (positionLower.includes('sports') && !positionLower.includes('joint') && !positionLower.includes('deputy')) return 90;
  if (positionLower.includes('joint sports') || positionLower.includes('deputy sports')) return 91;
  
  // Outreach
  if (positionLower.includes('outreach')) return 100;
  
  // Event Coordinator
  if (positionLower.includes('event')) return 110;
  
  // Graphics/Media
  if (positionLower.includes('graphics') || positionLower.includes('multimedia')) return 120;
  
  // Office Secretary
  if (positionLower.includes('office')) return 130;
  
  // E-Sports
  if (positionLower.includes('esports') || positionLower.includes('e-sports') || positionLower.includes('gaming')) return 140;
  
  // Content Writer
  if (positionLower.includes('content')) return 150;
  
  // Executive Members (lowest priority)
  if (positionLower.includes('executive member')) return 200;
  if (positionLower.includes('member')) return 200;
  
  return 999;
}

// Sort executives by position hierarchy
function sortExecutivesByPosition(positions: Array<{ position: string; displayOrder?: number; [key: string]: unknown }>): Array<{ position: string; displayOrder?: number; [key: string]: unknown }> {
  return positions.sort((a, b) => {
    const orderA = getPositionOrder(a.position);
    const orderB = getPositionOrder(b.position);
    
    if (orderA !== orderB) {
      return orderA - orderB;
    }
    
    return (a.displayOrder || 0) - (b.displayOrder || 0);
  });
}

export default async function YearExecutivesAdminPage({ 
  params 
}: { 
  params: Promise<{ year: string }> 
}) {
  const session = await getServerSession(authOptions);

  if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
    redirect("/auth/login");
  }

  const { year } = await params;

  await dbConnect();

  // Get executive year configuration
  const executive = await Executive.findOne({ year }).lean();

  if (!executive) {
    notFound();
  }

  // Get positions for this year with person details
  const positions = await Position.find({ year })
    .populate("personId")
    .sort({ displayOrder: 1 })
    .lean();

  // Sort positions by hierarchy
  const sortedPositions = sortExecutivesByPosition(positions as unknown as Array<{ position: string; displayOrder?: number; [key: string]: unknown }>);

  // Get organization config if not simple
  let orgConfig = null;
  if (executive.organizationType !== "simple") {
    orgConfig = await OrganizationConfig.findOne({ year }).lean();
  }

  // Serialize data for client component
  const serializedExecutive = JSON.parse(JSON.stringify(executive));
  const serializedPositions = JSON.parse(JSON.stringify(sortedPositions));
  const serializedOrgConfig = orgConfig ? JSON.parse(JSON.stringify(orgConfig)) : null;

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Executives for {year}</h1>
        <p className="text-muted-foreground">
          Manage executive positions and members for the {year} academic year
        </p>
      </div>

      <YearExecutivesAdmin 
        year={year}
        executive={serializedExecutive}
        positions={serializedPositions}
        orgConfig={serializedOrgConfig}
      />
    </div>
  );
}
