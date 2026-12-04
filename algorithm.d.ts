import type { Elevator } from "./elevator";
import type { Floor } from "./floor";

export interface ElevatorAlgorithm {
	init: (elevators: Elevator[], floors: Floor[]) => unknown;
	update: (dt: number, elevators: Elevator[], floors: Floor[]) => unknown;
}