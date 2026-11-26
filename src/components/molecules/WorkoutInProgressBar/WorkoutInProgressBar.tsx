import { Pressable, View } from 'react-native';
import { ArrowRightIcon, TrashIcon } from 'phosphor-react-native';
import { Text } from '@/components/atoms/Text';
import { useThemeColors } from '@/hooks';

interface WorkoutInProgressBarProps {
	formattedTime: string;
	onResume: () => void;
	onDiscard: () => void;
}

export const WorkoutInProgressBar = ({
	formattedTime,
	onResume,
	onDiscard
}: WorkoutInProgressBarProps) => {
	const colors = useThemeColors();

	return (
		<View className="w-full flex-row items-center rounded-full border border-border bg-muted p-2 shadow-lg">
			<Pressable
				className="min-h-12 flex-1 flex-row items-center rounded-full px-3 active:opacity-60"
				onPress={onResume}
				accessibilityRole="button"
				accessibilityLabel={`Resume current workout, ${formattedTime} elapsed`}
			>
				<View className="mr-3 h-7 w-7 items-center justify-center rounded-full bg-green-500/15">
					<View className="h-5 w-5 items-center justify-center rounded-full bg-green-500/25">
						<View className="h-2.5 w-2.5 rounded-full bg-green-500" />
					</View>
				</View>
				<View className="min-w-0 flex-1">
					<Text className="font-semibold text-muted-foreground">Workout</Text>
					<Text className="text-sm font-bold">{formattedTime}</Text>
				</View>
				<ArrowRightIcon size={22} weight="bold" color={colors.secondary} />
			</Pressable>
			<View className="mx-1 h-8 w-px bg-border" />
			<Pressable
				className="h-12 w-12 items-center justify-center rounded-full bg-destructive-focused-background active:opacity-60"
				onPress={onDiscard}
				accessibilityRole="button"
				accessibilityLabel="Discard current workout"
			>
				<TrashIcon size={21} color={colors.destructive} />
			</Pressable>
		</View>
	);
};
