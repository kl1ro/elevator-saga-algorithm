export interface Floor {
	on: <E extends FloorEvent>(event: E, callback: FloorEventToCallback[E]) => void;
	floorNum: () => number;
}

interface FloorEventToCallback {
	up_button_pressed: () => unknown;
	down_button_pressed: () => unknown;
}

type FloorEvent = keyof FloorEventToCallback;
