import { View } from 'react-native';
import { Text } from '@/components/atoms';
import { BarbellIcon } from 'phosphor-react-native';
import { useThemeColors } from '@/hooks';

interface EmptyViewProps {
	message: string;
}

export const EmptyView = ({ message }: EmptyViewProps) => {
	const colors = useThemeColors();
	return (
		<View className="items-center justify-center gap-4 my-6">
			<BarbellIcon size={32} color={colors.foreground} />
			<Text>{message}</Text>
		</View>
	);
};
