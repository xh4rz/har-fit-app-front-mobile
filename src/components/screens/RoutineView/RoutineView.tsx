import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteRoutineById, getRoutines } from '@/modules/routine/services';
import { useWorkoutStore } from '@/modules/workout/store/useWorkoutStore';
import { Button, Modal, Text } from '@/components/atoms';
import {
	LoadingView,
	DeleteModal,
	RoutineItem,
	EmptyView
} from '@/components/molecules';
import { DiscardWorkoutModal } from '@/components/molecules/DiscardWorkoutModal';
import { WorkoutInProgressBar } from '@/components/molecules/WorkoutInProgressBar';
import { useTimer } from '@/hooks';
import { FilePlusIcon } from 'phosphor-react-native';
import type { RoutineResponse } from '@/infrastructure/interfaces';

export const RoutineView = () => {
	const router = useRouter();
	const queryClient = useQueryClient();
	const [selectedRoutineId, setSelectedRoutineId] = useState<string>('');
	const [selectedRoutineTitle, setSelectedRoutineTitle] = useState<string>('');
	const [showModalDeleteRoutine, setShowModalDeleteRoutine] = useState(false);
	const [showModalDiscardWorkout, setShowModalDiscardWorkout] = useState(false);
	const [showModalWorkoutProgress, setShowModalWorkoutProgress] =
		useState(false);
	const [routineToStart, setRoutineToStart] = useState<RoutineResponse | null>(
		null
	);
	const workout = useWorkoutStore((state) => state.workout);
	const startedAt = useWorkoutStore((state) => state.startedAt);
	const setWorkout = useWorkoutStore((state) => state.setWorkout);
	const startWorkout = useWorkoutStore((state) => state.startWorkout);
	const clearWorkout = useWorkoutStore((state) => state.clearWorkout);
	const { formattedTime } = useTimer(startedAt);
	const hasWorkoutInProgress = !!workout && !!startedAt;

	const { data: dataRoutines, isPending: isPendingRoutines } = useQuery({
		queryKey: ['routines'],
		queryFn: () => getRoutines()
	});

	const handleEditRoutine = (id: string) => {
		router.push({
			pathname: '/routine/edit/[id]',
			params: { id }
		});
	};

	const handleDeleteRoutine = (id: string, title: string) => {
		setSelectedRoutineId(id);
		setSelectedRoutineTitle(title);
		setShowModalDeleteRoutine(true);
	};

	const startNewWorkout = (routine: RoutineResponse) => {
		clearWorkout();
		setWorkout({
			title: routine.title,
			description: '',
			exercises: routine.exercises.map((exercise) => ({
				exerciseId: exercise.exerciseId,
				title: exercise.title,
				video: exercise.video,
				primaryMuscleName: exercise.primaryMuscleName,
				restTimer: exercise.restTimer,
				sets: exercise.sets
			}))
		});
		setTimeout(() => {
			startWorkout();
			router.push('/workout');
		}, 300);
	};

	const handleStartWorkout = (routine: RoutineResponse) => {
		if (hasWorkoutInProgress) {
			setRoutineToStart(routine);
			setShowModalWorkoutProgress(true);
			return;
		}

		startNewWorkout(routine);
	};

	const handleResumeWorkout = () => {
		setRoutineToStart(null);
		setShowModalWorkoutProgress(false);
		router.push('/workout');
	};

	const handleDiscardWorkout = () => {
		clearWorkout();
		setShowModalDiscardWorkout(false);
	};

	const handleStartNewWorkout = () => {
		if (routineToStart) startNewWorkout(routineToStart);
		setRoutineToStart(null);
		setShowModalWorkoutProgress(false);
	};

	const { mutate: deleteRoutine, isPending: isPendingDeleteRoutine } =
		useMutation({
			mutationFn: () => deleteRoutineById(selectedRoutineId),
			onSuccess: async () => {
				await queryClient.invalidateQueries({
					queryKey: ['routines']
				});
				setShowModalDeleteRoutine(false);
			}
		});

	if (isPendingRoutines) {
		return <LoadingView titleLoading="routines" />;
	}

	return (
		<View className="flex-1 gap-2 p-4">
			<Button
				title="New Routine"
				variant="outline"
				fullWidth={false}
				onPress={() => router.push('/routine/create')}
				iconLeft={<FilePlusIcon />}
			/>

			{dataRoutines?.length === 0 && (
				<View className="flex-1 items-center justify-center">
					<EmptyView message="Get started by creating your first routine." />
				</View>
			)}

			{!!dataRoutines?.length && (
				<>
					<Text className="font-bold text-lg text-secondary">
						Routines: {dataRoutines?.length}
					</Text>

					<ScrollView
						className="flex-1"
						contentContainerStyle={{
							gap: 16,
							paddingRight: 16,
							paddingBottom: hasWorkoutInProgress ? 74 : 0
						}}
					>
						{dataRoutines.map((routine) => (
							<RoutineItem
								key={routine.id}
								routine={routine}
								onEdit={() => handleEditRoutine(routine.id)}
								onDelete={() => handleDeleteRoutine(routine.id, routine.title)}
								onStart={() => handleStartWorkout(routine)}
							/>
						))}
					</ScrollView>
				</>
			)}

			{hasWorkoutInProgress && (
				<View className="absolute bottom-4 left-4 right-4">
					<WorkoutInProgressBar
						formattedTime={formattedTime}
						onResume={() => router.push('/workout')}
						onDiscard={() => setShowModalDiscardWorkout(true)}
					/>
				</View>
			)}

			<DiscardWorkoutModal
				title={workout?.title ?? ''}
				visible={showModalDiscardWorkout}
				setVisible={setShowModalDiscardWorkout}
				onDiscard={handleDiscardWorkout}
			/>

			<Modal
				title="You have a workout in progress"
				description="If you start a new workout, your old workout will be permanently deleted."
				visible={showModalWorkoutProgress}
				setVisible={setShowModalWorkoutProgress}
			>
				<View className="gap-3">
					<Button
						title="Resume workout in progress"
						variant="secondary"
						onPress={handleResumeWorkout}
					/>
					<Button
						title="Start new workout"
						variant="outline"
						textClassName="text-destructive"
						onPress={handleStartNewWorkout}
					/>
				</View>
			</Modal>

			<DeleteModal
				title={`Delete '${selectedRoutineTitle}' Routine`}
				description="Are you sure you want to delete this routine?"
				confirmLabel="Delete Routine"
				visible={showModalDeleteRoutine}
				setVisible={setShowModalDeleteRoutine}
				onDelete={deleteRoutine}
				loading={isPendingDeleteRoutine}
			/>
		</View>
	);
};
