"use client";

import {
  BarChart3,
  Briefcase,
  Calendar,
  CheckCircle2,
  FileDown,
  RotateCcw,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    setCity("ALL");
    setStatusFilter("ALL");
  };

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
      selectedTechIds.length === 0
        ? "هەموو وەستاکان"
        : technicians
            .filter((t) => selectedTechIds.includes(t.id))
            .map((t) => t.fullName)
            .join("، ");

    const techTableRows = techRows
      .map(
        (r, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${r.tech.fullName}</strong></td>
        <td>${r.tech.city}</td>
        <td>${r.completed}</td>
        <td>${r.active}</td>
        <td>${r.cancelled}</td>
        <td><strong>${formatPrice(r.revenue, "IQD")}</strong></td>
        <td>★ ${r.tech.averageRating.toFixed(1)}</td>
      </tr>`,
      )
      .join("");

    const jobTableRows = filteredBookings
      .map(
        (b, i) => `
      <tr>
        <td>${i + 1}</td>
        <td dir="ltr">${b.bookingCode}</td>
        <td>${b.service.titleKu}</td>
        <td>${b.customer.fullName}</td>
        <td>${b.technician?.fullName ?? "دیارینەکراو"}</td>
        <td>${b.address.city}</td>
        <td>${STATUS_META[b.status].label}</td>
        <td><strong>${b.finalPrice || b.quotedPrice ? formatPrice(b.finalPrice ?? b.quotedPrice ?? 0, b.currency) : "-"}</strong></td>
      </tr>`,
      )
      .join("");

    const html = `<!DOCTYPE html>
<html lang="ckb" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>ڕاپۆرتی ${APP_NAME} - ${rangeLabel}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", Tahoma, Arial, sans-serif;
      color: #0f172a;
      background: #fff;
      margin: 0;
      padding: 0;
      line-height: 1.5;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #2952cc;
      padding-bottom: 14px;
      margin-bottom: 18px;
    }
    .brand { font-size: 24px; font-weight: 800; color: #2952cc; margin: 0; }
    .sub { font-size: 12px; color: #64748b; margin: 2px 0 0; }
    .meta { text-align: left; font-size: 11px; color: #475569; }
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 20px;
    }
    .kpi {
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 12px;
      background: #f8fafc;
    }
    .kpi-label { font-size: 11px; color: #64748b; }
    .kpi-value { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 4px; }
    h2 {
      font-size: 15px;
      font-weight: 800;
      color: #0f172a;
      margin: 18px 0 8px;
      padding-right: 8px;
      border-right: 4px solid #2952cc;
    }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-bottom: 16px; }
    th {
      background: #eff6ff;
      color: #1e3a8a;
      font-weight: 700;
      text-align: right;
      padding: 8px;
      border: 1px solid #dbeafe;
    }
    td {
      padding: 7px 8px;
      border: 1px solid #e2e8f0;
      text-align: right;
    }
    tr:nth-child(even) td { background: #f8fafc; }
    .footer {
      margin-top: 20px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      font-size: 11px;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="brand">${APP_NAME} — ڕاپۆرتی فەرمیی کار و داهات</h1>
      <p class="sub">ماوە: ${rangeLabel} | وەستا: ${techLabel} | شار: ${city === "ALL" ? "هەموو شارەکان" : city}</p>
    </div>
    <div class="meta">
      <div>بەرواری دەرهێنان:</div>
      <div dir="ltr"><strong>${new Date().toLocaleString("en-GB")}</strong></div>
    </div>
  </div>

  <div class="kpis">
    <div class="kpi">
      <div class="kpi-label">داهاتی ئەمڕۆ</div>
      <div class="kpi-value">${formatPrice(todayRevenue, "IQD")}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">کۆی داهاتی ڕاپۆرت</div>
      <div class="kpi-value">${formatPrice(summary.revenue, "IQD")}</div>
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

  <h2>وردەکاریی کارەکان (${filteredBookings.length})</h2>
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

  <div class="footer">© ${APP_NAME} — سیستەمی بەڕێوەبردنی خزمەتگوزاری و ناردنی تەکنیکار</div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <div className="grid gap-6">
      {/* Filter Controls Card */}
      <div className="grid gap-4 rounded-3xl border border-border/80 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-5 text-brand" />
            <h2 className="text-base font-bold text-foreground">ڕاپۆرت و داهاتی وەستا و کارەکان</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetFilters}
              className="h-9 rounded-full text-xs font-semibold"
            >
              <RotateCcw className="size-3.5" />
              پاککردنەوە
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleDownloadPdf}
              className="h-9 rounded-full bg-brand px-4 text-xs font-bold text-white shadow-xs shadow-brand/25 hover:bg-brand-600"
            >
              <FileDown className="size-4" />
              دابەزاندن بە PDF
            </Button>
          </div>
        </div>

        {/* Time range pills + City + Status */}
        <div className="flex flex-wrap items-center gap-2">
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
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors",
                range === opt.id
                  ? "border-brand bg-brand text-white"
                  : "border-border/80 bg-muted/40 text-muted-foreground hover:text-foreground dark:border-white/10",
              )}
            >
              {opt.id === "custom" && <Calendar className="size-3.5" />}
              {opt.label}
            </button>
          ))}

          <Select value={city} onValueChange={setCity}>
            <SelectTrigger className="h-9 w-40 rounded-full border-border/80 bg-muted/40 text-xs font-semibold dark:border-white/10">
              <SelectValue placeholder="هەموو شارەکان" />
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

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-40 rounded-full border-border/80 bg-muted/40 text-xs font-semibold dark:border-white/10">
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

        {range === "custom" && (
          <div className="grid max-w-md grid-cols-2 gap-3">
            <div className="grid gap-1">
              <span className="text-[11px] font-semibold text-muted-foreground">لە بەرواری</span>
              <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
            <div className="grid gap-1">
              <span className="text-[11px] font-semibold text-muted-foreground">تا بەرواری</span>
              <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="h-9 rounded-xl text-xs" />
            </div>
          </div>
        )}

        {/* Multi-select Technicians */}
        <div className="grid gap-2 border-t border-border/60 pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Users className="size-3.5 text-brand" />
            هەڵبژاردنی وەستا (یەک وەستا، چەند وەستایەک یان هەموویان):
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTechIds([])}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-bold transition-colors",
                selectedTechIds.length === 0
                  ? "border-brand bg-brand/12 text-brand dark:bg-brand/25 dark:text-[#7da0ff]"
                  : "border-border/80 bg-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              هەموو وەستاکان ({technicians.length})
            </button>
            {technicians.map((t) => {
              const active = selectedTechIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTech(t.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-border/80 bg-muted/30 text-foreground/80 hover:border-brand/40",
                  )}
                >
                  {t.fullName}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">داهاتی ئەمڕۆ</span>
            <Wallet className="size-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-lg font-extrabold text-foreground tabular-nums">
            {formatPrice(todayRevenue, "IQD")}
          </p>
        </div>

        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">داهاتی ڕاپۆرت</span>
            <Wallet className="size-4 text-brand" />
          </div>
          <p className="mt-2 text-lg font-extrabold text-foreground tabular-nums">
            {formatPrice(summary.revenue, "IQD")}
          </p>
        </div>

        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">کارە تەواوبووەکان</span>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground tabular-nums">
            {summary.completed}
            <span className="ms-1 text-xs font-semibold text-muted-foreground">/ {summary.total}</span>
          </p>
        </div>

        <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">چالاک / هەڵوەشاوە</span>
            <Briefcase className="size-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-foreground tabular-nums">
            {summary.active}
            <span className="mx-1.5 text-sm text-muted-foreground">/</span>
            <span className="text-rose-500">{summary.cancelled}</span>
          </p>
        </div>
      </div>

      {/* Per-Technician Table */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-xs dark:border-white/10 dark:bg-zinc-950">
        <div className="border-b border-border/60 px-5 py-4">
          <h3 className="text-sm font-bold text-foreground">ڕاپۆرتی وەستا بە وەستا ({techRows.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-start font-bold">وەستا</th>
                <th className="px-4 py-3 text-start font-bold">شار</th>
                <th className="px-4 py-3 text-start font-bold">تەواوبوو</th>
                <th className="px-4 py-3 text-start font-bold">چالاک</th>
                <th className="px-4 py-3 text-start font-bold">هەڵوەشاوە</th>
                <th className="px-4 py-3 text-start font-bold">کۆی داهات</th>
                <th className="px-4 py-3 text-start font-bold">ئەستێرە</th>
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
                  <tr key={row.tech.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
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
                    <td className="px-4 py-3 font-bold text-brand tabular-nums">{row.active}</td>
                    <td className="px-4 py-3 font-bold text-rose-500 tabular-nums">{row.cancelled}</td>
                    <td className="px-4 py-3 font-extrabold text-foreground tabular-nums">
                      {formatPrice(row.revenue, "IQD")}
                    </td>
                    <td className="px-4 py-3">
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

      {/* Filtered Jobs Table */}
      <div className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-xs dark:border-white/10 dark:bg-zinc-950">
        <div className="border-b border-border/60 px-5 py-4">
          <h3 className="text-sm font-bold text-foreground">وردەکاریی کارەکان ({filteredBookings.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-start font-bold">کۆد</th>
                <th className="px-4 py-3 text-start font-bold">خزمەتگوزاری</th>
                <th className="px-4 py-3 text-start font-bold">کڕیار</th>
                <th className="px-4 py-3 text-start font-bold">وەستا</th>
                <th className="px-4 py-3 text-start font-bold">شار</th>
                <th className="px-4 py-3 text-start font-bold">دۆخ</th>
                <th className="px-4 py-3 text-start font-bold">بەروار</th>
                <th className="px-4 py-3 text-start font-bold">نرخ</th>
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
                  <tr key={b.id} className="hover:bg-muted/20">
                    <td dir="ltr" className="px-4 py-3 font-mono font-bold text-muted-foreground">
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
                    <td className="px-4 py-3 font-bold text-foreground tabular-nums">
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
