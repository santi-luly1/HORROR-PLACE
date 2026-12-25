/*
[=[
	@class runtime
    @author santi-luly1
    @description Server bootstrapper
]=]
*/
import { Flamework } from "@flamework/core";
import logger from "@rbxts/logger";
import { Lighting } from "@rbxts/services";

// initial set-up
Lighting.Ambient = Color3.fromRGB(128, 128, 128);
math.randomseed(tick());

logger.configure().setMinimumLogLevel("DEBUG");

Flamework.addPaths("src/server/components");
Flamework.addPaths("src/server/services");
Flamework.addPaths("src/shared/components");

Flamework.ignite();
