import { source } from "@rbxts/vide";
import type { Source } from "@rbxts/vide";

const WHITE = Color3.fromRGB(255, 255, 255);
const BLACK = Color3.fromRGB(0, 0, 0);

export interface ThemeColor {
	Main: Source<Color3>;
	Light: () => Color3;
	Dark: () => Color3;
}

interface ColorSpec {
	Primary: Color3;
	Secondary: Color3;
	Accent: Color3;
	Neutral: Color3;
	NeutralContent: Color3;
	Base: Color3;
	BaseContent: Color3;
	Success: Color3;
	Error: Color3;
	Warning: Color3;
	Info: Color3;
}

interface ThemeSpec {
	colors: ColorSpec;
	fonts: { Body: Enum.Font; Heading: Enum.Font; Monospace: Enum.Font };
	fontWeights: { Body: Enum.FontWeight; Bold: Enum.FontWeight; Heading: Enum.FontWeight };
	textSize: number;
	cornerRadius: number;
}

function createColor(main: Color3): ThemeColor {
	const Main = source(main);

	return {
		Main,
		Light: () => Main().Lerp(WHITE, 0.25),
		Dark: () => Main().Lerp(BLACK, 0.25),
	};
}

function createTheme(spec: ThemeSpec) {
	const textSize = source(spec.textSize);
	const cornerRadius = source(spec.cornerRadius);

	const colors = {
		Primary: createColor(spec.colors.Primary),
		Secondary: createColor(spec.colors.Secondary),
		Accent: createColor(spec.colors.Accent),
		Neutral: createColor(spec.colors.Neutral),
		NeutralContent: createColor(spec.colors.NeutralContent),
		Base: createColor(spec.colors.Base),
		BaseContent: createColor(spec.colors.BaseContent),
		Success: createColor(spec.colors.Success),
		Error: createColor(spec.colors.Error),
		Warning: createColor(spec.colors.Warning),
		Info: createColor(spec.colors.Info),
	};

	return {
		Colors: {
			...colors,
			Background: colors.Base,
			Text: colors.BaseContent,
		},
		Font: spec.fonts,
		FontWeight: spec.fontWeights,
		TextSize: {
			Base: textSize,
			["1"]: () => textSize(),
			["1.25"]: () => textSize() * 1.25,
		},
		CornerRadius: {
			Base: cornerRadius,
			["1"]: () => cornerRadius(),
		},
	};
}

export type Theme = ReturnType<typeof createTheme>;

export const CrimsonFog = createTheme({
	colors: {
		Primary: Color3.fromHex("#ef4444"),
		Secondary: Color3.fromHex("#fda4af"),
		Accent: Color3.fromHex("#fb923c"),
		Neutral: Color3.fromHex("#292524"),
		NeutralContent: Color3.fromHex("#e7e5e4"),
		Base: Color3.fromHex("#18181b"),
		BaseContent: Color3.fromHex("#fafaf9"),
		Success: Color3.fromHex("#34d399"),
		Error: Color3.fromHex("#ef4444"),
		Warning: Color3.fromHex("#f59e0b"),
		Info: Color3.fromHex("#38bdf8"),
	},
	fonts: {
		Body: Enum.Font.SourceSans,
		Heading: Enum.Font.Michroma,
		Monospace: Enum.Font.JosefinSans,
	},
	fontWeights: {
		Body: Enum.FontWeight.Medium,
		Bold: Enum.FontWeight.Bold,
		Heading: Enum.FontWeight.ExtraBold,
	},
	textSize: 18,
	cornerRadius: 7,
});

export const ColdDawn = createTheme({
	colors: {
		Primary: Color3.fromHex("#06b6d4"),
		Secondary: Color3.fromHex("#93c5fd"),
		Accent: Color3.fromHex("#818cf8"),
		Neutral: Color3.fromHex("#334155"),
		NeutralContent: Color3.fromHex("#e2e8f0"),
		Base: Color3.fromHex("#0f172a"),
		BaseContent: Color3.fromHex("#f8fafc"),
		Success: Color3.fromHex("#2dd4bf"),
		Error: Color3.fromHex("#f43f5e"),
		Warning: Color3.fromHex("#eab308"),
		Info: Color3.fromHex("#38bdf8"),
	},
	fonts: {
		Body: Enum.Font.Ubuntu,
		Heading: Enum.Font.GothamBold,
		Monospace: Enum.Font.Bodoni,
	},
	fontWeights: {
		Body: Enum.FontWeight.Regular,
		Bold: Enum.FontWeight.Bold,
		Heading: Enum.FontWeight.SemiBold,
	},
	textSize: 17,
	cornerRadius: 6,
});

export const Themes = { CrimsonFog, ColdDawn };
