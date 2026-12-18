import { Star } from "lucide-react";

export function Stars({ rating, className = "size-4" }: { rating: number; className?: string }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${className} ${i <= rating ? "fill-accent text-accent" : "text-border"}`} />
      ))}
    </div>
  );
}
