import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

interface SimplePropertyCardProps {
  id: number;
  image: string;
  title: string;
  slug: string;
}

export const SimplePropertyCard = ({ image, title, slug }: SimplePropertyCardProps) => {
  const navigate = useNavigate();

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={() => navigate(`/property/${slug}`)}
      className="relative overflow-hidden rounded-xl group cursor-pointer h-[360px] bg-card border border-border"
    >
      <img
        src={image}
        alt={title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-5">
        <h3 className="text-xl font-heading font-semibold text-foreground">{title}</h3>
      </div>
    </motion.div>
  );
};
