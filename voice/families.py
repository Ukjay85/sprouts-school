"""Every line a game can build from random numbers, letters or places.
   Writes the ones not yet recorded to voice/work/add-next.json."""
import json, re, os
V = json.load(open('assets/voice/index.json', encoding='utf-8')); L = json.load(open('voice/lines.json', encoding='utf-8')); have = set(V) | set(L); n = []
def a(s):
    if s not in have and s not in n: n.append(s)
pl = ['pond', 'barn', 'forest', 'hill', 'garden', 'house']; ways = ['north', 'east', 'south', 'west']
for p in pl:
    for w in ways:
        a(f'What is {w} of the {p}?')
        for q in pl:
            if p != q: a(f'The {p} is {w} of the {q}.')
    a(f'Start at the {p}.'); a(f'You are at the {p}.'); a(f'Find the {p}.')
for k in (1, 2):
    u = 'step' if k == 1 else 'steps'
    for w in ('east', 'west'): a(f'{k} {u} {w} and')
    for w in ('north', 'south'): a(f'{k} {u} {w}.')
a('Go')
for x in range(101):
    for p in ('{}!', '{} is', '{}.', '{},', '{} plus', '{} equals'): a(p.format(x))
for x in range(10): a(f'{x} tens and'); a(f'{x} and')
for x in range(10, 100):
    for p in ('How many tens are in {}?', 'How many ones are in {}?', 'What is ten more than {}?', 'What is ten less than {}?'): a(p.format(x))
for x in range(4, 31): a(f'Put weights on the pan to balance {x}.')
for t in ('pencil', 'crayon', 'paintbrush'):
    for x in range(1, 10): a(f'The {t} is {x} longer.')
for c in ('red', 'blue', 'yellow'):
    for x in range(2, 16): a(f'The {c} boat held more: {x} rocks.')
for x in range(2, 21): a(f'Your plan has {x} blocks.'); a(f'It can be done with {x}.')
w = open('js/writing.js', encoding='utf-8').read()
names = lambda src, k: re.findall(r'"([^"]+)"', re.search(r'\b' + k + r': \{[^}]*?list: \[(.*?)\]', src, re.S)[1])
for t in names(w, 'words'): a(f'Trace the {t}.')
for t in names(w, 'cwords'): a(f'Trace the cursive {t}.')
for t in re.findall(r': "([^"]+)"', re.search(r'LINE_NAMES = (\{.*?\})', w, re.S)[1]): a(f'Trace the lines: {t}.')
g = open('js/grade1.js', encoding='utf-8').read()
for k in ('g1w1', 'g1w2', 'g1w3'):
    for t in names(g, k): a(f'Trace the word {t}.')
for x in range(101): a(f'{x} take away'); a(f'{x} has')
for x in range(1, 100): a(f'{x} cents.'); a(f'Put {x} cents in the jar.'); a(f'You have {x} cent' + ('.' if x == 1 else 's.'))
for who in ('Ana', 'Ben', 'Mia', 'Tom', 'Sam'):
    for x in range(2, 10): a(f'{who} loads {x} rocks.'); a(f'{who} has {x} rocks.')
    for x in range(5, 18): a(f'{who} needs {x} rocks.')
for x in range(2, 16):
    a(f'A digger puts {x} rocks in the truck.'); a(f'Then it puts in {x} more.'); a(f'The truck had {x} rocks.'); a(f'Then {x} rocks fell out.'); a(f'There are {x} rocks on the ground.'); a(f'A digger takes {x} away.')
for x in range(10, 100): a(f'Build {x} with golden beads.'); a(f'Build {x} with ten-bars and ones.')
for x in range(1, 121): a(f'Find {x}.')
for x in range(1, 21):
    a(f'It held {x}.'); a(f'It held {x} rocks!'); a(f'You guessed {x}.'); a(f'There are {x}.'); a(f'That boat needs {x} planks.'); a(f'You used {x} planks.'); a(f'You used {x} signals in all.'); a(f'We need {x}.')
for f in ('fin1', 'deep1'):
    f = os.environ['TEMP'] + f'/{f}.json'
    if not os.path.exists(f): continue
    extra = [s for s in json.load(open(f, encoding='utf-8')) if s not in have and s not in n]
    print('found by the check only:', ascii(extra)); [a(s) for s in extra]
json.dump(n, open('voice/work/add-next.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(n), 'to record', ascii(n[:4]), ascii(n[-12:]))
