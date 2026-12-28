import {
  CalculationRequest,
  CalculationResponse,
} from "../types/falsePosition";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export async function calculateFalsePosition(
  data: CalculationRequest,
): Promise<CalculationResponse> {
  const response = await fetch(`${API_URL}/api/false-position`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const responseData = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      typeof responseData?.detail === "string"
        ? responseData.detail
        : "خطا در ارتباط با سرور محاسبات",
    );
  }

  return responseData as CalculationResponse;
}
