/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import { Trove } from "@rbxts/trove";
import { BehaviorModule } from "server/services/VotingService/types";

/*
--------------------------------------------------------------------
--- Default (base) behavior
--------------------------------------------------------------------
*/
export class Default implements BehaviorModule {
	constructor() {}
	public OnMapLoaded(this: BehaviorModule, mapModel: Model, trove: Trove) {
		// no-op
	}
}
