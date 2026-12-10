import { Input } from "@/components/ui/input";
import { Calendar } from "lucide-react";
import { useFilters } from "@/app/providers/filter-provider";

const MIN_DATE = "2020-01-01";

function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function FilterBarDate() {
  const { getFilterString, setFilter } = useFilters();
  const today = getTodayDate();
  const startDate = getFilterString("start_date") || "";
  const endDate = getFilterString("end_date") || "";

  const clampDate = (key: "start_date" | "end_date", value: string) => {
    if (!value) return;

    let clamped = value;
    if (clamped < MIN_DATE) clamped = MIN_DATE;
    if (clamped > today) clamped = today;

    if (key === "start_date" && endDate && clamped > endDate) {
      clamped = endDate;
    } else if (key === "end_date" && startDate && clamped < startDate) {
      clamped = startDate;
    }

    if (clamped !== value) {
      setFilter(key, clamped);
    }
  };

  return (
    <div className="flex items-center gap-3 shrink-0">
      <div className="flex items-center gap-2 relative">
        <label className="text-slate-600 font-medium text-sm flex items-center gap-1.5">
          <Calendar className="size-4 text-slate-400" />
          From
        </label>
        <Input
          type="date"
          min={MIN_DATE}
          max={endDate && endDate < today ? endDate : today}
          className="w-37.5 bg-white shadow-sm text-slate-600"
          value={startDate}
          onChange={(e) => setFilter("start_date", e.target.value)}
          onBlur={(e) => clampDate("start_date", e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2 relative">
        <label className="text-slate-600 font-medium text-sm">To</label>
        <Input
          type="date"
          min={startDate && startDate > MIN_DATE ? startDate : MIN_DATE}
          max={today}
          className="w-37.5 bg-white shadow-sm text-slate-600"
          value={endDate}
          onChange={(e) => setFilter("end_date", e.target.value)}
          onBlur={(e) => clampDate("end_date", e.target.value)}
        />
      </div>
    </div>
  );
}
