"""A viewer who knows nothing. watch.py <small video>: Gemini watches the cut with sound and tells what it understood."""
import base64, json, sys
import gemini
S = lambda d='': {'type': 'STRING', 'description': d}
SCHEMA = {'type': 'OBJECT', 'properties': {
    'story_as_understood': S('the whole story in your own words, scene by scene, only what you really saw and heard'),
    'twist_understood': S('what did the people of the city do, why, and what happens at the end?'),
    'words_not_understood': {'type': 'ARRAY', 'items': S('time and what was hard to hear')},
    'unclear': {'type': 'ARRAY', 'items': S('time, and what an ordinary viewer would not understand or could mistake for something else')},
    'comical_or_cheap': {'type': 'ARRAY', 'items': S('time and what looks cheap, artificial, comical or like a video game')},
    'too_long_or_short': {'type': 'ARRAY', 'items': S('time and why')},
    'sound_notes': {'type': 'ARRAY', 'items': S('time, and what does not fit or is missing in music, effects, voice')},
    'strongest_moments': {'type': 'ARRAY', 'items': S('time and why')},
    'three_changes': {'type': 'ARRAY', 'items': S('the three changes that would improve the film most, most important first')},
    'score_story': {'type': 'NUMBER'}, 'score_picture': {'type': 'NUMBER'}, 'score_sound': {'type': 'NUMBER'}, 'score_suspense': {'type': 'NUMBER'}},
    'required': ['story_as_understood', 'twist_understood', 'words_not_understood', 'unclear', 'comical_or_cheap', 'too_long_or_short', 'sound_notes', 'strongest_moments', 'three_changes', 'score_story', 'score_picture', 'score_sound', 'score_suspense']}
ROUGH = '''It is a rough cut: some shots are low-resolution test renders with a low frame rate, so ignore stutter and blur, but''' if '--final' not in sys.argv else '''This is the finished film, scaled down.  So'''
ask = '''You are watching a short science fiction film for the first time, without knowing anything about it. Watch it with sound, to the end, including the black. ''' + ROUGH + ''' judge everything like a demanding film critic who loves Denis Villeneuve. Be honest and concrete, give times in seconds. All scores from 0 to 10, use the whole scale.''' + (' ' + sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != '--final' else '')
body = {'contents': [{'role': 'user', 'parts': [{'inlineData': {'mimeType': 'video/mp4', 'data': base64.b64encode(open(sys.argv[1], 'rb').read()).decode()}, 'videoMetadata': {'fps': 3}}, {'text': ask}]}], 'generationConfig': {'responseMimeType': 'application/json', 'responseSchema': SCHEMA, 'temperature': 0.3}}
r = json.loads(gemini.call('gemini-3.8-flash', body)['candidates'][0]['content']['parts'][-1]['text'])
for k, v in r.items(): print(k.upper() + ':', v if not isinstance(v, list) else ''.join('\n  - ' + x for x in v))
