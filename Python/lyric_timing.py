# Optional local audio analysis: python python/lyric_timing.py path/to/song.wav
import json, sys
def main():
    if len(sys.argv) < 2: raise SystemExit("Usage: python lyric_timing.py AUDIO_FILE")
    try: import librosa
    except ImportError as exc: raise SystemExit("Install: pip install -r python/requirements.txt") from exc
    audio, sr = librosa.load(sys.argv[1], sr=None, mono=True)
    tempo, beats = librosa.beat.beat_track(y=audio, sr=sr)
    duration = librosa.get_duration(y=audio, sr=sr)
    print(json.dumps({"duration_seconds":round(float(duration),3),"tempo_bpm":round(float(tempo),2),"beat_times":[round(float(x),3) for x in librosa.frames_to_time(beats,sr=sr)[:500]]},indent=2))
if __name__ == "__main__": main()
