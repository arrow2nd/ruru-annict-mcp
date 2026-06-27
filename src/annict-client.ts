import {
	CREATE_RECORD_MUTATION,
	GET_EPISODES_QUERY,
	GET_LIBRARY_QUERY,
	GET_PROGRAMS_QUERY,
	GET_RECORDS_QUERY,
	GET_UNWATCHED_EPISODES_QUERY,
	GET_VIEWER_QUERY,
	GET_WORK_INFO_QUERY,
	SEARCH_CHARACTERS_QUERY,
	SEARCH_ORGANIZATIONS_QUERY,
	SEARCH_PEOPLE_QUERY,
	SEARCH_WORKS_QUERY,
	UPDATE_STATUS_MUTATION,
} from "./graphql/queries.ts";
import type {
	CreateRecordResponse,
	GetEpisodesResponse,
	GetLibraryResponse,
	GetProgramsResponse,
	GetRecordsResponse,
	GetUnwatchedEpisodesResponse,
	GetViewerResponse,
	GetWorkInfoResponse,
	SearchCharactersResponse,
	SearchOrganizationsResponse,
	SearchPeopleResponse,
	SearchWorksResponse,
	UpdateStatusResponse,
} from "./graphql/types.ts";

type AnnictClientConfig = {
	accessToken: string;
};

type GraphQLResponse<T> = {
	data?: T;
	errors?: Array<{ message: string }>;
};

type OrderByInput = {
	field: string;
	direction: string;
};

function parseOrderBy(orderBy: string): OrderByInput {
	const lastUnderscore = orderBy.lastIndexOf("_");
	return {
		field: orderBy.substring(0, lastUnderscore),
		direction: orderBy.substring(lastUnderscore + 1),
	};
}

export type SearchWorksParams = {
	titles?: string;
	seasons?: string[];
	annict_ids?: number[];
	order_by?: string;
	first?: number;
	after?: string;
};

export type GetEpisodesParams = {
	annict_id: number;
	order?: string;
	first?: number;
	after?: string;
};

export type GetLibraryParams = {
	states?: string[];
	seasons?: string[];
	first?: number;
	after?: string;
};

export type GetProgramsParams = {
	unwatched?: boolean;
	order_by?: string;
	first?: number;
	after?: string;
};

export type GetRecordsParams = {
	has_comment?: boolean;
	order_by?: string;
	first?: number;
	after?: string;
};

export type SearchCharactersParams = {
	names?: string[];
	annict_ids?: number[];
	order_by?: string;
	first?: number;
	after?: string;
};

export type SearchPeopleParams = {
	names?: string[];
	annict_ids?: number[];
	order_by?: string;
	first?: number;
	after?: string;
};

export type SearchOrganizationsParams = {
	names?: string[];
	annict_ids?: number[];
	order_by?: string;
	first?: number;
	after?: string;
};

export type CreateRecordParams = {
	episode_id: string;
	rating_state?: string;
};

export type UpdateStatusParams = {
	work_id: string;
	state: string;
};

export class AnnictClient {
	private readonly accessToken: string;
	private readonly endpoint = "https://api.annict.com/graphql";

	constructor(config: AnnictClientConfig) {
		this.accessToken = config.accessToken;
	}

