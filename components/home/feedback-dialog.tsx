"use client";

import { Loader2, MessageSquarePlus, Send, Star } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { submitFeedbackAction } from "@/lib/actions/feedbacks";
import { CITIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function FeedbackDialog() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [authorName, setAuthorName] = useState("");
  const [city, setCity] = useState<string>(CITIES[0]);
  const [serviceLabel, setServiceLabel] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await submitFeedbackAction({
        authorName,
        city,
        serviceLabel: serviceLabel || undefined,
        rating,
        comment,
      });
      if (result.ok) {
        toast.success(result.message);
        setAuthorName("");
        setServiceLabel("");
        setRating(5);
        setComment("");
        setOpen(false);
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" variant="outline" className="h-11 rounded-full border-brand/30 bg-white px-5 text-xs font-bold text-brand hover:bg-brand hover:text-white sm:text-sm dark:bg-zinc-950 dark:text-[#7da0ff]">
          <MessageSquarePlus className="size-4" />
          ناردنی ڕا و پێشنیار
        </Button>
      </DialogTrigger>

      <DialogContent className="rounded-3xl p-6 sm:max-w-lg dark:border-white/12 dark:bg-zinc-950">
        <DialogHeader className="gap-1">
          <DialogTitle className="text-lg font-bold">ڕا و ئەزموونەکەت بنێرە</DialogTitle>
          <DialogDescription className="text-xs">
            فیدباکەکەت دەچێت بۆ بەڕێوەبەرایەتی و دوای پەسەندکردن لە پەڕەی سەرەکی دەردەکەوێت.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          {/* Interactive 5-Star Rating */}
          <div className="grid justify-items-center gap-1.5 rounded-2xl border border-border/70 bg-muted/35 py-3 dark:border-white/10 dark:bg-zinc-900">
            <span className="text-xs font-semibold text-muted-foreground">هەڵسەنگاندنەکەت ({rating} لە 5)</span>
            <div className="flex items-center gap-1.5" role="radiogroup" aria-label="هەڵسەنگاندن">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`${n} ئەستێرە`}
                  className="p-1 transition-transform hover:scale-110 active:scale-95"
                >
                  <Star
                    className={cn(
                      "size-7 transition-colors",
                      n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/35",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1">
              <Label htmlFor="fb-name" className="text-xs">ناوەکەت *</Label>
              <Input
                id="fb-name"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="بۆ نموونە: سارا محەمەد"
                className="h-10 rounded-xl"
              />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="fb-city" className="text-xs">شار *</Label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger id="fb-city" className="h-10! w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-1">
            <Label htmlFor="fb-service" className="text-xs">جۆری خزمەتگوزاری (ئیختیاری)</Label>
            <Input
              id="fb-service"
              value={serviceLabel}
              onChange={(e) => setServiceLabel(e.target.value)}
              placeholder="بۆ نموونە: کارەباچی، بۆریچی، فیتەری..."
              className="h-10 rounded-xl"
            />
          </div>

          <div className="grid gap-1">
            <Label htmlFor="fb-comment" className="text-xs">بۆچوون و فیدباکەکەت *</Label>
            <Textarea
              id="fb-comment"
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="ئەزموونەکەت لەگەڵ خێراکار بنووسە..."
              className="min-h-24 resize-none rounded-xl"
            />
          </div>

          <DialogFooter className="gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-full px-5">
              پاشگەزبوونەوە
            </Button>
            <Button type="submit" disabled={pending} className="rounded-full px-6">
              {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-3.5 rtl:-scale-x-100" />}
              ناردنی فیدباک
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
