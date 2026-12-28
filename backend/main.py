import math
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sympy import E, lambdify, symbols
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication_application,
    parse_expr,
    standard_transformations,
)

app = FastAPI(title="False Position Method API")

# فعال‌سازی CORS برای اتصال بدون خطا از سمت Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CalculationRequest(BaseModel):
    equation: str = Field(default="x^3 - 2x - 5", description="فرمول تابع بر حسب x")
    a: float = Field(default=2.0, description="کران اول بازه")
    b: float = Field(default=3.0, description="کران دوم بازه")
    tol: float = Field(default=1e-6, gt=0, description="تلورانس (دقت مطلوب)")
    max_iter: int = Field(default=100, ge=1, le=500, description="حداکثر تعداد تکرار")


def build_function(expr_str: str):
    """تبدیل رشته ورودی (مثل x^3 - 2x - 5) به تابع قابل اجرا"""
    x = symbols("x")
    transformations = standard_transformations + (
        implicit_multiplication_application,
        convert_xor,
    )
    try:
        expr = parse_expr(
            expr_str,
            local_dict={"x": x, "e": E},
            transformations=transformations,
        )
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="فرمول تابع نامعتبر است. لطفاً عبارتی مثل x^3 - 2x - 5 وارد کنید.",
        )

    if not expr.free_symbols.issubset({x}):
        raise HTTPException(
            status_code=400,
            detail="فرمول فقط باید شامل متغیر x باشد.",
        )

    return lambdify(x, expr, modules=["math"])


def safe_eval(func, val: float) -> float:
    try:
        res = float(func(val))
        if math.isnan(res) or math.isinf(res):
            raise ValueError
        return res
    except Exception:
        raise HTTPException(
            status_code=400,
            detail=f"تابع در نقطه x = {val} تعریف نشده یا مقدار عددی نامعتبر دارد.",
        )


def build_function_curve(func, a: float, b: float, sample_count: int = 80) -> List[dict]:
    """تولید نقاط منحنی تابع با حاشیه جزئی برای رسم زیباتر نمودار"""
    x_min, x_max = min(a, b), max(a, b)
    margin = (x_max - x_min) * 0.05
    start, end = x_min - margin, x_max + margin

    points = []
    for i in range(sample_count + 1):
        px = start + (end - start) * (i / sample_count)
        try:
            py = float(func(px))
            if not (math.isnan(py) or math.isinf(py)):
                points.append({"x": round(px, 6), "y": round(py, 6)})
        except Exception:
            continue
    return points


