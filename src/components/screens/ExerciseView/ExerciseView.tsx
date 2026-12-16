import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
	BottomSheetExerciseFilter,
	ExerciseList
} from '@/components/organisms';
import { Button } from '@/components/atoms';
import { EmptyView, LoadingView } from '@/components/molecules';
import { getExercises } from '@/modules/exercise/services/exercise';
import { getMuscles } from '@/modules/exercise/services/muscle';
import { getEquipments } from '@/modules/exercise/services/equipment';
import { useRoutineStore } from '@/modules/routine/store/useRoutineStore';

interface ExerciseViewProps {
	selectionMode?: 'routine' | 'workout';
}

type ExerciseFilter = 'equipment' | 'muscle';

const toggleId = (ids: number[], id: number) =>
	ids.includes(id) ? ids.filter((itemId) => itemId !== id) : [...ids, id];

export const ExerciseView = ({
	selectionMode = 'routine'
}: ExerciseViewProps) => {
	const router = useRouter();

	const isSelecting = useRoutineStore((state) => state.isSelecting);

	const [showModalEquipment, setShowModalEquipment] = useState(false);

	const [showModalMuscle, setShowModalMuscle] = useState(false);

	const [equipmentIds, setEquipmentIds] = useState<number[]>([]);

	const [muscleIds, setMuscleIds] = useState<number[]>([]);

	const [draftEquipmentIds, setDraftEquipmentIds] = useState<number[]>([]);

	const [draftMuscleIds, setDraftMuscleIds] = useState<number[]>([]);

	const {
		data: dataExercises,
		isPending: isPendingExercises,
		isFetching: isFetchingExercises,
		isError: isErrorExercises
	} = useQuery({
		queryKey: ['exercises', muscleIds, equipmentIds],
		queryFn: () =>
			getExercises({
				primaryMuscleIds: muscleIds,
				equipmentIds: equipmentIds
			}),
		placeholderData: (previousData) => previousData
	});

	const { data: dataMuscles, isPending: isPendingMuscles } = useQuery({
		queryKey: ['muscles'],
		queryFn: getMuscles,
		enabled: !isPendingExercises
	});

	const { data: dataEquipments, isPending: isPendingEquipments } = useQuery({
		queryKey: ['equipments'],
		queryFn: getEquipments,
		enabled: !isPendingExercises
	});

	const handlePressExercise = (id: string, title: string) => {
		router.push({
			pathname: '/exercise/[id]',
			params: { id, title }
		});
	};

	const equipmentTitle = equipmentIds.length
		? `Equipments (${equipmentIds.length})`
		: 'All Equipments';

	const muscleTitle = muscleIds.length
		? `Muscles (${muscleIds.length})`
		: 'All Muscles';

	const setFilterSheetVisibility = (filter: ExerciseFilter, show: boolean) => {
		if (filter === 'equipment') {
			setDraftEquipmentIds(equipmentIds);
			setShowModalEquipment(show);
			return;
		}
		setDraftMuscleIds(muscleIds);
		setShowModalMuscle(show);
	};

	const toggleDraftFilterId = (filter: ExerciseFilter, id: number) => {
		if (filter === 'equipment') {
			setDraftEquipmentIds((ids) => toggleId(ids, id));
		} else {
			setDraftMuscleIds((ids) => toggleId(ids, id));
		}
	};

	const clearDraftFilter = (filter: ExerciseFilter) => {
		if (filter === 'equipment') {
			setDraftEquipmentIds([]);
		} else {
			setDraftMuscleIds([]);
		}
	};

	const applyDraftFilter = (filter: ExerciseFilter) => {
		if (filter === 'equipment') {
			setEquipmentIds(draftEquipmentIds);
			setShowModalEquipment(false);
		} else {
			setMuscleIds(draftMuscleIds);
			setShowModalMuscle(false);
		}
	};

	if (isPendingExercises) {
		return <LoadingView titleLoading="exercises" />;
	}

	if (isErrorExercises) {
		return (
			<View className="flex-1 items-center justify-center">
				<EmptyView message="An error occurred while loading the exercises." />
			</View>
		);
	}

	return (
		<View className="flex-1">
			<View className="flex-row gap-2 p-4">
				<View className="flex-1 ">
					<Button
						title={equipmentTitle}
						loading={isPendingEquipments}
						variant="secondary"
						onPress={() => setFilterSheetVisibility('equipment', true)}
					/>
				</View>
				<View className="flex-1">
					<Button
						title={muscleTitle}
						loading={isPendingMuscles}
						variant="secondary"
						onPress={() => setFilterSheetVisibility('muscle', true)}
					/>
				</View>
			</View>

			{isFetchingExercises ? (
				<LoadingView titleLoading="exercises" />
			) : (
				<ExerciseList
					data={dataExercises}
					onPress={handlePressExercise}
					selectable={selectionMode === 'workout' || isSelecting}
					selectionMode={selectionMode}
				/>
			)}

			<BottomSheetExerciseFilter
				title="Equipments"
				data={dataEquipments}
				show={showModalEquipment}
				setShow={(show) => setFilterSheetVisibility('equipment', show)}
				selectedIds={draftEquipmentIds}
				onSelect={(id) => toggleDraftFilterId('equipment', id)}
				onClear={() => clearDraftFilter('equipment')}
				onShowResults={() => applyDraftFilter('equipment')}
				imageScale={0.6}
			/>

			<BottomSheetExerciseFilter
				title="Muscles"
				data={dataMuscles}
				show={showModalMuscle}
				setShow={(show) => setFilterSheetVisibility('muscle', show)}
				selectedIds={draftMuscleIds}
				onSelect={(id) => toggleDraftFilterId('muscle', id)}
				onClear={() => clearDraftFilter('muscle')}
				onShowResults={() => applyDraftFilter('muscle')}
				imageScale={1.2}
			/>
		</View>
	);
};
