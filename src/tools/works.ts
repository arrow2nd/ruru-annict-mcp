import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { AnnictClient } from "../annict-client.ts";
import {
	formatLibraryConnection,
	formatWorkInfo,
	formatWorksConnection,
} from "../formatters.ts";

export function registerWorkTools(
	server: McpServer,
	client: AnnictClient,
): void {
	server.registerTool(
		"search_works",
		{
			description:
				"Annict（アニメ視聴管理サービス）でアニメ作品を検索する。タイトル・シーズン等で絞り込み可能",
			inputSchema: {
				titles: z.string().optional().describe("タイトルで検索"),
				seasons: z
					.array(z.string())
					.optional()
					.describe('シーズンで絞り込み（例: ["2024-winter", "2024-spring"]）'),
				annict_ids: z
					.array(z.number())
					.optional()
					.describe("Annict IDで絞り込み"),
				order_by: z
					.enum([
						"SEASON_DESC",
						"SEASON_ASC",
						"WATCHERS_COUNT_DESC",
						"WATCHERS_COUNT_ASC",
					])
					.optional()
					.describe("ソート順"),
				first: z
					.number()
					.optional()
					.describe("取得件数（デフォルト: 25, 最大: 50）"),
				after: z
					.string()
					.optional()
					.describe(
						"カーソル（次ページ取得用、pageInfo.endCursor の値を指定）",
					),
			},
		},
		async (args) => {
			const result = await client.searchWorks(args);
			return {
				content: [
					{
						type: "text" as const,
						text: formatWorksConnection(result.searchWorks),
					},
				],
			};
		},
	);

	server.registerTool(
		"get_work_info",
		{
			description:
				"Annictのアニメ作品の詳細情報を取得する。エピソード・キャスト・スタッフ・レビューを含む",
			inputSchema: {
				annict_id: z.number().describe("作品のAnnict ID"),
			},
		},
		async (args) => {
			const result = await client.getWorkInfo(args.annict_id);
			const work = result.searchWorks.nodes[0];

			if (!work) {
				return {
					content: [
						{ type: "text" as const, text: "作品が見つかりませんでした" },
					],
				};
			}

			return {
				content: [{ type: "text" as const, text: formatWorkInfo(work) }],
			};
		},
	);

	server.registerTool(
		"get_library",
		{
			description:
				"自分の視聴ライブラリを取得する。視聴ステータスやシーズンで絞り込み可能",
			inputSchema: {
				states: z
					.array(
						z.enum([
							"WANNA_WATCH",
							"WATCHING",
							"WATCHED",
							"ON_HOLD",
							"STOP_WATCHING",
						]),
					)
					.optional()
					.describe("視聴ステータスで絞り込み"),
				seasons: z
					.array(z.string())
					.optional()
					.describe('シーズンで絞り込み（例: ["2024-winter"]）'),
				first: z
					.number()
					.optional()
					.describe("取得件数（デフォルト: 25, 最大: 50）"),
				after: z.string().optional().describe("カーソル（次ページ取得用）"),
			},
		},
		async (args) => {
			const result = await client.getLibrary(args);
			return {
				content: [
					{
						type: "text" as const,
						text: formatLibraryConnection(result.viewer.libraryEntries),
					},
				],
			};
		},
	);
}
