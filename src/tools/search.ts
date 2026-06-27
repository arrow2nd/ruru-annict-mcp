import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { AnnictClient } from "../annict-client.ts";
import {
	formatCharactersConnection,
	formatOrganizationsConnection,
	formatPeopleConnection,
} from "../formatters.ts";

export function registerSearchTools(
	server: McpServer,
	client: AnnictClient,
): void {
	server.registerTool(
		"search_characters",
		{
			description: "Annictでアニメのキャラクターを検索する",
			inputSchema: {
				names: z.array(z.string()).optional().describe("キャラクター名で検索"),
				annict_ids: z
					.array(z.number())
					.optional()
					.describe("Annict IDで絞り込み"),
				order_by: z
					.enum(["FAVORITES_COUNT_DESC", "FAVORITES_COUNT_ASC"])
					.optional()
					.describe("ソート順"),
				first: z
					.number()
					.optional()
					.describe("取得件数（デフォルト: 25, 最大: 50）"),
				after: z.string().optional().describe("カーソル（次ページ取得用）"),
			},
		},
		async (args) => {
			const result = await client.searchCharacters(args);
			return {
				content: [
					{
						type: "text" as const,
						text: formatCharactersConnection(result.searchCharacters),
					},
				],
			};
		},
	);

	server.registerTool(
		"search_people",
		{
			description: "Annictで声優・アニメスタッフなどの人物を検索する",
			inputSchema: {
				names: z.array(z.string()).optional().describe("人物名で検索"),
				annict_ids: z
					.array(z.number())
					.optional()
					.describe("Annict IDで絞り込み"),
				order_by: z
					.enum(["FAVORITES_COUNT_DESC", "FAVORITES_COUNT_ASC"])
					.optional()
					.describe("ソート順"),
				first: z
					.number()
					.optional()
					.describe("取得件数（デフォルト: 25, 最大: 50）"),
				after: z.string().optional().describe("カーソル（次ページ取得用）"),
			},
		},
		async (args) => {
			const result = await client.searchPeople(args);
			return {
				content: [
					{
						type: "text" as const,
						text: formatPeopleConnection(result.searchPeople),
					},
				],
			};
		},
	);

	server.registerTool(
		"search_organizations",
		{
			description: "Annictでアニメの制作会社・組織を検索する",
			inputSchema: {
				names: z.array(z.string()).optional().describe("組織名で検索"),
				annict_ids: z
					.array(z.number())
					.optional()
					.describe("Annict IDで絞り込み"),
				order_by: z
					.enum(["FAVORITES_COUNT_DESC", "FAVORITES_COUNT_ASC"])
					.optional()
					.describe("ソート順"),
				first: z
					.number()
					.optional()
					.describe("取得件数（デフォルト: 25, 最大: 50）"),
				after: z.string().optional().describe("カーソル（次ページ取得用）"),
			},
		},
		async (args) => {
			const result = await client.searchOrganizations(args);
			return {
				content: [
					{
						type: "text" as const,
						text: formatOrganizationsConnection(result.searchOrganizations),
					},
				],
			};
		},
	);
}
