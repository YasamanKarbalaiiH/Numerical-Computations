"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChartLine,
  CircleAlert,
  RotateCcw,
} from "lucide-react";
import MathFormula from "../components/MathFormula";
import type {
  CalculationResponse,
  CalculationStep,
  ChartPoint,
  ErrorChartPoint,
} from "../types/falsePosition";

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }

  const absValue = Math.abs(value);

  if (absValue !== 0 && (absValue < 0.000001 || absValue >= 1e10)) {
    return value.toExponential(4);
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 8,
  }).format(value);
}

function getPath(
  points: { x: number; y: number }[],
  width: number,
  height: number,
  padding: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
) {
  if (points.length === 0) return "";

  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  return points
    .map((point, index) => {
      const x = padding + ((point.x - minX) / rangeX) * (width - 2 * padding);

      const y =
        height - padding - ((point.y - minY) / rangeY) * (height - 2 * padding);

      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

function FunctionChart({
  points,
  secantPoints,
  root,
}: {
  points: ChartPoint[];
  secantPoints: { x: number; y: number }[];
  root: number;
}) {
  const width = 760;
  const height = 340;
  const padding = 45;

  const allPoints = [...points, ...secantPoints];

  if (allPoints.length === 0) {
    return (
      <p className="py-12 text-center text-text-muted">
        داده‌ای برای نمودار وجود ندارد.
      </p>
    );
  }

  const minX = Math.min(...allPoints.map((p) => p.x));
  const maxX = Math.max(...allPoints.map((p) => p.x));

  const minY = Math.min(0, ...allPoints.map((p) => p.y));
  const maxY = Math.max(0, ...allPoints.map((p) => p.y));

  const rangeY = maxY - minY || 1;
  const adjustedMinY = minY - rangeY * 0.1;
  const adjustedMaxY = maxY + rangeY * 0.1;

  const rangeX = maxX - minX || 1;
  const adjustedMinX = minX - rangeX * 0.05;
  const adjustedMaxX = maxX + rangeX * 0.05;

  const xZero =
    padding +
    ((0 - adjustedMinX) / (adjustedMaxX - adjustedMinX)) *
      (width - 2 * padding);

  const yZero =
    height -
    padding -
    ((0 - adjustedMinY) / (adjustedMaxY - adjustedMinY)) *
      (height - 2 * padding);

  const functionPath = getPath(
    points,
    width,
    height,
    padding,
    adjustedMinX,
    adjustedMaxX,
    adjustedMinY,
    adjustedMaxY,
  );

  const secantPath = getPath(
    secantPoints,
    width,
    height,
    padding,
    adjustedMinX,
    adjustedMaxX,
    adjustedMinY,
    adjustedMaxY,
  );

  const rootX =
    padding +
    ((root - adjustedMinX) / (adjustedMaxX - adjustedMinX)) *
      (width - 2 * padding);
  const xTicks = Array.from({ length: 6 }, (_, index) => {
    const value = adjustedMinX + (index / 5) * (adjustedMaxX - adjustedMinX);

    return {
      value,
      position:
        padding +
        ((value - adjustedMinX) / (adjustedMaxX - adjustedMinX)) *
          (width - 2 * padding),
    };
  });

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="min-w-140 w-full"
        role="img"
        aria-label="نمودار تابع و خط وتر"
      >
        <line
          x1={padding}
          y1={yZero}
          x2={width - padding}
          y2={yZero}
          stroke="#8998a5"
          strokeWidth="1"
        />
        {xTicks.map((tick, index) => (
          <g key={index}>
            <line
              x1={tick.position}
              y1={yZero - 4}
              x2={tick.position}
              y2={yZero + 4}
              stroke="#8998a5"
            />

            <text
              x={tick.position}
              y={yZero + 20}
              textAnchor="middle"
              fontSize="11"
              fill="#52677f"
            >
              {formatNumber(tick.value)}
            </text>
          </g>
        ))}

        <line
          x1={xZero}
          y1={padding}
          x2={xZero}
          y2={height - padding}
          stroke="#8998a5"
          strokeWidth="1"
        />

        <path
          d={functionPath}
          fill="none"
          stroke="#4688bd"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {secantPath && (
          <path
            d={secantPath}
            fill="none"
            stroke="#c62828"
            strokeWidth="2.5"
            strokeDasharray="7 5"
          />
        )}

        <line
          x1={rootX}
          y1={padding}
          x2={rootX}
          y2={height - padding}
          stroke="#16a34a"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />

        <text
          x={width - padding}
          y={yZero - 10}
          textAnchor="end"
          fontSize="12"
          fill="#52677f"
        >
          x
        </text>

        <text x={xZero + 10} y={padding + 8} fontSize="12" fill="#52677f">
          f(x)
        </text>

        <text
          x={rootX}
          y={height - 12}
          textAnchor="middle"
          fontSize="12"
          fill="#16a34a"
        >
          ریشه تقریبی
        </text>
      </svg>
    </div>
  );
}

function ErrorChart({ points }: { points: ErrorChartPoint[] }) {
  const width = 760;
  const height = 300;
  const padding = 45;

  const absErrorPoints = points.filter((point) => point.abs_error !== null);

  const fcPoints = points.map((point) => ({
    x: point.step,
    y: point.abs_fc,
  }));

  const errorPoints = absErrorPoints.map((point) => ({
    x: point.step,
    y: point.abs_error as number,
  }));

  const values = [...fcPoints, ...errorPoints].map((p) => p.y);

  if (values.length === 0) {
    return (
      <p className="py-12 text-center text-text-muted">
        داده‌ای برای نمودار وجود ندارد.
      </p>
    );
  }

  const minY = Math.min(0, ...values);
  const maxY = Math.max(...values);

  const maxX = Math.max(...points.map((p) => p.step), 1);
  const minX = 1;

  const xTickCount = Math.min(maxX, 6);

  const xTicks = Array.from({ length: xTickCount }, (_, index) => {
    const value =
      xTickCount === 1
        ? 1
        : Math.round(minX + (index / (xTickCount - 1)) * (maxX - minX));

    return {
      value,
      position:
        padding + ((value - minX) / (maxX - minX || 1)) * (width - 2 * padding),
    };
  });

  const rangeY = maxY - minY || 1;

  const adjustedMinY = minY - rangeY * 0.1;
  const adjustedMaxY = maxY + rangeY * 0.1;

  const errorPath = getPath(
    errorPoints,
    width,
    height,
    padding,
    minX,
    maxX,
    adjustedMinY,
    adjustedMaxY,
  );

  const fcPath = getPath(
    fcPoints,
    width,
    height,
    padding,
    minX,
    maxX,
    adjustedMinY,
    adjustedMaxY,
  );

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="min-w-140 w-full"
        role="img"
        aria-label="نمودار کاهش خطا"
      >
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          stroke="#8998a5"
        />

        <line
          x1={padding}
          y1={padding}
          x2={padding}
          y2={height - padding}
          stroke="#8998a5"
        />
        {xTicks.map((tick, index) => (
          <g key={index}>
            <line
              x1={tick.position}
              y1={height - padding - 4}
              x2={tick.position}
              y2={height - padding + 4}
              stroke="#8998a5"
            />

            <text
              x={tick.position}
              y={height - padding + 20}
              textAnchor="middle"
              fontSize="11"
              fill="#52677f"
            >
              {tick.value}
            </text>
          </g>
        ))}

        <path d={errorPath} fill="none" stroke="#c62828" strokeWidth="3" />

        <path
          d={fcPath}
          fill="none"
          stroke="#4688bd"
          strokeWidth="3"
          strokeDasharray="6 4"
        />

        {errorPoints.map((point, index) => {
          const x =
            padding +
            ((point.x - minX) / (maxX - minX || 1)) * (width - 2 * padding);

          const y =
            height -
            padding -
            ((point.y - adjustedMinY) / (adjustedMaxY - adjustedMinY)) *
              (height - 2 * padding);

          return (
            <circle key={`error-${index}`} cx={x} cy={y} r="4" fill="#c62828" />
          );
        })}

        {fcPoints.map((point, index) => {
          const x =
            padding +
            ((point.x - minX) / (maxX - minX || 1)) * (width - 2 * padding);

          const y =
            height -
            padding -
            ((point.y - adjustedMinY) / (adjustedMaxY - adjustedMinY)) *
              (height - 2 * padding);

          return (
            <circle key={`fc-${index}`} cx={x} cy={y} r="3" fill="#4688bd" />
          );
        })}

        <text
          x={width / 2}
          y={height - 8}
          textAnchor="middle"
          fontSize="12"
          fill="#52677f"
        >
          شماره مرحله
        </text>
      </svg>
    </div>
  );
}

function MetricCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-5">
      <p className="text-sm text-text-secondary">{title}</p>
      <p
        dir="ltr"
        className="mt-3 break-all text-xl font-bold text-primary-dark"
      >
        {value}
      </p>
      {description && (
        <p className="mt-2 text-xs text-text-muted">{description}</p>
      )}
    </div>
  );
}

