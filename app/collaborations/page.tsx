import Image from "next/image";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { dbConnect } from "@/lib/db/mongoose";
import { Collaboration } from "@/models/Collaboration";

export const dynamic = "force-dynamic";
export const revalidate = 3600; // Revalidate every hour

export default async function CollaborationsPage() {
  await dbConnect();

  const collaborations = await Collaboration.find({}).sort({ createdAt: -1 }).lean();

  const allCollaborations = collaborations.map((collab) => ({
    name: collab.name,
    image: collab.imageUrl,
    description: collab.description,
    isFeatured: collab.isFeatured || false,
  }));
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="w-full py-16 md:py-24 bg-gradient-to-b from-primary/20 via-primary/10 to-background">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center space-y-4 text-center">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl">
              Our Collaborations
            </h1>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
              Working together with leading tech clubs and organizations to create impactful experiences
            </p>
          </div>
        </div>
      </section>

      {/* Collaborations Grid */}
      <section className="w-full py-12">
        <div className="container px-4 md:px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {allCollaborations.map((collab, index) => (
              <Card key={index} className="overflow-hidden relative">
                {collab.isFeatured && (
                  <div className="absolute top-3 right-3 z-10 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                    <Star className="h-3 w-3 fill-white" />
                    Featured
                  </div>
                )}
                <div className="relative h-48 w-full bg-gray-100">
                  <Image
                    src={collab.image}
                    alt={collab.name}
                    fill
                    className="object-contain p-4"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    priority={index < 6}
                  />
                </div>
                <CardHeader>
                  <CardTitle>{collab.name}</CardTitle>
                  <CardDescription>{collab.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="w-full py-16 md:py-24 bg-primary/5">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center space-y-4 text-center">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
              Want to Collaborate?
            </h2>
            <p className="mx-auto max-w-[600px] text-muted-foreground">
              We&apos;re always open to new partnerships that align with our mission of empowering students in technology.
            </p>
            <Button asChild size="lg">
              <a href="mailto:gucc@green.edu.bd">Get in Touch</a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
