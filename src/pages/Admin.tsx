import { useState } from "react";
import { motion } from "framer-motion";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Upload, Plus, Check } from "lucide-react";
import { toast } from "sonner";

export default function Admin() {
  const [formData, setFormData] = useState({
    title: "",
    location: "",
    price: "",
    tokenPrice: "",
    totalTokens: "",
    description: "",
    rentalYield: "",
    estimatedROI: "",
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // In a real app, this would:
    // 1. Upload property data to backend
    // 2. Deploy/mint NFT on blockchain
    // 3. Create fractional tokens
    
    toast.success("Property listing created! NFT minting will begin shortly.");
    
    // Reset form
    setFormData({
      title: "",
      location: "",
      price: "",
      tokenPrice: "",
      totalTokens: "",
      description: "",
      rentalYield: "",
      estimatedROI: "",
    });
    setImagePreview(null);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="pt-32 pb-20">
        <div className="container mx-auto px-6 max-w-4xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h1 className="text-5xl lg:text-6xl font-bold mb-4">
              <span className="text-foreground">Admin</span>{" "}
              <span className="gradient-text">Panel</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Create and manage tokenized property listings
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            onSubmit={handleSubmit}
            className="glass-card p-8 space-y-8"
          >
            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Property Image
              </label>
              <div className="relative">
                {imagePreview ? (
                  <div className="relative h-64 rounded-xl overflow-hidden">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImagePreview(null)}
                      className="absolute top-4 right-4 glass-card px-4 py-2 text-sm"
                    >
                      Change Image
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border/50 rounded-xl cursor-pointer hover:border-primary/50 transition-colors">
                    <Upload className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">
                      Click to upload property image
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Property Details */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Property Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 glass-card border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., Luxury Downtown Apartment"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 glass-card border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., Manhattan, NY"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Total Property Value *
                </label>
                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 glass-card border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., $2,500,000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Token Price (ETH) *
                </label>
                <input
                  type="text"
                  name="tokenPrice"
                  value={formData.tokenPrice}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 glass-card border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., 0.025"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Total Tokens *
                </label>
                <input
                  type="number"
                  name="totalTokens"
                  value={formData.totalTokens}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 glass-card border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., 10000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Expected Rental Yield *
                </label>
                <input
                  type="text"
                  name="rentalYield"
                  value={formData.rentalYield}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 glass-card border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., 6.8%"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Estimated ROI *
                </label>
                <input
                  type="text"
                  name="estimatedROI"
                  value={formData.estimatedROI}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 glass-card border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., 14.2%"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Property Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={6}
                className="w-full px-4 py-3 glass-card border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                placeholder="Describe the property, its features, amenities, and investment potential..."
              />
            </div>

            {/* Smart Contract Info */}
            <div className="glass-card bg-primary/5 p-6 space-y-3">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <Check className="w-5 h-5 text-primary" />
                Blockchain Integration
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• NFT will be minted on Polygon network</li>
                <li>• ERC-20 fractional tokens will be created automatically</li>
                <li>• Smart contract deployed with ownership verification</li>
                <li>• Rental yield distribution configured</li>
              </ul>
            </div>

            {/* Submit Button */}
            <Button type="submit" variant="default" size="xl" className="w-full gap-2">
              <Plus className="w-5 h-5" />
              Create Property Listing & Mint NFT
            </Button>
          </motion.form>
        </div>
      </div>
    </div>
  );
}
