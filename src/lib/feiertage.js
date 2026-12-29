import { getHolidays } from 'feiertagejs';

// One-off holidays in Berlin that feiertagejs does not know about.
const berlinExtras = [
	{ date: '2020-05-08', name: 'TAG_DER_BEFREIUNG', title: 'Tag der Befreiung' },
	{ date: '2025-05-08', name: 'TAG_DER_BEFREIUNG', title: 'Tag der Befreiung' },
	{ date: '2028-06-17', name: 'VOLKSAUFSTAND', title: '75. Jahrestag des Volksaufstands in der DDR' }
];

/**
 * @param {number} year
 * @param {import('feiertagejs').Region} region
 */
export function getFeiertage(year, region) {
	const feiertage = getHolidays(year, region).map((holiday) => ({
		date: holiday.dateString,
		name: String(holiday.name),
		title: holiday.translate('de')
	}));

	if (region === 'BE') {
		feiertage.push(...berlinExtras.filter((extra) => extra.date.startsWith(`${year}-`)));
	}

	return feiertage.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Workdays between two free days. Taking one of them off gives a longer break.
 * @param {number} year
 * @param {import('feiertagejs').Region} region
 */
export function getBrueckentage(year, region) {
	// Next year is needed for 31 December, which can be a Brückentag before Neujahr.
	const feiertage = [...getFeiertage(year, region), ...getFeiertage(year + 1, region)].map(
		({ date }) => date
	);

	/** @param {Date} date */
	const isFree = (date) =>
		date.getDay() === 0 || date.getDay() === 6 || feiertage.includes(toDateString(date));

	const brueckentage = [];
	for (let date = new Date(year, 0, 1); date.getFullYear() === year; date = addDays(date, 1)) {
		if (isFree(date) || !isFree(addDays(date, -1)) || !isFree(addDays(date, 1))) continue;

		let freeDays = 1;
		for (let before = addDays(date, -1); isFree(before); before = addDays(before, -1)) freeDays++;
		for (let after = addDays(date, 1); isFree(after); after = addDays(after, 1)) freeDays++;

		brueckentage.push({ date: toDateString(date), freeDays });
	}
	return brueckentage;
}

/** @param {Date} date @param {number} days */
function addDays(date, days) {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** @param {Date} date */
function toDateString(date) {
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${date.getFullYear()}-${month}-${day}`;
}
