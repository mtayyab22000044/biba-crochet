import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { StarPicker, StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

export type ReviewRow = {
  id: string;
  product_id: string;
  customer_name: string;
  rating: number;
  review_text: string | null;
  verified_purchase: boolean;
  created_at: string;
};

const reviewSchema = z.object({
  customer_name: z.string().trim().min(2, "Please add your name").max(100),
  rating: z.number().int().min(1, "Please pick a rating").max(5),
  review_text: z.string().trim().max(1500).optional(),
});

export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: ["reviews", productId],
    queryFn: async (): Promise<ReviewRow[]> => {
      const { data, error } = await supabase
        .from("reviews")
        .select("id, product_id, customer_name, rating, review_text, verified_purchase, created_at")
        .eq("product_id", productId)
        .eq("approved", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ReviewRow[];
    },
  });
}

export function averageRating(reviews: ReviewRow[] | undefined): number {
  if (!reviews || reviews.length === 0) return 0;
  return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
}

export function ProductReviews({ productId }: { productId: string }) {
  const queryClient = useQueryClient();
  const reviewsQuery = useProductReviews(productId);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");

  const submit = useMutation({
    mutationFn: async () => {
      const parsed = reviewSchema.safeParse({
        customer_name: name,
        rating,
        review_text: text,
      });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid review");
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from("reviews").insert({
        product_id: productId,
        user_id: userData.user?.id ?? null,
        customer_name: parsed.data.customer_name,
        rating: parsed.data.rating,
        review_text: parsed.data.review_text || null,
        approved: false,
        featured: false,
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Thank you! Your review will show once approved.");
      setName("");
      setRating(0);
      setText("");
      await queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const reviews = reviewsQuery.data ?? [];
  const average = averageRating(reviews);

  return (
    <section className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl">Customer reviews</h2>
          {reviews.length > 0 ? (
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <StarRating value={average} />
              {average.toFixed(1)} · {reviews.length} review{reviews.length === 1 ? "" : "s"}
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              No reviews yet — be the first to share yours.
            </p>
          )}
        </div>
      </div>
      <div className="stitch-divider mt-5" aria-hidden />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="animate-fade-in rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{review.customer_name}</p>
                <StarRating value={review.rating} />
              </div>
              {review.verified_purchase && (
                <p className="mt-1 text-xs text-primary">Verified purchase</p>
              )}
              {review.review_text && (
                <p className="mt-2 text-sm text-muted-foreground">{review.review_text}</p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                {new Date(review.created_at).toLocaleDateString("en-PK")}
              </p>
            </li>
          ))}
        </ul>

        <form
          className="h-fit space-y-4 rounded-2xl border border-border/70 bg-secondary/40 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            submit.mutate();
          }}
        >
          <h3 className="text-lg">Write a review</h3>
          <div className="space-y-2">
            <Label htmlFor="review-name">Your name</Label>
            <Input
              id="review-name"
              value={name}
              maxLength={100}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ayesha K."
            />
          </div>
          <div className="space-y-2">
            <Label>Rating</Label>
            <StarPicker value={rating} onChange={setRating} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="review-text">Your review</Label>
            <Textarea
              id="review-text"
              rows={4}
              maxLength={1500}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="How did it feel, fit and arrive?"
            />
          </div>
          <Button type="submit" disabled={submit.isPending}>
            {submit.isPending ? "Sending…" : "Submit review"}
          </Button>
        </form>
      </div>
    </section>
  );
}
