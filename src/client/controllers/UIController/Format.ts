export function formatWithCommas(value: number): string {
	const digits = tostring(math.floor(math.abs(value)));
	const groups: string[] = [];
	let stop = digits.size();

	while (stop > 0) {
		const start = math.max(0, stop - 3);
		groups.unshift(string.sub(digits, start + 1, stop));
		stop = start;
	}

	const grouped = groups.join(",");

	if (value < 0) {
		return `-${grouped}`;
	}

	return grouped;
}
