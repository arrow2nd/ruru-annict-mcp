import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { AnnictClient } from "./annict-client.ts";
import { createMcpServer } from "./server.ts";

const accessToken = process.env.ANNICT_ACCESS_TOKEN;

if (!accessToken) {
	console.error("Missing required environment variable: ANNICT_ACCESS_TOKEN");
	process.exit(1);
}

const client = new AnnictClient({ accessToken });
const mcpServer = createMcpServer(client);

const transport = new StdioServerTransport();
await mcpServer.connect(transport);
