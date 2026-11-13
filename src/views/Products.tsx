import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { Recommendations } from "@/components/Recommendations";
import { useCatalog } from "@/hooks/useCatalog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const groupFilters = [
  { value: "all", label: "All" },
  { value: "topup", label: "Game Top-Up" },
  { value: "subscription", label: "Subscriptions" },
];

const Products = () => {
  const { items, loading } = useCatalog();
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const filtered = useMemo(() => {
    let result = [...items];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((p) => p.title.toLowerCase().includes(q));
    }

    if (group !== "all") {
      result = result.filter((p) => p.group === group);
    }

    if (sortBy === "name-asc") result.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === "name-desc") result.sort((a, b) => b.title.localeCompare(a.title));

    return result;
  }, [items, search, group, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 sm:space-y-8 relative pb-28 md:pb-10">
        <div className="absolute inset-x-0 top-0 h-64 bg-grid opacity-20 pointer-events-none -z-10" />

        <div>
          <h1 className="text-3xl sm:text-5xl font-bold">
            <span className="animated-gradient-text">All Products</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            Browse every Baba Gaming top-up and subscription.
          </p>
        </div>

        <Recommendations type="trending" />

        {/* Search + sort */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 neon-input focus-visible:ring-primary/30"
            />
          </div>
          <Select value={group} onValueChange={setGroup}>
            <SelectTrigger className="w-full sm:w-[180px] bg-card border-primary/15">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {groupFilters.map((g) => (
                <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-[180px] bg-card border-primary/15">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Default</SelectItem>
              <SelectItem value="name-asc">Name A-Z</SelectItem>
              <SelectItem value="name-desc">Name Z-A</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {groupFilters.map((g) => (
            <button
              key={g.value}
              onClick={() => setGroup(g.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                group === g.value
                  ? "btn-cta"
                  : "surface-outer text-muted-foreground hover:text-foreground hover:-translate-y-0.5"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        {/* Product grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">No products found.</p>
            <p className="text-muted-foreground text-sm mt-1">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {filtered.map((product) => (
              <ProductCard
                description={(product as any).description}
                key={product.key}
                productId={product.key}
                image={product.image}
                title={product.title}
                link={product.link}
                badgeText={product.badgeText}
                badgeColor={product.badgeColor}
                badgeTextColor={product.badgeTextColor}
                badgeAnimation={product.badgeAnimation}
              />
            ))}
          </div>
        )}

        <Recommendations type="popular" />
      </main>
      <Footer />
    </div>
  );
};

export default Products;
