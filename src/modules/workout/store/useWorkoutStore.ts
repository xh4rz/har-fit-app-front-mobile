import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';
import { AsyncStorageAdapter } from '@/infrastructure/adapters';

interface WorkoutStoreSet {
	set: number;
	reps: number;
	kg: number;
	completed: boolean;
}

export interface WorkoutStoreExercise {
	exerciseId: string;
	title: string;
	video: string;
	primaryMuscleName: string;
	restTimer: number;
	sets: WorkoutStoreSet[];
}

export interface WorkoutStoreData {
	title: string;
	description: string;
	exercises: WorkoutStoreExercise[];
}

interface WorkoutStoreState {
	workout: WorkoutStoreData | null;
	startedAt: number | null;
	setWorkout: (workout: WorkoutStoreData) => void;
	setExercises: (exercises: WorkoutStoreExercise[]) => void;
	removeExercise: (exerciseId: string) => void;
	startWorkout: () => void;
	clearWorkout: () => void;
}

export const useWorkoutStore = create<WorkoutStoreState>()(
	devtools(
		persist(
			(set) => ({
				workout: null,
				startedAt: null,
				setWorkout: (workout) => set({ workout }),
				setExercises: (exercises) =>
					set((state) => {
						if (!state.workout) return state;

						return {
							workout: {
								...state.workout,
								exercises
							}
						};
					}),
				removeExercise: (exerciseId) =>
					set((state) => {
						if (!state.workout) return state;

						return {
							workout: {
								...state.workout,
								exercises: state.workout.exercises.filter(
									(exercise) => exercise.exerciseId !== exerciseId
								)
							}
						};
					}),
				startWorkout: () => set({ startedAt: Date.now() }),
				clearWorkout: () =>
					set({
						workout: null,
						startedAt: null
					})
			}),
			{
				name: 'routineWorkout',
				storage: createJSONStorage(() => AsyncStorageAdapter)
			}
		),
		{ store: 'useWorkoutStore' }
	)
);
