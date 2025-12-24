import { motion } from "framer-motion";
import { Navigation } from "@/components/Navigation";
import { SimplePropertyCard } from "@/components/SimplePropertyCard";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

export default function Marketplace() {

  const properties = [
    {
      id: 1,
      image: property1,
      title: "Summit Living",
      slug: "summit-living",
    },
    {
      id: 2,
      image: property2,
      title: "Dreamscape Villas",
      slug: "dreamscape-villas",
    },
    {
      id: 3,
      image: property3,
      title: "Prime Abodes",
      slug: "prime-abodes",
    },
    {
      id: 4,
      image: property1,
      title: "Harmony Homes",
      slug: "harmony-homes",
    },
    {
      id: 5,
      image: property2,
      title: "Luxe Residences",
      slug: "luxe-residences",
    },
    {
      id: 6,
      image: property3,
      title: "Serene Estates",
      slug: "serene-estates",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="pt-32 pb-20">
        <div className="container mx-auto px-6 max-w-7xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-16 text-center"
          >
            <h1 className="text-5xl lg:text-7xl font-bold mb-6 text-foreground">
              Find Your Dream Home
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Discover a curated selection of properties designed to suit every lifestyle, from cozy family homes to luxurious retreats.
            </p>
          </motion.div>

          {/* Property Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property, index) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <SimplePropertyCard {...property} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
