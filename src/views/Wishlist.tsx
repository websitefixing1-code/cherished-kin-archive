import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Heart } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useWishlist } from "@/hooks/useWishlist";
import { useCatalog } from "@/hooks/useCatalog";

const Wishlist = () => {
  const { items, isLoading } = useWishlist();
  const { items: catalog } = useCatalog();

  const saved = items
    .map((item) => {
      const product = catalog.find((c) => c.key === item.product_id);
      return product ? { ...product, wishlistId: item.id } : null;
    })
    .filter(Boolean) as (typeof catalog[number] & { wishlistId: string })[];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary fill-primary" /> My Favourites
          </h1>
          <p className="text-sm text-muted-foreground">Products you've saved for later</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : saved.length === 0 ? (
          <Card className="surface-outer border-0">
            <CardContent className="py-12 text-center">
              <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-1">No favourites yet</h3>
              <p className="text-muted-foreground text-sm mb-5">
                Tap the heart on any product and it will appear here
              </p>
              <Button asChild className="btn-cta">
                <Link to="/products">Browse products</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 animate-soft-reveal">
            {saved.map((product) => (
              <ProductCard
                description={(product as any).description}
                key={product.wishlistId}
                productId={product.key}
                image={product.image}
                title={product.title}
                link={product.link}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Wishlist;