export default function ResultsPage() {
  const [result, setResult] = useState<CalculationResponse | null>(null);
  const [visibleSteps, setVisibleSteps] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [selectedStepIndex, setSelectedStepIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const savedResult = sessionStorage.getItem("falsePositionResult");

      if (savedResult) {
        try {
          setResult(JSON.parse(savedResult));
        } catch {
          setResult(null);
        }
      }

      setLoading(false);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const selectedStep = useMemo(() => {
    if (!result || result.steps.length === 0) return null;

    return result.steps[selectedStepIndex] ?? result.steps[0];
  }, [result, selectedStepIndex]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-text-secondary">در حال دریافت نتایج...</p>
      </main>
    );
  }

  if (!result) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-4">
        <CircleAlert size={42} className="text-text-muted" />

        <p className="text-text-secondary">
          اطلاعاتی برای نمایش وجود ندارد. ابتدا محاسبات را انجام دهید.
        </p>

        <Link
          href="/"
          className="rounded-xl bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-dark"
        >
          بازگشت به صفحه اصلی
        </Link>
      </main>
    );
  }

  const stepsToShow = showAll
    ? result.steps
    : result.steps.slice(0, visibleSteps);

  const metrics = result.analysis.metrics;

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-primary-dark">
              نتایج محاسبات روش نابجایی
            </h1>

            <p className="mt-2 text-sm text-text-secondary">
              بررسی روند تکرارها، نمودارها و تحلیل نتایج الگوریتم
            </p>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-primary-dark"
          >
            <RotateCcw size={17} />
            محاسبه مجدد
          </Link>
        </div>

        <section className="mb-8 rounded-2xl border border-border bg-white p-5 sm:p-6">
          <h2 className="mb-5 text-lg font-bold text-primary-dark">
            اطلاعات مسئله
          </h2>

          <div className="grid  sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center flex-col">
              <p className="text-sm text-text-secondary">تابع</p>
              <MathFormula equation={result.equation} className="mt-2" />
            </div>

            <div className="flex items-center flex-col">
              <p className="text-sm text-text-secondary">بازه اولیه</p>
              <p dir="ltr" className="mt-2 font-semibold text-primary-dark">
                [{formatNumber(result.initial_interval[0])},{" "}
                {formatNumber(result.initial_interval[1])}]
              </p>
            </div>

            <div className="flex items-center flex-col">
              <p className="text-sm text-text-secondary">دقت محاسبات</p>
              <p dir="ltr" className="mt-2 font-semibold text-primary-dark">
                {formatNumber(result.tolerance)}
              </p>
            </div>

            <div className="flex items-center flex-col">
              <p className="text-sm text-text-secondary">وضعیت اجرا</p>

              <div className="mt-2 flex items-center gap-2">
                {result.converged ? (
                  <>
                    <CheckCircle2 size={19} className="text-green-600" />
                    <span className="font-semibold text-green-700">
                      همگرا شده
                    </span>
                  </>
                ) : (
                  <>
                    <CircleAlert size={19} className="text-red" />
                    <span className="font-semibold text-red">عدم همگرایی</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="mb-4 text-lg font-bold text-primary-dark">
            خلاصه نتایج
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="ریشه تقریبی"
              value={formatNumber(result.final_root)}
            />

            <MetricCard
              title="تعداد مراحل"
              value={formatNumber(result.total_steps)}
            />

            <MetricCard
              title="خطای مطلق نهایی"
              value={formatNumber(metrics.final_abs_error)}
            />

            <MetricCard
              title="باقیمانده نهایی |f(c)|"
              value={formatNumber(metrics.final_residual)}
            />
          </div>
        </section>

        <section className="mb-8 rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-primary-dark">
                جدول مراحل محاسبات
              </h2>

              <p className="mt-1 text-sm text-text-secondary">
                برای مشاهده روند الگوریتم، مراحل را به‌ترتیب باز کنید.
              </p>
            </div>

            <span className="rounded-lg bg-blue-bg px-3 py-2 text-sm font-semibold text-primary-dark">
              {stepsToShow.length} از {result.steps.length} مرحله
            </span>
          </div>

          <div className="mb-5 flex flex-wrap gap-3">
            <button
              onClick={() => {
                setShowAll(false);
                setVisibleSteps(1);
                setSelectedStepIndex(0);
              }}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary transition hover:bg-background"
            >
              شروع از مرحله اول
            </button>

            <button
              onClick={() => {
                setShowAll(true);
                setVisibleSteps(result.steps.length);
              }}
              className="rounded-lg bg-blue-bg px-4 py-2 text-sm font-semibold text-primary-dark transition hover:bg-primary-light"
            >
              نمایش همه مراحل
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-275 border-collapse text-center text-sm">
              <thead className="bg-blue-bg text-primary-dark">
                <tr>
                  {[
                    "مرحله",
                    "a",
                    "b",
                    "f(a)",
                    "f(b)",
                    "c",
                    "f(c)",
                    "خطای مطلق",
                    "خطای نسبی (%)",
                    "بازه جدید",
                    "دلیل تغییر بازه",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="border-b border-border px-4 py-4 font-bold"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {stepsToShow.map((step: CalculationStep, index) => (
                  <tr
                    key={step.step}
                    onClick={() => setSelectedStepIndex(index)}
                    className={`cursor-pointer border-b border-border transition hover:bg-blue-bg/50 ${
                      selectedStepIndex === index ? "bg-blue-bg/60" : "bg-white"
                    }`}
                  >
                    <td className="px-4 py-4 font-bold text-primary">
                      {step.step}
                    </td>

                    <td dir="ltr" className="px-4 py-4">
                      {formatNumber(step.a)}
                    </td>

                    <td dir="ltr" className="px-4 py-4">
                      {formatNumber(step.b)}
                    </td>

                    <td dir="ltr" className="px-4 py-4">
                      {formatNumber(step.fa)}
                    </td>

                    <td dir="ltr" className="px-4 py-4">
                      {formatNumber(step.fb)}
                    </td>

                    <td
                      dir="ltr"
                      className="px-4 py-4 font-semibold text-primary-dark"
                    >
                      {formatNumber(step.c)}
                    </td>

                    <td dir="ltr" className="px-4 py-4">
                      {formatNumber(step.fc)}
                    </td>

                    <td dir="ltr" className="px-4 py-4">
                      {formatNumber(step.abs_error)}
                    </td>

                    <td dir="ltr" className="px-4 py-4">
                      {formatNumber(step.rel_error_percent)}
                    </td>

                    <td className="px-4 py-4">
                      {step.updated_bound === "a"
                        ? "جایگزینی a"
                        : step.updated_bound === "b"
                          ? "جایگزینی b"
                          : "پایان"}
                    </td>

                    <td className="max-w-sm px-4 py-4 text-right leading-7 text-text-secondary">
                      {step.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!showAll && visibleSteps < result.steps.length && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-text-secondary">
                مرحله {visibleSteps} از {result.steps.length}
              </p>

              <button
                onClick={() => {
                  setVisibleSteps((previous) =>
                    Math.min(previous + 1, result.steps.length),
                  );

                  setSelectedStepIndex(visibleSteps);
                }}
                className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary-dark"
              >
                گام بعدی
                <ArrowLeft size={17} />
              </button>
            </div>
          )}

          {visibleSteps >= result.steps.length && !showAll && (
            <p className="mt-5 text-center text-sm font-semibold text-green-700">
              تمام مراحل محاسبات نمایش داده شدند.
            </p>
          )}
        </section>

        <section className="mb-8 rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-primary-dark">
                نمودار تابع و خط وتر
              </h2>

              <p className="mt-1 text-sm text-text-secondary">
                خط وتر مربوط به مرحله انتخاب‌شده در جدول نمایش داده می‌شود.
              </p>
            </div>

            {selectedStep && (
              <span className="rounded-lg bg-blue-bg px-3 py-2 text-sm text-primary-dark">
                مرحله {selectedStep.step}
              </span>
            )}
          </div>

          <FunctionChart
            points={result.charts.function_curve}
            secantPoints={selectedStep?.secant_line ?? []}
            root={result.final_root ?? 0}
          />

          <div className="mt-4 flex flex-wrap gap-5 text-sm">
            <div className="flex items-center gap-2">
              <span className="h-1 w-7 rounded bg-primary" />
              <span className="text-text-secondary">منحنی تابع</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-1 w-7 rounded bg-red" />
              <span className="text-text-secondary">خط وتر</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-1 w-7 rounded bg-green-600" />
              <span className="text-text-secondary">ریشه تقریبی</span>
            </div>
          </div>
        </section>

        <section className="mb-8 rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-primary-dark">
              نمودار کاهش خطا
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              روند تغییر خطای مطلق و مقدار باقیمانده تابع در تکرارها
            </p>
          </div>

          <ErrorChart points={result.charts.error_curve} />

          <div className="mt-4 flex flex-wrap gap-5 text-sm">
            <div className="flex items-center gap-2">
              <span className="h-1 w-7 rounded bg-red" />
              <span className="text-text-secondary">خطای مطلق</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-1 w-7 rounded bg-primary" />
              <span className="text-text-secondary">مقدار |f(c)|</span>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <div className="mb-5 flex items-center gap-2">
            <ChartLine className="text-primary" />

            <h2 className="text-lg font-bold text-primary-dark">تحلیل نتایج</h2>
          </div>

          <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="درصد خطای نسبی نهایی"
              value={formatNumber(metrics.final_rel_error_percent)}
            />

            <MetricCard
              title="تعداد به‌روزرسانی a"
              value={formatNumber(metrics.a_updates)}
            />

            <MetricCard
              title="تعداد به‌روزرسانی b"
              value={formatNumber(metrics.b_updates)}
            />

            <MetricCard
              title="نسبت همگرایی"
              value={formatNumber(metrics.convergence_ratio)}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <article className="rounded-2xl border border-border bg-white p-5">
              <h3 className="mb-3 font-bold text-primary-dark">بررسی نتایج</h3>

              <p className="text-sm leading-8 text-text-secondary">
                {result.analysis.results_review}
              </p>
            </article>

            <article className="rounded-2xl border border-border bg-white p-5">
              <h3 className="mb-3 font-bold text-primary-dark">دقت محاسبات</h3>

              <p className="text-sm leading-8 text-text-secondary">
                {result.analysis.accuracy_review}
              </p>
            </article>

            <article className="rounded-2xl border border-border bg-white p-5">
              <h3 className="mb-3 font-bold text-primary-dark">
                تحلیل نمودارها
              </h3>

              <p className="text-sm leading-8 text-text-secondary">
                {result.analysis.charts_review}
              </p>
            </article>
          </div>
        </section>

        <div className="flex justify-center pb-8">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-border bg-white px-6 py-3 font-semibold text-primary-dark transition hover:bg-blue-bg"
          >
            <ArrowRight size={17} />
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </main>
  );
}
