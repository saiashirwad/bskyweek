"""Second pair of eyes. see.py <picture> [<picture> ...]: a strict, factual description of each picture and what is wrong with it."""
import base64, io, json, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import gemini
SCHEMA = {'type': 'OBJECT', 'properties': {'first_glance': {'type': 'STRING'}, 'main_subject_reads_at_phone_size': {'type': 'BOOLEAN'}, 'too_dark_0_10': {'type': 'NUMBER'}, 'realism_0_10': {'type': 'NUMBER'}, 'cinematic_0_10': {'type': 'NUMBER'}, 'artificial_or_wrong': {'type': 'ARRAY', 'items': {'type': 'STRING'}}, 'fits_brief_0_10': {'type': 'NUMBER'}, 'missing_from_brief': {'type': 'STRING'}}, 'required': ['first_glance', 'main_subject_reads_at_phone_size', 'too_dark_0_10', 'realism_0_10', 'cinematic_0_10', 'artificial_or_wrong', 'fits_brief_0_10', 'missing_from_brief']}
def look(path, brief=''):
    im = Image.open(path).convert('RGB'); im.thumbnail((1600, 1600)); b = io.BytesIO(); im.save(b, 'JPEG', quality=90)
    ask = 'You are a harsh visual effects supervisor on a serious science fiction film in the vein of Arrival and Dune, set underwater on an alien world. Judge this single frame. "first_glance": what an ordinary viewer sees within one second, without being told anything. "artificial_or_wrong": concrete defects with their position in % of width and height (CG look, straight cuts, floating objects, repeated patterns, flat areas, things that look like something unintended or comical). Do not be polite, do not invent defects. Use the whole scale.' + (f' The brief for this frame: {brief}' if brief else '')
    body = {'contents': [{'role': 'user', 'parts': [{'inlineData': {'mimeType': 'image/jpeg', 'data': base64.b64encode(b.getvalue()).decode()}}, {'text': ask}]}], 'generationConfig': {'responseMimeType': 'application/json', 'responseSchema': SCHEMA, 'temperature': 0.2}}
    return json.loads(gemini.call('gemini-3.8-flash', body)['candidates'][0]['content']['parts'][-1]['text'])
def show(path, brief=''):
    try: r = look(path, brief)
    except Exception as e: return f'{path}: {str(e)[:200]}'
    return f"{path}\n   sees: {r['first_glance']}\n   phone {r['main_subject_reads_at_phone_size']} | too dark {r['too_dark_0_10']} | realism {r['realism_0_10']} | cinematic {r['cinematic_0_10']} | brief {r['fits_brief_0_10']}\n   wrong: " + ' / '.join(r['artificial_or_wrong']) + f"\n   missing: {r['missing_from_brief']}"
if __name__ == '__main__':
    jobs = [a.split('::', 1) if '::' in a else (a, '') for a in sys.argv[1:]]
    with ThreadPoolExecutor(6) as pool: print('\n'.join(pool.map(lambda j: show(*j), jobs)))
