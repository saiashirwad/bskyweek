"""Does a stranger understand the story from the narration alone? story.py <mix.wav>: plain questions, the ones the client asked, answered only from what was heard."""
import json, subprocess, sys, tempfile
import gemini
S = {'type': 'STRING'}; L = {'type': 'ARRAY', 'items': S}
Q = {'transcript': S, 'did_the_crew_know_at_first_that_the_mountain_was_an_animal': S, 'how_many_animals_are_there_and_what_is_each_one': S, 'why_did_the_people_put_out_their_lights': S, 'what_did_the_crew_do_wrong': S, 'what_happens_at_the_end': S, 'sentences_that_confuse': L, 'words_hard_to_hear': L, 'clicks_or_faults': L, 'clarity_0_10': {'type': 'NUMBER'}}
with tempfile.NamedTemporaryFile(suffix='.wav') as f:
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', sys.argv[1], '-ar', '32000', '-ac', '2', '-c:a', 'pcm_s16le', f.name], check=True)
    r = gemini.listen(f.name, 'You hear the sound track of a two-minute film for the first time, without the picture. You know nothing about it. Answer each question only from what you heard, in one or two plain sentences; say "not clear" if the narration does not tell you. Then list sentences that would confuse an ordinary listener, words that are hard to hear, and clicks or faults with their time.', {'type': 'OBJECT', 'properties': Q, 'required': list(Q)})
for k, v in r.items(): print(k + ':', v if not isinstance(v, list) else ''.join('\n  - ' + str(x) for x in v) or 'none')
