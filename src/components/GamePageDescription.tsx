import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useGamePageDescription } from "@/hooks/useGamePageDescription";

interface GamePageDescriptionProps {
  slug: string;
}

/**
 * Renders the admin-managed description for a game/product page.
 * Shown at the bottom of the page, collapsed to the first few lines
 * with a Read More / Read Less toggle. Hidden when no description is set.
 */
export const GamePageDescription = ({ slug }: GamePageDescriptionProps) => {
  const { description, loading } = useGamePageDescription(slug);
  const [expanded, setExpanded] = useState(false);

  if (loading || !description || !description.description.trim()) return null;

  return (
    <section className="container mx-auto px-2 sm:px-4 mt-6 mb-4">
      <div className="rounded-xl border border-border bg-card/60 p-4 sm:p-5">
        {description.title && (
          <h2 className="text-base sm:text-lg font-semibold text-foreground mb-2">
            {description.title}
          </h2>
        )}
        <p
          className={`text-sm text-muted-foreground whitespace-pre-line leading-relaxed ${
            expanded ? "" : "line-clamp-4"
          }`}
        >
          {description.description}
        </p>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          {expanded ? (
            <>
              Read Less <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Read More <ChevronDown className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </section>
  );
};
