"""The house band: turns chord charts and lead lines into parts, records them
with fluidsynth and a free General MIDI sound library, then ages the result
until it belongs on a studio radio. tunes.py writes the music, foley.py makes
the noises, record.py runs the session. Nothing here ships with the game."""
import ctypes
import random
import subprocess
from fractions import Fraction

import numpy as np
from scipy import signal

RATE = 44100
FONT = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'  # MIT, CC0 and public domain samples

# ---------------------------------------------------------------- notation

STEP = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
TONES = {
    '': [0, 4, 7], '6': [0, 4, 7, 9], 'maj7': [0, 4, 7, 11], '69': [0, 4, 7, 9, 14], '7': [0, 4, 7, 10], '9': [0, 4, 7, 10, 14],
    '13': [0, 4, 7, 10, 14, 21], '7b9': [0, 4, 7, 10, 13], '7#5': [0, 4, 8, 10], 'sus': [0, 5, 7, 10], 'm': [0, 3, 7], 'm6': [0, 3, 7, 9],
    'm7': [0, 3, 7, 10], 'm9': [0, 3, 7, 10, 14], 'mmaj7': [0, 3, 7, 11], 'm7b5': [0, 3, 6, 10], 'dim': [0, 3, 6, 9]
}
SCALE = {
    'major': [0, 2, 4, 5, 7, 9, 11], 'dominant': [0, 2, 4, 5, 7, 9, 10], 'minor': [0, 2, 3, 5, 7, 9, 10], 'dark': [0, 1, 4, 5, 7, 8, 10],
    'whole': [0, 2, 4, 6, 8, 10], 'half': [0, 2, 3, 5, 6, 8, 10], 'round': [0, 2, 3, 5, 6, 8, 9, 11]
}
KIND = {'': 'major', '6': 'major', 'maj7': 'major', '69': 'major', '7': 'dominant', '9': 'dominant', '13': 'dominant', 'sus': 'dominant', '7b9': 'dark',
        '7#5': 'whole', 'm': 'minor', 'm6': 'minor', 'm7': 'minor', 'm9': 'minor', 'mmaj7': 'minor', 'm7b5': 'half', 'dim': 'round'}


def pitch(name):
    """'Bb4' to a MIDI number."""
    n, i = STEP[name[0]], 1
    while name[i] in '#b':
        n += 1 if name[i] == '#' else -1
        i += 1
    return n + 12 * (int(name[i:]) + 1)


class Chord:
    def __init__(self, text):
        text, _, bass = text.partition('/')
        i = 2 if text[1:2] in ('#', 'b') and text[1:] != 'b5' else 1
        self.name, self.root, self.kind = text, pitch(text[:i] + '0') % 12, text[i:]
        self.tones = TONES[self.kind]
        self.pcs = [(self.root + t) % 12 for t in self.tones]
        self.scale = [(self.root + t) % 12 for t in SCALE[KIND[self.kind]]]
        self.bass = pitch(bass + '0') % 12 if bass else self.root


def chart(text, at=0, meter=4):
    """'F6 | Gm7 C7 | ...' to [(beat, beats, Chord)]. Chords share a bar evenly; '%' repeats one."""
    out = []
    for i, bar in enumerate(b for b in text.split('|') if b.strip()):
        names = bar.split()
        for j, name in enumerate(names):
            span = meter / len(names)
            out.append((at + i * meter + j * span, span, out[-1][2] if name == '%' else Chord(name)))
    return out


def line(text, at=0, up=0, meter=4):
    """'C5 D5:.5 r:2 | ...' to [[beat, beats, pitch]]. Lengths may be fractions, and '-' holds the last note on. Every bar has to add up."""
    out, t = [], at
    for i, bar in enumerate(b for b in text.split('|') if b.strip()):
        for word in bar.split():
            name, _, long = word.partition(':')
            long = float(Fraction(long or 1))
            if name == '-':
                out[-1][1] += long
            elif name != 'r':
                out.append([t, long, pitch(name) + up])
            t += long
        assert abs(t - at - meter * (i + 1)) < 1e-6, f'bar {i + 1} is {t - at - meter * i} beats: {bar}'
    return out


