"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, Sigma } from "lucide-react";
import MathFormula from "./components/MathFormula";
import { calculateFalsePosition } from "./services/falsePosition";

export default function Home() {
  const router = useRouter();

  const [equation, setEquation] = useState("x^3 - 2x - 5");
  const [a, setA] = useState("2");
  const [b, setB] = useState("3");
  const [tolerance, setTolerance] = useState("1e-6");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    const inputData = {
      equation: equation.trim(),
      a: Number(a),
      b: Number(b),
      tolerance: Number(tolerance),
    };

    if (
      !inputData.equation ||
      !Number.isFinite(inputData.a) ||
      !Number.isFinite(inputData.b) ||
      !Number.isFinite(inputData.tolerance) ||
      inputData.a >= inputData.b ||
      inputData.tolerance <= 0
    ) {
      setError("لطفاً مقادیر ورودی را به‌درستی وارد کنید.");
      return;
    }

    setLoading(true);

    try {
      const result = await calculateFalsePosition({
        equation: inputData.equation,
        a: inputData.a,
        b: inputData.b,
        tol: inputData.tolerance,
        max_iter: 500,
      });

      sessionStorage.setItem("falsePositionInput", JSON.stringify(inputData));

      sessionStorage.setItem("falsePositionResult", JSON.stringify(result));

      router.push("/results");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ارتباط با سرور محاسبات برقرار نشد.",
      );

      setLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="flex w-full max-w-md flex-col items-center rounded-3xl border border-border bg-white px-6 py-12 shadow-sm">
          <video
            src="/videos/math2.webm"
            autoPlay
            loop
            muted
            playsInline
            className="mb-5 h-44 w-44 object-contain"
          />

          <span className="mt-4 text-xs text-text-muted">
            در حال انجام محاسبات...
          </span>

          <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-blue-bg">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <video
                src="/videos/math2.webm"
                autoPlay
                loop
                muted
                playsInline
                className="h-10 w-10 object-contain"
              />

              <h1 className="text-xl font-bold text-primary-dark">
                محاسبات عددی
              </h1>
            </div>

            <div>
              <p className="mt-1 text-sm text-text-secondary">
                پیاده‌سازی و بررسی الگوریتم‌های عددی
              </p>

              <p className="mt-1 text-sm text-text-secondary">
                استاد درس : دکتر ملاحسنی
              </p>

              <p className="mt-1 text-sm text-text-secondary">
                اعضای گروه : زینب زینلی ، یاسمن کربلایی
              </p>

              <p className="mt-1 text-sm text-text-secondary">پاییز 1405</p>
            </div>
          </div>
        </header>

        <section className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <span className="rounded-lg bg-blue-bg px-3 py-1 text-xs font-semibold text-primary-dark">
              سؤال اول
            </span>

            <span className="text-sm text-text-muted">
              False Position Method
            </span>
          </div>

          <h2 className="text-2xl font-bold text-text-primary sm:text-3xl">
            روش نابجایی
          </h2>

          <p className="mb-2 mt-4 text-text-secondary">صورت سوال:</p>

          <div className="flex items-center justify-start">
            <Image
              src="/problem.png"
              alt="صورت سوال روش نابجایی"
              width={600}
              height={200}
              className="h-auto max-w-full"
            />
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-text-secondary sm:text-base">
            در این بخش می‌توانید تابع موردنظر، بازه اولیه و دقت محاسبات را مشخص
            کنید و روند پیدا کردن ریشه معادله را به‌صورت مرحله‌به‌مرحله مشاهده
            کنید.
          </p>
        </section>

        <section className="mb-8 rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sigma />

              <h3 className="font-bold text-text-primary">
                رابطه ریاضی روش نابجایی
              </h3>
            </div>

            <span className="text-xs text-text-muted">Formula</span>
          </div>

          <div
            dir="ltr"
            className="overflow-x-auto rounded-xl bg-blue-bg px-4 py-5 text-center"
          >
            <p className="whitespace-nowrap text-lg font-semibold text-primary-dark sm:text-2xl">
              c = (a × f(b) - b × f(a)) / (f(b) - f(a))
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-7 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-text-primary">
                تنظیمات محاسبات
              </h3>

              <p className="mt-2 text-sm text-text-secondary">
                مقادیر ورودی الگوریتم را مشخص کنید.
              </p>
            </div>

            <div className="hidden h-11 w-11 items-center justify-center rounded-xl bg-blue-bg text-xl text-primary-dark sm:flex">
              <Calculator />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-text-primary">
                تابع f(x)
              </label>

              <MathFormula
                equation={equation}
                onChange={(value) => setEquation(value)}
                readOnly={false}
                className="w-full rounded-xl border border-border bg-background/50 text-left outline-none transition focus-within:border-primary focus-within:ring-4 focus-within:ring-blue-bg"
              />

              <p className="mt-2 text-xs text-text-muted">
                تابعی را وارد کنید که قصد یافتن ریشه آن را دارید.
              </p>
            </div>

            <div>
              <label className="mb-3 block text-sm font-semibold text-text-primary">
                بازه اولیه
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="a"
                    className="mb-2 block text-sm text-text-secondary"
                  >
                    نقطه شروع (a)
                  </label>

                  <input
                    id="a"
                    type="number"
                    step="any"
                    value={a}
                    onChange={(e) => setA(e.target.value)}
                    required
                    dir="ltr"
                    className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-left text-text-primary outline-none transition focus:border-primary focus:ring-4 focus:ring-blue-bg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="b"
                    className="mb-2 block text-sm text-text-secondary"
                  >
                    نقطه پایان (b)
                  </label>

                  <input
                    id="b"
                    type="number"
                    step="any"
                    value={b}
                    onChange={(e) => setB(e.target.value)}
                    required
                    dir="ltr"
                    className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-left text-text-primary outline-none transition focus:border-primary focus:ring-4 focus:ring-blue-bg"
                  />
                </div>
              </div>

              <div
                dir="ltr"
                className="mt-3 flex items-center justify-center gap-3 rounded-lg bg-blue-bg/70 px-3 py-2 text-sm text-primary-dark"
              >
                <span>[ a , b ]</span>
                <span className="text-text-muted">=</span>
                <span>
                  [ {a || "?"} , {b || "?"} ]
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="tolerance"
                className="mb-2 block text-sm font-semibold text-text-primary"
              >
                دقت محاسبات (Tolerance)
              </label>

              <input
                id="tolerance"
                type="text"
                value={tolerance}
                onChange={(e) => setTolerance(e.target.value)}
                dir="ltr"
                required
                className="w-full rounded-xl border border-border bg-background/50 px-4 py-3.5 text-left text-text-primary outline-none transition focus:border-primary focus:ring-4 focus:ring-blue-bg"
                placeholder="مثلاً: 1e-6"
              />

              <p className="mt-2 text-xs text-text-muted">
                هرچه مقدار دقت کوچک‌تر باشد، شرط توقف سخت‌گیرانه‌تر خواهد بود.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red/30 bg-red-bg p-4 text-sm leading-6 text-red"
              >
                {error}
              </div>
            )}

            <div className="border-t border-border pt-6 flex items-center justify-center">
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-white shadow-sm transition hover:bg-primary-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <span>شروع محاسبه</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
