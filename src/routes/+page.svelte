<script>
	import { pushState } from '$app/navigation';
	import { getBrueckentage, getFeiertage } from '#lib/feiertage.js';
	import { wikipedia } from '#lib/wikipedia.js';

	const months = [
		'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
		'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
	];
	const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

	// Position on the tile map, roughly where each Bundesland is in Germany.
	/** @type {{ code: import('feiertagejs').Region, name: string, row: number, column: number }[]} */
	const regions = [
		{ code: 'SH', name: 'Schleswig-Holstein', row: 1, column: 3 },
		{ code: 'MV', name: 'Mecklenburg-Vorpommern', row: 1, column: 4 },
		{ code: 'HB', name: 'Bremen', row: 2, column: 2 },
		{ code: 'HH', name: 'Hamburg', row: 2, column: 3 },
		{ code: 'BE', name: 'Berlin', row: 2, column: 4 },
		{ code: 'BB', name: 'Brandenburg', row: 2, column: 5 },
		{ code: 'NW', name: 'Nordrhein-Westfalen', row: 3, column: 1 },
		{ code: 'NI', name: 'Niedersachsen', row: 3, column: 2 },
		{ code: 'ST', name: 'Sachsen-Anhalt', row: 3, column: 3 },
		{ code: 'SN', name: 'Sachsen', row: 3, column: 4 },
		{ code: 'RP', name: 'Rheinland-Pfalz', row: 4, column: 1 },
		{ code: 'HE', name: 'Hessen', row: 4, column: 2 },
		{ code: 'TH', name: 'Thüringen', row: 4, column: 3 },
		{ code: 'SL', name: 'Saarland', row: 5, column: 1 },
		{ code: 'BW', name: 'Baden-Württemberg', row: 5, column: 2 },
		{ code: 'BY', name: 'Bayern', row: 5, column: 3 }
	];

	// Rules for earlier years are not fully covered.
	const firstYear = 2017;

	const today = new Date();

	const savedRegion = localStorage.getItem('region') ?? 'BW';

	let { region, year, month } = $state(readUrl()); // month: 0 = Januar
	let highlightedDate = $state('');
	let theme = $state(document.documentElement.dataset.theme); // set in app.html

	let emptyDays = $derived((new Date(year, month, 1).getDay() + 6) % 7);
	let daysInMonth = $derived(new Date(year, month + 1, 0).getDate());
	let regionName = $derived(regions.find(({ code }) => code === region)?.name ?? 'Stadt Augsburg');
	let yearFeiertage = $derived(getFeiertage(year, region));
	let feiertage = $derived(yearFeiertage.filter(({ date }) => getMonth(date) === month));

	let brueckentage = $derived(
		getBrueckentage(year, region).filter(({ date }) => getMonth(date) === month)
	);

	let nextFeiertag = $derived.by(() => {
		const now = new Date();
		const upcoming = [
			...getFeiertage(now.getFullYear(), region),
			...getFeiertage(now.getFullYear() + 1, region)
		];
		return upcoming.find(({ date }) => new Date(`${date}T00:00`) > now);
	});

	// Keep the view in the address, so it can be shared and the back button works.
	// The delay turns quick flipping through months into a single history entry.
	$effect(() => {
		const view = { region, year, month };
		const timer = setTimeout(() => {
			if (JSON.stringify(view) === JSON.stringify(readUrl())) return;
			pushState(`?land=${region}&monat=${year}-${String(month + 1).padStart(2, '0')}`, {});
			localStorage.setItem('region', region);
		}, 300);
		return () => clearTimeout(timer);
	});

	/** Reads e.g. ?land=BY&monat=2027-05. Missing or invalid values fall back to the defaults. */
	function readUrl() {
		const params = new URLSearchParams(location.search);
		const isRegion = (/** @type {string | null} */ land) =>
			land === 'AUGSBURG' || regions.some(({ code }) => code === land);
		const land = [params.get('land'), savedRegion].find(isRegion) ?? 'BW';
		const [, urlYear, urlMonth] =
			params.get('monat')?.match(/^(\d{4})-(0[1-9]|1[0-2])$/)?.map(Number) ?? [];
		const isValid = urlYear >= firstYear;

		return {
			region: /** @type {import('feiertagejs').Region} */ (land),
			year: isValid ? urlYear : today.getFullYear(),
			month: isValid ? urlMonth - 1 : today.getMonth()
		};
	}

	function handlePopstate() {
		({ region, year, month } = readUrl());
	}

	/** @param {string} date */
	function getMonth(date) {
		return Number(date.slice(5, 7)) - 1;
	}

	/** @param {string} date */
	function getDay(date) {
		return Number(date.slice(8, 10));
	}

	/** @param {string} date */
	function getWeekday(date) {
		return new Date(`${date}T12:00`).toLocaleDateString('de-DE', { weekday: 'long' });
	}

	function previousMonth() {
		if (month === 0) {
			if (year === firstYear) return;
			month = 11;
			year--;
		} else {
			month--;
		}
	}

	function nextMonth() {
		if (month === 11) {
			month = 0;
			year++;
		} else {
			month++;
		}
	}

	/** @param {Date} date */
	function goTo(date) {
		year = date.getFullYear();
		month = date.getMonth();
	}

	function toggleTheme() {
		theme = theme === 'light' ? 'dark' : 'light';
		document.documentElement.dataset.theme = theme;
		localStorage.setItem('theme', theme);
	}

	/** @param {KeyboardEvent} event */
	function handleKeydown(event) {
		// Alt + arrow is "back" and "forward" in the browser.
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (event.key === 'ArrowLeft') previousMonth();
		if (event.key === 'ArrowRight') nextMonth();
	}
