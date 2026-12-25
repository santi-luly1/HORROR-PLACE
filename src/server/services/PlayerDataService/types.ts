/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import { Profile } from "@rbxts/profile-store";

/*
--------------------------------------------------------------------
--- Types
--------------------------------------------------------------------
*/
export type ValidStats = "Survivals" | "Points";

export type PlayerProfile = Profile<PlayerData>;
export type ProfileStateChangedSignal = (player: Player, profile: PlayerProfile) => void;

export type PlayerData = {
	Survivals: number;
	Points: number;
	Version: number;
};

export type Stat = {
	default: number;
	leaderstat: boolean;
	remote: "SurvivalsChanged" | "PointsChanged";
};
