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
