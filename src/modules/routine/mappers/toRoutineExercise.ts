import type { Exercise, RoutineExercise } from '@/infrastructure/interfaces';

export const toRoutineExercise = (exercise: Exercise): RoutineExercise => ({
	id: exercise.id,
	title: exercise.title,
	video: exercise.video,
	primaryMuscleName: exercise.primaryMuscle.name
});
