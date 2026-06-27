import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { AnnictClient } from "../annict-client.ts";
import { formatRecord } from "../formatters.ts";

export function registerMutationTools(
	server: McpServer,
	client: AnnictClient,
): void {
	server.registerTool(
		"create_record",
		{
			description: "アニメのエピソードの視聴記録を作成する",
			inputSchema: {
				episode_id: z.string().describe("エピソードのID（Relay global ID）"),
				rating_state: z
					.enum(["BAD", "AVERAGE", "GOOD", "GREAT"])
					.optional()
					.describe("評価"),
			},
		},
		async (args) => {
			const result = await client.createRecord(args);
			const record = result.createRecord.record;

			if (!record) {
				return {
					content: [
						{ type: "text" as const, text: "記録の作成に失敗しました" },
					],
				};
			}

			return {
				content: [{ type: "text" as const, text: formatRecord(record) }],
			};
		},
	);

	server.registerTool(
		"update_status",
		{
			description: "アニメ作品の視聴ステータスを変更する",
			inputSchema: {
				work_id: z.string().describe("作品のID（Relay global ID）"),
				state: z
					.enum([
						"WANNA_WATCH",
						"WATCHING",
						"WATCHED",
						"ON_HOLD",
						"STOP_WATCHING",
						"NO_STATE",
					])
					.describe("視聴ステータス"),
			},
		},
		async (args) => {
			await client.updateStatus(args);
			return {
				content: [
					{
						type: "text" as const,
						text: `視聴ステータスを ${args.state} に変更しました`,
					},
				],
			};
		},
	);
}
