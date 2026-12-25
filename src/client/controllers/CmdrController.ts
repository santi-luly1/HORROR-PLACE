/*
[=[
	@class CmdrController
    @author santi-luly1
	@description Cmdr client initializer
]=]
*/

import { OnInit, OnStart, Controller } from "@flamework/core";

import { CmdrClient } from "@rbxts/cmdr";

@Controller()
export default class CmdrControllerClass implements OnInit, OnStart {
	public onInit() {}

	public onStart() {
		CmdrClient.SetActivationKeys([Enum.KeyCode.Semicolon]);
	}
}
