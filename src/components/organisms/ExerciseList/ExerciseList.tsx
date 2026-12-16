import { useState } from 'react';
import { FlatList, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Exercise } from '@/infrastructure/interfaces';
import { Button, Separator, Text } from '@/components/atoms';
import { EmptyView, ExerciseItem } from '@/components/molecules';
import { toRoutineExercise } from '@/modules/routine/mappers/toRoutineExercise';
import { useRoutineStore } from '@/modules/routine/store/useRoutineStore';
import { toWorkoutExercise } from '@/modules/workout/mappers/toWorkoutExercise';
import { useWorkoutStore } from '@/modules/workout/store/useWorkoutStore';

type ExerciseListProps = {
	data: Exercise[] | undefined;
	onPress: (id: string, title: string) => void;
	selectable?: boolean;
	selectionMode?: 'routine' | 'workout';
};

export const ExerciseList = ({
	data,
	onPress,
	selectable = false,
	selectionMode = 'routine'
}: ExerciseListProps) => {
	const router = useRouter();
	const setExercises = useRoutineStore((state) => state.setExercises);
	const routineSelectedIds = useRoutineStore(
		(state) => state.selectedExerciseIds
	);
	const toggleExercise = useRoutineStore((state) => state.toggleExercise);
	const workout = useWorkoutStore((state) => state.workout);
	const setWorkoutExercises = useWorkoutStore((state) => state.setExercises);
	const [workoutSelectedIds, setWorkoutSelectedIds] = useState<string[]>(
		() => workout?.exercises.map(({ exerciseId }) => exerciseId) ?? []
	);
	const selectedExerciseIds =
		selectionMode === 'workout' ? workoutSelectedIds : routineSelectedIds;

	const handlePress = (item: Exercise) => {
		if (selectable) {
			if (selectionMode === 'workout') {
				setWorkoutSelectedIds((ids) =>
					ids.includes(item.id)
						? ids.filter((id) => id !== item.id)
						: [...ids, item.id]
				);
			} else {
				toggleExercise(item.id);
			}
			return;
		}
		onPress(item.id, item.title);
	};

	const handleConfirmSelection = () => {
		const selectedExercises = (data ?? []).filter((exercise) =>
			selectedExerciseIds.includes(exercise.id)
		);

		if (selectionMode === 'workout') {
			const currentExercises = workout?.exercises ?? [];
			const workoutExercises = selectedExercises.map((exercise) =>
				toWorkoutExercise(exercise, currentExercises)
			);
			setWorkoutExercises(workoutExercises);
		} else {
			setExercises(selectedExercises.map(toRoutineExercise));
		}
		router.dismiss();
	};

	if (data?.length === 0) {
		return (
			<View className="flex-1 items-center justify-center">
				<EmptyView message="No exercise found. Try another search." />
			</View>
		);
	}

	return (
		<View className="flex-1">
			<FlatList
				className="flex-1"
				contentContainerStyle={{ flexGrow: 1 }}
				data={data}
				renderItem={({ item }) => (
					<ExerciseItem
						exercise={item}
						isSelected={selectable && selectedExerciseIds.includes(item.id)}
						onPress={() => handlePress(item)}
					/>
				)}
				keyExtractor={(item) => item.id}
				ItemSeparatorComponent={Separator}
				ListEmptyComponent={
					<View className="flex-1 items-center justify-center">
						<Text>No exercises available.</Text>
					</View>
				}
			/>

			{selectable && selectedExerciseIds.length > 0 && (
				<View className="absolute bottom-4 left-0 right-0">
					<Button
						title={`Add Exercises (${selectedExerciseIds.length})`}
						onPress={handleConfirmSelection}
					/>
				</View>
			)}
		</View>
	);
};
