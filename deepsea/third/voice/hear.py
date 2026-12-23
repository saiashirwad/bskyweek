"""A strict listener. hear.py <mix.wav>: Gemini listens to the whole sound track without the picture."""
import json, subprocess, sys, tempfile
import gemini
S = {'type': 'STRING'}; L = {'type': 'ARRAY', 'items': S}
SCHEMA = {'type': 'OBJECT', 'properties': {'transcript': S, 'words_hard_to_hear': L, 'clicks_or_digital_faults': L, 'harsh_or_annoying': L, 'voice_too_loud_or_quiet': L, 'music_judgement': S, 'moments_that_give_goosebumps': L, 'weakest_moments': L, 'three_changes': L, 'voice_0_10': {'type': 'NUMBER'}, 'mix_0_10': {'type': 'NUMBER'}, 'dread_at_end_0_10': {'type': 'NUMBER'}}, 'required': ['transcript', 'words_hard_to_hear', 'clicks_or_digital_faults', 'harsh_or_annoying', 'voice_too_loud_or_quiet', 'music_judgement', 'moments_that_give_goosebumps', 'weakest_moments', 'three_changes', 'voice_0_10', 'mix_0_10', 'dread_at_end_0_10']}
with tempfile.NamedTemporaryFile(suffix='.wav') as f:
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', sys.argv[1], '-ar', '32000', '-ac', '2', '-c:a', 'pcm_s16le', f.name], check=True)
    r = gemini.listen(f.name, 'This is the complete sound track (narration, music, real underwater recordings) of a serious two-minute science fiction film in the spirit of Denis Villeneuve, set in the deep sea of an alien world. Complete silence between about 102 s and 107 s and in the black at the end (from 114 s, only the voice and then two last strokes) is intended. ' + (sys.argv[2] + ' ' if len(sys.argv) > 2 else '') + ' You are a re-recording mixer with very high standards. Listen to the end and give exact times in seconds. Only list faults you really hear. Use the whole scale.', SCHEMA)
for k, v in r.items(): print(k.upper() + ':', v if not isinstance(v, list) else ''.join('\n  - ' + str(x) for x in v))