def shift(notes, beats=0, up=0):
    return [[n[0] + beats, n[1], n[2] + up, *n[3:]] for n in notes]


def bars(changes, a, b, meter=4):
    """The changes from bar a up to bar b, counting from nothing."""
    return [c for c in changes if a * meter - .01 <= c[0] < b * meter - .01]


def length(changes):
    return changes[-1][0] + changes[-1][1] - changes[0][0]


def under(changes, t):
    """The chord sounding at a beat. A note pushed ahead of the bar belongs to the bar."""
    found = changes[0][2]
    for at, _, chord in changes:
        if at <= t + .51:
            found = chord
    return found


def near(pc, to, lo, hi):
    """The octave of a pitch class closest to where the hand already is."""
    return min((p for p in range(lo, hi + 1) if p % 12 == pc), key=lambda p: abs(p - to))


# ---------------------------------------------------------------- the rhythm section

def walk(changes, seed=1, lo=29, hi=48):
    """Four to the bar, leaning into the next chord on the last beat."""
    rng, out, hand = random.Random(seed), [], 36
    for i, (t, n, ch) in enumerate(changes):
        root = near(ch.bass, hand, lo, hi)
        goal = near(changes[(i + 1) % len(changes)][2].bass, root, lo, hi)
        leans = [goal - 1, goal + 1, goal + 2 if goal + 2 <= hi else goal - 2]
        if n >= 4:
            up = lambda pc: [p for p in range(lo, hi + 1) if p % 12 == pc and abs(p - root) <= 12]
            third, fifth = (ch.root + ch.tones[1]) % 12, (ch.root + ch.tones[2]) % 12
            step = ch.scale[1] if len(ch.scale) > 1 else third
            options = []
            for a in up(third) + up(fifth) + up(step):
                for b in up(fifth) + up(third) + [p for p in up(ch.root) if p != root]:
                    for c in leans:
                        run = [root, a, b, c, goal]
                        if len({*run[:4]}) == 4:
                            options.append((sum(abs(x - y) ** 1.35 for x, y in zip(run, run[1:])) + rng.random() * 9, run[:4]))
            run = min(options)[1]
        elif n >= 2:
            run = [root, rng.choice(leans[:2]) if goal != root else near((ch.root + ch.tones[2]) % 12, root, lo, hi)]
        else:
            run = [root]
        out += [[t + k, .92, p, 88 + (4 if k % 2 == 0 else 0) + rng.randint(-5, 5)] for k, p in enumerate(run)]
        hand = run[-1]
    return out


def two(changes, lo=29, hi=46):
    """Root on one, fifth on three."""
    out, hand = [], 36
    for t, n, ch in changes:
        root = near(ch.bass, hand, lo, hi)
        fifth = near((ch.root + ch.tones[2]) % 12, root - 3, lo, hi)
        out.append([t, .85, root, 96])
        if n >= 4:
            out.append([t + 2, .8, fifth, 88])
        hand = root
    return out


