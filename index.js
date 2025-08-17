#!/usr/bin/env node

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
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
                description: "TTS model to use (default: tts_models/en/ljspeech/tacotron2-DDC)",
                default: "tts_models/en/ljspeech/tacotron2-DDC",
              },
              output_path: {
                type: "string",
                description: "Path where the audio file will be saved (optional, defaults to temp file)",
              },
              speaker_idx: {
                type: "string",
                description: "Speaker index for multi-speaker models",
              },
              language_idx: {
                type: "string",
                description: "Language index for multi-language models",
              },
              speed: {
                type: "number",
                description: "Speed factor (1.0 is normal speed)",
                default: 1.0,
              },
            },
            required: ["text"],
          },
        },
        {
          name: "list_models",
          description: "List available TTS models",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },
        {
          name: "synthesize_long_text",
          description: "Synthesize longer text with automatic chunking",
          inputSchema: {
            type: "object",
            properties: {
              text: {
                type: "string",
                description: "The long text to convert to speech",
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
              chunk_size: {
                type: "number",
                description: "Maximum characters per chunk",
                default: 500,
              },
            },
            required: ["text"],
          },
        },
        {
          name: "clone_voice",
          description: "Clone a voice from an audio sample (requires XTTS model)",
          inputSchema: {
            type: "object",
            properties: {
              text: {
                type: "string",
                description: "Text to speak in the cloned voice",
              },
              reference_audio: {
                type: "string",
                description: "Path to the reference audio file for voice cloning",
              },
              output_path: {
                type: "string",
                description: "Path where the output audio will be saved",
              },
              language: {
                type: "string",
                description: "Language code (e.g., 'en', 'es', 'fr')",
                default: "en",
              },
            },
            required: ["text", "reference_audio"],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "speak":
            return await this.speak(args);
          case "list_models":
            return await this.listModels();
          case "synthesize_long_text":
            return await this.synthesizeLongText(args);
          case "clone_voice":
            return await this.cloneVoice(args);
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
    const {
      text,
      model = "tts_models/en/ljspeech/tacotron2-DDC",
      output_path,
      speaker_idx,
      language_idx,
      speed = 1.0,
    } = args;

    const outputFile = output_path || path.join(os.tmpdir(), `tts_${Date.now()}.wav`);

    const ttsArgs = [
      "--text", text,
      "--model_name", model,
      "--out_path", outputFile,
    ];

    if (speaker_idx) {
      ttsArgs.push("--speaker_idx", speaker_idx);
    }

    if (language_idx) {
      ttsArgs.push("--language_idx", language_idx);
    }

    if (speed !== 1.0) {
      ttsArgs.push("--speed", speed.toString());
    }

    const result = await this.runCommand("tts", ttsArgs);

    if (result.success) {
      const fileExists = await fs.access(outputFile).then(() => true).catch(() => false);
      
      return {
        content: [
          {
            type: "text",
            text: `Successfully generated speech. Audio saved to: ${outputFile}`,
          },
        ],
      };
    } else {
      throw new Error(result.error);
    }
  }

  async listModels() {
    const result = await this.runCommand("tts", ["--list_models"]);

    if (result.success) {
      return {
        content: [
          {
            type: "text",
            text: result.output,
          },
        ],
      };
    } else {
      throw new Error(result.error);
    }
  }

  async synthesizeLongText(args) {
    const {
      text,
      model = "tts_models/en/ljspeech/tacotron2-DDC",
      output_path,
      chunk_size = 500,
    } = args;

    const chunks = this.chunkText(text, chunk_size);
    const tempFiles = [];
    const outputDir = path.dirname(output_path || os.tmpdir());
    const baseFilename = path.basename(output_path || `long_tts_${Date.now()}.wav`);
    const finalOutput = output_path || path.join(os.tmpdir(), baseFilename);

    for (let i = 0; i < chunks.length; i++) {
      const tempFile = path.join(outputDir, `chunk_${i}_${Date.now()}.wav`);
      
      await this.speak({
        text: chunks[i],
        model,
        output_path: tempFile,
      });
      
      tempFiles.push(tempFile);
    }

    const concatListFile = path.join(outputDir, `concat_list_${Date.now()}.txt`);
    const concatList = tempFiles.map(f => `file '${f}'`).join('\n');
    await fs.writeFile(concatListFile, concatList);

    const ffmpegArgs = [
      "-f", "concat",
      "-safe", "0",
      "-i", concatListFile,
      "-c", "copy",
      finalOutput,
    ];

    const result = await this.runCommand("ffmpeg", ffmpegArgs);

    for (const file of [...tempFiles, concatListFile]) {
      await fs.unlink(file).catch(() => {});
    }

    if (result.success) {
      return {
        content: [
          {
            type: "text",
            text: `Successfully synthesized long text (${chunks.length} chunks). Audio saved to: ${finalOutput}`,
          },
        ],
      };
    } else {
      throw new Error(result.error);
    }
  }

  async cloneVoice(args) {
    const {
      text,
      reference_audio,
      output_path,
      language = "en",
    } = args;

    const outputFile = output_path || path.join(os.tmpdir(), `cloned_${Date.now()}.wav`);

    const ttsArgs = [
      "--text", text,
      "--model_name", "tts_models/multilingual/multi-dataset/xtts_v2",
      "--speaker_wav", reference_audio,
      "--language", language,
      "--out_path", outputFile,
    ];

    const result = await this.runCommand("tts", ttsArgs);

    if (result.success) {
      return {
        content: [
          {
            type: "text",
            text: `Successfully cloned voice and generated speech. Audio saved to: ${outputFile}`,
          },
        ],
      };
    } else {
      throw new Error(result.error);
    }
  }

  chunkText(text, maxChunkSize) {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const chunks = [];
    let currentChunk = "";

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length <= maxChunkSize) {
        currentChunk += sentence;
      } else {
        if (currentChunk) {
          chunks.push(currentChunk.trim());
        }
        currentChunk = sentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }

  runCommand(command, args) {
    return new Promise((resolve) => {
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
          resolve({ success: false, error: error || output });
        }
      });

      process.on("error", (err) => {
        resolve({ success: false, error: err.message });
      });
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Coqui TTS MCP server running on stdio");
  }
}

const server = new CoquiTTSServer();
server.run().catch(console.error);