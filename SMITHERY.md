# Smithery Deployment Notes

## ⚠️ Important: Smithery Limitations

The Smithery version of mcp-coqui-tts runs in **STUB MODE** due to technical constraints:

### Why Stub Mode?

1. **Python Version Conflict**: Coqui TTS requires Python < 3.12, but Smithery's build environment has Python 3.12+
2. **Size Constraints**: Full Coqui TTS with models would be 5GB+, too large for Smithery
3. **Resource Requirements**: TTS needs 2-4GB RAM and significant CPU, beyond typical MCP server needs

### What Works on Smithery?

- ✅ MCP protocol implementation
- ✅ Tool definitions and discovery
- ✅ Stub responses showing what would be generated
- ⚠️ NO actual TTS generation (returns descriptive messages instead)

## 🚀 Full Installation (Recommended)

For actual TTS functionality, install locally:

```bash
# Clone the repository
git clone https://github.com/Simonlfr/mcp-coqui-tts.git
cd mcp-coqui-tts

# Install Node dependencies
npm install

# Install Coqui TTS (Python 3.11 or lower required)
pip install coqui-tts

# Add to Claude Desktop config
# See README.md for details
```

## Architecture Decision

We chose to deploy a stub version to Smithery because:

1. **Discovery**: Users can find the project
2. **Testing**: Users can test MCP integration
3. **Documentation**: Links to full installation
4. **Philosophy**: Coqui TTS is meant for local, private, offline use

The Smithery deployment serves as a **discovery mechanism** and **demo**, while serious users should install locally for full functionality.

## Technical Details

- **Stub Mode**: `index-stub.js` provides MCP interface without TTS
- **Full Mode**: `index.js` requires Coqui TTS installation
- **Detection**: Server auto-detects if TTS is available
- **Graceful Degradation**: Returns helpful messages when TTS is missing

## Future Possibilities

If Smithery adds support for:
- Custom Python versions (3.11)
- Larger containers (5GB+)
- Persistent volume mounting for models
- GPU acceleration

Then we could deploy the full version. Until then, the stub provides value for discovery and testing.