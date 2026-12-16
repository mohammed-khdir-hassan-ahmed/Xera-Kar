"use client";

import { Check, Loader2, Search, Send, X } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RequestCard } from "@/components/dashboard/request-card";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { adminAssignTechnicianAction, adminUpdateBookingStatusAction } from "@/lib/actions/admin";
import { STATUS_META } from "@/lib/constants";
import type { AdminTechnicianRow } from "@/lib/data/admin";
import type { BookingStatus, BookingView } from "@/lib/types";
import { cn } from "@/lib/utils";

interface BookingsManagerProps {
  bookings: BookingView[];
  bookingCounts: Record<BookingStatus, number>;
  technicians: AdminTechnicianRow[];
}

const ALL_STATUSES = Object.keys(STATUS_META) as BookingStatus[];

export function BookingsManager({ bookings, bookingCounts, technicians }: BookingsManagerProps) {
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">("ALL");
  const [query, setQuery] = useState("");

  const verifiedTechnicians = useMemo(() => technicians.filter((t) => t.isVerified && t.isActive), [technicians]);
  const totalCount = Object.values(bookingCounts).reduce((a, b) => a + b, 0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.bookingCode.toLowerCase().includes(q) ||
        b.service.titleKu.toLowerCase().includes(q) ||
        b.service.category.nameKu.toLowerCase().includes(q) ||
        b.customer.fullName.toLowerCase().includes(q) ||
        b.customer.phone.includes(q) ||
        (b.technician?.fullName.toLowerCase().includes(q) ?? false) ||
        b.address.city.toLowerCase().includes(q) ||
        b.address.districtOrNeighborhood.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, query]);

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">بەڕێوەبردن و دابەشکردنی داواکارییەکان</h2>
          <p className="text-xs text-muted-foreground">
            هەموو داواکارییەکان ببینە، تەکنیکاریان بۆ دیاری بکە، یان دۆخەکانیان بە دەستی خۆت بگۆڕە.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="گەڕان بە کۆد، کڕیار، وەستا، شار..."
            aria-label="گەڕان لە داواکارییەکان"
            className="h-10 rounded-2xl bg-white ps-9 pe-8 dark:bg-zinc-950"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="پاککردنەوە"
              className="absolute inset-y-0 end-2.5 my-auto grid size-5 place-items-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Clickable status breakdown filters */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={cn(
            "inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition-colors",
            statusFilter === "ALL"
              ? "border-brand bg-brand text-white"
              : "border-border/80 bg-white text-muted-foreground hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
          )}
        >
          <span>هەموو</span>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
              statusFilter === "ALL" ? "bg-white/20 text-white" : "bg-muted text-foreground dark:bg-zinc-900",
            )}
          >
            {totalCount}
          </span>
        </button>

        {ALL_STATUSES.map((status) => {
          const active = statusFilter === status;
          const count = bookingCounts[status] ?? 0;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(active ? "ALL" : status)}
              className={cn(
                "inline-flex items-center gap-2 rounded-2xl border px-3 py-1.5 transition-colors",
                active
                  ? "border-brand bg-brand/10 ring-1 ring-brand/40 dark:bg-brand/20"
                  : "border-border/70 bg-white hover:border-brand/30 dark:border-white/10 dark:bg-zinc-950",
              )}
            >
              <StatusBadge status={status} />
              <span className="text-xs font-bold text-foreground tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="هیچ داواکارییەک نەدۆزرایەوە"
          description={query || statusFilter !== "ALL" ? "فلتەر یان وشەی گەڕانەکە بگۆڕە." : "هێشتا هیچ داواکارییەک تۆمار نەکراوە."}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visible.map((booking) => (
            <RequestCard
              key={booking.id}
              booking={booking}
              perspective="admin"
              className="h-full"
              actions={<AdminBookingControls booking={booking} verifiedTechnicians={verifiedTechnicians} />}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AdminBookingControls({
  booking,
  verifiedTechnicians,
}: {
  booking: BookingView;
  verifiedTechnicians: AdminTechnicianRow[];
}) {
  const [prevTechId, setPrevTechId] = useState(booking.technician?.id ?? "");
  const [selectedTechId, setSelectedTechId] = useState(booking.technician?.id ?? "");
  const [prevStatus, setPrevStatus] = useState<BookingStatus>(booking.status);
  const [selectedStatus, setSelectedStatus] = useState<BookingStatus>(booking.status);
  const [finalPrice, setFinalPrice] = useState(String(booking.finalPrice ?? booking.quotedPrice ?? ""));
  const [assignPending, startAssign] = useTransition();
  const [statusPending, startStatus] = useTransition();

  if (prevTechId !== (booking.technician?.id ?? "")) {
    const next = booking.technician?.id ?? "";
    setPrevTechId(next);
    setSelectedTechId(next);
  }
  if (prevStatus !== booking.status) {
    setPrevStatus(booking.status);
    setSelectedStatus(booking.status);
  }

  const techChanged = Boolean(selectedTechId) && selectedTechId !== (booking.technician?.id ?? "");
  const statusChanged = selectedStatus !== booking.status;

  const handleAssign = () => {
    if (!selectedTechId) return;
    startAssign(async () => {
      const result = await adminAssignTechnicianAction({
        bookingId: booking.id,
        technicianId: selectedTechId,
      });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  const handleStatusUpdate = () => {
    startStatus(async () => {
      const parsedPrice = finalPrice.trim() ? Number(finalPrice) : undefined;
      const result = await adminUpdateBookingStatusAction({
        bookingId: booking.id,
        nextStatus: selectedStatus,
        finalPrice: selectedStatus === "COMPLETED" && parsedPrice != null && !Number.isNaN(parsedPrice) ? parsedPrice : undefined,
      });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  };

  return (
    <div className="grid w-full gap-2.5">
      {/* Row 1: Assign / reassign verified technician */}
      <div className="flex flex-wrap items-center gap-2">
        <Select value={selectedTechId} onValueChange={setSelectedTechId} disabled={assignPending || verifiedTechnicians.length === 0}>
          <SelectTrigger className="h-9! min-w-0 flex-1 rounded-xl bg-white text-xs dark:bg-zinc-950">
            <SelectValue placeholder="وەستایەک بۆ ئەم داواکارییە هەڵبژێرە..." />
          </SelectTrigger>
          <SelectContent position="popper">
            {verifiedTechnicians.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                <span className="inline-flex items-center gap-1.5">
                  <span className={cn("size-2 rounded-full", t.isAvailable ? "bg-emerald-500" : "bg-muted-foreground/40")} />
                  <span>{t.fullName}</span>
                  <span className="text-muted-foreground">({t.city})</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="sm"
          variant={techChanged ? "default" : "outline"}
          disabled={assignPending || !techChanged}
          onClick={handleAssign}
          className="h-9 rounded-xl text-xs"
        >
          {assignPending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
          {booking.technician ? "گۆڕینی وەستا" : "ناردن بۆ وەستا"}
        </Button>
      </div>

      {/* Row 2: Override booking status */}
      <div className="flex flex-wrap items-center gap-2">
        <Select value={selectedStatus} onValueChange={(v) => setSelectedStatus(v as BookingStatus)} disabled={statusPending}>
          <SelectTrigger className="h-9! min-w-[150px] flex-1 rounded-xl bg-white text-xs dark:bg-zinc-950">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {ALL_STATUSES.map((st) => (
              <SelectItem key={st} value={st}>
                {STATUS_META[st].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedStatus === "COMPLETED" && statusChanged && (
          <Input
            type="number"
            min={0}
            step={1000}
            dir="ltr"
            value={finalPrice}
            onChange={(e) => setFinalPrice(e.target.value)}
            placeholder="نرخی کۆتایی (د.ع)"
            className="h-9 w-36 rounded-xl bg-white text-xs tabular-nums dark:bg-zinc-950"
          />
        )}

        <Button
          size="sm"
          variant={statusChanged ? "default" : "outline"}
          disabled={statusPending || !statusChanged}
          onClick={handleStatusUpdate}
          className="h-9 rounded-xl text-xs"
        >
          {statusPending ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
          نوێکردنەوەی دۆخ
        </Button>
      </div>
    </div>
  );
}
