import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { Button } from '@/components/atoms';
import { ExerciseFilterItem } from '@/components/molecules';
import { BottomSheetModal } from '../BottomSheetModal';

type ExerciseFilterItemData = {
	id: number;
	name: string;
	imageUrl: string;
};

interface BottomSheetExerciseFilterProps<T extends ExerciseFilterItemData> {
	title: string;
	data?: T[];
	show: boolean;
	setShow: (value: boolean) => void;
	selectedIds: number[];
	onSelect: (id: number) => void;
	onClear: () => void;
	onShowResults: () => void;
	imageScale?: number;
}

export const BottomSheetExerciseFilter = <T extends ExerciseFilterItemData>({
	title,
	data,
	show,
	setShow,
	selectedIds,
	onSelect,
	onClear,
	onShowResults,
	imageScale = 1
}: BottomSheetExerciseFilterProps<T>) => {
	const insets = useSafeAreaInsets();

	return (
		<BottomSheetModal
			title={title}
			show={show}
			setShow={setShow}
			mode="list"
			snapPoints={['60%']}
		>
			<View className="flex-1 justify-between">
				<BottomSheetFlatList
					numColumns={2}
					data={data ?? []}
					keyExtractor={(item: T) => item.id.toString()}
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16 }}
					columnWrapperStyle={{ justifyContent: 'space-between' }}
					renderItem={({ item }: { item: T }) => {
						const isSelected = selectedIds.includes(item.id);
						return (
							<ExerciseFilterItem
								item={item}
								isSelected={isSelected}
								onPress={onSelect}
								imageScale={imageScale}
							/>
						);
					}}
				/>
				<View
					className="px-5 pt-2"
					style={{ paddingBottom: insets.bottom + 16 }}
				>
					<View className="flex-row gap-3">
						<View className="flex-1">
							<Button
								title="Clear filters"
								variant="outline"
								onPress={onClear}
							/>
						</View>
						<View className="flex-1">
							<Button title="Show results" onPress={onShowResults} />
						</View>
					</View>
				</View>
			</View>
		</BottomSheetModal>
	);
};