def voicings(changes, lo=52, hi=70, n=4):
    """Close chords that move as little as they can."""
    out, last = [], None
    for t, long, ch in changes:
        pcs = ch.pcs[:]
        if len(pcs) > n or 11 in ch.tones:  # the bass has the root, and nobody misses the fifth
            pcs = [p for p in pcs if p != ch.root]
        if len(pcs) > n:
            pcs = [p for i, p in enumerate(ch.pcs) if i not in (0, 2)]
        if len(pcs) < n and 11 in ch.tones:
            pcs.append((ch.root + 2) % 12)
        stacks = []
        for low in range(lo, hi - 6):
            if low % 12 in pcs:
                stack = [low]
                while len(stack) < min(n, len(pcs)):
                    stack.append(next(p for p in range(stack[-1] + 1, stack[-1] + 13) if p % 12 in pcs and p % 12 not in [s % 12 for s in stack]))
                if stack[-1] <= hi:
                    stacks.append(stack)
        middle = (lo + hi) / 2
        rub = lambda s: 40 * sum(b - a == 1 for a, b in zip(s, s[1:]))
        cost = lambda s: rub(s) + (sum(min(abs(p - q) for q in last) for p in s) if last else 0)
        best = min(stacks, key=lambda s: cost(s) + .35 * abs(sum(s) / len(s) - middle))
        out.append((t, long, best))
        last = best
    return out


def chops(changes, beats=(0, 1, 2, 3), lo=48, hi=65, n=3, short=.34, loud=70):
    """Rhythm guitar: the same chord every beat, and nobody notices until it stops."""
    out = []
    for t, long, stack in voicings(changes, lo, hi, n):
        for b in range(int(long)):
            if int(t + b) % 4 in beats:
                out += [[t + b + .012 * i, short, p, loud + (9 if int(t + b) % 2 else 0)] for i, p in enumerate(stack)]
    return out


def comp(changes, seed=2, lo=54, hi=72, n=4, loud=66, busy=.75):
    """Piano behind somebody else."""
    rng, out = random.Random(seed), []
    stacks = voicings(changes, lo, hi, n)
    end = changes[-1][0] + changes[-1][1]
    bars = range(int(changes[0][0]), int(end), 4)
    for bar in bars:
        if rng.random() > busy:
            continue
        for at, long in rng.choice([[(0, .4), (1.5, .4)], [(1.5, .9)], [(.5, .3), (2, .3)], [(1, .3), (3, .3)], [(2.5, 1.2)], [(1.5, .3), (3.5, .4)], [(0, 1.4)]]):
            t = bar + at
            stack = next((s for a, n_, s in stacks if a <= t + .51 < a + n_ + .51), stacks[-1][2])
            out += [[t, long, p, loud + rng.randint(-8, 8)] for p in stack]
    return out


def stride(changes, loud=78):
    """Left hand: a tenth down here, a chord up there."""
    out, hand = [], 41
    stacks = {t: s for t, _, s in voicings(changes, 50, 66, 3)}
    for t, n, ch in changes:
        low = near(ch.bass, hand, 34, 46)
        fifth = near((ch.root + ch.tones[2]) % 12, low - 3, 33, 46)
        for b in range(int(n)):
            if int(t + b) % 2 == 0:
                p = low if b == 0 else fifth
                out += [[t + b, .8, p, loud], [t + b, .8, p + 12, loud - 14]]
            else:
                out += [[t + b, .42, q, loud - 12] for q in stacks[t]]
        hand = low
    return out


def boogie(changes, lo=33, loud=88):
    """Eight to the bar."""
    out = []
    for t, n, ch in changes:
        root = near(ch.root, lo + 6, lo, lo + 12)
        shape = [0, ch.tones[1], 7, 9, 10, 9, 7, ch.tones[1]] if n >= 4 else [0, ch.tones[1], 7, 9]
        out += [[t + i * .5, .46, root + s, loud - (10 if i % 2 else 0)] for i, s in enumerate(shape[:int(n * 2)])]
    return out


def arpeggio(changes, lo=48, hi=88, rate=.5, loud=62, swell=True):
    """Harp: up the chord and most of the way back."""
    out = []
    for t, n, ch in changes:
        pool = [p for p in range(lo, hi) if p % 12 in ch.pcs]
        count = int(n / rate)
        start = min(range(len(pool)), key=lambda i: abs(pool[i] - near(ch.bass, lo + 4, lo, lo + 12)))
        for i in range(count):
            k = i if i <= count * .6 else 2 * int(count * .6) - i
            out.append([t + i * rate, min(1.6, n - i * rate + .2), pool[min(len(pool) - 1, start + k)], loud + (int(10 * i / count) if swell else 0)])
    return out