def build_analysis(
    req: CalculationRequest,
    steps: List[dict],
    converged: bool,
    a_updates: int,
    b_updates: int,
) -> dict:
    """تولید خودکار تحلیل نتایج، دقت محاسبات و تحلیل نمودارها"""
    last = steps[-1]
    total_steps = len(steps)
    final_root = last["c"]
    final_residual = abs(last["fc"])
    final_abs_error = last["abs_error"]
    final_rel_error_percent = last["rel_error_percent"]

    # تشخیص ثابت ماندن یکی از کران‌ها (ویژگی کلاسیک روش نابجایی در توابع محدب/مقعر)
    fixed_endpoint = None
    if total_steps >= 3:
        if b_updates == 0 and a_updates > 0:
            fixed_endpoint = "b"
        elif a_updates == 0 and b_updates > 0:
            fixed_endpoint = "a"

    # تخمین نرخ همگرایی خطی از نسبت دو خطای متوالی پایانی
    convergence_ratio = None
    valid_errors = [s["abs_error"] for s in steps if s["abs_error"] is not None and s["abs_error"] > 0]
    if len(valid_errors) >= 2:
        convergence_ratio = round(valid_errors[-1] / valid_errors[-2], 4)

    # ۱. متن بررسی نتایج
    if converged:
        results_text = (
            f"الگوریتم روش نابجایی برای معادله {req.equation} = 0 روی بازه [{req.a}, {req.b}] "
            f"پس از {total_steps} تکرار با موفقیت همگرا شد و ریشه تقریبی برابر با {final_root:.8f} به دست آمد. "
        )
    else:
        results_text = (
            f"الگوریتم پس از {total_steps} تکرار (سقف مجاز) هنوز به دقت درخواستی نرسیده است؛ "
            f"آخرین تقریب به‌دست‌آمده برابر با {final_root:.8f} است. "
        )

    if fixed_endpoint == "b":
        results_text += (
            f"در تمام مراحل، کران راست (b = {req.b}) ثابت ماند و تقریب‌ها به‌صورت یک‌طرفه از سمت کران چپ (a) "
            "به ریشه نزدیک شدند. این رفتار به‌دلیل یکنواخت بودن تقعر/تحدب تابع در این بازه رخ می‌دهد "
            "و باعث می‌شود همگرایی نسبت به حالت دوطرفه کمی کندتر شود."
        )
    elif fixed_endpoint == "a":
        results_text += (
            f"در تمام مراحل، کران چپ (a = {req.a}) ثابت ماند و تقریب‌ها به‌صورت یک‌طرفه از سمت کران راست (b) "
            "به ریشه نزدیک شدند که ناشی از انحنای یک‌جهته نمودار تابع در بازه اولیه است."
        )
    elif total_steps > 1:
        results_text += (
            f"در طول اجرا هر دو کران بازه ({a_updates} بار تغییر در a و {b_updates} بار تغییر در b) "
            "به‌روزرسانی شدند و بازه از هر دو طرف به سمت ریشه جمع شد."
        )

    # ۲. متن بررسی دقت محاسبات
    error_part = (
        f"خطای مطلق گام پایانی برابر با {final_abs_error:.2e} "
        f"(خطای نسبی {final_rel_error_percent:.6f}٪) "
        if final_abs_error is not None and final_rel_error_percent is not None
        else "ریشه در همان گام اول محاسبه شد "
    )
    accuracy_text = (
        f"دقت مورد نظر (تلورانس) برابر با {req.tol} تنظیم شده بود. "
        f"در مرحله پایانی، {error_part}و مقدار خطای باقیمانده تابع |f(c)| برابر با {final_residual:.2e} شد. "
    )
    if converged:
        accuracy_text += (
            "برقراری هم‌زمان شرط کوچک‌تر بودن |f(c)| و اختلاف دو تقریب متوالی از تلورانس نشان می‌دهد "
            "ریشه محاسبه‌شده دست‌کم تا حدود ۵ تا ۶ رقم اعشار معتبر و قابل اطمینان است."
        )
    else:
        accuracy_text += (
            "برای رسیدن به دقت مطلوب، می‌توانید تعداد حداکثر تکرار را افزایش دهید یا بازه اولیه را به ریشه نزدیک‌تر کنید."
        )

    # ۳. متن تحلیل نمودارها
    charts_text = (
        "در نمودار تابع و خطوط وتر، هر خط وتر نقاط (a, f(a)) و (b, f(b)) را به هم متصل می‌کند و محل برخورد آن "
        "با محور افقی تقریب جدید c را می‌سازد. با پیشرفت مراحل، شیب وترها پیوسته به سمت ریشه واقعی متمایل می‌شود. "
    )
    if convergence_ratio is not None:
        charts_text += (
            f"در نمودار کاهش خطا نیز روند نزولی و منظم |f(c)| و خطای مطلق دیده می‌شود؛ "
            f"نسبت کاهش خطا در گام‌های پایانی حدود {convergence_ratio} است که نشان‌دهنده "
            "همگرایی خطی (Linear Convergence) و پایدار روش نابجایی در این بازه است."
        )
    else:
        charts_text += "در نمودار کاهش خطا، افت سریع مقدار |f(c)| به سمت صفر نشان‌دهنده همگرایی صحیح الگوریتم است."

    return {
        "metrics": {
            "final_root": round(final_root, 10),
            "total_steps": total_steps,
            "converged": converged,
            "final_abs_error": final_abs_error,
            "final_rel_error_percent": final_rel_error_percent,
            "final_residual": final_residual,
            "fixed_endpoint": fixed_endpoint,
            "a_updates": a_updates,
            "b_updates": b_updates,
            "convergence_ratio": convergence_ratio,
        },
        "results_review": results_text,
        "accuracy_review": accuracy_text,
        "charts_review": charts_text,
    }


