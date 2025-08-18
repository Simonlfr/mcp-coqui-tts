#!/usr/bin/env node

// Stub version for Smithery deployment
// Returns friendly errors when TTS is not available

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

class CoquiTTSServer {
  constructor() {
    this.server = new Server(
      {
        name: "coqui-tts",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
    this.checkTTSAvailable();
  }

  async checkTTSAvailable() {
    try {
      await this.runCommand("which", ["tts"]);
      this.ttsAvailable = true;
      console.error("Coqui TTS is available");
    } catch {
      this.ttsAvailable = false;
      console.error("WARNING: Coqui TTS not found. Server running in stub mode.");
      console.error("To enable TTS, install Coqui TTS: pip install coqui-tts");
    }
  }

  setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: "speak",
          description: "Convert text to speech using Coqui TTS",
          inputSchema: {
            type: "object",
            properties: {
              text: {
                type: "string",
                description: "The text to convert to speech",
              },
              model: {
                type: "string",
                description: "TTS model to use",
                default: "tts_models/en/ljspeech/tacotron2-DDC",
              },
              output_path: {
                type: "string",
                description: "Path where the audio file will be saved",
              },
            },
            required: ["text"],
          },
        },
        {
          name: "check_status",
          description: "Check if Coqui TTS is available",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "speak":
            if (!this.ttsAvailable) {
              return {
                content: [
                  {
                    type: "text",
                    text: "ERROR: Coqui TTS is not installed. This is a stub deployment for Smithery. For full functionality, install locally from GitHub: https://github.com/Simonlfr/mcp-coqui-tts",
                  },
                ],
              };
            }
            return await this.speak(args);
          
          case "check_status":
            return {
              content: [
                {
                  type: "text",
                  text: this.ttsAvailable 
                    ? "✅ Coqui TTS is installed and ready" 
                    : "⚠️ Running in stub mode. Install Coqui TTS locally for full functionality.",
                },
              ],
            };
            
          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${error.message}`,
            },
          ],
        };
      }
    });
  }

  async speak(args) {
    // Stub implementation
    const { text, output_path } = args;
    const outputFile = output_path || path.join(os.tmpdir(), `tts_${Date.now()}.wav`);
    
    return {
      content: [
        {
          type: "text",
          text: `[STUB MODE] Would generate speech for: "${text}" to ${outputFile}. Install Coqui TTS locally for actual TTS functionality.`,
        },
      ],
    };
  }

  runCommand(command, args) {
    return new Promise((resolve, reject) => {
      const process = spawn(command, args);
      let output = "";
      let error = "";

      process.stdout.on("data", (data) => {
        output += data.toString();
      });

      process.stderr.on("data", (data) => {
        error += data.toString();
      });

      process.on("close", (code) => {
        if (code === 0) {
          resolve({ success: true, output });
        } else {
          reject(new Error(error || output));
        }
      });

      process.on("error", (err) => {
        reject(err);
      });
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Coqui TTS MCP server running (stub mode for Smithery)");
  }
}

const server = new CoquiTTSServer();
server.run().catch(console.error);