# ---------------------------------------------------------------- the reeds and the brass

def hold(changes, lo=48, hi=67, n=3, v=62):
    """Long chords, one chair to a note. A note the next chord shares is simply kept."""
    chairs = [[] for _ in range(n)]
    for t, long, stack in voicings(changes, lo, hi, n):
        for chair, p in zip(chairs, stack):
            if chair and chair[-1][2] == p and abs(chair[-1][0] + chair[-1][1] - t) < .01:
                chair[-1][1] += long
            else:
                chair.append([t, long, p, v])
    return [c for c in chairs if c]


def stabs(changes, hits, lo=58, hi=79, n=4, long=.36, v=106):
    """Short chords on the beats asked for. A hit may be (beat, length)."""
    stacks, chairs = voicings(changes, lo, hi, n), [[] for _ in range(n)]
    for h in hits:
        t, d = h if isinstance(h, tuple) else (h, long)
        stack = next((s for a, k, s in reversed(stacks) if a <= t + .51), stacks[0][2])
        for chair, p in zip(chairs, stack):
            chair.append([t, d, p, v])
    return [c for c in chairs if c]


def guide(changes, start=64, lo=55, hi=79, v=74):
    """A long line that never jumps: thirds, sevenths and the odd ninth."""
    out, p = [], start
    for t, long, ch in changes:
        want = [q % 12 for q in (ch.pcs[1:2] + ch.pcs[3:])]
        p = min((q for q in range(lo, hi + 1) if q % 12 in want), key=lambda q: abs(q - p) + (1.5 if q == p else 0))
        if out and out[-1][2] == p:
            out[-1][1] += long
        else:
            out.append([t, long, p, v])
    return out


def answer(changes, tune, lo=67, hi=88, gap=1.5, rate=.5, v=78, seed=6):
    """Fill the holes somebody else left: up the chord and out of the way."""
    rng, out = random.Random(seed), []
    end = changes[-1][0] + changes[-1][1]
    tune = sorted(n for n in tune if n[0] < end) + [[end, 0, 0]]
    at = changes[0][0]
    for t, d, *_ in tune:
        if t - at >= gap and at >= changes[0][0]:
            n, start = int((t - at - rate) / rate), at + rate / 2 if rate >= 1 else at + (.5 if at % 1 == 0 else 0)
            n = min(n, 5)
            pool = [q for q in range(lo, hi + 1) if q % 12 in under(changes, start).pcs]
            k = rng.randrange(max(1, len(pool) - n))
            for i in range(n):
                ch = under(changes, start + i * rate)
                q = near(min(ch.pcs, key=lambda pc: min(abs((pc - pool[min(k + i, len(pool) - 1)]) % 12), abs((pool[min(k + i, len(pool) - 1)] - pc) % 12))), pool[min(k + i, len(pool) - 1)], lo, hi)
                out.append([start + i * rate, rate * .9, q, v + i * 2])
        at = max(at, t + d)
    return out


def run(a, b, at, long, scale, v=84):
    """Every note of a scale from a to b, evenly, landing on time."""
    notes = [p for p in range(min(a, b), max(a, b) + 1) if p % 12 in scale]
    if b < a:
        notes.reverse()
    return [[at + i * long / len(notes), long / len(notes) * 1.05, p, v + int(14 * i / len(notes))] for i, p in enumerate(notes)]


