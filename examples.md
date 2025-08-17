# MCP Coqui TTS Examples

## Basic Text-to-Speech

### Simple English TTS
```json
{
  "tool": "speak",
  "arguments": {
    "text": "Hello world! This is a test of the Coqui text to speech system.",
    "output_path": "./output/hello.wav"
  }
}
```

### Fast Speech
```json
{
  "tool": "speak",
  "arguments": {
    "text": "This will be spoken quickly.",
    "speed": 1.5,
    "output_path": "./output/fast.wav"
  }
}
```

### Slow Speech
```json
{
  "tool": "speak",
  "arguments": {
    "text": "This will be spoken slowly and clearly.",
    "speed": 0.8,
    "output_path": "./output/slow.wav"
  }
}
```

## Multi-Speaker Models

### Using VCTK (110 speakers)
```json
{
  "tool": "speak",
  "arguments": {
    "text": "Different speakers have different voices.",
    "model": "tts_models/en/vctk/vits",
    "speaker_idx": "p225",
    "output_path": "./output/vctk_speaker.wav"
  }
}
```

## Long Text Synthesis

### Book Chapter
```json
{
  "tool": "synthesize_long_text",
  "arguments": {
    "text": "Chapter 1: The Beginning. It was a dark and stormy night. The wind howled through the trees, rattling the windows of the old mansion. Inside, a lone figure sat by the fireplace, reading an ancient tome. The pages were yellowed with age, and the text was written in a language long forgotten. As the clock struck midnight, something stirred in the shadows. The figure looked up from the book, sensing a presence in the room. Slowly, they turned to face the darkness, and what they saw changed everything. The adventure had begun, and there was no turning back now. The journey ahead would be fraught with danger, mystery, and discoveries beyond imagination.",
    "chunk_size": 200,
    "output_path": "./output/chapter1.wav"
  }
}
```

## Voice Cloning

### Basic Voice Clone
```json
{
  "tool": "clone_voice",
  "arguments": {
    "text": "This text will be spoken in the cloned voice.",
    "reference_audio": "./samples/voice_sample.wav",
    "output_path": "./output/cloned.wav"
  }
}
```

### Multilingual Voice Clone
```json
{
  "tool": "clone_voice",
  "arguments": {
    "text": "Bonjour, ceci est un test en français.",
    "reference_audio": "./samples/french_speaker.wav",
    "language": "fr",
    "output_path": "./output/french_clone.wav"
  }
}
```

## Listing Available Models

### Get All Models
```json
{
  "tool": "list_models",
  "arguments": {}
}
```

## Common Language Models

### Spanish
```json
{
  "tool": "speak",
  "arguments": {
    "text": "Hola, ¿cómo estás? Este es un ejemplo en español.",
    "model": "tts_models/es/css10/vits",
    "output_path": "./output/spanish.wav"
  }
}
```

### German
```json
{
  "tool": "speak",
  "arguments": {
    "text": "Guten Tag! Dies ist ein Beispiel auf Deutsch.",
    "model": "tts_models/de/thorsten/tacotron2-DDC",
    "output_path": "./output/german.wav"
  }
}
```

### French
```json
{
  "tool": "speak",
  "arguments": {
    "text": "Bonjour! Ceci est un exemple en français.",
    "model": "tts_models/fr/css10/vits",
    "output_path": "./output/french.wav"
  }
}
```

### Japanese
```json
{
  "tool": "speak",
  "arguments": {
    "text": "こんにちは、これは日本語のテストです。",
    "model": "tts_models/ja/kokoro/tacotron2-DDC",
    "output_path": "./output/japanese.wav"
  }
}
```

## Tips for Best Results

1. **Voice Cloning**: Use clear, noise-free audio samples of 5-10 seconds
2. **Long Text**: Adjust chunk_size based on model capabilities
3. **Speed**: Keep between 0.5 and 2.0 for natural sounding speech
4. **Model Selection**: Use `list_models` to find the best model for your language
5. **Output Format**: Most models output WAV format by default