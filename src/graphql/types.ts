export type PageInfo = {
	endCursor: string | null;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
	startCursor: string | null;
};

export type Connection<T> = {
	edges: Array<{ node: T; cursor: string }>;
	pageInfo: PageInfo;
};

export type NodeList<T> = {
	nodes: T[];
};

export type Work = {
	annictId: number;
	id: string;
	title: string;
	titleKana: string | null;
	media: string;
	seasonName: string | null;
	seasonYear: number | null;
	viewerStatusState: string | null;
	episodesCount: number;
	watchersCount: number;
	reviewsCount: number;
	officialSiteUrl: string | null;
	wikipediaUrl: string | null;
	twitterUsername: string | null;
	twitterHashtag: string | null;
	satisfactionRate: number | null;
	noEpisodes: boolean;
};

export type WorkImage = {
	recommendedImageUrl: string | null;
	copyright: string | null;
	facebookOgImageUrl: string | null;
};

export type WorkInfo = Work & {
	image: WorkImage | null;
	episodes: NodeList<Episode>;
	casts: NodeList<Cast>;
	staffs: NodeList<Staff>;
	reviews: NodeList<Review>;
};

export type Episode = {
	annictId: number;
	id: string;
	number: number | null;
	numberText: string | null;
	title: string | null;
	sortNumber: number;
	recordsCount: number;
	viewerDidTrack: boolean;
	viewerRecordsCount: number;
};

export type Record = {
	annictId: number;
	id: string;
	ratingState: string | null;
	likesCount: number;
	createdAt: string;
	user: { name: string; username: string };
	work: { title: string };
	episode: { numberText: string | null; title: string | null };
};

export type Review = {
	annictId: number;
	id: string;
	title: string | null;
	body: string;
	ratingAnimationState: string | null;
	ratingMusicState: string | null;
	ratingStoryState: string | null;
	ratingCharacterState: string | null;
	ratingOverallState: string | null;
	likesCount: number;
	createdAt: string;
	user: { name: string; username: string };
};

export type User = {
	annictId: number;
	username: string;
	name: string;
	description: string;
	avatarUrl: string | null;
	url: string | null;
	recordsCount: number;
	followingsCount: number;
	followersCount: number;
	wannaWatchCount: number;
	watchingCount: number;
	watchedCount: number;
	onHoldCount: number;
	stopWatchingCount: number;
	createdAt: string;
};

export type LibraryEntry = {
	work: Work;
	nextEpisode: Episode | null;
};

export type Program = {
	id: string;
	startedAt: string;
	rebroadcast: boolean;
	channel: { name: string };
	work: { title: string };
	episode: { numberText: string | null; title: string | null };
};

export type Cast = {
	id: string;
	name: string;
	sortNumber: number;
	character: { name: string; nameEn: string | null };
	person: { name: string; nameEn: string | null };
};

export type StaffResource = {
	name: string;
	nameEn: string | null;
};

export type Staff = {
	id: string;
	name: string;
	roleText: string;
	sortNumber: number;
	resource: StaffResource;
};

export type Character = {
	annictId: number;
	id: string;
	name: string;
	nameKana: string | null;
	nameEn: string | null;
	age: string | null;
	birthday: string | null;
	description: string | null;
	favoriteCharactersCount: number;
};

export type Person = {
	annictId: number;
	id: string;
	name: string;
	nameKana: string | null;
	nameEn: string | null;
	birthday: string | null;
	url: string | null;
	wikipediaUrl: string | null;
	twitterUsername: string | null;
	favoritePeopleCount: number;
	castsCount: number;
	staffsCount: number;
};

export type Organization = {
	annictId: number;
	id: string;
	name: string;
	nameKana: string | null;
	nameEn: string | null;
	url: string | null;
	wikipediaUrl: string | null;
	twitterUsername: string | null;
	favoriteOrganizationsCount: number;
	staffsCount: number;
};

export type SearchWorksResponse = {
	searchWorks: Connection<Work>;
};

export type GetWorkInfoResponse = {
	searchWorks: NodeList<WorkInfo>;
};

export type GetEpisodesResponse = {
	searchWorks: NodeList<{ episodes: Connection<Episode> }>;
};

export type GetUnwatchedEpisodesResponse = {
	viewer: {
		libraryEntries: NodeList<{
			work: { title: string };
			nextEpisode: Episode | null;
		}>;
	};
};

export type GetLibraryResponse = {
	viewer: {
		libraryEntries: Connection<{ work: Work }>;
	};
};

export type GetViewerResponse = {
	viewer: User;
};

export type GetProgramsResponse = {
	viewer: {
		programs: Connection<Program>;
	};
};

export type GetRecordsResponse = {
	viewer: {
		records: Connection<Record>;
	};
};

export type SearchCharactersResponse = {
	searchCharacters: Connection<Character>;
};

export type SearchPeopleResponse = {
	searchPeople: Connection<Person>;
};

export type SearchOrganizationsResponse = {
	searchOrganizations: Connection<Organization>;
};

export type CreateRecordResponse = {
	createRecord: {
		record: Record | null;
	};
};

export type UpdateStatusResponse = {
	updateStatus: {
		clientMutationId: string | null;
	};
};
