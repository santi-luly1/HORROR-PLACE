/*
[=[
    @class runtime
    @author santi-luly1
    @description Client bootstrapper
]=]
*/
import { Flamework } from "@flamework/core";
import logger from "@rbxts/logger";

// initial set-up
math.randomseed(tick());

logger.configure().setMinimumLogLevel("DEBUG");

Flamework.addPaths("src/client/components");
Flamework.addPaths("src/client/controllers");
Flamework.addPaths("src/shared/components");

Flamework.ignite();
