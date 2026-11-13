import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { fetchWishlist, addToWishlist, removeFromWishlist, type WishlistItem } from "@/lib/wishlistApi";

/** Shared wishlist state so every product card stays in sync. */
export function useWishlist() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: items = [], isLoading } = useQuery<WishlistItem[]>({
    queryKey: ["wishlist", user?.id ?? "guest"],
    queryFn: fetchWishlist,
    enabled: !!user,
    staleTime: 1000 * 60,
  });

  const ids = new Set(items.map((i) => i.product_id));

  const isSaved = (productId: string) => ids.has(productId);

  const toggle = async (productId: string, productName: string) => {
    if (!user) {
      toast.info("Please sign in to save favourites", {
        description: "Your favourites are saved to your Baba Gaming account.",
        action: { label: "Sign in", onClick: () => navigate("/login") },
      });
      return;
    }
    try {
      if (ids.has(productId)) {
        await removeFromWishlist(productId);
        toast.success("Removed from favourites");
      } else {
        await addToWishlist(productId, productName);
        toast.success("Added to favourites");
      }
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    } catch {
      toast.error("Could not update favourites");
    }
  };

  return { items, isLoading, isSaved, toggle, isSignedIn: !!user };
}
