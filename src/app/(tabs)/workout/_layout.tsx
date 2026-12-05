import { Stack, useRouter } from 'expo-router';
import { BackButton } from '@/components/atoms';
import { useThemeColors } from '@/hooks';

export default function WorkoutLayout() {
	const router = useRouter();
	const colors = useThemeColors();

	return (
		<Stack
			screenOptions={{
				headerShown: true,
				headerStyle: { backgroundColor: colors.background },
				headerTintColor: colors.primary,
				headerTitleAlign: 'center',
				headerTitleStyle: { color: colors.secondary },
				headerShadowVisible: false,
				animation: 'slide_from_left',
				contentStyle: {
					backgroundColor: colors.background
				},
				headerLeft: () => (
					<BackButton onPress={() => router.replace('/routine')} />
				)
			}}
		>
			<Stack.Screen name="index" options={{ title: 'Create Workout' }} />
			<Stack.Screen
				name="add-exercise/index"
				options={{
					title: 'Select the exercise',
					headerLeft: () => <BackButton onPress={() => router.back()} />
				}}
			/>
			<Stack.Screen
				name="success"
				options={{
					headerShown: false
				}}
			/>
		</Stack>
	);
}
