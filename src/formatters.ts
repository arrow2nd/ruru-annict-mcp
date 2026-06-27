import type {
	Cast,
	Character,
	Connection,
	Episode,
	Organization,
	Person,
	Program,
	Record,
	Review,
	Staff,
	User,
	Work,
	WorkInfo,
} from "./graphql/types.ts";

function yamlStr(value: string): string {
	if (value === "") {
		return '""';
	}
	const escaped = value
		.replace(/\\/g, "\\\\")
		.replace(/"/g, '\\"')
		.replace(/\n/g, "\\n");
	return `"${escaped}"`;
}

function field(
	key: string,
	value: string | number | boolean | null | undefined,
): string | false {
	if (value === null || value === undefined || value === "") {
		return false;
	}
	if (typeof value === "string") {
		return `${key}: ${yamlStr(value)}`;
	}
	return `${key}: ${value}`;
}

function lines(...parts: (string | undefined | false)[]): string {
	return parts.filter(Boolean).join("\n");
}

function indent(text: string, level = 1): string {
	const prefix = "  ".repeat(level);
	return text
		.split("\n")
		.map((line) => `${prefix}${line}`)
		.join("\n");
}

function listItem(text: string): string {
	const itemLines = text.split("\n");
	if (itemLines.length === 1) {
		return `  - ${itemLines[0]}`;
	}
	return `  - ${itemLines[0]}\n${itemLines
		.slice(1)
		.map((l) => `    ${l}`)
		.join("\n")}`;
}

function formatDate(isoString: string): string {
	return isoString.substring(0, 10);
}

export function formatWork(w: Work): string {
	return lines(
		field("annict_id", w.annictId),
		field("id", w.id),
		field("title", w.title),
		field("media", w.media),
		w.seasonYear && w.seasonName
			? field("season", `${w.seasonYear}-${w.seasonName}`)
			: false,
		field("episodes_count", w.episodesCount),
		field("watchers_count", w.watchersCount),
		field("viewer_status", w.viewerStatusState),
		field("official_site_url", w.officialSiteUrl),
		field("wikipedia_url", w.wikipediaUrl),
	);
}

export function formatWorkInfo(w: WorkInfo): string {
	const base = formatWork(w);
	const image = w.image?.recommendedImageUrl
		? field("image_url", w.image.recommendedImageUrl)
		: false;
	const satisfaction = field("satisfaction_rate", w.satisfactionRate);

	const episodesSection =
		w.episodes.nodes.length > 0
			? `episodes:\n${w.episodes.nodes.map((e) => listItem(formatEpisode(e))).join("\n")}`
			: false;

	const castsSection =
		w.casts.nodes.length > 0
			? `casts:\n${w.casts.nodes.map((c) => listItem(formatCast(c))).join("\n")}`
			: false;

	const staffsSection =
		w.staffs.nodes.length > 0
			? `staffs:\n${w.staffs.nodes.map((s) => listItem(formatStaff(s))).join("\n")}`
			: false;

	const reviewsSection =
		w.reviews.nodes.length > 0
			? `reviews:\n${w.reviews.nodes.map((r) => listItem(formatReview(r))).join("\n")}`
			: false;

	return lines(
		base,
		image,
		satisfaction,
		episodesSection,
		castsSection,
		staffsSection,
		reviewsSection,
	);
}

export function formatEpisode(e: Episode): string {
	return lines(
		field("annict_id", e.annictId),
		field("id", e.id),
		field("number_text", e.numberText),
		field("title", e.title),
		field("records_count", e.recordsCount),
		field("viewer_did_track", e.viewerDidTrack),
	);
}

export function formatRecord(r: Record): string {
	return lines(
		field("annict_id", r.annictId),
		field("id", r.id),
		field("user", r.user.name),
		field("work", r.work.title),
		field("episode", r.episode.numberText),
		field("rating_state", r.ratingState),
		field("likes_count", r.likesCount),
		field("date", formatDate(r.createdAt)),
	);
}

export function formatReview(r: Review): string {
	const ratings = lines(
		field("overall", r.ratingOverallState),
		field("animation", r.ratingAnimationState),
		field("music", r.ratingMusicState),
		field("story", r.ratingStoryState),
		field("character", r.ratingCharacterState),
	);

	return lines(
		field("annict_id", r.annictId),
		field("id", r.id),
		field("title", r.title),
		field("user", r.user.name),
		ratings ? `ratings:\n${indent(ratings)}` : false,
		field("body", r.body),
		field("likes_count", r.likesCount),
		field("date", formatDate(r.createdAt)),
	);
}

export function formatUser(u: User): string {
	const statusCounts = lines(
		field("wanna_watch", u.wannaWatchCount),
		field("watching", u.watchingCount),
		field("watched", u.watchedCount),
		field("on_hold", u.onHoldCount),
		field("stop_watching", u.stopWatchingCount),
	);

	return lines(
		field("annict_id", u.annictId),
		field("name", u.name),
		field("username", u.username),
		field("records_count", u.recordsCount),
		field("followings_count", u.followingsCount),
		field("followers_count", u.followersCount),
		`status:\n${indent(statusCounts)}`,
		field("url", u.url),
	);
}

export function formatProgram(p: Program): string {
	const episodeText = [p.episode.numberText, p.episode.title]
		.filter(Boolean)
		.join(" ");

	return lines(
		field("id", p.id),
		field("work", p.work.title),
		field("episode", episodeText || null),
		field("channel", p.channel.name),
		field("started_at", p.startedAt),
		field("rebroadcast", p.rebroadcast),
	);
}

export function formatCast(c: Cast): string {
	return lines(
		field("character", c.character.name),
		field("person", c.person.name),
	);
}

export function formatStaff(s: Staff): string {
	const name = s.resource?.name ?? s.name;
	const role = s.roleText;

	return lines(field("name", name), field("role", role || null));
}

export function formatCharacter(c: Character): string {
	return lines(
		field("annict_id", c.annictId),
		field("id", c.id),
		field("name", c.name),
		field("name_kana", c.nameKana),
		field("name_en", c.nameEn),
		field("age", c.age),
		field("birthday", c.birthday),
		field("description", c.description),
		field("favorites_count", c.favoriteCharactersCount),
	);
}

export function formatPerson(p: Person): string {
	return lines(
		field("annict_id", p.annictId),
		field("id", p.id),
		field("name", p.name),
		field("name_kana", p.nameKana),
		field("name_en", p.nameEn),
		field("birthday", p.birthday),
		field("url", p.url),
		field("wikipedia_url", p.wikipediaUrl),
		field("favorites_count", p.favoritePeopleCount),
		field("casts_count", p.castsCount),
		field("staffs_count", p.staffsCount),
	);
}

export function formatOrganization(o: Organization): string {
	return lines(
		field("annict_id", o.annictId),
		field("id", o.id),
		field("name", o.name),
		field("name_kana", o.nameKana),
		field("name_en", o.nameEn),
		field("url", o.url),
		field("wikipedia_url", o.wikipediaUrl),
		field("favorites_count", o.favoriteOrganizationsCount),
		field("staffs_count", o.staffsCount),
	);
}

export function formatUnwatchedEpisodes(
	entries: { work: { title: string }; nextEpisode: Episode | null }[],
): string {
	const filtered = entries.filter((e) => e.nextEpisode !== null);

	if (filtered.length === 0) {
		return "items: []";
	}

	const items = filtered
		.map((e) => {
			const content = lines(
				field("work", e.work.title),
				`next_episode:\n${indent(formatEpisode(e.nextEpisode as Episode))}`,
			);
			return listItem(content);
		})
		.join("\n");

	return `items:\n${items}`;
}

function formatConnection<T>(
	connection: Connection<T>,
	formatter: (item: T) => string,
): string {
	const { edges, pageInfo } = connection;

	const header = lines(
		`has_next_page: ${pageInfo.hasNextPage}`,
		pageInfo.endCursor ? field("end_cursor", pageInfo.endCursor) : false,
	);

	if (edges.length === 0) {
		return `${header}\nitems: []`;
	}

	const items = edges.map(({ node }) => listItem(formatter(node))).join("\n");
	return `${header}\nitems:\n${items}`;
}

export function formatWorksConnection(connection: Connection<Work>): string {
	return formatConnection(connection, formatWork);
}

export function formatEpisodesConnection(
	connection: Connection<Episode>,
): string {
	return formatConnection(connection, formatEpisode);
}

export function formatRecordsConnection(
	connection: Connection<Record>,
): string {
	return formatConnection(connection, formatRecord);
}

export function formatProgramsConnection(
	connection: Connection<Program>,
): string {
	return formatConnection(connection, formatProgram);
}

export function formatLibraryConnection(
	connection: Connection<{ work: Work }>,
): string {
	return formatConnection(connection, (entry) => formatWork(entry.work));
}

export function formatCharactersConnection(
	connection: Connection<Character>,
): string {
	return formatConnection(connection, formatCharacter);
}

export function formatPeopleConnection(connection: Connection<Person>): string {
	return formatConnection(connection, formatPerson);
}

export function formatOrganizationsConnection(
	connection: Connection<Organization>,
): string {
	return formatConnection(connection, formatOrganization);
}
