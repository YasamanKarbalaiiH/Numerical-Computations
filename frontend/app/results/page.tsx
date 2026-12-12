"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import "mathlive";
import MathFormula from "../components/MathFormula";

interface InputData {
  equation: string;
  a: number;
  b: number;
  tolerance: number;
}

export default function ResultsPage() {
  const [input, setInput] = useState<InputData | null>(null);

  useEffect(() => {
    const savedData = sessionStorage.getItem("falsePositionInput");

    if (savedData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInput(JSON.parse(savedData));
    }
  }, []);

  if (!input) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-text-secondary">اطلاعاتی برای نمایش وجود ندارد.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-8 lg:px-12">
      <Link
        className=" rounded-xl bg-primary px-6 py-3.5 font-semibold text-white shadow-sm transition hover:bg-primary-dark  sm:w-auto"
        href="/"
      >
        بازگشت به خانه
      </Link>

      <div className="mx-auto mt-5 max-w-6xl">
        <h1 className="text-2xl font-bold text-primary-dark">
          نتایج محاسبات روش نابجایی
        </h1>

        <p className="mt-3 text-sm text-text-secondary">
          اطلاعات مسئله ارسال‌شده:
        </p>

        <div className="mt-6 rounded-2xl border border-border bg-white p-6">
          <div className="space-y-4">
            <div>
              <div>
                <p className="text-sm text-text-secondary">تابع</p>

                <MathFormula equation={input.equation} className="mt-2" />
              </div>
            </div>

            <div>
              <p className="text-sm text-text-secondary">بازه اولیه</p>
              <p dir="ltr" className="mt-1 font-semibold text-primary-dark">
                [{input.a}, {input.b}]
              </p>
            </div>

            <div>
              <p className="text-sm text-text-secondary">دقت</p>
              <p dir="ltr" className="mt-1 font-semibold text-primary-dark">
                {input.tolerance}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
