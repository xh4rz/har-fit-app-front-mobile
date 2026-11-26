import { DeleteModal } from '../DeleteModal';

interface DiscardWorkoutModalProps {
	title: string;
	visible: boolean;
	setVisible: (visible: boolean) => void;
	onDiscard: () => void;
}

export const DiscardWorkoutModal = ({
	title,
	visible,
	setVisible,
	onDiscard
}: DiscardWorkoutModalProps) => (
	<DeleteModal
		title={`Discard '${title}' Workout`}
		description="Are you sure you want to discard this workout?"
		confirmLabel="Discard"
		visible={visible}
		setVisible={setVisible}
		onDelete={onDiscard}
	/>
);
