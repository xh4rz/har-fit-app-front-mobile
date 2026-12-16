import { TouchableOpacity, View } from 'react-native';
import { Image, Text } from '@/components/atoms';
import { useThemeColors } from '@/hooks';
import { CheckIcon } from 'phosphor-react-native';

type ExerciseFilterItemData = {
	id: number;
	name: string;
	imageUrl: string;
};

type ExerciseFilterItemProps<T extends ExerciseFilterItemData> = {
	item: T;
	isSelected: boolean;
	onPress: (id: number) => void;
	imageScale?: number;
};

export const ExerciseFilterItem = <T extends ExerciseFilterItemData>({
	item,
	isSelected,
	onPress,
	imageScale = 1
}: ExerciseFilterItemProps<T>) => {
	const colors = useThemeColors();

	return (
		<TouchableOpacity
			className={`mb-2 w-[48%] flex-row items-center gap-2 overflow-hidden rounded-lg border p-2 ${
				isSelected ? 'border-primary bg-muted' : 'border-border bg-card'
			}`}
			onPress={() => onPress(item.id)}
		>
			<View className="w-12 h-12 rounded-full overflow-hidden bg-foreground">
				<Image url={item.imageUrl} imageScale={imageScale} />
			</View>
			<Text className="flex-1 text-sm font-medium" numberOfLines={2}>
				{item.name}
			</Text>
			{isSelected && (
				<View className="w-4 items-center">
					<CheckIcon color={colors.primary} size={16} />
				</View>
			)}
		</TouchableOpacity>
	);
};
