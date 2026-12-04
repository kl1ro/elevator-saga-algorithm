import type { ElevatorAlgorithm } from "./algorithm";
import type { DestinationDirection, Elevator } from "./elevator";
import type { Floor } from "./floor";
import { asc, desc } from "./order";

const init: ElevatorAlgorithm['init'] = (elevators, floors) => {
	sendElevatorsToFloorOnPassengerCommand(elevators);
	handleFloorRequests(floors, elevators);
};

const update: ElevatorAlgorithm['update'] = () => {};

function sendElevatorsToFloorOnPassengerCommand(elevators: Elevator[]) {
	elevators.forEach(sendElevatorToFloorOnPassengerCommand);
}

function handleFloorRequests(floors: Floor[], elevators: Elevator[],) {
	floors.forEach((floor) => {
		floor.on('up_button_pressed', () => scheduleElevatorOnFloorRequest(floor, "up", elevators));
		floor.on('down_button_pressed', () => scheduleElevatorOnFloorRequest(floor, "down", elevators));
	})
}

function sendElevatorToFloorOnPassengerCommand(elevator: Elevator) {
	elevator.on("floor_button_pressed", (floor) => scheduleElevator(elevator, floor));
}

function scheduleElevatorOnFloorRequest(
	floor: Floor,
	requestedDirection: DestinationDirection,
	elevators: Elevator[]
) {
	const elevatorToSchedule = pickElevatorToScheduleOnFloorRequest(elevators, floor, requestedDirection);
	const destination = floor.floorNum();
	scheduleElevator(elevatorToSchedule, destination);
}

function scheduleElevator(elevator: Elevator, floorNum: number) {
	elevator.goToFloor(floorNum);
	orderDestinationQueue(elevator);
}

function pickElevatorToScheduleOnFloorRequest(
	elevators: Elevator[],
	floor: Floor,
	requestedDirection: DestinationDirection
) {
	const idle = getIdleElevators(elevators);
	const comingTowardsFloor = getElevatorsComingTowardsFloor(elevators, floor);

	const comingTowardsFloorWithRightDirection = getElevatorsHeadingDirection(
		comingTowardsFloor,
		requestedDirection
	);

	const toChooseFrom =
		comingTowardsFloorWithRightDirection.length
			? [...idle, ...comingTowardsFloorWithRightDirection]
			: comingTowardsFloor.length
				? [...idle, ...comingTowardsFloor]
				: [...idle, ...getElevatorsComingAgainstFloor(elevators, floor)];

	const distanceToElevatorRecord = getDistanceToElevatorRecord(toChooseFrom, floor);

	const distances = Object.keys(distanceToElevatorRecord).map(Number);
	const orderedDistances = distances.toSorted(comingTowardsFloor.length ? asc : desc);

	const bestDistance = orderedDistances[0];
	const elevatorToSchedule = distanceToElevatorRecord[bestDistance];

	return elevatorToSchedule;
}

function orderDestinationQueue(elevator: Elevator) {
	const currentDirection = getElevatorDirection(elevator);
	if (currentDirection == "stopped") return;

	const { lower, upper } = splitDestinationQueue(elevator, currentDirection);
	lower.sort(desc);
	upper.sort(asc);

	if (currentDirection == "up") elevator.destinationQueue = [...upper, ...lower];
	else elevator.destinationQueue = [...lower, ...upper];

	elevator.checkDestinationQueue();
}

function getIdleElevators(elevators: Elevator[]) {
	return elevators.filter((elevator) => elevator.destinationDirection() == "stopped");
}

function getElevatorsComingTowardsFloor(elevators: Elevator[], floor: Floor) {
	return elevators.filter((elevator) => isElevatorComingTowardsFloor(elevator, floor));
}

function getElevatorsHeadingDirection(elevators: Elevator[], direction: DestinationDirection) {
	return elevators.filter((elevator) => elevator.destinationDirection() == direction);
}

function getElevatorsComingAgainstFloor(elevators: Elevator[], floor: Floor) {
	return elevators.filter((elevator) => isElevatorComingAgainstFloor(elevator, floor));
}

// This takes the last appeared elevator with matched distance
function getDistanceToElevatorRecord(elevators: Elevator[], floor: Floor) {
	return elevators.reduce<Record<number, Elevator>>(
		(record, elevator) => ({ ...record, [getFloorToElevatorDistance(floor, elevator)]: elevator }),
		{}
	)
}

function getElevatorDirection(elevator: Elevator): DestinationDirection {
	const currentFloor = elevator.currentFloor();
	let nextFloor: number | undefined = undefined;

	for (let i = 0; i < elevator.destinationQueue.length; i++) {
		if (elevator.destinationQueue[i] == currentFloor) continue;
		nextFloor = elevator.destinationQueue[i];
		break;
	}

	if (nextFloor === undefined) return "stopped";
	if (currentFloor < nextFloor) return "up";
	return "down";
}

function splitDestinationQueue(elevator: Elevator, currentDirection: DestinationDirection) {
	const current = elevator.currentFloor();
	const mid = elevator.destinationQueue.find((floor) => floor == current);
	const lower = elevator.destinationQueue.filter((floor) => floor < current);
	const upper = elevator.destinationQueue.filter((floor) => floor > current);

	if (mid !== undefined) {
		if (currentDirection == "up") upper.push(mid);
		if (currentDirection == "down") lower.push(mid);
	}

	return {lower, upper};
}

function isElevatorComingTowardsFloor(elevator: Elevator, floor: Floor) {
	const elevatorDirection = elevator.destinationDirection();
	const directionToFloor = getElevatorToFloorDirection(elevator, floor);
	return directionToFloor == "stopped" || elevatorDirection == directionToFloor;
}

function isElevatorComingAgainstFloor(elevator: Elevator, floor: Floor) {
	const elevatorDirection = elevator.destinationDirection();
	const directionToFloor = getElevatorToFloorDirection(elevator, floor);
	return elevatorDirection != directionToFloor;
}

function getFloorToElevatorDistance(floor: Floor, elevator: Elevator) {
	return Math.abs(floor.floorNum() - elevator.currentFloor());
}

function getElevatorToFloorDirection(elevator: Elevator, floor: Floor) {
	const elevatorFloor = elevator.currentFloor();
	const destination = floor.floorNum();

	const directionToFloor: DestinationDirection =
		elevatorFloor > destination
			? "down"
			: elevatorFloor < destination
				? "up"
				: "stopped";
			
	return directionToFloor;
}

const algorithm: ElevatorAlgorithm = { init, update };
export default algorithm;