def block(changes, notes, voices=4, drop=False, double=False):
    """Hang the section under its leader. Returns one line per chair."""
    chairs = [[] for _ in range(voices + (1 if double else 0))]
    for note in notes:
        t, d, top = note[:3]
        ch = under(changes, t)
        pcs = set(ch.pcs)
        if 11 in ch.tones:  # a major seventh won't sit next to its own root, so one of them goes
            pcs = pcs - {(ch.root + 11) % 12} | {(ch.root + 9) % 12} if top % 12 == ch.root else pcs - {ch.root} | {(ch.root + 2) % 12}
        if top % 12 not in pcs:  # a borrowed note sits in for the chord tone below it
            pcs -= {next(((top - k) % 12 for k in (1, 2, 3) if (top - k) % 12 in pcs), -1)}
        stack = [top]
        p = top - 2
        while len(stack) < voices:
            if p % 12 in pcs and stack[-1] - p > 1 and (p % 12 != top % 12 or len(pcs) < 4):
                stack.append(p)
            p -= 1
        if drop and voices > 2:
            stack[1] -= 12
            stack.sort(reverse=True)
        if double:
            stack.append(top - 12 if top - 12 not in stack else stack[-1] - 12)
        for chair, p in zip(chairs, stack):
            chair.append([t, d, p, *note[3:]])
    return chairs


# ---------------------------------------------------------------- the drum chair

KICK, SNARE, SWIRL, SHUT, FOOT, CRASH, RIDE, SPLASH = 36, 38, 40, 42, 44, 49, 51, 55
TOMS = [50, 48, 45, 41]


