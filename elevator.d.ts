export interface Elevator {
	destinationQueue: number[];

	on: <E extends ElevatorEvent>(event: E, callback: ElevatorEventToCallback[E]) => void;

	goToFloor: (floor: number, directly?: boolean) => void;
	stop: () => void;
	checkDestinationQueue: () => void;

	destinationDirection: () => DestinationDirection;
	currentFloor: () => number;
	maxPassengerCount: () => number;
	loadFactor: () => number;
	getPressedFloors: () => number[];

	goingUpIndicator: (setTo?: boolean) => boolean;
	goingDownIndicator: (setTo?: boolean) => boolean;
}

interface ElevatorEventToCallback {
	idle: () => unknown,
	floor_button_pressed: (floor: number) => unknown,
	passing_floor: (floor: number, direction: DestinationDirection) => unknown;
	stopped_at_floor: (floor: number) => unknown;
}

type ElevatorEvent = keyof ElevatorEventToCallback;

export type DestinationDirection = "up" | "down" | "stopped";
