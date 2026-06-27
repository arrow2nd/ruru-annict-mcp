import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { AnnictClient } from "../annict-client.ts";
import {
	formatEpisodesConnection,
	formatUnwatchedEpisodes,
} from "../formatters.ts";

export function registerEpisodeTools(
	server: McpServer,
	client: AnnictClient,
): void {
	server.registerTool(
		"get_episodes",
		{
			description: "アニメ作品のエピソード一覧を取得する",
			inputSchema: {
				annict_id: z.number().describe("作品のAnnict ID"),
				order: z
					.enum(["ASC", "DESC"])
					.optional()
					.describe("ソート順（デフォルト: ASC）"),
				first: z
					.number()
					.optional()
					.describe("取得件数（デフォルト: 25, 最大: 50）"),
				after: z.string().optional().describe("カーソル（次ページ取得用）"),
			},
		},
		async (args) => {
			const result = await client.getEpisodes(args);
			const work = result.searchWorks.nodes[0];

			if (!work) {
				return {
					content: [
						{ type: "text" as const, text: "作品が見つかりませんでした" },
					],
				};
			}

			return {
				content: [
					{
						type: "text" as const,
						text: formatEpisodesConnection(work.episodes),
					},
				],
			};
		},
	);

	server.registerTool(
		"get_unwatched_episodes",
		{
			description: "視聴中の作品の未視聴エピソード一覧を取得する",
			inputSchema: {},
		},
		async () => {
			const result = await client.getUnwatchedEpisodes();
			return {
				content: [
					{
						type: "text" as const,
						text: formatUnwatchedEpisodes(result.viewer.libraryEntries.nodes),
					},
				],
			};
		},
	);
}