@app.post("/api/false-position")
def solve_false_position(req: CalculationRequest):
    if req.a == req.b:
        raise HTTPException(status_code=400, detail="دو سر بازه نباید برابر باشند.")

    f = build_function(req.equation)
    a, b = req.a, req.b
    fa = safe_eval(f, a)
    fb = safe_eval(f, b)

    function_curve = build_function_curve(f, req.a, req.b)

    # حالت خاص: اگر خود a یا b ریشه دقیق باشند
    if fa == 0 or fb == 0:
        exact_root = a if fa == 0 else b
        which = "a" if fa == 0 else "b"
        steps = [
            {
                "step": 1,
                "a": a,
                "b": b,
                "fa": fa,
                "fb": fb,
                "c": exact_root,
                "fc": 0.0,
                "product_fa_fc": 0.0,
                "abs_error": 0.0,
                "rel_error_percent": 0.0,
                "updated_bound": "done",
                "reason": f"مقدار تابع در نقطه {which} دقیقاً برابر صفر است؛ پس {exact_root} ریشه دقیق معادله است.",
                "secant_line": [{"x": a, "y": fa}, {"x": b, "y": fb}],
            }
        ]
        error_curve = [{"step": 1, "c": exact_root, "abs_error": 0.0, "abs_fc": 0.0}]
        analysis = build_analysis(req, steps, True, 0, 0)
        return {
            "equation": req.equation,
            "initial_interval": [req.a, req.b],
            "tolerance": req.tol,
            "converged": True,
            "final_root": exact_root,
            "total_steps": 1,
            "steps": steps,
            "charts": {"function_curve": function_curve, "error_curve": error_curve},
            "analysis": analysis,
        }

    # بررسی شرط مخالف‌العلامت بودن دو سر بازه
    if fa * fb > 0:
        raise HTTPException(
            status_code=400,
            detail=(
                f"مقادیر تابع در دو سر بازه هم‌علامت هستند "
                f"(f(a) = {fa:.4f} و f(b) = {fb:.4f}). "
                "برای شروع روش نابجایی باید علامت‌ها مخالف باشند."
            ),
        )

    steps: List[dict] = []
    error_curve: List[dict] = []
    c_prev: Optional[float] = None
    converged = False
    a_updates = 0
    b_updates = 0

    for step in range(1, req.max_iter + 1):
        if fb - fa == 0:
            break

        c = (a * fb - b * fa) / (fb - fa)
        fc = safe_eval(f, c)
        product = fa * fc

        abs_error = abs(c - c_prev) if c_prev is not None else None
        rel_error_percent = (
            (abs_error / abs(c)) * 100
            if (abs_error is not None and c != 0)
            else None
        )

        # بررسی شرط توقف و تولید دلیل فارسی
        if fc == 0 or (abs(fc) < req.tol and (abs_error is None or abs_error < req.tol)):
            updated_bound = "done"
            converged = True
            reason = (
                f"مقدار |f(c)| ({abs(fc):.2e}) و خطای گام به دقت مجاز ({req.tol}) رسیدند؛ "
                f"الگوریتم متوقف می‌شود و c = {c:.8f} ریشه نهایی است."
            )
        elif product < 0:
            updated_bound = "b"
            reason = (
                f"حاصل‌ضرب f(a) × f(c) منفی شد ({fa:.4f} × {fc:.4f} < 0)؛ "
                "یعنی مخالف‌العلامت هستند. پس ریشه در بازه [a, c] است و c جایگزین b می‌شود."
            )
        else:
            updated_bound = "a"
            reason = (
                f"حاصل‌ضرب f(a) × f(c) مثبت شد ({fa:.4f} × {fc:.4f} > 0)؛ "
                "یعنی هم‌علامت هستند. پس ریشه در بازه [c, b] است و c جایگزین a می‌شود."
            )

        steps.append(
            {
                "step": step,
                "a": round(a, 10),
                "b": round(b, 10),
                "fa": round(fa, 10),
                "fb": round(fb, 10),
                "c": round(c, 10),
                "fc": fc,
                "product_fa_fc": product,
                "abs_error": abs_error,
                "rel_error_percent": round(rel_error_percent, 8) if rel_error_percent is not None else None,
                "updated_bound": updated_bound,
                "reason": reason,
                "secant_line": [
                    {"x": round(a, 10), "y": round(fa, 10)},
                    {"x": round(b, 10), "y": round(fb, 10)},
                ],
            }
        )

        error_curve.append(
            {
                "step": step,
                "c": round(c, 10),
                "abs_error": abs_error,
                "abs_fc": abs(fc),
            }
        )

        if converged:
            break

        if updated_bound == "b":
            b, fb = c, fc
            b_updates += 1
        else:
            a, fa = c, fc
            a_updates += 1

        c_prev = c

    analysis = build_analysis(req, steps, converged, a_updates, b_updates)

    return {
        "equation": req.equation,
        "initial_interval": [req.a, req.b],
        "tolerance": req.tol,
        "converged": converged,
        "final_root": steps[-1]["c"] if steps else None,
        "total_steps": len(steps),
        "steps": steps,
        "charts": {
            "function_curve": function_curve,
            "error_curve": error_curve,
        },
        "analysis": analysis,
    }