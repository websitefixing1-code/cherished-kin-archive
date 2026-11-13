import { useEffect, useRef, useState } from "react";
import { Star, CheckCircle2, MessageSquareHeart } from "lucide-react";

interface ReviewItem {
  name: string;
  verified: boolean;
  date: string;
  rating: number;
  text: string;
}

const customerReviews: ReviewItem[] = [
  {
    name: "Kewal Gupta",
    verified: true,
    date: "Aug 26, 2026",
    rating: 5,
    text: "Pahile dekhi yo website dherai develop vayexa malai dherai ramro lagyo",
  },
  {
    name: "Mandip Shrestha",
    verified: true,
    date: "Aug 28, 2026",
    rating: 5,
    text: "ekdam fast delivery ra genuine price chha, Free Fire diamonds 30 seconds mai aayo!",
  },
  {
    name: "Aayush Sharma",
    verified: true,
    date: "Sep 02, 2026",
    rating: 5,
    text: "Best rates for MLBB in Nepal. Weekly pass activation instant bhayo, highly recommended.",
  },
  {
    name: "Rojit Tamang",
    verified: true,
    date: "Sep 07, 2026",
    rating: 5,
    text: "PUBG Mobile UC topup direct game ID ma 1 minute bhitra aayo. Very satisfied!",
  },
  {
    name: "Nikita Bhattrai",
    verified: true,
    date: "Sep 12, 2026",
    rating: 5,
    text: "Customer support WhatsApp ma ekdam responsive chha. Polite and quick resolution.",
  },
  {
    name: "Sujan Karki",
    verified: true,
    date: "Sep 16, 2026",
    rating: 5,
    text: "Roblox Robux redeem code email ma instant delivery bhayo. Genuine 100% store.",
  },
  {
    name: "Prakash Tamang",
    verified: true,
    date: "Sep 20, 2026",
    rating: 5,
    text: "Nepal ko sabai bhanda best gaming store. E-Sewa and Khalti payment super smooth.",
  },
  {
    name: "Manisha Shrestha",
    verified: true,
    date: "Sep 24, 2026",
    rating: 5,
    text: "Netflix ra YouTube premium subscription ekdam safely activate bhayo. Trusted forever.",
  },
  {
    name: "Tirtha Raj",
    verified: true,
    date: "Sep 25, 2026",
    rating: 5,
    text: "Always trusted Baba Gaming. Zero issues, clear prices and prompt live assistance.",
  },
];

const ReviewCard = ({ r }: { r: ReviewItem }) => (
  <article className="group w-[285px] sm:w-[340px] md:w-[370px] shrink-0 rounded-2xl bg-white p-4 sm:p-5 shadow-[0_6px_25px_rgba(0,0,0,0.35)] border border-slate-100/90 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(0,0,0,0.5)] flex flex-col justify-between select-none">
    {/* Top: 5 Golden Stars */}
    <div>
      <div className="flex items-center gap-1 text-[#fbbf24] mb-2.5">
        {Array.from({ length: r.rating }).map((_, i) => (
          <Star
            key={i}
            className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-[#fbbf24] text-[#fbbf24]"
          />
        ))}
      </div>

      {/* Review Quote Text */}
      <p className="text-[13px] sm:text-[14px] text-slate-800 leading-relaxed font-normal min-h-[46px] line-clamp-3">
        "{r.text}"
      </p>
    </div>

    {/* Bottom: Thin Divider + Reviewer Metadata */}
    <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
      {/* Reviewer Name + Verified Badge */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
          {r.name}
        </span>

        {r.verified && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border border-emerald-500/40 bg-emerald-50 text-emerald-600 text-[10px] sm:text-[11px] font-semibold shrink-0">
            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>Verified</span>
          </span>
        )}
      </div>

      {/* Date on the right */}
      <span className="text-slate-400 text-[11px] sm:text-xs font-normal shrink-0">
        {r.date}
      </span>
    </div>
  </article>
);

export const CustomerReviews = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className="relative overflow-hidden py-12 sm:py-20 select-none">
      {/* Background Lighting */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_0%,hsl(var(--brand-blue)/0.08),transparent_70%)]" />

      <div
        className={`container relative mx-auto px-3 transition-all duration-700 ease-out ${
          shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        {/* Section Header */}
        <div className="mx-auto mb-8 sm:mb-12 max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 mb-3 px-3 py-1 rounded-full border border-cyan-400/25 bg-cyan-500/10 text-xs font-bold uppercase tracking-wider text-[#26F7FD]">
            <MessageSquareHeart className="w-3.5 h-3.5" />
            <span>VERIFIED CUSTOMER REVIEWS</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight">
            Loved by 50,000+ Gamers Across Nepal
          </h2>

          <p className="mt-2.5 text-xs sm:text-sm text-slate-400 leading-relaxed max-w-lg mx-auto">
            Real experiences from players ordering Free Fire, PUBG UC, Mobile Legends, and premium digital subscriptions.
          </p>
        </div>
      </div>

      {/* Continuous Right-to-Left Auto-Scrolling Carousel with Exact Reference Cards */}
      <div className="relative marquee-edge-fade py-2">
        <div className="marquee-rtl flex w-max gap-3.5 sm:gap-5 px-3">
          {[...customerReviews, ...customerReviews].map((r, i) => (
            <ReviewCard key={`${r.name}-${i}`} r={r} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
