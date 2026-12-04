import type { Exercise } from '@/infrastructure/interfaces';
import type { WorkoutStoreExercise } from '@/modules/workout/store/useWorkoutStore';

export const toWorkoutExercise = (
	exercise: Exercise,
	currentExercises: WorkoutStoreExercise[]
): WorkoutStoreExercise => {
	const existingExercise = currentExercises.find(
		({ exerciseId }) => exerciseId === exercise.id
	);
	if (existingExercise) return existingExercise;

	return {
		exerciseId: exercise.id,
		title: exercise.title,
		video: exercise.video,
		primaryMuscleName: exercise.primaryMuscle.name,
		restTimer: 0,
		sets: []
	};
};
