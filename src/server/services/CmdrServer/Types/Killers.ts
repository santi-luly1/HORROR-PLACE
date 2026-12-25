import { Registry } from "@rbxts/cmdr";
import { Dependency } from "@flamework/core";
import type KillerServiceClass from "server/services/KillerService";
import { RunService } from "@rbxts/services";
import KillerServiceNetwork from "shared/networking/KillerServiceNetwork";

const Type = "killers";

export = (registry: Registry) => {
	if (RunService.IsServer()) {
		const KillerService = Dependency<KillerServiceClass>();
		registry.RegisterType(Type, registry.Cmdr.Util.MakeEnumType(Type, KillerService.GetKillersName(true)));
	} else {
		// Cmdr will request this type on the client, so we fetch the enum list from the server.
		// 1 second delay, it can grab the names while the server is still thinking and say "x name is not valid"
		task.wait(1);
		KillerServiceNetwork.Client.Get("GetKillersName")
			.CallServerAsync(true)
			.andThen((enumNames) => registry.RegisterType(Type, registry.Cmdr.Util.MakeEnumType(Type, enumNames)))
			.catch((err) => warn(`Failed to fetch killers for Cmdr: ${err}`));
	}
};
