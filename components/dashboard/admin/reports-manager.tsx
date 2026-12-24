"use client";

import {
  BarChart3,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  FileDown,
  MapPin,
  RotateCcw,
  Search,
  Star,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { APP_NAME, CITIES, STATUS_META } from "@/lib/constants";
import type { AdminTechnicianRow } from "@/lib/data/admin";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { BookingStatus, BookingView } from "@/lib/types";
import { cn } from "@/lib/utils";

type TimeRange = "today" | "week" | "month" | "all" | "custom";

interface ReportsManagerProps {
  technicians: AdminTechnicianRow[];
  bookings: BookingView[];
}

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

export function ReportsManager({ technicians, bookings }: ReportsManagerProps) {
  const [range, setRange] = useState<TimeRange>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedTechIds, setSelectedTechIds] = useState<string[]>([]);
  const [techPickerOpen, setTechPickerOpen] = useState(false);
  const [techSearch, setTechSearch] = useState("");
  const [city, setCity] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const toggleTech = (techId: string) => {
    setSelectedTechIds((prev) => (prev.includes(techId) ? prev.filter((id) => id !== techId) : [...prev, techId]));
  };

  const resetFilters = () => {
    setRange("all");
    setFromDate("");
    setToDate("");
    setSelectedTechIds([]);
    setTechSearch("");
    setCity("ALL");
    setStatusFilter("ALL");
  };

  const hasActiveFilters =
    range !== "all" || Boolean(fromDate) || Boolean(toDate) || selectedTechIds.length > 0 || city !== "ALL" || statusFilter !== "ALL";

  const filteredTechOptions = useMemo(() => {
    const q = techSearch.trim().toLowerCase();
    if (!q) return technicians;
    return technicians.filter(
      (t) =>
        t.fullName.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        t.phone.includes(q),
    );
  }, [technicians, techSearch]);

  const selectedTechs = useMemo(
    () => technicians.filter((t) => selectedTechIds.includes(t.id)),
    [technicians, selectedTechIds],
  );

  const todayRevenue = useMemo(() => {
    const start = startOfToday().getTime();
    return bookings
      .filter((b) => b.status === "COMPLETED" && new Date(b.completedAt ?? b.createdAt).getTime() >= start)
      .reduce((sum, b) => sum + (b.finalPrice ?? b.quotedPrice ?? 0), 0);
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const now = Date.now();
    const todayStart = startOfToday().getTime();
    return bookings.filter((b) => {
      const ts = new Date(b.createdAt).getTime();
      if (range === "today" && ts < todayStart) return false;
      if (range === "week" && ts < now - 7 * 86_400_000) return false;
      if (range === "month" && ts < now - 30 * 86_400_000) return false;
      if (range === "custom") {
        if (fromDate && ts < new Date(`${fromDate}T00:00:00`).getTime()) return false;
        if (toDate && ts > new Date(`${toDate}T23:59:59`).getTime()) return false;
      }
      if (selectedTechIds.length > 0 && (!b.technician || !selectedTechIds.includes(b.technician.id))) {
        return false;
      }
      if (city !== "ALL" && b.address.city !== city) return false;
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      return true;
    });
  }, [bookings, range, fromDate, toDate, selectedTechIds, city, statusFilter]);

  const summary = useMemo(() => {
    const completed = filteredBookings.filter((b) => b.status === "COMPLETED");
    const active = filteredBookings.filter(
      (b) => b.status === "PENDING" || b.status === "ACCEPTED" || b.status === "ON_THE_WAY" || b.status === "IN_PROGRESS",
    );
    const cancelled = filteredBookings.filter((b) => b.status === "CANCELLED" || b.status === "REJECTED");
    const revenue = completed.reduce((sum, b) => sum + (b.finalPrice ?? b.quotedPrice ?? 0), 0);
    return {
      total: filteredBookings.length,
      completed: completed.length,
      active: active.length,
      cancelled: cancelled.length,
      revenue,
    };
  }, [filteredBookings]);

  const techRows = useMemo(() => {
    const targetTechs =
      selectedTechIds.length > 0 ? technicians.filter((t) => selectedTechIds.includes(t.id)) : technicians;

    return targetTechs
      .map((t) => {
        const list = filteredBookings.filter((b) => b.technician?.id === t.id);
        const completed = list.filter((b) => b.status === "COMPLETED");
        const active = list.filter(
          (b) => b.status === "ACCEPTED" || b.status === "ON_THE_WAY" || b.status === "IN_PROGRESS",
        );
        const cancelled = list.filter((b) => b.status === "CANCELLED" || b.status === "REJECTED");
        const revenue = completed.reduce((sum, b) => sum + (b.finalPrice ?? b.quotedPrice ?? 0), 0);
        return {
          tech: t,
          total: list.length,
          completed: completed.length,
          active: active.length,
          cancelled: cancelled.length,
          revenue,
        };
      })
      .sort((a, b) => b.revenue - a.revenue || b.completed - a.completed);
  }, [technicians, selectedTechIds, filteredBookings]);

  const handleDownloadPdf = () => {
    const win = window.open("", "_blank", "width=1024,height=780");
    if (!win) return;

    const rangeLabel =
      range === "today"
        ? "ئەمڕۆ"
        : range === "week"
          ? "7 ڕۆژی ڕابردوو"
          : range === "month"
            ? "30 ڕۆژی ڕابردوو"
            : range === "custom"
              ? `${fromDate || "..."} تا ${toDate || "..."}`
              : "هەموو کاتەکان";

    const techLabel =
      selectedTechs.length === 0
        ? "هەموو وەستاکان"
        : selectedTechs.map((t) => t.fullName).join("، ");

    const statusLabel = statusFilter === "ALL" ? "هەموو دۆخەکان" : STATUS_META[statusFilter as BookingStatus].label;

    const techTableRows = techRows
      .map(
        (r, i) => `
      <tr>
        <td class="num">${i + 1}</td>
        <td><strong>${r.tech.fullName}</strong></td>
        <td>${r.tech.city}</td>
        <td class="num green">${r.completed}</td>
        <td class="num blue">${r.active}</td>
        <td class="num red">${r.cancelled}</td>
        <td class="num"><strong>${formatPrice(r.revenue, "IQD")}</strong></td>
        <td class="num amber">★ ${r.tech.averageRating.toFixed(1)}</td>
      </tr>`,
      )
      .join("");

    const jobTableRows = filteredBookings
      .map(
        (b, i) => `
      <tr>
        <td class="num">${i + 1}</td>
        <td dir="ltr" class="mono">${b.bookingCode}</td>
        <td>${b.service.titleKu}</td>
        <td>${b.customer.fullName}</td>
        <td>${b.technician?.fullName ?? "دیارینەکراو"}</td>
        <td>${b.address.city}</td>
        <td><span class="pill">${STATUS_META[b.status].label}</span></td>
        <td class="num"><strong>${b.finalPrice || b.quotedPrice ? formatPrice(b.finalPrice ?? b.quotedPrice ?? 0, b.currency) : "—"}</strong></td>
      </tr>`,
      )
      .join("");

    const html = `<!DOCTYPE html>
<html lang="ckb" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ڕاپۆرتی ${APP_NAME} - ${rangeLabel}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Tahoma, Arial, sans-serif;
      color: #0f172a;
      background: #f1f5f9;
      margin: 0;
      padding: 16px;
      line-height: 1.5;
    }
    .toolbar {
      max-width: 960px;
      margin: 0 auto 14px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: #0f172a;
      color: #fff;
      padding: 12px 16px;
      border-radius: 14px;
    }
    .toolbar p { margin: 0; font-size: 13px; color: #cbd5e1; }
    .toolbar-actions { display: flex; gap: 8px; }
    .btn {
      border: 0;
      border-radius: 999px;
      padding: 9px 18px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-primary { background: #2952cc; color: #fff; }
    .btn-ghost { background: rgba(255,255,255,.12); color: #fff; }
    .sheet {
      max-width: 960px;
      margin: 0 auto;
      background: #fff;
      border-radius: 18px;
      padding: 28px;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
    }
    .header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      border-bottom: 2px solid #2952cc;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .brand-row { display: flex; align-items: center; gap: 10px; }
    .brand-badge {
      width: 40px; height: 40px; border-radius: 12px;
      background: #2952cc; color: #fff;
      display: grid; place-items: center;
      font-weight: 900; font-size: 18px;
    }
    .brand { font-size: 21px; font-weight: 800; color: #0f172a; margin: 0; }
    .brand-sub { font-size: 12px; color: #64748b; margin: 2px 0 0; }
    .meta { text-align: left; font-size: 11px; color: #475569; background: #f8fafc; padding: 8px 12px; border-radius: 10px; border: 1px solid #e2e8f0; }
    .filters {
      display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px;
    }
    .chip {
      font-size: 11px; color: #1e3a8a; background: #eff6ff;
      border: 1px solid #dbeafe; border-radius: 999px; padding: 4px 10px; font-weight: 600;
    }
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 22px;
    }
    .kpi {
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 13px;
      background: #f8fafc;
    }
    .kpi.accent { background: #eff6ff; border-color: #bfdbfe; }
    .kpi-label { font-size: 11px; color: #64748b; font-weight: 600; }
    .kpi-value { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 4px; font-variant-numeric: tabular-nums; }
    h2 {
      font-size: 14px;
      font-weight: 800;
      color: #0f172a;
      margin: 20px 0 10px;
      padding-right: 10px;
      border-right: 4px solid #2952cc;
    }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-bottom: 14px; }
    th {
      background: #f1f5f9;
      color: #334155;
      font-weight: 700;
      text-align: right;
      padding: 9px 8px;
      border: 1px solid #e2e8f0;
      white-space: nowrap;
    }
    td {
      padding: 8px;
      border: 1px solid #e2e8f0;
      text-align: right;
    }
    tr:nth-child(even) td { background: #f8fafc; }
    .num { font-variant-numeric: tabular-nums; white-space: nowrap; }
    .mono { font-family: ui-monospace, monospace; font-size: 10.5px; color: #475569; }
    .green { color: #059669; font-weight: 700; }
    .blue { color: #2952cc; font-weight: 700; }
    .red { color: #e11d48; font-weight: 700; }
    .amber { color: #d97706; font-weight: 700; }
    .pill {
      display: inline-block; padding: 2px 8px; border-radius: 999px;
      background: #f1f5f9; border: 1px solid #e2e8f0; font-size: 10.5px; font-weight: 700;
      white-space: nowrap;
    }
    .footer {
      margin-top: 22px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 11px;
      color: #94a3b8;
    }
    @media (max-width: 640px) {
      body { padding: 8px; }
      .sheet { padding: 16px; border-radius: 12px; }
      .kpis { grid-template-columns: repeat(2, 1fr); }
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; padding: 0; max-width: none; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <p>بۆ پاشەکەوتکردن بە PDF کلیک لە دوگمەی «پاشەکەوت وەک PDF» بکە.</p>
    <div class="toolbar-actions">
      <button class="btn btn-primary" onclick="window.print()">پاشەکەوت / چاپکردن وەک PDF</button>
      <button class="btn btn-ghost" onclick="window.close()">داخستن</button>
    </div>
  </div>

  <div class="sheet">
    <div class="header">
      <div class="brand-row">
        <div class="brand-badge">خ</div>
        <div>
          <h1 class="brand">ڕاپۆرتی فەرمیی ${APP_NAME}</h1>
          <p class="brand-sub">پوختەی داهات، وەستاکان و وردەکاریی کارەکان</p>
        </div>
      </div>
      <div class="meta">
        <div>بەرواری دەرهێنان</div>
        <div dir="ltr"><strong>${new Date().toLocaleString("en-GB")}</strong></div>
      </div>
    </div>

    <div class="filters">
      <span class="chip">ماوە: ${rangeLabel}</span>
      <span class="chip">وەستا: ${techLabel}</span>
      <span class="chip">شار: ${city === "ALL" ? "هەموو شارەکان" : city}</span>
      <span class="chip">دۆخ: ${statusLabel}</span>
    </div>

    <div class="kpis">
      <div class="kpi accent">
        <div class="kpi-label">کۆی داهاتی ڕاپۆرت</div>
        <div class="kpi-value">${formatPrice(summary.revenue, "IQD")}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">داهاتی ئەمڕۆ</div>
        <div class="kpi-value">${formatPrice(todayRevenue, "IQD")}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">کارە تەواوبووەکان</div>
        <div class="kpi-value">${summary.completed} / ${summary.total}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">چالاک / هەڵوەشاوە</div>
        <div class="kpi-value">${summary.active} / ${summary.cancelled}</div>
      </div>
    </div>

    <h2>ڕاپۆرتی وەستا بە وەستا (${techRows.length})</h2>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>ناوی وەستا</th>
            <th>شار</th>
            <th>تەواوبوو</th>
            <th>چالاک</th>
            <th>هەڵوەشاوە</th>
            <th>کۆی داهات</th>
            <th>ئەستێرە</th>
          </tr>
        </thead>
        <tbody>${techTableRows || '<tr><td colspan="8" style="text-align:center">هیچ داتایەک نییە</td></tr>'}</tbody>
      </table>
    </div>

    <h2>وردەکاریی کارەکان (${filteredBookings.length})</h2>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>کۆد</th>
            <th>خزمەتگوزاری</th>
            <th>کڕیار</th>
            <th>وەستا</th>
            <th>شار</th>
            <th>دۆخ</th>
            <th>نرخ</th>
          </tr>
        </thead>
        <tbody>${jobTableRows || '<tr><td colspan="8" style="text-align:center">هیچ کارێک نییە</td></tr>'}</tbody>
      </table>
    </div>

    <div class="footer">
      <span>© ${APP_NAME} — سیستەمی بەڕێوەبردنی خزمەتگوزاری و ناردنی تەکنیکار</span>
      <span>کۆی کارەکان: ${filteredBookings.length}</span>
    </div>
  </div>

  <script>window.onload = () => { setTimeout(() => window.print(), 250); };</script>
</body>
</html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <div className="grid gap-5 sm:gap-6">
      {/* Header & Filter Card */}
      <div className="grid gap-4 rounded-3xl border border-border/80 bg-white p-4 shadow-xs sm:p-6 dark:border-white/10 dark:bg-zinc-950">
        {/* Title + Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
              <BarChart3 className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-foreground sm:text-lg">ڕاپۆرت و داهات</h2>
              <p className="text-xs text-muted-foreground">فلتەری کات، شار، دۆخ و وەستاکان بکە و ڕاستەوخۆ بە PDF دایبەزێنە</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="h-10 rounded-full px-3.5 text-xs font-semibold sm:h-9"
              >
                <RotateCcw className="size-3.5" />
                پاککردنەوە
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={handleDownloadPdf}
              className="h-10 flex-1 rounded-full bg-brand px-5 text-xs font-bold text-white shadow-sm shadow-brand/25 hover:bg-brand-600 sm:h-9 sm:flex-none"
            >
              <FileDown className="size-4" />
              دابەزاندن بە PDF
            </Button>
          </div>
        </div>

        {/* Time Range Segmented Pills (horizontally scrollable on mobile) */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              { id: "today", label: "ئەمڕۆ" },
              { id: "week", label: "7 ڕۆژ" },
              { id: "month", label: "30 ڕۆژ" },
              { id: "all", label: "هەموو کات" },
              { id: "custom", label: "ماوەی دیاریکراو" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-all",
                range === opt.id
                  ? "border-brand bg-brand text-white shadow-xs shadow-brand/20"
                  : "border-border/80 bg-muted/40 text-muted-foreground hover:text-foreground dark:border-white/10 dark:bg-zinc-900",
              )}
            >
              {opt.id === "custom" && <Calendar className="size-3.5" />}
              {opt.label}
            </button>
          ))}
        </div>

        {/* Custom Date Range */}
        {range === "custom" && (
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-muted/25 p-3 sm:max-w-md dark:border-white/10 dark:bg-zinc-900/50">
            <div className="grid gap-1">
              <span className="text-[11px] font-semibold text-muted-foreground">لە بەرواری</span>
              <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="h-9 rounded-xl bg-white text-xs dark:bg-zinc-950" />
            </div>
            <div className="grid gap-1">
              <span className="text-[11px] font-semibold text-muted-foreground">تا بەرواری</span>
              <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="h-9 rounded-xl bg-white text-xs dark:bg-zinc-950" />
            </div>
          </div>
        )}

        {/* Clean 3-Column Filter Row: Technicians Multi-Select Dropdown + City + Status */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          {/* Searchable Multi-Select Technicians Popover */}
          <Popover open={techPickerOpen} onOpenChange={setTechPickerOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className={cn(
                  "flex h-11 w-full items-center justify-between gap-2 rounded-2xl border px-3.5 text-xs font-semibold transition-colors",
                  selectedTechIds.length > 0
                    ? "border-brand/50 bg-brand/6 text-brand dark:border-brand/40 dark:bg-brand/15 dark:text-[#7da0ff]"
                    : "border-border/80 bg-muted/35 text-foreground hover:border-brand/40 dark:border-white/10 dark:bg-zinc-900",
                )}
              >
                <span className="inline-flex min-w-0 items-center gap-2 truncate">
                  <Users className="size-4 shrink-0 text-brand dark:text-[#7da0ff]" />
                  <span className="truncate">
                    {selectedTechIds.length === 0
                      ? `هەموو وەستاکان (${technicians.length})`
                      : selectedTechIds.length === 1
                        ? selectedTechs[0]?.fullName
                        : `${selectedTechIds.length} وەستا هەڵبژێردراوە`}
                  </span>
                </span>
                <ChevronDown className={cn("size-4 shrink-0 opacity-60 transition-transform", techPickerOpen && "rotate-180")} />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-[min(92vw,320px)] rounded-2xl border-border/80 bg-white p-2 shadow-xl dark:border-white/12 dark:bg-zinc-950"
            >
              <div className="relative mb-2">
                <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-3.5 text-muted-foreground" />
                <Input
                  value={techSearch}
                  onChange={(e) => setTechSearch(e.target.value)}
                  placeholder="گەڕان بە ناو یان شار..."
                  className="h-9 rounded-xl ps-8 text-xs"
                />
              </div>

              <div className="mb-1.5 flex items-center justify-between px-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSelectedTechIds(technicians.map((t) => t.id))}
                  className="font-bold text-brand hover:underline dark:text-[#7da0ff]"
                >
                  هەڵبژاردنی هەمووی
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTechIds([])}
                  className="font-semibold text-muted-foreground hover:text-foreground"
                >
                  پاککردنەوە
                </button>
              </div>

              <div className="no-scrollbar max-h-60 overflow-y-auto overscroll-contain">
                {filteredTechOptions.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">هیچ وەستایەک نەدۆزرایەوە</p>
                ) : (
                  filteredTechOptions.map((t) => {
                    const active = selectedTechIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTech(t.id)}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors",
                          active ? "bg-brand/10 dark:bg-brand/20" : "hover:bg-muted/60 dark:hover:bg-zinc-900",
                        )}
                      >
                        <UserAvatar
                          name={t.fullName}
                          src={t.avatarUrl}
                          className="size-8 shrink-0"
                          fallbackClassName="bg-brand/10 text-[10px] font-bold text-brand"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-foreground">{t.fullName}</p>
                          <p className="truncate text-[10.5px] text-muted-foreground">{t.city}</p>
                        </div>
                        <span
                          className={cn(
                            "grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
                            active
                              ? "border-brand bg-brand text-white"
                              : "border-border bg-white dark:border-white/20 dark:bg-zinc-900",
                          )}
                        >
                          {active && <Check className="size-3.5" />}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </PopoverContent>
          </Popover>

          {/* City Select */}
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger className="h-11! w-full rounded-2xl border-border/80 bg-muted/35 text-xs font-semibold dark:border-white/10 dark:bg-zinc-900">
              <span className="inline-flex items-center gap-1.5 truncate">
                <MapPin className="size-4 shrink-0 text-brand dark:text-[#7da0ff]" />
                <SelectValue placeholder="هەموو شارەکان" />
              </span>
            </SelectTrigger>
            <SelectContent position="popper" className="max-h-64">
              <SelectItem value="ALL">هەموو شارەکان</SelectItem>
              {CITIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Select */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-11! w-full rounded-2xl border-border/80 bg-muted/35 text-xs font-semibold dark:border-white/10 dark:bg-zinc-900">
              <SelectValue placeholder="هەموو دۆخەکان" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="ALL">هەموو دۆخەکان</SelectItem>
              {(Object.keys(STATUS_META) as BookingStatus[]).map((st) => (
                <SelectItem key={st} value={st}>
                  {STATUS_META[st].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Removable chips for selected technicians */}
        {selectedTechs.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {selectedTechs.map((t) => (
              <span
                key={t.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/8 py-1 ps-2.5 pe-1.5 text-[11px] font-bold text-brand dark:border-brand/40 dark:bg-brand/20 dark:text-[#7da0ff]"
              >
                {t.fullName}
                <button
                  type="button"
                  onClick={() => toggleTech(t.id)}
                  aria-label={`لابردنی ${t.fullName}`}
                  className="grid size-4 place-items-center rounded-full hover:bg-brand/20"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Live KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/6 p-4 shadow-2xs dark:border-emerald-500/25 dark:bg-emerald-500/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">داهاتی ئەمڕۆ</span>
            <span className="grid size-8 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <Wallet className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-base font-extrabold text-foreground tabular-nums sm:text-xl">
            {formatPrice(todayRevenue, "IQD")}
          </p>
        </div>

        <div className="rounded-3xl border border-brand/20 bg-brand/6 p-4 shadow-2xs dark:border-brand/30 dark:bg-brand/12">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-brand dark:text-[#8fb0ff]">داهاتی ڕاپۆرت</span>
            <span className="grid size-8 place-items-center rounded-xl bg-brand/15 text-brand dark:text-[#8fb0ff]">
              <Wallet className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-base font-extrabold text-foreground tabular-nums sm:text-xl">
            {formatPrice(summary.revenue, "IQD")}
          </p>
        </div>

        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-2xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">کارە تەواوبووەکان</span>
            <span className="grid size-8 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-300">
              <CheckCircle2 className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-extrabold text-foreground tabular-nums sm:text-2xl">
            {summary.completed}
            <span className="ms-1 text-xs font-semibold text-muted-foreground">/ {summary.total}</span>
          </p>
        </div>

        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-2xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">چالاک / هەڵوەشاوە</span>
            <span className="grid size-8 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-300">
              <Briefcase className="size-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-extrabold text-foreground tabular-nums sm:text-2xl">
            {summary.active}
            <span className="mx-1.5 text-sm text-muted-foreground">/</span>
            <span className="text-rose-500">{summary.cancelled}</span>
          </p>
        </div>
      </div>

      {/* Per-Technician Report (Cards on Mobile, Table on Desktop) */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-xs dark:border-white/10 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
          <h3 className="text-sm font-bold text-foreground sm:text-base">ڕاپۆرتی وەستا بە وەستا</h3>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground tabular-nums dark:bg-zinc-900">
            {techRows.length} وەستا
          </span>
        </div>

        {/* Mobile Cards */}
        <div className="grid divide-y divide-border/60 md:hidden">
          {techRows.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-muted-foreground">هیچ وەستایەک نەدۆزرایەوە</p>
          ) : (
            techRows.map((row) => (
              <div key={row.tech.id} className="grid gap-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      name={row.tech.fullName}
                      src={row.tech.avatarUrl}
                      className="size-9 shrink-0"
                      fallbackClassName="bg-brand/10 text-xs font-bold text-brand"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">{row.tech.fullName}</p>
                      <p className="text-[11px] text-muted-foreground">{row.tech.city}</p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/12 px-2 py-0.5 text-xs font-bold text-amber-600 tabular-nums dark:text-amber-300">
                    <Star className="size-3 fill-current" />
                    {row.tech.averageRating.toFixed(1)}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 rounded-2xl bg-muted/40 p-2.5 text-center dark:bg-zinc-900/70">
                  <div>
                    <span className="block text-[10px] text-muted-foreground">تەواوبوو</span>
                    <span className="text-xs font-extrabold text-emerald-600 tabular-nums">{row.completed}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-muted-foreground">چالاک</span>
                    <span className="text-xs font-extrabold text-brand tabular-nums dark:text-[#7da0ff]">{row.active}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-muted-foreground">هەڵوەشاوە</span>
                    <span className="text-xs font-extrabold text-rose-500 tabular-nums">{row.cancelled}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-muted-foreground">داهات</span>
                    <span className="text-[11px] font-extrabold text-foreground tabular-nums">
                      {formatPrice(row.revenue, "IQD")}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-start text-xs">
            <thead className="bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-start font-bold">وەستا</th>
                <th className="px-4 py-3 text-start font-bold">شار</th>
                <th className="px-4 py-3 text-start font-bold">تەواوبوو</th>
                <th className="px-4 py-3 text-start font-bold">چالاک</th>
                <th className="px-4 py-3 text-start font-bold">هەڵوەشاوە</th>
                <th className="px-4 py-3 text-start font-bold">کۆی داهات</th>
                <th className="px-5 py-3 text-start font-bold">ئەستێرە</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {techRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    هیچ وەستایەک نەدۆزرایەوە
                  </td>
                </tr>
              ) : (
                techRows.map((row) => (
                  <tr key={row.tech.id} className="hover:bg-muted/25">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          name={row.tech.fullName}
                          src={row.tech.avatarUrl}
                          className="size-8 shrink-0"
                          fallbackClassName="bg-brand/10 text-[10px] font-bold text-brand"
                        />
                        <span className="font-bold text-foreground">{row.tech.fullName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{row.tech.city}</td>
                    <td className="px-4 py-3 font-bold text-emerald-600 tabular-nums">{row.completed}</td>
                    <td className="px-4 py-3 font-bold text-brand tabular-nums dark:text-[#7da0ff]">{row.active}</td>
                    <td className="px-4 py-3 font-bold text-rose-500 tabular-nums">{row.cancelled}</td>
                    <td className="px-4 py-3 font-extrabold text-foreground tabular-nums">
                      {formatPrice(row.revenue, "IQD")}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1 font-bold text-amber-500 tabular-nums">
                        <Star className="size-3.5 fill-amber-500" />
                        {row.tech.averageRating.toFixed(1)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filtered Jobs Report (Cards on Mobile, Table on Desktop) */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-xs dark:border-white/10 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
          <h3 className="text-sm font-bold text-foreground sm:text-base">وردەکاریی کارەکان</h3>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground tabular-nums dark:bg-zinc-900">
            {filteredBookings.length} کار
          </span>
        </div>

        {/* Mobile Cards */}
        <div className="grid divide-y divide-border/60 md:hidden">
          {filteredBookings.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-muted-foreground">هیچ کارێک بۆ ئەم فلتەرە نەدۆزرایەوە</p>
          ) : (
            filteredBookings.map((b) => (
              <div key={b.id} className="grid gap-2 p-4 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">{b.service.titleKu}</p>
                    <p dir="ltr" className="text-start font-mono text-[11px] text-muted-foreground">
                      {b.bookingCode}
                    </p>
                  </div>
                  <span className={cn("shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold", STATUS_META[b.status].className)}>
                    {STATUS_META[b.status].label}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
                  <span>
                    {b.customer.fullName} · {b.technician?.fullName ?? "بێ وەستا"}
                  </span>
                  <span className="font-extrabold text-foreground tabular-nums">
                    {b.finalPrice || b.quotedPrice ? formatPrice(b.finalPrice ?? b.quotedPrice ?? 0, b.currency) : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{b.address.city}</span>
                  <span className="tabular-nums">{formatDateTime(b.createdAt)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-start text-xs">
            <thead className="bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-start font-bold">کۆد</th>
                <th className="px-4 py-3 text-start font-bold">خزمەتگوزاری</th>
                <th className="px-4 py-3 text-start font-bold">کڕیار</th>
                <th className="px-4 py-3 text-start font-bold">وەستا</th>
                <th className="px-4 py-3 text-start font-bold">شار</th>
                <th className="px-4 py-3 text-start font-bold">دۆخ</th>
                <th className="px-4 py-3 text-start font-bold">بەروار</th>
                <th className="px-5 py-3 text-start font-bold">نرخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                    هیچ کارێک بۆ ئەم فلتەرە نەدۆزرایەوە
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-muted/25">
                    <td dir="ltr" className="px-5 py-3 font-mono font-bold text-muted-foreground">
                      {b.bookingCode}
                    </td>
                    <td className="px-4 py-3 font-bold text-foreground">{b.service.titleKu}</td>
                    <td className="px-4 py-3 text-muted-foreground">{b.customer.fullName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{b.technician?.fullName ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{b.address.city}</td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-bold", STATUS_META[b.status].className)}>
                        {STATUS_META[b.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums">{formatDateTime(b.createdAt)}</td>
                    <td className="px-5 py-3 font-bold text-foreground tabular-nums">
                      {b.finalPrice || b.quotedPrice ? formatPrice(b.finalPrice ?? b.quotedPrice ?? 0, b.currency) : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
