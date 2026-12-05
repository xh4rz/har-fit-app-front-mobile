import { useWorkoutStore } from '@/modules/workout/store/useWorkoutStore';
import { LoadingView } from '@/components/molecules';
import { WorkoutForm } from '@/components/organisms';

export const WorkoutView = () => {
	const workout = useWorkoutStore((state) => state.workout);

	if (!workout) {
		return <LoadingView titleLoading="workout" />;
	}

	return <WorkoutForm mode="create" routine={workout} />;
};
