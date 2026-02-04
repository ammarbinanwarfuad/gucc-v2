import { notFound } from "next/navigation";
import { dbConnect } from "@/lib/db/mongoose";
import { Executive } from "@/models/Executive";
import { OrganizationConfig } from "@/models/OrganizationConfig";
import { Position } from "@/models/Position";
import { Person } from "@/models/Person";
import { 
  CampusTabs,
  AdminPanel,
  ExecutiveProfile
} from "./components";

// Type definitions
interface PersonData {
  _id?: unknown;
  name: string;
  type?: string;
  designation?: string;
  contact?: string;
  email?: string;
  photoUrl?: string;
  avatarPosition?: string;
  avatarScale?: number;
  studentId?: string;
  linkedin?: string;
  github?: string;
  facebook?: string;
  twitter?: string;
}

interface ExecutiveData {
  position: string;
  name: string;
  designation?: string;
  contact?: string;
  mail?: string;
  avatarUrl?: string;
  avatarPosition?: string;
  avatarScale?: number;
  displayOrder?: number;
  studentId?: string;
  linkedin?: string;
  github?: string;
  facebook?: string;
  twitter?: string;
}

interface YearData {
  year: string;
  facultyMembers?: ExecutiveData[];
  studentExecutives?: ExecutiveData[];
  campuses?: Record<string, {
    facultyMembers: ExecutiveData[];
    studentExecutives: ExecutiveData[];
  }>;
  wings?: Record<string, {
    year: string;
    facultyMembers: ExecutiveData[];
    studentExecutives: ExecutiveData[];
  }>;
}

// Generate static params for all available years and student IDs
export async function generateStaticParams() {
  await dbConnect();
  
  // Ensure Person model is registered
  Person;
  
  const executives = await Executive.find({}).select("year").lean();
  
  const params = executives.map((exec) => ({
    year: exec.year,
  }));
  
  // Also add student IDs as static params
  const studentIds: Set<string> = new Set();
  
  const positions = await Position.find({}).populate("personId").lean();
  
  for (const position of positions) {
    const person = position.personId as unknown as PersonData;
    if (person && person.studentId && person.studentId.length === 9) {
      studentIds.add(person.studentId);
    }
  }
  
  const studentIdParams = Array.from(studentIds).map((studentId: string) => ({
    year: studentId,
  }));
  
  return [...params, ...studentIdParams];
}

// Helper function to check if a parameter is a 9-digit student ID
function isStudentId(param: string): boolean {
  return /^\d{9}$/.test(param);
}

// Helper function to get position order priority (lower number = higher priority)
function getPositionOrder(position: string): number {
  const positionLower = position.toLowerCase();
  
  // Moderators and Faculty
  if (positionLower.includes('moderator') && !positionLower.includes('deputy')) return 1;
  if (positionLower.includes('deputy moderator')) return 2;
  
  // Leadership positions
  if (positionLower === 'president') return 10;
  if (positionLower === 'chair') return 10;
  if (positionLower.includes('vice president') || positionLower.includes('vice-president')) return 11;
  if (positionLower.includes('vice chair') || positionLower.includes('vice-chair')) return 11;
  
  // General Secretary
  if (positionLower === 'general secretary') return 20;
  if (positionLower.includes('joint general secretary') || positionLower.includes('assistant general secretary')) return 21;
  
  // Treasurer
  if (positionLower === 'treasurer' && !positionLower.includes('joint') && !positionLower.includes('deputy')) return 30;
  if (positionLower.includes('joint treasurer') || positionLower.includes('deputy treasurer')) return 31;
  
  // Organizing
  if (positionLower.includes('organizing secretary') && !positionLower.includes('joint') && !positionLower.includes('deputy')) return 40;
  if (positionLower.includes('joint organizing') || positionLower.includes('deputy organizing')) return 41;
  
  // Programming/Development
  if (positionLower.includes('programming') && !positionLower.includes('joint') && !positionLower.includes('deputy')) return 50;
  if (positionLower.includes('joint programming') || positionLower.includes('deputy programming')) return 51;
  if (positionLower.includes('development') && !positionLower.includes('joint') && !positionLower.includes('deputy')) return 50;
  if (positionLower.includes('joint') && positionLower.includes('development')) return 51;
  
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
  
  // Default for unknown positions
  return 999;
}

