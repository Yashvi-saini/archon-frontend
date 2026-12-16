"use client";

import React, { useMemo } from "react";
import type { HeatmapDay } from "../types";

interface ActivityHeatmapProps {
  days: HeatmapDay[];
}

const WEEKS_TO_SHOW = 52;
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function ActivityHeatmap({ days }: ActivityHeatmapProps) {
  const { weeks, monthHeaders, totalSessions, activeDays, thisWeekSessions } = useMemo(() => {
    const countByDate = new Map<string, number>();
    for (const day of days) {
      countByDate.set(day.date, (countByDate.get(day.date) ?? 0) + day.count);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Start on Sunday of the week (WEEKS_TO_SHOW - 1) weeks ago
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - today.getDay() - (WEEKS_TO_SHOW - 1) * 7);

    const builtWeeks: (HeatmapDay & { isFuture: boolean })[][] = [];
    const headers: { label: string; colIndex: number }[] = [];
    let lastMonth = -1;
    let total = 0;
    let active = 0;

    for (let w = 0; w < WEEKS_TO_SHOW; w++) {
      const week: (HeatmapDay & { isFuture: boolean })[] = [];
      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(startDate);
        cellDate.setDate(startDate.getDate() + w * 7 + d);
        const iso = toISODate(cellDate);
        const isFuture = cellDate > today;
        const count = isFuture ? 0 : countByDate.get(iso) ?? 0;

        if (!isFuture) {
          total += count;
          if (count > 0) active += 1;
        }

        if (d === 0 && cellDate.getMonth() !== lastMonth && !isFuture) {
          lastMonth = cellDate.getMonth();
          headers.push({ label: MONTH_NAMES[lastMonth], colIndex: w });
        }

        week.push({ date: iso, count, isFuture });
      }
      builtWeeks.push(week);
    }

    const currentWeek = builtWeeks[builtWeeks.length - 1] ?? [];
    const weekSum = currentWeek.reduce((sum, d) => sum + d.count, 0);

    return {
      weeks: builtWeeks,
      monthHeaders: headers,
      totalSessions: total,
      activeDays: active,
      thisWeekSessions: weekSum,
    };
  }, [days]);

  const getColor = (count: number, isFuture: boolean) => {
    if (isFuture) return "bg-transparent";
    if (count === 0) return "bg-zinc-100 dark:bg-zinc-800/60";
    if (count === 1) return "bg-primary/30";
    if (count === 2) return "bg-primary/60";
    return "bg-primary";
  };

  const weeklyGoal = 4;
  const onTrack = thisWeekSessions >= weeklyGoal;

  return (
    <div className="p-6 bg-white dark:bg-[#111318] border border-zinc-200/80 dark:border-zinc-800/80 rounded-xl shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
            System Design Practice Consistency
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {totalSessions} mock & quiz activities across the last {WEEKS_TO_SHOW} weeks
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400">
          <span>Less</span>
          <div className="w-2.5 h-2.5 rounded-xs bg-zinc-100 dark:bg-zinc-800/60" />
          <div className="w-2.5 h-2.5 rounded-xs bg-primary/30" />
          <div className="w-2.5 h-2.5 rounded-xs bg-primary/60" />
          <div className="w-2.5 h-2.5 rounded-xs bg-primary" />
          <span>More</span>
        </div>
      </div>

      <div className="w-full space-y-1">
        {/* Month labels aligned to 52-column grid */}
        <div className="flex items-center gap-2">
          <div className="w-7 shrink-0" />
          <div className="flex-1 grid grid-cols-[repeat(52,minmax(0,1fr))] gap-1 text-[10px] font-mono text-zinc-400 h-4">
            {weeks.map((_, wIdx) => {
              const header = monthHeaders.find((h) => h.colIndex === wIdx);
              return (
                <div key={wIdx} className="text-left overflow-visible whitespace-nowrap">
                  {header ? header.label : ""}
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-row x 52-column fluid grid (fits 100% width with no horizontal scroll) */}
        <div className="flex items-stretch gap-2">
          <div className="w-7 shrink-0 grid grid-rows-7 gap-1 text-[10px] font-mono text-zinc-400 select-none">
            {DAY_LABELS.map((label, idx) => (
              <div key={label} className="flex items-center">
                {idx % 2 === 1 ? label : ""}
              </div>
            ))}
          </div>

          <div className="flex-1 grid grid-cols-[repeat(52,minmax(0,1fr))] gap-1">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1">
                {week.map((day) => (
                  <div
                    key={day.date}
                    title={day.isFuture ? undefined : `${day.date}: ${day.count} architecture sessions`}
                    className={`w-full aspect-square rounded-xs ${getColor(day.count, day.isFuture)} ${
                      day.isFuture ? "" : "transition-transform hover:scale-125 cursor-pointer"
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 text-[11px] text-zinc-400 pt-1">
        <div className="flex flex-wrap items-center gap-4">
          <span>Consistency Goal: {weeklyGoal}+ sessions / week</span>
          <span className="text-zinc-500 dark:text-zinc-500">•</span>
          <span>
            Active Days: <strong className="text-zinc-900 dark:text-zinc-100">{activeDays}</strong>
          </span>
          <span>
            This Week: <strong className="text-zinc-900 dark:text-zinc-100">{thisWeekSessions}</strong>
          </span>
          <span>
            Weekly Avg:{" "}
            <strong className="text-zinc-900 dark:text-zinc-100">
              {(totalSessions / WEEKS_TO_SHOW).toFixed(1)}
            </strong>
          </span>
        </div>
        <span
          className={`font-semibold ${
            onTrack ? "text-emerald-600 dark:text-emerald-400" : "text-amber-500 dark:text-amber-400"
          }`}
        >
          {onTrack
            ? "Current: On Track"
            : `Current: ${weeklyGoal - thisWeekSessions} more this week`}
        </span>
      </div>
    </div>
  );
}
