import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { AnnictClient } from "../annict-client.ts";
import { formatProgramsConnection, formatUser } from "../formatters.ts";

export function registerUserTools(
	server: McpServer,
	client: AnnictClient,
): void {
	server.registerTool(
		"get_viewer",
		{
			description: "Annictの認証ユーザー情報を取得する",
			inputSchema: {},
		},
		async () => {
			const result = await client.getViewer();
			return {
				content: [{ type: "text" as const, text: formatUser(result.viewer) }],
			};
		},
	);

	server.registerTool(
		"get_programs",
		{
			description: "自分のアニメ放送予定を取得する",
			inputSchema: {
				unwatched: z.boolean().optional().describe("未視聴のみ取得"),
				order_by: z
					.enum(["STARTED_AT_DESC", "STARTED_AT_ASC"])
					.optional()
					.describe("放送開始日時でソート"),
				first: z
					.number()
					.optional()
					.describe("取得件数（デフォルト: 25, 最大: 50）"),
				after: z.string().optional().describe("カーソル（次ページ取得用）"),
			},
		},
		async (args) => {
			const result = await client.getPrograms(args);
			return {
				content: [
					{
						type: "text" as const,
						text: formatProgramsConnection(result.viewer.programs),
					},
				],
			};
		},
	);
}
