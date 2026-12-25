// --<<SERVER>>--
import { Default } from "./Default";

export class Flashlight extends Default {
	public Setup(): void {
		const handle = this.tool.FindFirstChild("Handle") as Part;
		const spotLight = handle.FindFirstChild("SpotLight") as SpotLight;

		const sound = this.createSound("Sound", 115959318);
		sound.Volume = 1;

		this.trove.add(
			this.tool.Activated.Connect(() => {
				spotLight.Enabled = !spotLight.Enabled;
				sound.Play();
			}),
		);
	}
}
