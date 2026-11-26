import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { pipeline } from '@xenova/transformers';

const execFileAsync = promisify(execFile);

let transcriberPromise = null;

function getTranscriber() {
  if (!transcriberPromise) {
    console.log('[Whisper Server] Initializing Xenova/whisper-base multilingual model...');
    transcriberPromise = pipeline('automatic-speech-recognition', 'Xenova/whisper-base', {
      quantized: true,
    });
  }
  return transcriberPromise;
}

export function createTranscribeMiddleware() {
  // Preload whisper model in background
  getTranscriber().catch((err) => console.error('Whisper preload error:', err));

  return async (req, res, next) => {
    if (req.method === 'POST' && req.url === '/api/transcribe') {
      try {
        const chunks = [];
        for await (const chunk of req) {
          chunks.push(chunk);
        }
        const audioBuffer = Buffer.concat(chunks);

        if (audioBuffer.length < 500) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Audio too short' }));
          return;
        }

        const id = Date.now() + '_' + Math.random().toString(36).substring(2, 7);
        const tmpDir = os.tmpdir();
        const inputPath = path.join(tmpDir, `kaamnote_in_${id}.webm`);
        const outputPath = path.join(tmpDir, `kaamnote_out_${id}.wav`);

        await fs.promises.writeFile(inputPath, audioBuffer);

        // Convert to 16kHz mono WAV using system ffmpeg
        await execFileAsync('ffmpeg', [
          '-y',
          '-i', inputPath,
          '-ar', '16000',
          '-ac', '1',
          '-c:a', 'pcm_s16le',
          outputPath,
        ]);

        const wavBytes = await fs.promises.readFile(outputPath);
        // Clean up temp files
        fs.promises.unlink(inputPath).catch(() => {});
        fs.promises.unlink(outputPath).catch(() => {});

        // Convert 16-bit PCM to Float32Array (skipping 44-byte WAV header)
        const samples = new Int16Array(
          wavBytes.buffer,
          wavBytes.byteOffset + 44,
          (wavBytes.byteLength - 44) / 2
        );

        const float32 = new Float32Array(samples.length);
        for (let i = 0; i < samples.length; i++) {
          float32[i] = samples[i] / 32768.0;
        }

        const urlObj = new URL(req.url, 'http://localhost');
        const reqLang = (req.headers['x-lang'] || urlObj.searchParams.get('lang') || '').toLowerCase();

        const transcriber = await getTranscriber();
        const transcribeOpts = {
          task: 'transcribe',
        };

        if (reqLang.startsWith('hi')) {
          transcribeOpts.language = 'hindi';
        } else if (reqLang.startsWith('en')) {
          transcribeOpts.language = 'english';
        }

        const output = await transcriber(float32, transcribeOpts);

        const text = (output.text || '').trim();
        console.log(`[Whisper Local STT] Transcribed "${text}" (${samples.length} samples)`);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ transcript: text }));
      } catch (err) {
        console.error('Transcription middleware error:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message || 'Transcription failed' }));
      }
      return;
    }

    next();
  };
}
