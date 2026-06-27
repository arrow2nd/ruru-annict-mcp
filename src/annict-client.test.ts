import assert from "node:assert/strict";
import { beforeEach, describe, it, mock } from "node:test";
import { AnnictClient } from "./annict-client.ts";

const mockFetch = mock.fn<typeof globalThis.fetch>();

const client = new AnnictClient({
	accessToken: "test-token",
});

beforeEach(() => {
	mockFetch.mock.resetCalls();
	mock.method(globalThis, "fetch", mockFetch);
});

function graphqlResponse(data: unknown, status = 200): Response {
	return new Response(JSON.stringify({ data }), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

function emptyConnection() {
	return {
		edges: [],
		pageInfo: {
			endCursor: null,
			hasNextPage: false,
			hasPreviousPage: false,
			startCursor: null,
		},
	};
}

function parseRequestBody(): {
	query: string;
	variables: Record<string, unknown>;
} {
	const [, init] = mockFetch.mock.calls[0].arguments;
	return JSON.parse(init?.body as string);
}

describe("AnnictClient", () => {
	it("GraphQL エンドポイントに POST リクエストを送信する", async () => {
		mockFetch.mock.mockImplementationOnce(() =>
			Promise.resolve(graphqlResponse({ searchWorks: emptyConnection() })),
		);

		await client.searchWorks({});

		const [url, init] = mockFetch.mock.calls[0].arguments;
		assert.equal(url, "https://api.annict.com/graphql");
		assert.equal(init?.method, "POST");
	});

	it("Authorization ヘッダーにベアラートークンを付与する", async () => {
		mockFetch.mock.mockImplementationOnce(() =>
			Promise.resolve(graphqlResponse({ searchWorks: emptyConnection() })),
		);

		await client.searchWorks({});

		const [, init] = mockFetch.mock.calls[0].arguments;
		const headers = init?.headers as Record<string, string>;
		assert.equal(headers.Authorization, "bearer test-token");
		assert.equal(headers["Content-Type"], "application/json");
	});

	describe("searchWorks", () => {
		it("titles を配列として variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(graphqlResponse({ searchWorks: emptyConnection() })),
			);

			await client.searchWorks({ titles: "ぼっち" });

			const body = parseRequestBody();
			assert.deepEqual(body.variables.titles, ["ぼっち"]);
			assert.ok(body.query.includes("SearchWorks"));
		});

		it("seasons と orderBy を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(graphqlResponse({ searchWorks: emptyConnection() })),
			);

			await client.searchWorks({
				seasons: ["2024-WINTER"],
				order_by: "SEASON_DESC",
				first: 10,
			});

			const body = parseRequestBody();
			assert.deepEqual(body.variables.seasons, ["2024-WINTER"]);
			assert.deepEqual(body.variables.orderBy, {
				field: "SEASON",
				direction: "DESC",
			});
			assert.equal(body.variables.first, 10);
		});
	});

	describe("getWorkInfo", () => {
		it("annictId を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(graphqlResponse({ searchWorks: { nodes: [] } })),
			);

			await client.getWorkInfo(123);

			const body = parseRequestBody();
			assert.equal(body.variables.annictId, 123);
			assert.ok(body.query.includes("GetWorkInfo"));
		});
	});

	describe("getEpisodes", () => {
		it("annictId と orderBy を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					graphqlResponse({
						searchWorks: { nodes: [{ episodes: emptyConnection() }] },
					}),
				),
			);

			await client.getEpisodes({ annict_id: 123, order: "DESC" });

			const body = parseRequestBody();
			assert.equal(body.variables.annictId, 123);
			assert.deepEqual(body.variables.orderBy, {
				field: "SORT_NUMBER",
				direction: "DESC",
			});
		});
	});

	describe("getUnwatchedEpisodes", () => {
		it("viewer の libraryEntries を取得する", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					graphqlResponse({
						viewer: { libraryEntries: { nodes: [] } },
					}),
				),
			);

			await client.getUnwatchedEpisodes();

			const body = parseRequestBody();
			assert.ok(body.query.includes("GetUnwatchedEpisodes"));
		});
	});

	describe("getLibrary", () => {
		it("states と seasons を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					graphqlResponse({
						viewer: { libraryEntries: emptyConnection() },
					}),
				),
			);

			await client.getLibrary({
				states: ["WATCHING", "WATCHED"],
				seasons: ["2024-WINTER"],
			});

			const body = parseRequestBody();
			assert.deepEqual(body.variables.states, ["WATCHING", "WATCHED"]);
			assert.deepEqual(body.variables.seasons, ["2024-WINTER"]);
		});
	});

	describe("getViewer", () => {
		it("viewer のユーザー情報を取得する", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					graphqlResponse({
						viewer: { annictId: 1, username: "testuser", name: "Test" },
					}),
				),
			);

			const result = await client.getViewer();

			assert.equal(result.viewer.username, "testuser");
		});
	});

	describe("getPrograms", () => {
		it("unwatched と orderBy を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					graphqlResponse({
						viewer: { programs: emptyConnection() },
					}),
				),
			);

			await client.getPrograms({
				unwatched: true,
				order_by: "STARTED_AT_DESC",
			});

			const body = parseRequestBody();
			assert.equal(body.variables.unwatched, true);
			assert.deepEqual(body.variables.orderBy, {
				field: "STARTED_AT",
				direction: "DESC",
			});
		});
	});

	describe("getRecords", () => {
		it("hasComment と orderBy を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					graphqlResponse({
						viewer: { records: emptyConnection() },
					}),
				),
			);

			await client.getRecords({
				has_comment: true,
				order_by: "CREATED_AT_DESC",
			});

			const body = parseRequestBody();
			assert.equal(body.variables.hasComment, true);
			assert.deepEqual(body.variables.orderBy, {
				field: "CREATED_AT",
				direction: "DESC",
			});
		});
	});

	describe("searchCharacters", () => {
		it("names を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					graphqlResponse({ searchCharacters: emptyConnection() }),
				),
			);

			await client.searchCharacters({ names: ["後藤ひとり"] });

			const body = parseRequestBody();
			assert.deepEqual(body.variables.names, ["後藤ひとり"]);
		});
	});

	describe("searchPeople", () => {
		it("names を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(graphqlResponse({ searchPeople: emptyConnection() })),
			);

			await client.searchPeople({ names: ["花澤香菜"] });

			const body = parseRequestBody();
			assert.deepEqual(body.variables.names, ["花澤香菜"]);
		});
	});

	describe("searchOrganizations", () => {
		it("names を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					graphqlResponse({ searchOrganizations: emptyConnection() }),
				),
			);

			await client.searchOrganizations({ names: ["京都アニメーション"] });

			const body = parseRequestBody();
			assert.deepEqual(body.variables.names, ["京都アニメーション"]);
		});
	});

	describe("createRecord", () => {
		it("episodeId と ratingState を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(graphqlResponse({ createRecord: { record: null } })),
			);

			await client.createRecord({
				episode_id: "RXBpc29kZS0xMjM=",
				rating_state: "GOOD",
			});

			const body = parseRequestBody();
			assert.equal(body.variables.episodeId, "RXBpc29kZS0xMjM=");
			assert.equal(body.variables.ratingState, "GOOD");
			assert.ok(body.query.includes("CreateRecord"));
		});
	});

	describe("updateStatus", () => {
		it("workId と state を variables に含める", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					graphqlResponse({
						updateStatus: { clientMutationId: null },
					}),
				),
			);

			await client.updateStatus({
				work_id: "V29yay0xMjM=",
				state: "WATCHING",
			});

			const body = parseRequestBody();
			assert.equal(body.variables.workId, "V29yay0xMjM=");
			assert.equal(body.variables.state, "WATCHING");
			assert.ok(body.query.includes("UpdateStatus"));
		});
	});

	describe("エラーハンドリング", () => {
		it("HTTP エラーの場合に例外をスローする", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(new Response("Unauthorized", { status: 401 })),
			);

			await assert.rejects(() => client.getViewer(), {
				message: /Annict API エラー \(401\): Unauthorized/,
			});
		});

		it("GraphQL エラーの場合に例外をスローする", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					new Response(
						JSON.stringify({
							errors: [{ message: "Variable $annictId is required" }],
						}),
						{ status: 200, headers: { "Content-Type": "application/json" } },
					),
				),
			);

			await assert.rejects(() => client.getWorkInfo(999), {
				message: /Annict GraphQL エラー: Variable \$annictId is required/,
			});
		});

		it("data が null の場合に例外をスローする", async () => {
			mockFetch.mock.mockImplementationOnce(() =>
				Promise.resolve(
					new Response(JSON.stringify({}), {
						status: 200,
						headers: { "Content-Type": "application/json" },
					}),
				),
			);

			await assert.rejects(() => client.getViewer(), {
				message: /レスポンスにデータがありません/,
			});
		});
	});
});
