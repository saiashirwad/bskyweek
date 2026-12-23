import json, os, urllib.request, urllib.error
req = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', headers={'x-goog-api-key': os.environ['GEMINI_API_KEY']})
try: models = json.load(urllib.request.urlopen(req, timeout=30))['models']
except urllib.error.HTTPError as e: raise SystemExit(f'HTTP {e.code}: {json.loads(e.read()).get("error", {}).get("message", "")[:300]}')
print(len(models), 'models')
for m in models:
    n = m['name'].removeprefix('models/')
    if 'tts' in n or 'audio' in n: print('  voice/audio:', n, m.get('supportedGenerationMethods'))
print('  text models that could listen to a take:', [m['name'].removeprefix('models/') for m in models if 'generateContent' in m.get('supportedGenerationMethods', []) and ('pro' in m['name'] or 'flash' in m['name']) and not any(k in m['name'] for k in ('tts', 'image', 'audio', 'live', 'robotics', 'computer'))][-12:])
