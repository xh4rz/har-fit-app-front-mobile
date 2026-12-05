'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRouter } from 'expo-router';
import { FieldValues, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useThemeColors, useTimer } from '@/hooks';
import {
	RoutineFormInput,
	RoutineFormOutput,
	workoutFormSchema
} from '@/modules/routine/validation/routineFormSchema';
import { useWorkoutStore } from '@/modules/workout/store/useWorkoutStore';
import { patchWorkoutById, postWorkout } from '@/modules/workout/services';
import { Button, IconButton, Separator, Text } from '@/components/atoms';
import {
	ExerciseRoutineItem,
	FormInput,
	WorkoutStats
} from '@/components/molecules';
import { DiscardWorkoutModal } from '@/components/molecules/DiscardWorkoutModal';
import { formatDuration, setFormError } from '@/utils';
import { FloppyDiskIcon, PlusIcon, TrashIcon } from 'phosphor-react-native';
import {
	type ApiError,
	type WorkoutResponse
} from '@/infrastructure/interfaces';
import type { WorkoutStoreData } from '@/modules/workout/store/useWorkoutStore';

type WorkoutFormProps =
	| { mode: 'create'; routine: WorkoutStoreData }
	| { mode: 'edit'; routine: WorkoutResponse };

export const WorkoutForm = ({ mode, routine }: WorkoutFormProps) => {
	const router = useRouter();
	const colors = useThemeColors();
	const navigation = useNavigation();
	const queryClient = useQueryClient();
	const workout = useWorkoutStore((state) => state.workout);
	const setWorkout = useWorkoutStore((state) => state.setWorkout);
	const removeExercise = useWorkoutStore((state) => state.removeExercise);
	const startedAt = useWorkoutStore((state) => state.startedAt);
	const clearWorkout = useWorkoutStore((state) => state.clearWorkout);
	const isModeCreate = mode === 'create';
	const isModeEdit = mode === 'edit';
	const sourceId = isModeEdit ? routine.id : undefined;
	const [showModalDeleteWorkout, setShowModalDeleteWorkout] = useState(false);
	const hasInitializedCreateWorkout = useRef(false);
	const { formattedTime, elapsedSeconds } = useTimer(
		isModeCreate ? startedAt : null
	);

	const {
		control,
		handleSubmit,
		setError,
		clearErrors,
		getValues,
		reset,
		formState: { isDirty, errors }
	} = useForm<RoutineFormInput, FieldValues, RoutineFormOutput>({
		resolver: zodResolver(workoutFormSchema),
		mode: 'onSubmit',
		defaultValues: {
			title: '',
			description: '',
			exercises: []
		}
	});

	const formValues = useWatch({ control });
	const formExercises = formValues.exercises ?? [];
	const { fields, append, remove } = useFieldArray({
		control,
		name: 'exercises'
	});
	const exercisesError =
		errors.exercises?.message || errors.exercises?.root?.message;

	const workoutVolume = formExercises.reduce(
		(total, exercise) =>
			total +
			(exercise.sets ?? []).reduce(
				(exerciseTotal, set) =>
					set.completed
						? exerciseTotal + Number(set.kg) * Number(set.reps)
						: exerciseTotal,
				0
			),
		0
	);

	const workoutSets = formExercises.reduce(
		(total, exercise) =>
			total + (exercise.sets ?? []).filter((set) => set.completed).length,
		0
	);

	const displayedDuration = isModeEdit
		? formatDuration(routine.duration)
		: formattedTime;

	const onSaveWorkout = (data: RoutineFormOutput) => {
		if (workoutSets === 0) {
			setError('root', {
				message: 'Check at least one set.'
			});
			return;
		}
		clearErrors('root');
		saveWorkout(data);
	};

	const onDiscardWorkout = () => {
		clearWorkout();
		setShowModalDeleteWorkout(false);
		router.replace('/routine');
	};

	const handleRemoveExercise = (index: number) => {
		const exerciseId = fields[index].exerciseId;
		if (isModeCreate) {
			removeExercise(exerciseId);
		} else {
			remove(index);
		}
	};

	const { mutate: saveWorkout, isPending: loadingWorkout } = useMutation({
		mutationFn: async (data: RoutineFormOutput) => {
			const dataWorkout = {
				...data,
				duration: isModeCreate ? elapsedSeconds : routine.duration
			};
			if (isModeCreate) {
				return postWorkout(dataWorkout);
			} else {
				if (sourceId) {
					return patchWorkoutById(sourceId, dataWorkout);
				}
			}
		},
		onSuccess: async (workout) => {
			if (!workout) return;

			await queryClient.invalidateQueries({ queryKey: ['workouts'] });

			if (isModeCreate) {
				clearWorkout();
				router.replace({
					pathname: '/workout/success',
					params: { workout: JSON.stringify(workout) }
				});
			} else {
				await queryClient.invalidateQueries({
					queryKey: ['workout', sourceId]
				});
				router.replace('/profile');
			}
		},
		onError: (error: ApiError) => {
			const errorObj = error;
			setFormError(setError, errorObj);
		}
	});

	useEffect(() => {
		if (isModeCreate && hasInitializedCreateWorkout.current) return;

		const initialWorkout: RoutineFormInput = {
			title: routine.title,
			description: routine.description ?? '',
			exercises: routine.exercises.map((exercise) => ({
				exerciseId: exercise.exerciseId,
				restTimer: exercise.restTimer,
				sets: exercise.sets.map((set) => ({
					...set,
					completed: set.completed ?? false
				}))
			}))
		};

		reset(initialWorkout);

		if (isModeCreate) hasInitializedCreateWorkout.current = true;
	}, [routine]);

	useEffect(() => {
		if (!isModeCreate || !workout || !hasInitializedCreateWorkout.current)
			return;

		const currentExercises = getValues('exercises');
		const selectedExerciseIds = new Set(
			workout.exercises.map(({ exerciseId }) => exerciseId)
		);
		const indexToRemove = currentExercises.findIndex(
			({ exerciseId }) => !selectedExerciseIds.has(exerciseId)
		);
		if (indexToRemove !== -1) {
			remove(indexToRemove);
			return;
		}

		const formExerciseIds = new Set(
			currentExercises.map(({ exerciseId }) => exerciseId)
		);
		const exercisesToAppend = workout.exercises
			.filter(({ exerciseId }) => !formExerciseIds.has(exerciseId))
			.map(({ exerciseId, restTimer, sets }) => ({
				exerciseId,
				restTimer,
				sets
			}));

		if (exercisesToAppend.length > 0) append(exercisesToAppend);
	}, [workout?.exercises, fields]);

	useEffect(() => {
		if (!isModeCreate || !isDirty) return;

		const currentWorkout = useWorkoutStore.getState().workout;

		if (!currentWorkout) return;

		const formWorkout = formValues as RoutineFormOutput;

		setWorkout({
			...currentWorkout,
			title: formWorkout.title,
			description: formWorkout.description ?? '',
			exercises: currentWorkout.exercises.map((storedExercise) => {
				const formExercise = formWorkout.exercises.find(
					({ exerciseId }) => exerciseId === storedExercise.exerciseId
				);

				if (formExercise) {
					return {
						...storedExercise,
						restTimer: formExercise.restTimer ?? 0,
						sets: formExercise.sets
					};
				}

				return storedExercise;
			})
		});
	}, [formValues]);

	useLayoutEffect(() => {
		navigation.setOptions({
			headerRight: () => (
				<IconButton
					onPress={handleSubmit(onSaveWorkout)}
					loading={loadingWorkout}
				>
					<FloppyDiskIcon color={colors.primary} />
				</IconButton>
			)
		});
	}, [loadingWorkout, workoutSets]);

	return (
		<View className="flex-1 items-center p-6 gap-4">
			<WorkoutStats
				duration={displayedDuration}
				volume={workoutVolume}
				sets={workoutSets}
			/>

			<Separator />

			{errors.root && (
				<Text className="text-destructive">{errors.root.message}</Text>
			)}

			<FormInput
				required
				disabled={loadingWorkout}
				control={control}
				name="title"
				label="Title Workout"
				placeholder="Enter Title Workout"
			/>

			<FormInput
				disabled={loadingWorkout}
				control={control}
				name="description"
				label="Description"
				placeholder="How did your workout go? Leave some notes here..."
				textAlignVertical="top"
				inputClassName="resize-none min-h-24"
				multiline
				numberOfLines={5}
			/>

			{fields.map((field, index) => {
				const exercise = routine.exercises.find(
					(ex) => ex.exerciseId === field.exerciseId
				);

				if (!exercise) return null;

				return (
					<ExerciseRoutineItem
						key={field.id}
						exercise={{
							...exercise,
							id: exercise.exerciseId
						}}
						index={index}
						control={control}
						errors={errors}
						isWorkout={true}
						onRemove={() => handleRemoveExercise(index)}
					/>
				);
			})}

			{isModeCreate && (
				<Button
					title="Add Exercise"
					variant="primary"
					iconLeft={<PlusIcon />}
					onPress={() => router.push('/workout/add-exercise')}
				/>
			)}

			{exercisesError && (
				<Text className="text-destructive">{exercisesError}</Text>
			)}

			{isModeCreate && (
				<Button
					title="Discard Workout"
					variant="destructive"
					iconLeft={<TrashIcon />}
					onPress={() => setShowModalDeleteWorkout(true)}
				/>
			)}

			<DiscardWorkoutModal
				title={routine.title}
				visible={showModalDeleteWorkout}
				setVisible={setShowModalDeleteWorkout}
				onDiscard={onDiscardWorkout}
			/>
		</View>
	);
};
