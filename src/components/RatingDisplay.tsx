import { Star } from "lucide-react";

interface RatingDisplayProps {
  rating: number;
  maxRating?: number;
  showNumber?: boolean;
  size?: "sm" | "md" | "lg";
}

const RatingDisplay = ({ 
  rating, 
  maxRating = 5, 
  showNumber = true,
  size = "md"
}: RatingDisplayProps) => {
  const sizeClasses = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5"
  };

  return (
    <div className="flex items-center gap-1">
      {[...Array(maxRating)].map((_, index) => {
        const filled = index < Math.floor(rating);
        const partial = index === Math.floor(rating) && rating % 1 !== 0;
        
        return (
          <Star
            key={index}
            className={`${sizeClasses[size]} transition-all duration-300 ${
              filled
                ? "fill-primary text-primary"
                : partial
                ? "fill-primary/50 text-primary"
                : "fill-muted text-muted-foreground"
            }`}
          />
        );
      })}
      {showNumber && (
        <span className="ml-1 text-sm font-medium text-muted-foreground">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

export default RatingDisplay;
