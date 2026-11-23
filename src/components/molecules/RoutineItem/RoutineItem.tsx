import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, IconButton, Text } from '@/components/atoms';
import { BottomSheetOptions } from '@/components/organisms/BottomSheetOptions';
import { DotsThreeIcon } from 'phosphor-react-native';
import { useThemeColors } from '@/hooks';

interface RoutineItemProps {
	routine: {
		id: string;
		title: string;
		exercises: { title: string }[];
	};
	onEdit: () => void;
	onDelete: () => void;
	onStart: () => void;
}

export const RoutineItem = ({
	routine,
	onEdit,
	onDelete,
	onStart
}: RoutineItemProps) => {
	const colors = useThemeColors();
	const [showModalOptions, setShowModalOptions] = useState(false);

	return (
		<>
			<Card className="min-h-36 bg-muted">
				<View className="flex-row items-center justify-between gap-2">
					<Text numberOfLines={1} className="flex-1 font-bold">
						{routine.title}
					</Text>
					<IconButton
						variant="ghost"
						hitSlop={8}
						onPress={() => setShowModalOptions(true)}
						accessibilityLabel="Open routine options"
					>
						<DotsThreeIcon size={24} color={colors.secondary} />
					</IconButton>
				</View>
				<Text
					numberOfLines={2}
					className="mb-4 text-sm text-muted-foreground text-left"
				>
					{routine.exercises.map((exercise) => exercise.title).join(', ')}
				</Text>
				<Button
					title="Start Workout"
					variant="primary"
					size="sm"
					className="mt-auto"
					onPress={onStart}
				/>
			</Card>
			<BottomSheetOptions
				show={showModalOptions}
				setShow={setShowModalOptions}
				editLabel="Edit Routine"
				deleteLabel="Delete Routine"
				onEdit={onEdit}
				onDelete={onDelete}
			/>
		</>
	);
};
