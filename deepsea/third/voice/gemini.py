"""Small Gemini client for the narration. The key comes from the environment (with_key.fish) and only ever goes into a header."""
import base64, json, os, re, time, urllib.error, urllib.request, wave

API = 'https://generativelanguage.googleapis.com/v1beta/models/'


def call(model, body, tries=4):
    for i in range(tries):
        req = urllib.request.Request(f'{API}{model}:generateContent', data=json.dumps(body).encode(), headers={'x-goog-api-key': os.environ['GEMINI_API_KEY'], 'Content-Type': 'application/json'})
        try: return json.load(urllib.request.urlopen(req, timeout=180))
        except urllib.error.HTTPError as e:
            text = e.read().decode(errors='ignore')
            if e.code in (429, 500, 502, 503, 504) and i < tries - 1: time.sleep(4 * 2 ** i); continue
            try: text = json.loads(text)['error']['message']
            except Exception: pass
            raise RuntimeError(f'{model}: HTTP {e.code}: {text[:300]}')


def speak(text, voice, path, model='gemini-3.8-flash-tts', temperature=None, system=None, language=None):
    config = {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}
    if language: config['speechConfig']['languageCode'] = language
    if temperature is not None: config['temperature'] = temperature
    r = call(model, {'contents': [{'role': 'user', 'parts': [{'text': text}]}], 'generationConfig': config} | ({'systemInstruction': {'parts': [{'text': system}]}} if system else {}))
    parts = r['candidates'][0].get('content', {}).get('parts', []); audio = [p['inlineData'] for p in parts if 'inlineData' in p]
    if not audio: raise RuntimeError(f'{model} {voice}: no audio, finish reason {r["candidates"][0].get("finishReason")}')
    rate = int((re.search(r'rate=(\d+)', audio[0]['mimeType']) or [0, 24000])[1]); pcm = b''.join(base64.b64decode(a['data']) for a in audio)
    with wave.open(str(path), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
    return len(pcm) / 2 / rate


def listen(path, question, schema, model='gemini-3.8-flash'):
    body = {'contents': [{'role': 'user', 'parts': [{'inlineData': {'mimeType': 'audio/wav', 'data': base64.b64encode(open(path, 'rb').read()).decode()}}, {'text': question}]}], 'generationConfig': {'responseMimeType': 'application/json', 'responseSchema': schema, 'temperature': 0.2}}
    return json.loads(call(model, body)['candidates'][0]['content']['parts'][-1]['text'])
