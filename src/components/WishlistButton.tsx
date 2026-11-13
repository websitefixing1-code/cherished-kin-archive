import { Heart } from "lucide-react";
import { useWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: string;
  productName: string;
  className?: string;
}

/** Glass heart button used on every product card. */
export const WishlistButton = ({ productId, productName, className }: WishlistButtonProps) => {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId, productName);
      }}
      aria-label={saved ? `Remove ${productName} from favourites` : `Add ${productName} to favourites`}
      aria-pressed={saved}
      className={cn(
        "absolute top-2 right-2 z-20 h-9 w-9 rounded-full flex items-center justify-center",
        "bg-background/40 backdrop-blur-md border border-primary/25",
        "transition-transform duration-200 active:scale-90 hover:scale-105",
        className
      )}
    >
      <Heart
        className={cn(
          "h-[18px] w-[18px] transition-colors",
          saved ? "text-primary fill-primary" : "text-foreground/80"
        )}
      />
    </button>
  );
};
