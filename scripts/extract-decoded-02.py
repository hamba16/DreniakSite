"""Rebuild the client text without rewriting it. Requires the existing PyMuPDF/pypdf tools.

Poppler layout text is retained in doc/decoded-02 for comparison. Its font decoding
loses several Unicode glyphs; PyMuPDF preserves those glyphs. Explicit block and
physical-row selections repair the PDFs' page splits and weekly reading order.
"""
import json
import re
from pathlib import Path
import pymupdf
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'doc/decoded-02'
docs = {}
paths = {}
for path in SOURCE.glob('*.pdf'):
    key = 'weekly' if 'Transport' in path.name else 'research'
    paths[key] = path
    docs[key] = [{'blocks': [b[4] for b in page.get_text('blocks')
                            if b[6] == 0 and b[1] > 50 and b[3] < 790],
                  'tables': [t.extract() for t in page.find_tables().tables]}
                 for page in pymupdf.open(path)]

def clean(text):
    # Restore wrapped compounds while retaining intentional suspended hyphens.
    text = re.sub(r'([-–])\s*\n\s*(?!and\b)(?=\w)', r'\1', text)
    return re.sub(r'\s+', ' ', text).strip()

def block(layer, page, index):
    return clean(docs[layer][page-1]['blocks'][index])

def p(layer, page, index, *continuations):
    text = block(layer, page, index)
    for pg, ix in continuations:
        text += ' ' + block(layer, pg, ix)
    return {'type': 'paragraph', 'text': text}

def h(layer, page, index, level=2):
    return {'type': 'heading', 'text': block(layer, page, index), 'level': level}

def chart(layer, page, index, name):
    return {'type': 'chart', 'name': name, 'caption': block(layer, page, index)}

def rows(layer, page, index, groups, lengths):
    raw = docs[layer][page-1]['tables'][index]
    result, offset = [], 0
    for length in lengths:
        result_row, column = [], 0
        for width in groups:
            pieces = []
            for row in raw[offset:offset+length]:
                cells = row[column:column+width]
                # The PDF encodes padding as phantom cells; the centre holds text.
                value = cells[1] if width == 3 and cells[1] else next((x for x in cells if x), '')
                pieces.append(value)
            result_row.append(clean('\n'.join(pieces)))
            column += width
        result.append(result_row)
        offset += length
    assert offset == len(raw), (layer, page, index, offset, len(raw))
    return result

def table(caption, values, continuation=None, services=False):
    return {'type': 'table', 'caption': caption, 'headers': values[0],
            'rows': values[1:] + (continuation or []), 'services': services}

w = 'weekly'
r = 'research'
weekly = [p(w,1,2), p(w,1,3), chart(w,1,5,'DecisionProcess'),
          h(w,1,6), p(w,1,7), h(w,1,8), p(w,1,9), p(w,1,10),
          chart(w,2,1,'BarPair'), p(w,2,2), h(w,4,18),
          chart(w,4,20,'SmallMultiples'), p(w,5,0), h(w,2,3),
          p(w,2,4), p(w,2,5), h(w,2,6,3), p(w,2,7),
          table('From asset condition to service exposure', rows(w,2,0,[3,3],[1,2,1,2])),
          p(w,2,12), h(w,3,0), {'type':'label','text':'Illustrative investment scenario'}, p(w,3,1),
          table('Illustrative annual inputs', rows(w,3,0,[3,3],[1,1,1,1,1,1])),
          p(w,3,9), chart(w,3,11,'NpvLine'), p(w,3,12), h(w,5,1), p(w,5,2),
          table('Measures during the maintenance trial', rows(w,5,0,[3,3],[1,2,2,2])),
          {'type':'decision'}, h(w,3,13), p(w,3,14),
          table('Client decisions, Dreniak work and evidence of delivery',
                rows(w,3,1,[3,3,3],[1,3]), rows(w,4,0,[1,1,3],[3,3]), services=True),
          p(w,4,7), h(w,4,8), p(w,4,9), h(w,4,10), p(w,4,11),
          {'type':'contact'}, p(w,5,7), {'type':'researchLink'}]

