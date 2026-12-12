"use client";

import { useEffect, useRef } from "react";
import "mathlive";

interface MathFormulaProps {
  equation: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  className?: string;
}

export default function MathFormula({
  equation,
  onChange,
  readOnly = true,
  className = "",
}: MathFormulaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mathFieldRef = useRef<
    | (HTMLElement & {
        value: string;
        readOnly: boolean;
        getValue: (format?: string) => string;
      })
    | null
  >(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mathField = document.createElement("math-field") as HTMLElement & {
      value: string;
      readOnly: boolean;
      getValue: (format?: string) => string;
    };

    mathField.value = equation;
    mathField.readOnly = readOnly;

    mathField.style.width = "100%";
    mathField.style.minHeight = "45px";
    mathField.style.fontSize = "20px";
    mathField.style.fontFamily = "var(--font-main), Vazirmatn, sans-serif";
    mathField.style.color = "#304B8E";
    mathField.style.padding = "8px";
    mathField.style.background = "transparent";
    mathField.style.border = "none";
    mathField.style.outline = "none";

    const handleInput = () => {
      onChange?.(mathField.getValue("ascii-math"));
    };

    mathField.addEventListener("input", handleInput);

    container.appendChild(mathField);
    mathFieldRef.current = mathField;

    return () => {
      mathField.removeEventListener("input", handleInput);
      container.replaceChildren();
      mathFieldRef.current = null;
    };
  }, [readOnly, onChange, equation]);

  useEffect(() => {
    if (mathFieldRef.current && mathFieldRef.current.value !== equation) {
      mathFieldRef.current.value = equation;
    }
  }, [equation]);

  return <div ref={containerRef} dir="ltr" className={className} />;
}
