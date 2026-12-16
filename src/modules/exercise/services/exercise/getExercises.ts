import axiosClient from '@/api/axiosClient';
import { Exercise, ExerciseRequest } from '@/infrastructure/interfaces';

export const getExercises = async ({
	primaryMuscleIds,
	equipmentIds
}: ExerciseRequest) => {
	try {
		const { data } = await axiosClient.get<Exercise[]>('/exercises', {
			params: {
				primaryMuscleIds: JSON.stringify(primaryMuscleIds),
				equipmentIds: JSON.stringify(equipmentIds)
			}
		});

		return data;
	} catch {
		throw new Error('error get exercises');
	}
};
