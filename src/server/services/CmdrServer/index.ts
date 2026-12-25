/*
[=[
	@class CmdrServer
    @author santi-luly1
	@description Cmdr server initializer
]=]
*/

import { Service, OnInit, OnStart } from "@flamework/core";

import { Cmdr } from "@rbxts/cmdr";

@Service()
export default class CmdrServerClass implements OnInit, OnStart {
	public onInit() {}

	public onStart() {
		Cmdr.RegisterCommandsIn(<Folder>script.FindFirstChild("Commands"));
		Cmdr.RegisterHooksIn(<Folder>script.FindFirstChild("Hooks"));
		Cmdr.RegisterTypesIn(<Folder>script.FindFirstChild("Types"));
	}
}
