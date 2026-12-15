export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface ExerciseItem {
  id: string;
  slug: string | null;
  createdBy: string | null;
  isGlobal: boolean;
  name: string;
  nameEn: string | null;
  description: string | null;
  muscleGroup: string;
  bodyPart: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string | null;
  category: string | null;
  difficulty: ExerciseDifficulty | null;
  isBodyweight: boolean;
  isUnilateral: boolean;
  met: number | null;
  instructions: string | null;
  instructionsList: string[];
  tips: string[];
  startImageKey: string | null;
  peakImageKey: string | null;
  externalVideoUrl: string | null;
}

export interface ExerciseOption {
  id: string;
  name: string;
  bodyPart: string | null;
  muscleGroup: string;
}

export interface ActiveClientOption {
  clientId: string;
  clientName: string;
}

export interface WorkoutProgramItem {
  id: string;
  trainerId: string;
  clientId: string | null;
  clientName: string | null;
  title: string;
  description: string | null;
  durationWeeks: number | null;
  isTemplate: boolean;
  createdAt: string;
}

export interface RoutineExerciseDetail {
  id: string;
  routineId: string;
  exerciseId: string;
  exerciseName: string;
  startImageKey: string | null;
  peakImageKey: string | null;
  externalVideoUrl: string | null;
  instructionsList: string[];
  tips: string[];
  sortOrder: number;
  targetSets: number;
  targetReps: string;
  restSeconds: number | null;
  targetRir: number | null;
  targetRpe: number | null;
  notes: string | null;
}

export interface WorkoutRoutineItem {
  id: string;
  programId: string | null;
  trainerId: string;
  clientId: string | null;
  clientName: string | null;
  title: string;
  dayOfWeek: number | null;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
  exercises: RoutineExerciseDetail[];
}

export interface LoggedSetInput {
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  reps: number;
  weightKg: number;
  rir: number | null;
  rpe: number | null;
}

export interface WorkoutSessionItem {
  id: string;
  clientId: string;
  routineId: string | null;
  routineTitle: string | null;
  performedAt: string;
  durationMinutes: number | null;
  loggedSets: LoggedSetInput[];
  perceivedRpe: number | null;
  clientNotes: string | null;
}

export interface PhysicalMeasurements {
  waistCm?: number | null;
  hipCm?: number | null;
  chestCm?: number | null;
  armCm?: number | null;
  thighCm?: number | null;
}

export interface PhysicalAssessmentItem {
  id: string;
  clientId: string;
  clientName?: string;
  assessedBy: string;
  assessedAt: string;
  weightKg: number | null;
  bodyFatPct: number | null;
  measurements: PhysicalMeasurements;
  progressPhotoR2Keys: string[];
  signedPhotoUrls: string[];
  notes: string | null;
}
