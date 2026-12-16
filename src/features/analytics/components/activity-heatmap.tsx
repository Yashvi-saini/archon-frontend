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

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex flex-col gap-1">
            {/* Month labels */}
            <div className="flex items-center gap-1 pl-8 text-[10px] font-mono text-zinc-400 h-4">
              {weeks.map((_, wIdx) => {
                const header = monthHeaders.find((h) => h.colIndex === wIdx);
                return (
                  <div key={wIdx} className="w-3 shrink-0 text-left">
                    {header ? header.label : ""}
                  </div>
                );
              })}
            </div>

            {/* Grid with day-of-week labels */}
            <div className="flex gap-2">
              <div className="flex flex-col gap-1 text-[10px] font-mono text-zinc-400 pr-1 select-none">
                {DAY_LABELS.map((label, idx) => (
                  <div key={label} className="h-3 leading-[12px]">
                    {idx % 2 === 1 ? label : ""}
                  </div>
                ))}
              </div>

              <div className="flex gap-1">
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1">
                    {week.map((day) => (
                      <div
                        key={day.date}
                        title={day.isFuture ? undefined : `${day.date}: ${day.count} architecture sessions`}
                        className={`w-3 h-3 rounded-xs ${getColor(day.count, day.isFuture)} ${
                          day.isFuture ? "" : "transition-transform hover:scale-125 cursor-pointer"
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Summary metrics so the card feels balanced */}
        <div className="grid grid-cols-3 gap-4 lg:gap-6 px-4 py-3 rounded-lg bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200/60 dark:border-zinc-800/60 shrink-0">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Active Days</p>
            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mt-0.5">{activeDays}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">This Week</p>
            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mt-0.5">{thisWeekSessions}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Weekly Avg</p>
            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mt-0.5">
              {(totalSessions / WEEKS_TO_SHOW).toFixed(1)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
        <span>Consistency Goal: {weeklyGoal}+ sessions / week</span>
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
