import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TotalHoursItems } from "../adminFetchAPI/getTotalHoursYear";
import "./MonthlyHoursChart.css";

interface MonthlyHoursChartProps {
  items: TotalHoursItems[];
}

export function MonthlyHoursChart({ items }: MonthlyHoursChartProps) {
  const chartData = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const item = items.find((entry) => entry.month === month);

    return {
      month,
      total_hours: item?.total_hours ?? 0,
    };
  });

  return (
    <section className="monthly-hours-chart" aria-labelledby="monthly-hours-title">
      <h2 id="monthly-hours-title">月別勤務時間</h2>
      {items.length === 0 ? (
        <p className="monthly-hours-chart__empty">データがありません</p>
      ) : (
        <div className="monthly-hours-chart__plot">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                interval={0}
                tick={{ fontSize: 12 }}
                tickFormatter={(month: number) => `${month}月`}
              />
              <YAxis unit="h" />
              <Tooltip formatter={(value) => [`${value ?? 0} h`, "勤務時間"]} />
              <Bar dataKey="total_hours" name="勤務時間" fill="#4f46e5" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