def drums(changes, feel='ride', seed=4, fills=8, loud=0):
    rng, out = random.Random(seed), []
    first, total = changes[0][0], length(changes)
    hit = lambda t, p, v, d=.2: out.append([t, d, p, max(12, min(127, v + loud + rng.randint(-5, 5)))])
    for bar in range(int(total // 4)):
        t = first + bar * 4
        last = fills and bar % fills == fills - 1
        if feel in ('ride', 'hat', 'shuffle'):
            top = RIDE if feel == 'ride' else SHUT if feel == 'hat' else RIDE
            for b in range(4):
                hit(t + b, top, 74 if b % 2 else 64)
                if b % 2 or feel == 'shuffle':
                    hit(t + b + .5, top, 54)
                hit(t + b, KICK, 34)
            hit(t + 1, FOOT, 66)
            hit(t + 3, FOOT, 66)
            if feel == 'shuffle':
                hit(t + 1, SNARE, 78)
                hit(t + 3, SNARE, 82)
            elif not last and rng.random() < .55:
                hit(t + rng.choice([1.5, 2.5, 3.5, .5]), SNARE, 40)
        elif feel == 'brush':
            for b in range(4):
                hit(t + b, SWIRL if b % 2 == 0 else SNARE, 58 if b % 2 == 0 else 62, .9)
                if b % 2:
                    hit(t + b + .5, SNARE, 36)
            hit(t, KICK, 40)
            hit(t + 1, FOOT, 52)
            hit(t + 3, FOOT, 52)
        elif feel == 'two':  # 1933: two in the foot, a cymbal caught by the hand, and the blocks
            hit(t, KICK, 78)
            hit(t + 2, KICK, 74)
            for b in (1, 3):
                hit(t + b, SHUT, 70)
                hit(t + b, SNARE, 46)
            for k in range(8):
                hit(t + k * .5, SNARE, 26 + 8 * (k % 2))
            if bar % 4 == 3:
                for k, p in enumerate([76, 76, 77, 76, 77]):
                    hit(t + [0, .5, 1, 2, 3][k], p, 84)
        if feel in ('ride', 'hat', 'shuffle', 'two') and last:
            for k in range(6):
                hit(t + 2 + k / 3, SNARE if k < 3 else TOMS[(k - 3) % 4], 62 + k * 7)
            hit(t + 4, CRASH, 74, 1)
            hit(t + 4, KICK, 80)
    return out


def roll(t, long, p=SNARE, lo=30, hi=96, rate=16):
    """A roll that grows."""
    n = int(long * rate)
    return [[t + i / rate, 1 / rate, p, int(lo + (hi - lo) * (i / max(1, n - 1)) ** 1.4)] for i in range(n)]


# ---------------------------------------------------------------- the session

class Part:
    """One desk in the band. `lines` is a list of chairs, each its own channel."""

    def __init__(self, name, sound, lines, level, *, swing=True, sing=0, scoop=0, short=None, room=.2, loose=.006, lag=0, bright=None, low=None):
        self.name, self.sound, self.level = name, sound, level
        self.lines = lines if lines and isinstance(lines[0], list) and lines[0] and isinstance(lines[0][0], list) else [lines]
        self.swing, self.sing, self.scoop, self.short, self.room, self.loose, self.lag, self.bright, self.low = swing, sing, scoop, short, room, loose, lag, bright, low


class Cue:
    """A tune, its parts and its tempo."""

    def __init__(self, name, tempo, swing=.5, slow=None, tail=1.6, seed=7):
        self.name, self.tempo, self.swing, self.slow, self.tail, self.seed = name, tempo, swing, slow, tail, seed
        self.parts = []

    def add(self, *args, **more):
        self.parts.append(Part(*args, **more))
        return self

    def clock(self, beat, swing=True):
        """Beats to seconds. `slow` is (beat, how much slower by the end, end)."""
        if swing and self.swing != .5:
            whole, f = divmod(beat, 1)
            if min(abs(f - 1 / 3), abs(f - 2 / 3)) > .01:  # a written triplet already swings
                beat = whole + (f * 2 * self.swing if f <= .5 else self.swing + (f - .5) * 2 * (1 - self.swing))
        t = beat * 60 / self.tempo
        if self.slow and beat > self.slow[0]:
            start, drag, end = self.slow
            x = min(beat, end) - start
            t = (start + x + drag * x * x / (2 * (end - start)) + max(0, beat - end) * (1 + drag)) * 60 / self.tempo
        return t

    def score(self, part):
        """What one part plays: [(seconds, order, call, *numbers)]."""
        rng, events = random.Random(f'{self.seed}{self.name}{part.name}'), []
        bank, program = part.sound
        add = lambda t, order, *what: events.append((max(0., t), order, *what))
        for k, notes in enumerate(part.lines):
            ch = 9 if bank == 128 else k + (1 if k >= 9 else 0)
            add(0, 0, 'program_select', ch, bank, program)
            tune = rng.randint(-7, 7) if len(part.lines) > 1 else 0  # nobody in a section agrees exactly
            bend = lambda t, cents: add(t, 3, 'pitch_bend', ch, max(0, min(16383, 8192 + int((tune + cents) * 40.96))))
            bend(0, 0)
            late, end = part.lag + (rng.random() * .012 if len(part.lines) > 1 else 0), -9
            notes = sorted(notes)
            for i, note in enumerate(notes):
                t, d, p = note[:3]
                v = note[3] if len(note) > 3 else 88
                at = max(0., self.clock(t, part.swing) + late + rng.gauss(0, part.loose))
                off = self.clock(t + d, part.swing) + late
                if part.short and d <= part.short[0]:
                    off = at + (off - at) * part.short[1]
                else:
                    off -= .018
                if len(note) <= 3:  # lean on the off-beats and the top of the phrase
                    top = i and p > notes[i - 1][2] + 2 and (i + 1 == len(notes) or p >= notes[i + 1][2])
                    v += (7 if t % 1 else 0) + (7 if top else 0) + rng.randint(-5, 5)
                off = max(off, at + .04)
                if bank != 128 and part.sing:
                    fresh = at - end > .12
                    if part.scoop and (fresh or rng.random() < .25) and d >= .5:
                        for s in range(7):
                            bend(at + s * .013, -part.scoop * (1 - s / 6) ** 1.5)
                    add(at - .004, 2, 'cc', ch, 1, 0)
                    long = off - at
                    if long > .5:  # straight at first, then the vibrato, then the swell
                        for s in range(8):
                            add(at + .22 + s * .05, 2, 'cc', ch, 1, min(127, int(part.sing * (s + 1) / 8)))
                        for s in range(12):
                            f = s / 11
                            add(at + f * long, 2, 'cc', ch, 11, int(98 + 29 * np.sin(np.pi * min(1, f * 1.15 + .12))))
                    else:
                        add(at - .003, 2, 'cc', ch, 11, 116)
                add(at, 4, 'noteon', ch, p, max(1, min(127, int(v))))
                add(off, 2, 'noteoff', ch, p)
                end = off
        return sorted(events, key=lambda e: e[:2])

    def end(self):
        return max(self.clock(n[0] + n[1]) for p in self.parts for c in p.lines for n in c) + self.tail

    def record(self):
        """Every part on its own, then balanced by ear's nearest substitute: measured level."""
        total = int(self.end() * RATE)
        dry, wet = np.zeros(total), np.zeros(total)
        for part in self.parts:
            x = play(self.score(part), total)
            if part.low:
                x = signal.sosfilt(signal.butter(2, part.low, 'hp', fs=RATE, output='sos'), x)
            if part.bright:
                x = signal.sosfilt(signal.butter(2, part.bright, 'lp', fs=RATE, output='sos'), x)
            x *= 10 ** (part.level / 20) / (loudness(x) + 1e-9)
            dry += x
            wet += x * part.room
        return dry, wet


class Synth:
    """The sound library, opened once a session."""

    def __init__(self):
        f = self.f = ctypes.CDLL('libfluidsynth.so.3')
        for name in ('new_fluid_settings', 'new_fluid_synth'):
            getattr(f, name).restype = ctypes.c_void_p
        cfg = ctypes.c_void_p(f.new_fluid_settings())
        f.fluid_settings_setnum(cfg, b'synth.sample-rate', ctypes.c_double(RATE))
        f.fluid_settings_setnum(cfg, b'synth.gain', ctypes.c_double(.5))
        for name, n in ((b'synth.reverb.active', 0), (b'synth.chorus.active', 0), (b'synth.dynamic-sample-loading', 1), (b'synth.polyphony', 512)):
            f.fluid_settings_setint(cfg, name, n)
        self.synth = ctypes.c_void_p(f.new_fluid_synth(cfg))
        self.font = f.fluid_synth_sfload(self.synth, FONT.encode(), 1)
        assert self.font >= 0, 'apt install musescore-general-soundfont'

    def call(self, what, ch, *n):
        if what == 'program_select':
            assert self.f.fluid_synth_program_select(self.synth, ch, self.font, *n) == 0, n
        else:
            getattr(self.f, 'fluid_synth_' + what)(self.synth, ch, *n)

    def play(self, events, total):
        left, right = np.zeros(total, '<f4'), np.zeros(total, '<f4')
        self.f.fluid_synth_system_reset(self.synth)
        at = 0
        def roll(to):
            nonlocal at
            if to > at:
                self.f.fluid_synth_write_float(self.synth, to - at, left[at:].ctypes.data_as(ctypes.c_void_p), 0, 1, right[at:].ctypes.data_as(ctypes.c_void_p), 0, 1)
                at = to
        for t, _, what, *n in events:
            roll(min(total, int(t * RATE)))
            self.call(what, *n)
        roll(total)
        return (left + right).astype(float) / 2


SYNTH = None


def play(events, total):
    global SYNTH
    SYNTH = SYNTH or Synth()
    return SYNTH.play(events, total)


EAR = signal.butter(1, [130, 9000], 'bp', fs=RATE, output='sos')


def loudness(x, frame=2048):
    """Level while playing, roughly as an ear would weigh it. Rests don't count against anybody."""
    x = signal.sosfilt(EAR, x)
    n = len(x) // frame
    power = (x[:n * frame].reshape(n, frame) ** 2).mean(1)
    loud = power[power > power.max() * 10 ** -3.2]
    return float(np.sqrt(loud.mean())) if len(loud) else 0.


# ---------------------------------------------------------------- the engineer

def hall(seconds, dark=4200, seed=11):
    """A room with a wooden floor and heavy curtains."""
    rng, n = np.random.default_rng(seed), int(seconds * 1.3 * RATE)
    t = np.arange(n) / RATE
    x = rng.standard_normal(n) * 10 ** (-3 * t / seconds)
    x[:int(.014 * RATE)] *= .15
    for at, g in ((.011, 5), (.019, 4), (.028, 3.4), (.041, 2.6), (.057, 2)):
        x[int(at * RATE)] += g
    x = signal.sosfilt(signal.butter(2, [180, dark], 'bp', fs=RATE, output='sos'), x)
    return x / np.sqrt((x ** 2).sum())


def squeeze(x, floor=-20, ratio=2.6, speed=9):
    """The compressor, and the engineer's hand on it."""
    env = np.sqrt(np.maximum(signal.sosfiltfilt(signal.butter(1, speed, fs=RATE, output='sos'), x ** 2), 1e-12))
    top = 10 ** (floor / 20)
    return x * np.where(env > top, (env / top) ** (1 / ratio - 1), 1)


def master(dry, wet, stock='shellac', room=1.1, seed=5, level=-17.5, ends=(.02, .5)):
    """`shellac` is the office radio; `optical` is a soundtrack in a theatre."""
    x = dry + signal.fftconvolve(wet, hall(room))[:len(dry)] * 1.15
    lo, hi, soft, horn = {'shellac': (105, 6100, .5, .3), 'optical': (70, 7600, .68, .2)}[stock]
    x = signal.sosfilt(signal.butter(2, lo, 'hp', fs=RATE, output='sos'), x)
    x /= loudness(x) * 10  # -20 dB before the compressor
    x = squeeze(x)
    x = signal.lfilter(*signal.bilinear([soft / 9400, 1], [1 / 9400, 1], RATE), x)  # felt over the loudspeaker, from 1500 up
    x = x + horn * signal.lfilter(*signal.iirpeak(2300, .8, fs=RATE), x)
    x = np.tanh(x * 2.4) / 2.4
    x = signal.sosfilt(signal.butter(5, hi, 'lp', fs=RATE, output='sos'), x)
    n, rng = len(x), np.random.default_rng(seed)
    if stock == 'shellac':  # a turntable that has seen some parties
        t = np.arange(n) / RATE
        x = np.interp(t + .00011 * np.sin(2 * np.pi * 1.3 * t) + .0002 * np.sin(2 * np.pi * .47 * t + 1), t, x)
        tick = np.zeros(n)
        for at in rng.integers(0, n - 400, int(n / RATE * 7)):
            size = rng.random() ** 3
            tick[at:at + 60] += size * .055 * np.exp(-np.arange(60) / (3 + 9 * rng.random())) * rng.choice([-1, 1])
        hiss = signal.sosfilt(signal.butter(1, [500, 4800], 'bp', fs=RATE, output='sos'), rng.standard_normal(n)) * .0035
        x = x + tick + hiss
    elif stock == 'optical':
        x = x + signal.sosfilt(signal.butter(1, [300, 5200], 'bp', fs=RATE, output='sos'), rng.standard_normal(n)) * .0016
    x *= 10 ** (level / 20) / loudness(x)
    peak = np.abs(x).max()
    if peak > .89:
        x = np.tanh(x / .89 * 1.02) * .89
    a, z = (int(s * RATE) for s in ends)
    x[:a] *= np.linspace(0, 1, a)
    x[-z:] *= np.linspace(1, 0, z) ** 1.5
    return x


def cut(x, path, rate=24000, bits=40):
    """Press it: mono MP3, which every browser can decode."""
    data = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-ar', str(rate), '-c:a', 'libmp3lame', '-b:a', f'{bits}k',
                    '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-fflags', '+bitexact', str(path)], input=data, check=True)
