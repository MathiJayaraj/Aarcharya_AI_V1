// src/types.ts
// Shared TypeScript types and interfaces for the Teacher Training & Optimization Platform

export interface AdaptiveStrategies {
  belowAverage: string;
  average: string;
  meritorious: string;
}

export interface PlannerModule {
  unit: string;
  title: string;
  weeks: string;
  topics: string[];
  learningObjectives: string[];
  adaptiveStrategies: AdaptiveStrategies;
  studyPlan?: string;
  worksheet?: WorksheetExercise[];
  onlineQuiz?: OnlineQuizQuestion[];
  teacherRubric?: string;
}

export interface Teacher {
  id: number;
  name: string;
  experience: number;
  engagement: number;
  availability: number;
}

export interface Allocation {
  classId: string;
  grade: string;
  subject: string;
  hoursRequired: number;
  topic: string;
  allocatedTeacher: Teacher | null;
  matchScore: number;
  reason: string;
  status: "Optimal" | "Acceptable" | "Unallocated";
}

export interface AllocationResult {
  allocations: Allocation[];
  metrics: {
    allocationRate: number;
    classifierAccuracyBenchmark: string;
  };
}

export interface StudentDataPoint {
  id: number;
  name: string;
  studyHours: number;
  actualScore: number;
  predictedScore: number;
  tier: "Below Average" | "Average" | "Meritorious";
}

export interface TierMetric {
  precision: number;
  recall: number;
  f1Score: number;
}

export interface AnalyticsResult {
  regressionResults: {
    slope: number;
    intercept: number;
    metrics: {
      R_Squared: number;
      Mean_Squared_Error_MSE: number;
      Mean_Absolute_Error_MAE: number;
    };
  };
  classificationResults: {
    confusionMatrix: number[][];
    tierMetrics: {
      "Below Average": TierMetric;
      "Average": TierMetric;
      "Meritorious": TierMetric;
    };
  };
  studentDataPoints: StudentDataPoint[];
}

export interface WorksheetExercise {
  question: string;
  hint: string;
  solution: string;
}

export interface OnlineQuizQuestion {
  question: string;
  options: string[];
  correctOption: string;
  explanation: string;
}

export interface RoutineContent {
  studyPlan: string;
  worksheet: WorksheetExercise[];
  onlineQuiz: OnlineQuizQuestion[];
  teacherRubric: string;
}

export interface PythonFiles {
  "db_postgres.py": string;
  "vector_db.py": string;
  "ml_engine.py": string;
  "main.py": string;
  "README.md": string;
}