</script>

<svelte:window onkeydown={handleKeydown} onpopstate={handlePopstate} />

<svelte:head>
	<title>Feiertage {months[month]} {year}</title>
</svelte:head>

<main
	class="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-4 py-4 lg:px-0"
>
	<button
		class="absolute top-2 right-2 cursor-pointer p-2.5 text-muted hover:text-bright"
		aria-label={theme === 'light' ? 'Dunkles Design' : 'Helles Design'}
		onclick={toggleTheme}
	>
		<svg class="size-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
			{#if theme === 'light'}
				<!-- Moon -->
				<path d="M16.5 11.5a7 7 0 1 1-8-8 5.5 5.5 0 0 0 8 8z" />
			{:else}
				<!-- Sun -->
				<circle cx="10" cy="10" r="3.5" />
				<path
					d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4"
				/>
			{/if}
		</svg>
	</button>

	<h1 class="mb-6 text-center text-xl text-bright" aria-live="polite">
		<span class="block sm:inline">{regionName}</span>
		<span class="hidden text-muted sm:inline">·</span>
		<span class="block sm:inline">{months[month]} {year}</span>
	</h1>

	<div class="relative flex flex-col gap-6">
		<!-- Always 6 weeks, so the calendar keeps its size in every month. -->
		<div class="grid grid-cols-7 gap-px border border-line bg-line">
			{#each weekdays as weekday, index (weekday)}
				<span class={['bg-page p-2 text-center text-sm text-muted', index >= 5 && 'weekend']}>
					{weekday}
				</span>
			{/each}
			{#each { length: 42 }, index}
				{const day = $derived(index - emptyDays + 1)}
				{const isWeekend = $derived(index % 7 >= 5)}
				{const isToday = $derived(
					day === today.getDate() && month === today.getMonth() && year === today.getFullYear()
				)}
				{const feiertag = $derived(feiertage.find(({ date }) => getDay(date) === day))}
				{const brueckentag = $derived(brueckentage.find(({ date }) => getDay(date) === day))}
				{#if feiertag}
					<a
						class={[
							'flex aspect-square items-center justify-center text-2xl font-extralight text-feiertag sm:text-4xl lg:aspect-6/5',
							feiertag.date === highlightedDate ? 'bg-rail' : 'bg-page',
							isWeekend && 'weekend',
							isToday && 'ring-1 ring-bright ring-inset'
						]}
						aria-current={isToday ? 'date' : undefined}
						href={wikipedia[feiertag.name]}
						target="_blank"
						aria-label="{day}. {months[month]}: {feiertag.title}"
						onpointerenter={() => (highlightedDate = feiertag.date)}
						onpointerleave={() => (highlightedDate = '')}
						onfocus={() => (highlightedDate = feiertag.date)}
						onblur={() => (highlightedDate = '')}>{day}</a
					>
				{:else if brueckentag}
					<span
						class={[
							'flex aspect-square items-center justify-center text-2xl font-extralight underline decoration-feiertag decoration-1 underline-offset-8 sm:text-4xl lg:aspect-6/5',
							brueckentag.date === highlightedDate ? 'bg-rail' : 'bg-page',
							isToday && 'ring-1 ring-bright ring-inset'
						]}
						aria-current={isToday ? 'date' : undefined}
						title="Brückentag"
						role="note"
						onpointerenter={() => (highlightedDate = brueckentag.date)}
						onpointerleave={() => (highlightedDate = '')}>{day}</span
					>
				{:else}
					<span
						class={[
							'flex aspect-square items-center justify-center bg-page text-2xl font-extralight sm:text-4xl lg:aspect-6/5',
							isWeekend && 'weekend',
							isToday && 'ring-1 ring-bright ring-inset'
						]}
						aria-current={isToday ? 'date' : undefined}
					>
						{day >= 1 && day <= daysInMonth ? day : ''}
					</span>
				{/if}
			{/each}
		</div>

		<div class="grid grid-cols-12 gap-px border border-line bg-line text-center">
			<button
				class="col-span-3 cursor-pointer bg-page py-2 hover:bg-line disabled:cursor-default disabled:text-rail disabled:hover:bg-page"
				aria-label="Vorheriges Jahr"
				disabled={year === firstYear}
				onclick={() => year--}
			>
				<svg class="mx-auto size-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
					<path d="M12.5 4 6.5 10l6 6" stroke-width="1.5" />
				</svg>
			</button>
			<span class="col-span-6 bg-page py-2 text-bright">{year}</span>
			<button
				class="col-span-3 cursor-pointer bg-page py-2 hover:bg-line"
				aria-label="Nächstes Jahr"
				onclick={() => year++}
			>
				<svg class="mx-auto size-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
					<path d="M7.5 4l6 6-6 6" stroke-width="1.5" />
				</svg>
			</button>

			{#each months as monthName, index (monthName)}
				{const hasFeiertag = $derived(yearFeiertage.some(({ date }) => getMonth(date) === index))}
				<button
					class="col-span-2 flex cursor-pointer flex-col items-center gap-1 bg-page py-2 hover:bg-line aria-pressed:bg-rail aria-pressed:text-bright sm:col-span-1"
					aria-label="{monthName}, {hasFeiertag ? 'mit' : 'ohne'} Feiertag"
					aria-pressed={index === month}
					onclick={() => (month = index)}
				>
					{monthName.slice(0, 3)}
					<span class="size-1.5 rounded-full {hasFeiertag ? 'bg-feiertag' : ''}"></span>
				</button>
			{/each}
		</div>

		<!-- Shortcuts: in the right margin on wide screens, below the months on small ones. -->
		<div
			class="grid gap-px text-sm lg:absolute lg:bottom-0 lg:left-full lg:ml-2 lg:w-40 lg:px-2 xl:ml-4 xl:w-43"
		>
			{#if nextFeiertag}
				{const date = $derived(new Date(`${nextFeiertag.date}T00:00`))}
				<button
					class="cursor-pointer p-2 text-left ring-1 ring-line hover:bg-line"
					onclick={() => goTo(date)}
				>
					<span class="block text-muted">Nächster Feiertag</span>
					<span class="block text-feiertag">{nextFeiertag.title}</span>
					{date.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}
				</button>
			{/if}
			<button
				class="cursor-pointer py-2 ring-1 ring-line hover:bg-line"
				onclick={() => goTo(new Date())}>Heute</button
			>
		</div>

		<!-- Sits in the left margin on wide screens, below the months on small ones. -->
		<div
			class="lg:absolute lg:top-0 lg:right-full lg:mr-2 lg:w-40 xl:mr-4 xl:w-64"
		>
			<h2 class="p-2 text-sm text-muted">Feiertage im {months[month]}</h2>
			<ul>
				{#each feiertage as feiertag (feiertag.name)}
					<li>
						<a
							class="block p-2 {feiertag.date === highlightedDate ? 'bg-rail' : ''}"
							href={wikipedia[feiertag.name]}
							target="_blank"
							onpointerenter={() => (highlightedDate = feiertag.date)}
							onpointerleave={() => (highlightedDate = '')}
							onfocus={() => (highlightedDate = feiertag.date)}
							onblur={() => (highlightedDate = '')}
						>
							<span class="flex justify-between text-sm">
								{getDay(feiertag.date)}. {getWeekday(feiertag.date)}
								<span aria-hidden="true">↗</span>
							</span>
							<span class="text-lg/6 text-feiertag">{feiertag.title}</span>
						</a>
					</li>
				{:else}
					<li class="p-2">Keine Feiertage</li>
				{/each}
			</ul>
			{#if brueckentage.length > 0}
				<h2 class="mt-4 p-2 text-sm text-muted">Brückentage</h2>
				<ul>
					{#each brueckentage as { date, freeDays } (date)}
						<li
							class="p-2 {date === highlightedDate ? 'bg-rail' : ''}"
							onpointerenter={() => (highlightedDate = date)}
							onpointerleave={() => (highlightedDate = '')}
						>
							<span class="block text-sm">{getDay(date)}. {getWeekday(date)}</span>
							<span class="text-lg/6 text-bright">{freeDays} Tage frei</span>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		<!-- Sits in the right margin on wide screens, below the calendar on small ones. -->
		<div
			class="p-2 text-sm lg:absolute lg:top-0 lg:left-full lg:ml-2 lg:w-40 xl:ml-4 xl:w-43"
		>
			<h2 class="text-muted">Bundesland</h2>
			<div class="mb-3" aria-live="polite">
				<p class="text-bright lg:hidden">
					{regionName}
				</p>
				<p class="text-feiertag lg:text-xs">{yearFeiertage.length} Feiertage in {year}</p>
			</div>
			<div class="grid grid-cols-5 gap-px">
				{#each regions as { code, name, row, column } (code)}
					{const count = $derived(getFeiertage(year, code).length)}
					<button
						class="h-12 cursor-pointer leading-tight ring-1 ring-line hover:bg-line aria-pressed:bg-rail aria-pressed:text-bright lg:h-10"
						style:grid-row={row}
						style:grid-column={column}
						title={name}
						aria-label="{name}, Feiertage: {count}"
						aria-pressed={code === region}
						onclick={() => (region = code)}
					>
						{code}
						<span class="block text-xs text-feiertag">{count}</span>
					</button>
				{/each}
			</div>
			<button
				class="mt-3 h-10 w-full cursor-pointer ring-1 ring-line hover:bg-line aria-pressed:bg-rail aria-pressed:text-bright lg:h-8"
				aria-pressed={region === 'AUGSBURG'}
				onclick={() => (region = 'AUGSBURG')}
			>
				Stadt Augsburg
				<span class="text-xs text-feiertag"
					>{getFeiertage(year, 'AUGSBURG').length}</span
				>
			</button>
		</div>
	</div>
</main>