// Sort executives by position hierarchy
function sortExecutivesByPosition(executives: ExecutiveData[]): ExecutiveData[] {
  return executives.sort((a, b) => {
    const orderA = getPositionOrder(a.position);
    const orderB = getPositionOrder(b.position);
    
    if (orderA !== orderB) {
      return orderA - orderB;
    }
    
    // If same order, maintain original order (displayOrder from DB)
    return (a.displayOrder || 0) - (b.displayOrder || 0);
  });
}

// Helper function to get executives by student ID from MongoDB
async function getExecutivesByStudentId(studentId: string) {
  await dbConnect();
  
  const person = await Person.findOne({ studentId }).lean();
  if (!person) return [];
  
  const positions = await Position.find({ personId: person._id })
    .populate("personId")
    .lean();
  
  return positions.map((pos) => ({
    ...(pos.personId as unknown as PersonData),
    position: pos.position,
    year: pos.year,
    divisionKey: (pos as unknown as Record<string, unknown>).divisionKey as string | undefined
  }));
}

export default async function ExecutivesYearPage({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  
  // Check if the parameter is a 9-digit student ID
  if (isStudentId(year)) {
    const executives = await getExecutivesByStudentId(year);
    
    // If no executives found with this student ID, show 404
    if (executives.length === 0) {
      notFound();
    }

    // Show executive profile page
    return <ExecutiveProfile executives={executives} />;
  }
  
  await dbConnect();
  
  // Get executive year configuration
  const executive = await Executive.findOne({ year }).lean();
  
  if (!executive) {
    notFound();
  }
  
  // Get positions for this year with person details
  const positions = await Position.find({ year })
    .populate("personId")
    .lean();
  
  // Get organization config if not simple
  let orgConfig = null;
  if (executive.organizationType !== "simple") {
    orgConfig = await OrganizationConfig.findOne({ year }).lean();
  }
  
  // Transform data to match gucc structure
  const yearData: YearData = {
    year: executive.year,
  };
  
  if (executive.organizationType === "simple") {
    // Simple structure: no divisions (like gucc 2016-2021)
    const facultyMembers = positions
      .filter((pos) => (pos.personId as unknown as PersonData)?.type === "faculty")
      .map((pos) => {
        const person = pos.personId as unknown as PersonData;
        return {
          position: pos.position,
          name: person.name,
          designation: person.designation,
          contact: person.contact,
          avatarUrl: person.photoUrl, // Cloudinary URL
          avatarPosition: person.avatarPosition,
          avatarScale: person.avatarScale,
          displayOrder: pos.displayOrder,
        };
      });
    
    const studentExecutives = positions
      .filter((pos) => (pos.personId as unknown as PersonData)?.type === "student")
      .map((pos) => {
        const person = pos.personId as unknown as PersonData;
        return {
          position: pos.position,
          name: person.name,
          studentId: person.studentId,
          contact: person.contact,
          mail: person.email,
          avatarUrl: person.photoUrl, // Cloudinary URL
          avatarPosition: person.avatarPosition,
          avatarScale: person.avatarScale,
          linkedin: person.linkedin,
          github: person.github,
          facebook: person.facebook,
          twitter: person.twitter,
          displayOrder: pos.displayOrder,
        };
      });
    
    // Sort by position hierarchy
    yearData.facultyMembers = sortExecutivesByPosition(facultyMembers);
    yearData.studentExecutives = sortExecutivesByPosition(studentExecutives);
  } else if (executive.organizationType === "campuses") {
    // Campus structure (like gucc 2022-2023)
    yearData.campuses = {};
    const divisions = orgConfig?.divisions || [];
    
    for (const division of divisions) {
      const divisionPositions = positions.filter(
        (pos) => (pos as unknown as Record<string, unknown>).divisionKey === division.key
      );
      
      const campusFaculty = divisionPositions
        .filter((pos) => (pos.personId as unknown as PersonData)?.type === "faculty")
        .map((pos) => {
          const person = pos.personId as unknown as PersonData;
          return {
            position: pos.position,
            name: person.name,
            designation: person.designation,
            contact: person.contact,
            avatarUrl: person.photoUrl,
            avatarPosition: person.avatarPosition,
            avatarScale: person.avatarScale,
            displayOrder: pos.displayOrder,
          };
        });
      
      const campusStudents = divisionPositions
        .filter((pos) => (pos.personId as unknown as PersonData)?.type === "student")
        .map((pos) => {
          const person = pos.personId as unknown as PersonData;
          return {
            position: pos.position,
            name: person.name,
            studentId: person.studentId,
            contact: person.contact,
            mail: person.email,
            avatarUrl: person.photoUrl,
            avatarPosition: person.avatarPosition,
            avatarScale: person.avatarScale,
            linkedin: person.linkedin,
            github: person.github,
            facebook: person.facebook,
            twitter: person.twitter,
            displayOrder: pos.displayOrder,
          };
        });
      
      yearData.campuses[division.key] = {
        facultyMembers: sortExecutivesByPosition(campusFaculty),
        studentExecutives: sortExecutivesByPosition(campusStudents)
      };
    }
  } else if (executive.organizationType === "wings") {
    // Wings structure (like gucc 2024-2025)
    yearData.wings = {};
    yearData.facultyMembers = [];
    yearData.studentExecutives = [];
    
    // Separate VGS positions from main GUCC positions
    const vgsPositions = positions.filter(
      (pos) => (pos as unknown as Record<string, unknown>).divisionKey === "vgs"
    );
    
    // Main GUCC positions: either no divisionKey, divisionKey is null, or divisionKey is 'gucc'
    const mainGuccPositions = positions.filter(
      (pos) => {
        const divKey = (pos as unknown as Record<string, unknown>).divisionKey;
        return !divKey || divKey === null || divKey === "gucc" || divKey === "main";
      }
    );
    
    // Process VGS wing if it exists
    if (vgsPositions.length > 0) {
      const vgsFaculty = vgsPositions
        .filter((pos) => (pos.personId as unknown as PersonData)?.type === "faculty")
        .map((pos) => {
          const person = pos.personId as unknown as PersonData;
          return {
            position: pos.position,
            name: person.name,
            designation: person.designation,
            avatarUrl: person.photoUrl,
            avatarPosition: person.avatarPosition,
            avatarScale: person.avatarScale,
            displayOrder: pos.displayOrder,
          };
        });
      
      const vgsStudents = vgsPositions
        .filter((pos) => (pos.personId as unknown as PersonData)?.type === "student")
        .map((pos) => {
          const person = pos.personId as unknown as PersonData;
          return {
            position: pos.position,
            name: person.name,
            studentId: person.studentId,
            mail: person.email,
            avatarUrl: person.photoUrl,
            avatarPosition: person.avatarPosition,
            avatarScale: person.avatarScale,
            linkedin: person.linkedin,
            github: person.github,
            facebook: person.facebook,
            twitter: person.twitter,
            displayOrder: pos.displayOrder,
          };
        });
      
      yearData.wings.vgs = {
        year: executive.year,
        facultyMembers: sortExecutivesByPosition(vgsFaculty),
        studentExecutives: sortExecutivesByPosition(vgsStudents)
      };
    }
    
    // Process main GUCC wing
    const facultyMembers = mainGuccPositions
      .filter((pos) => (pos.personId as unknown as PersonData)?.type === "faculty")
      .map((pos) => {
        const person = pos.personId as unknown as PersonData;
        return {
          position: pos.position,
          name: person.name,
          designation: person.designation,
          avatarUrl: person.photoUrl,
          avatarPosition: person.avatarPosition,
          avatarScale: person.avatarScale,
          displayOrder: pos.displayOrder,
        };
      });
    
    const studentExecutives = mainGuccPositions
      .filter((pos) => (pos.personId as unknown as PersonData)?.type === "student")
      .map((pos) => {
        const person = pos.personId as unknown as PersonData;
        return {
          position: pos.position,
          name: person.name,
          studentId: person.studentId,
          mail: person.email,
          avatarUrl: person.photoUrl,
          avatarPosition: person.avatarPosition,
          avatarScale: person.avatarScale,
          linkedin: person.linkedin,
          github: person.github,
          facebook: person.facebook,
          twitter: person.twitter,
          displayOrder: pos.displayOrder,
        };
      });
    
    // Sort and assign main GUCC wing arrays
    yearData.facultyMembers = sortExecutivesByPosition(facultyMembers);
    yearData.studentExecutives = sortExecutivesByPosition(studentExecutives);
  }

  return (
    <div className="container py-4 md:py-8">
      {/* Admin UI is client-side for interactivity */}
      <AdminPanel year={year} />
      {/* All executive and campus UI is client-side for interactivity */}
      <CampusTabs year={year} yearData={yearData as { facultyMembers: unknown[]; studentExecutives: unknown[]; [key: string]: unknown }} />
    </div>
  );
}