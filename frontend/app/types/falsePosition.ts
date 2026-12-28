export interface CalculationRequest {
  equation: string;
  a: number;
  b: number;
  tol: number;
  max_iter: number;
}

export interface ChartPoint {
  x: number;
  y: number;
}

export interface CalculationStep {
  step: number;
  a: number;
  b: number;
  fa: number;
  fb: number;
  c: number;
  fc: number;
  product_fa_fc: number;
  abs_error: number | null;
  rel_error_percent: number | null;
  updated_bound: "a" | "b" | "done";
  reason: string;
  secant_line: ChartPoint[];
}

export interface ErrorChartPoint {
  step: number;
  c: number;
  abs_error: number | null;
  abs_fc: number;
}

export interface AnalysisMetrics {
  final_root: number;
  total_steps: number;
  converged: boolean;
  final_abs_error: number | null;
  final_rel_error_percent: number | null;
  final_residual: number;
  fixed_endpoint: "a" | "b" | null;
  a_updates: number;
  b_updates: number;
  convergence_ratio: number | null;
}

export interface Analysis {
  metrics: AnalysisMetrics;
  results_review: string;
  accuracy_review: string;
  charts_review: string;
}

export interface CalculationResponse {
  equation: string;
  initial_interval: [number, number];
  tolerance: number;
  converged: boolean;
  final_root: number | null;
  total_steps: number;
  steps: CalculationStep[];
  charts: {
    function_curve: ChartPoint[];
    error_curve: ErrorChartPoint[];
  };
  analysis: Analysis;
}
