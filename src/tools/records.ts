import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { AnnictClient } from "../annict-client.ts";
import { formatRecordsConnection } from "../formatters.ts";

export function registerRecordTools(
	server: McpServer,
	client: AnnictClient,
): void {
	server.registerTool(
		"get_records",
		{
			description: "自分のアニメ視聴記録一覧を取得する",
			inputSchema: {
				has_comment: z
					.boolean()
					.optional()
					.describe("コメント付きの記録のみ取得"),
				order_by: z
					.enum([
						"CREATED_AT_DESC",
						"CREATED_AT_ASC",
						"LIKES_COUNT_DESC",
						"LIKES_COUNT_ASC",
					])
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
			const result = await client.getRecords(args);
			return {
				content: [
					{
						type: "text" as const,
						text: formatRecordsConnection(result.viewer.records),
					},
				],
			};
		},
	);
}