research = [h(r,1,3), p(r,1,4),
    table(block(r,1,5), rows(r,1,0,[3,3,3],[1,2,2,3])), h(r,1,15), p(r,1,16),
    h(r,1,17), p(r,1,18,(2,0)), chart(r,2,2,'DecisionProcess'),
    table('Records, minimum fields and decision use', rows(r,2,0,[3,3,3],[1,2,2,2,2])), p(r,2,12),
    h(r,2,13), p(r,2,14), h(r,2,15,3), p(r,2,16),
    table('Service outcomes by level', rows(r,2,1,[3,3,3],[1,2]), rows(r,3,0,[1,3,3],[2,2,2])),
    h(r,3,6,3), p(r,3,7), p(r,3,8), h(r,3,9), p(r,3,10), p(r,3,11),
    chart(r,3,13,'BarPair'), p(r,3,14,(4,0)), h(r,4,1), p(r,4,2),
    chart(r,4,4,'LeakageBars'), p(r,4,5), p(r,4,6), h(r,4,7),
    {'type':'label','text':'Illustrative investment scenario'}, p(r,4,8),
    table('Illustrative investment inputs and calculations', rows(r,4,0,[3,3],[1,1]), rows(r,5,0,[3,3],[1,1,1,1,1])),
    p(r,5,5), p(r,5,6), h(r,5,7,3), p(r,5,8), h(r,5,9),
    {'type':'label','text':'Illustrative sensitivity scenario'}, chart(r,5,11,'NpvLine'), h(r,5,12,3),
    table('Illustrative economic NPV sensitivity', rows(r,5,1,[3,3,3],[1,2,2,2]), rows(r,6,0,[1,1,3],[2])),
    p(r,6,1), h(r,6,2,3), p(r,6,3), h(r,6,4), p(r,6,5),
    table('Dreniak services, deliverables and proof', rows(r,6,1,[3,3],[1,2,2,2,2,2,2]), services=True),
    h(r,6,13), p(r,6,14), chart(r,7,1,'SmallMultiples'),
    table('Cross-case evidence audit', rows(r,7,0,[3,3,3,3],[1,2,2,2,3,2])), p(r,7,16),
    {'type':'label','text':'Illustrative water comparison'}, p(r,7,17),
    h(r,7,18), h(r,7,19,3), p(r,7,20),
    table('Illustrative disruption calculation', rows(r,8,0,[3,3,3,3],[1,1,1,2,2])),
    {'type':'chart','name':'DisruptionFlow','caption':'Illustrative disruption calculation: delay and isolation are reported separately.'}, p(r,8,7),
    h(r,8,8,3), p(r,8,9), table('Illustrative matched comparison', rows(r,8,1,[3,3,3,3],[1,1,1,1])),
    {'type':'chart','name':'DidMini','caption':'Illustrative difference-in-differences: closure hours per event.'}, p(r,8,14),
    h(r,8,15), {'type':'label','text':'Illustrative alternatives scenario'}, p(r,8,16),
    table('Illustrative investment alternatives', rows(r,8,2,[3,3,3,3,3],[2,1,1,1])),
    chart(r,9,1,'OptionsBars'), p(r,9,2), p(r,9,3), h(r,9,4,3), p(r,9,5), h(r,9,6),
    table('Implementation and accountable teams', rows(r,9,0,[3,3,3],[1,2,2,2])), p(r,9,13),
    h(r,10,0,3), table('Reproducibility and audit checks', rows(r,10,0,[3,3],[1,2,2,2,2])), p(r,10,6)]

annotations = [str(a.get_object()['/A']['/URI']) for page in PdfReader(paths[r]).pages
               for a in page.get('/Annots', []) if a.get_object().get('/A', {}).get('/URI')]
assert len(annotations) == 6
sources = [{'id':i+1, 'text':re.sub(r'^\[\d\] ', '', block(r,10,8+i)), 'url':url}
           for i,url in enumerate(annotations)]
output = {'weekly': weekly, 'research': research, 'sources': sources}
(ROOT/'src/content/decoded-02-body.json').write_text(json.dumps(output, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(json.dumps({'weekly_blocks':len(weekly), 'research_blocks':len(research),
                  'tables':sum(b['type']=='table' for items in [weekly,research] for b in items), 'sources':len(sources)}))
