import express from 'express';
import { 
  neptuneTools, 
  getMcpToolDefinitions, 
  executeToolByName 
} from '../tools/toolRegistry';

const router = express.Router();

/**
 * GET /api/mcp/tools
 * Standard Model Context Protocol (MCP) tool discovery endpoint.
 * Returns all registered tools, their schemas, and categories.
 */
router.get('/tools', (req, res) => {
  const tools = getMcpToolDefinitions();
  res.json({
    protocol: "Model Context Protocol (MCP) & WebMCP Standard",
    version: "2026-09",
    count: tools.length,
    tools
  });
});

/**
 * GET /api/mcp/categories
 * Returns tools grouped by subsystem category.
 */
router.get('/categories', (req, res) => {
  const categories: Record<string, any[]> = {
    RF_RADIO: [],
    SDR_DSP: [],
    HARDWARE_CUDA: [],
    CUDA_RUST: [],
    TPU_XLA: [],
    RECURSIVE_COMMS: [],
    VAULT_KNOWLEDGE: [],
    DEBIAN_OFFLINE: [],
    MILLENNIUM_MATH: []
  };

  neptuneTools.forEach(tool => {
    if (categories[tool.category]) {
      categories[tool.category].push({
        name: tool.name,
        description: tool.description,
        parameters: tool.inputSchema
      });
    }
  });

  res.json({
    total_tools: neptuneTools.length,
    categories
  });
});

/**
 * POST /api/mcp/call
 * Model Context Protocol (MCP) tool execution endpoint.
 * Supports both direct payload `{ name, arguments }`
 * and JSON-RPC format `{ method: "tools/call", params: { name, arguments } }`.
 */
router.post('/call', async (req, res) => {
  try {
    let toolName = req.body.name;
    let toolArgs = req.body.arguments || req.body.args || {};

    // Support JSON-RPC MCP format
    if (req.body.method === 'tools/call' && req.body.params) {
      toolName = req.body.params.name;
      toolArgs = req.body.params.arguments || {};
    }

    if (!toolName) {
      return res.status(400).json({
        isError: true,
        error: "Missing required parameter 'name' for tool execution"
      });
    }

    const result = await executeToolByName(toolName, toolArgs);

    if (!result.success) {
      return res.status(404).json({
        isError: true,
        error: result.error,
        tool: toolName,
        executionTimeMs: result.executionTimeMs
      });
    }

    // Standard MCP Response Format: content array + raw data
    res.json({
      isError: false,
      tool: toolName,
      executionTimeMs: result.executionTimeMs,
      content: [
        {
          type: "text",
          text: typeof result.data === 'string' ? result.data : JSON.stringify(result.data, null, 2)
        }
      ],
      data: result.data
    });
  } catch (err: any) {
    res.status(500).json({
      isError: true,
      error: err.message || "Tool execution failure"
    });
  }
});

export default router;