	private async query<T>(
		query: string,
		variables?: Record<string, unknown>,
	): Promise<T> {
		const res = await fetch(this.endpoint, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `bearer ${this.accessToken}`,
			},
			body: JSON.stringify({ query, variables }),
		});

		if (!res.ok) {
			const body = await res.text();
			throw new Error(`Annict API エラー (${res.status}): ${body}`);
		}

		const json = (await res.json()) as GraphQLResponse<T>;

		if (json.errors) {
			throw new Error(
				`Annict GraphQL エラー: ${json.errors.map((e) => e.message).join(", ")}`,
			);
		}

		if (!json.data) {
			throw new Error("Annict API エラー: レスポンスにデータがありません");
		}

		return json.data;
	}

	async searchWorks(params: SearchWorksParams): Promise<SearchWorksResponse> {
		return this.query<SearchWorksResponse>(SEARCH_WORKS_QUERY, {
			titles: params.titles ? [params.titles] : undefined,
			seasons: params.seasons,
			annictIds: params.annict_ids,
			orderBy: params.order_by ? parseOrderBy(params.order_by) : undefined,
			first: params.first,
			after: params.after,
		});
	}

	async getWorkInfo(annictId: number): Promise<GetWorkInfoResponse> {
		return this.query<GetWorkInfoResponse>(GET_WORK_INFO_QUERY, { annictId });
	}

	async getEpisodes(params: GetEpisodesParams): Promise<GetEpisodesResponse> {
		return this.query<GetEpisodesResponse>(GET_EPISODES_QUERY, {
			annictId: params.annict_id,
			orderBy: {
				field: "SORT_NUMBER",
				direction: params.order ?? "ASC",
			},
			first: params.first,
			after: params.after,
		});
	}

	async getUnwatchedEpisodes(): Promise<GetUnwatchedEpisodesResponse> {
		return this.query<GetUnwatchedEpisodesResponse>(
			GET_UNWATCHED_EPISODES_QUERY,
		);
	}

	async getLibrary(params: GetLibraryParams): Promise<GetLibraryResponse> {
		return this.query<GetLibraryResponse>(GET_LIBRARY_QUERY, {
			states: params.states,
			seasons: params.seasons,
			first: params.first,
			after: params.after,
		});
	}

	async getViewer(): Promise<GetViewerResponse> {
		return this.query<GetViewerResponse>(GET_VIEWER_QUERY);
	}

	async getPrograms(params: GetProgramsParams): Promise<GetProgramsResponse> {
		return this.query<GetProgramsResponse>(GET_PROGRAMS_QUERY, {
			unwatched: params.unwatched,
			orderBy: params.order_by ? parseOrderBy(params.order_by) : undefined,
			first: params.first,
			after: params.after,
		});
	}

	async getRecords(params: GetRecordsParams): Promise<GetRecordsResponse> {
		return this.query<GetRecordsResponse>(GET_RECORDS_QUERY, {
			hasComment: params.has_comment,
			orderBy: params.order_by ? parseOrderBy(params.order_by) : undefined,
			first: params.first,
			after: params.after,
		});
	}

	async searchCharacters(
		params: SearchCharactersParams,
	): Promise<SearchCharactersResponse> {
		return this.query<SearchCharactersResponse>(SEARCH_CHARACTERS_QUERY, {
			names: params.names,
			annictIds: params.annict_ids,
			orderBy: params.order_by ? parseOrderBy(params.order_by) : undefined,
			first: params.first,
			after: params.after,
		});
	}

	async searchPeople(
		params: SearchPeopleParams,
	): Promise<SearchPeopleResponse> {
		return this.query<SearchPeopleResponse>(SEARCH_PEOPLE_QUERY, {
			names: params.names,
			annictIds: params.annict_ids,
			orderBy: params.order_by ? parseOrderBy(params.order_by) : undefined,
			first: params.first,
			after: params.after,
		});
	}

	async searchOrganizations(
		params: SearchOrganizationsParams,
	): Promise<SearchOrganizationsResponse> {
		return this.query<SearchOrganizationsResponse>(SEARCH_ORGANIZATIONS_QUERY, {
			names: params.names,
			annictIds: params.annict_ids,
			orderBy: params.order_by ? parseOrderBy(params.order_by) : undefined,
			first: params.first,
			after: params.after,
		});
	}

	async createRecord(
		params: CreateRecordParams,
	): Promise<CreateRecordResponse> {
		return this.query<CreateRecordResponse>(CREATE_RECORD_MUTATION, {
			episodeId: params.episode_id,
			ratingState: params.rating_state,
		});
	}

	async updateStatus(
		params: UpdateStatusParams,
	): Promise<UpdateStatusResponse> {
		return this.query<UpdateStatusResponse>(UPDATE_STATUS_MUTATION, {
			workId: params.work_id,
			state: params.state,
		});
	}
}
