"""The songbook. Every tune here was written for this game. Melodies are spelled
out note by note; the band fills in the rest (see band.py). One of them is the
studio's own: "Above the Title" opens the game, comes back in full dress when a
picture opens, waltzes at the Academy's dinner and plays the last scene."""
from band import *

BAND = dict(
    piano=(0, 0), upright=(0, 3), celesta=(0, 8), bells=(0, 9), vibes=(0, 11), xylo=(0, 13), chimes=(8, 14), organ=(0, 19), steel=(0, 25), guitar=(0, 26),
    banjo=(0, 105), bass=(0, 32), trem=(0, 44), pizz=(0, 45), harp=(0, 46), timp=(0, 47), violin=(0, 40), cello=(0, 42), violins=(20, 48), seconds=(25, 48),
    violas=(30, 48), celli=(40, 48), basses=(50, 48), choir=(0, 52), trumpet=(0, 56), trombone=(0, 57), tuba=(0, 58), harmon=(0, 59), horns=(0, 60),
    alto=(0, 65), tenor=(0, 66), bari=(0, 67), oboe=(0, 68), english=(0, 69), bassoon=(0, 70), clarinet=(0, 71), piccolo=(0, 72), jazz=(128, 32), brush=(128, 40),
    kit=(128, 48), field=(128, 56), cymbals=(128, 58), blocks=(1, 115), drum=(8, 116))


def strings(q, notes, level, *, under_=True, low=None, **more):
    """The fiddles on the tune, with the violas an octave down to hold it up."""
    q.add('violins', BAND['violins'], notes, level, sing=44, swing=more.get('swing', True), room=.4, loose=.01, lag=.012)
    q.add('seconds', BAND['seconds'], notes, level - 3, sing=38, swing=more.get('swing', True), room=.4, loose=.012, lag=.02)
    if under_:
        q.add('violas', BAND['violas'], shift(notes, up=-12), level - 5, sing=40, swing=more.get('swing', True), room=.4, loose=.012, lag=.018)
    if low:
        q.add('celli', BAND['celli'], low, level - 4, sing=44, swing=more.get('swing', True), room=.38, loose=.01, lag=.015)


def reeds(q, lines, level, lead='alto', **more):
    """Lead alto, second alto, tenors, and the clarinet when he is awake."""
    desks = {4: [lead, 'alto', 'tenor', 'tenor'], 5: [lead, 'alto', 'alto', 'tenor', 'tenor'], 3: [lead, 'alto', 'tenor']}[len(lines)]
    for i, (name, notes) in enumerate(zip(desks, lines)):
        q.add(f'reed {i}', BAND[name], notes, level - (0 if i == 0 else 3.5), sing=46, scoop=34, room=.18, lag=.004 * i, short=(.5, .82), **more)


def brass(q, lines, level, name='trumpet', low='trombone', **more):
    """Trumpets close together on top, and the trombones under them an octave down."""
    lines = sorted(lines, key=lambda c: -sum(n[2] for n in c) / len(c))
    q.add(name + 's', BAND[name], lines[:3], level, room=.24, short=(.6, .78), **more)
    q.add(low + 's', BAND[low], [shift(c, up=-12) for c in lines[-3:]], level - 1.5, room=.24, short=(.6, .78), **more)


# ================================================================ the studio's tune

TITLE_A = '''Bb4:.5 C5:.5 Bb4:.5 G5:1.5 F5 | Eb5:1.5 D5:.5 Eb5:.5 B4:1.5 | C5:.5 D5:.5 C5:.5 G5:1.5 Eb5 | Db5:3 r |
    C5:.5 D5:.5 C5:.5 Ab5:1.5 G5 | F5:1.5 Eb5:.5 F5:.5 B4:1.5 |'''
TITLE_TURN = 'Bb4:.5 C5:.5 D5:.5 F5:.5 E5:.5 Db5:.5 C5:.5 Bb4:.5 | Ab4 C5:.5 Eb5:.5 D5:2 |'
TITLE_HOME = 'Ab4:.5 C5:.5 Eb5:.5 G5:1.5 D5 | Eb5:3 r |'
TITLE_B = '''Ab5:1.5 F5:.5 Db5:.5 F5:1.5 | G5:1.5 F5:.5 Db5:.5 Bb4:1.5 | C5 Eb5 G5 Eb5 | F5:3 r |
    Bb5:1.5 G5:.5 Eb5:.5 G5:1.5 | A5:1.5 G5:.5 Eb5:.5 C5:1.5 | Ab5 G5:.5 F5:.5 Eb5 C5 | D5 Gb5:1.5 D5:.5 Bb4 |'''
CH_A = 'Eb6 | G7#5 | Cm7 | Eb9 | Ab6 | Abm6 |'
CH_TURN, CH_HOME = 'Gm7 C7b9 | Fm7 Bb13 |', 'Fm7 Bb13 | Eb6 |'
CH_B = 'Bbm7 | Eb9 | Abmaj7 | Ab6 | Cm7 | F9 | Fm7 | Bb7#5 |'


def above_the_title():
    """The title page. A slow foxtrot with its hat over one eye."""
    q = Cue('menu', 98, swing=.6, slow=(142, .8, 151), tail=2.6)
    form = chart('Ebmaj7 Cm7 | Fm9 Bb13 | Gm7 Gbdim | Fm7 Bb7#5 |' + CH_A + CH_TURN + CH_A + CH_HOME + CH_B + CH_A + CH_HOME + 'Fm9 Bb13 | Eb69 |')
    a1, a2 = line(TITLE_A + TITLE_TURN, 16), line(TITLE_A + TITLE_HOME, 48)
    b, a3 = line(TITLE_B, 80), line(TITLE_A + TITLE_HOME, 112)
    # Four bars of curtain.
    q.add('harp', BAND['harp'], arpeggio(bars(form, 0, 4), rate=.5) + arpeggio(bars(form, 20, 28), 46, 80, 1, 54) + run(46, 94, 78, 2, [3, 5, 7, 10, 0], 66) +
          run(51, 99, 148, 2.6, [3, 7, 10, 0, 5], 62), -9, swing=False, room=.45)
    strings(q, line('G5:2 Eb5:2 | G5:3 F5 | Bb5:2 A5:2 | Ab5:2 F#5:2 |') + b + guide(bars(form, 28, 36), 79, 72, 86) + line('G5:2 Ab5:2 | G5:4 |', 144), -2.5,
            low=guide(bars(form, 0, 4), 55, 48, 62) + guide(bars(form, 12, 38), 55, 48, 62))
    q.add('celesta', BAND['celesta'], line('r:4 | r:2 Bb5:.5 C6:.5 Bb5:.5 G6:.5 | r:4 | r:2 C6:.5 D6:.5 Bb5:.5 F#5:.5 |') + answer(bars(form, 4, 12), a1, 79, 96) +
          line('r:2 Bb5:.5 C6:.5 Bb5:.5 G6:.5 | F6 Eb6:2 r |', 144), -9, room=.4)
    q.add('harmon', BAND['harmon'], a1 + answer(bars(form, 20, 28), b, 65, 80, seed=2), 0, sing=52, scoop=45, room=.22, short=(.5, .9))
    reeds(q, [x + y for x, y in zip(block(bars(form, 12, 20), a2), block(bars(form, 28, 36), a3))], 0, 'clarinet')
    q.add('pads', BAND['tenor'], hold(bars(form, 4, 12), 50, 64, 3, 58), -9, sing=30, room=.2)
    q.add('low horns', BAND['horns'], hold(bars(form, 20, 28), 50, 65, 3, 60) + hold(bars(form, 36, 38), 51, 67, 3, 62), -10, room=.35)
    brass(q, stabs(form, [(70.5, .5), (71.5, .9), (110.5, .5), (111.5, .9), (126.5, .4), (127.5, .8), (134.5, .4), (135.5, .8)], 62, 80, 4, v=88), -8, 'harmon')
    q.add('bass', BAND['bass'], two(bars(form, 0, 12)) + walk(bars(form, 12, 36), 3) + two(bars(form, 36, 38)), -4.5, room=.06)
    q.add('guitar', BAND['guitar'], chops(bars(form, 4, 36)), -12, room=.1)
    q.add('piano', BAND['piano'], comp(bars(form, 4, 36), 5, busy=.7), -10.5, room=.16)
    q.add('drums', BAND['brush'], drums(bars(form, 4, 36), 'brush', loud=-4) + [[148, 3, CRASH, 38]], -9.5, room=.12)
    return q


def at_the_palace():
    """The same tune with the searchlights on it. For opening nights."""
    q = Cue('premiere', 108, swing=.55, slow=(44, .7, 49), tail=3)
    form = chart('Bb7 Ab6 | Bb7 Bb7#5 |' + CH_A + CH_HOME + 'Abmaj7 Abm6 | Eb69 |')
    call = line('r:1 F5:.5 F5:.5 Bb5 D6 | C6:2/3 Bb5:2/3 Ab5:2/3 F#5:2 |')
    tune = line(TITLE_A + TITLE_HOME, 8)
    brass(q, [x + y for x, y in zip(block(form, call), stabs(form, [(15.5, .5), (22, .4), (23, 1), (31.5, .5), (37, 2.6), (40, .5), (42, .5), (44, 4)], 60, 80, 4))], 0, sing=30)
    strings(q, tune + line('C6:2 B5:2 | Bb5:4 |', 40), -1, low=guide(bars(form, 2, 12), 58, 50, 66))
    q.add('horns', BAND['horns'], [x[:] for x in hold(form, 51, 67, 4, 74)], -6, room=.4)
    q.add('harp', BAND['harp'], run(46, 94, 6.4, 1.6, [10, 2, 6, 8], 76) + arpeggio(bars(form, 2, 10), 46, 84, .5, 60) + run(51, 99, 42.5, 1.6, [3, 7, 10, 0, 5], 70), -9, swing=False, room=.4)
    q.add('bells', BAND['bells'], answer(bars(form, 2, 10), tune, 79, 96, 1, v=70) + line('Bb5:.5 C6:.5 Bb5:.5 G6:2.5 |', 44), -12, room=.4)
    q.add('timp', BAND['timp'], roll(0, 2, 46, 50, 92, 9) + roll(6, 2, 46, 40, 100, 9) + [[8, 1, 51, 100], [40, 1, 44, 96], [42, 1, 44, 92]] + roll(44, 3, 51, 96, 50, 9), -9, swing=False, room=.3)
    q.add('bass', BAND['bass'], walk(bars(form, 2, 12), 9), -5, room=.08)
    q.add('basses', BAND['basses'], two(form), -9, room=.2)
    q.add('drums', BAND['kit'], roll(0, 2, SNARE, 40, 84) + roll(6, 2, SNARE, 30, 100) + [[8, 2, CRASH, 100], [40, 2, CRASH, 84], [44, 3, CRASH, 104]] + drums(bars(form, 2, 10), 'hat', fills=0, loud=-10), -10, room=.2)
    return q


def rubber_chicken():
    """The Academy's dinner. A hotel trio plays the tune in three and is not thanked."""
    q = Cue('banquet', 142, slow=(84, .7, 96), tail=2.4)
    three = lambda text: chart(text, meter=3)
    form = three('Eb6 | G7#5 | Cm7 | Eb9 | Ab6 | Abm6 | Gm7 | C7b9 | Fm7 | Bb13 | Eb6 | Bb7#5 |' + 'Abmaj7 | Ab6 | Gm7 | Cm7 | F9 | F9 | Fm7 | Bb7b9 |' +
                 'Eb6 | G7#5 | Cm7 | Eb9 | Ab6 | Abm6 | Gm7 | C7b9 | Fm7 | Bb13 | Eb6 | Eb6 |')
    one = 'G5:2 F5 | Eb5:1.5 D5:.5 B4 | G5:2 Eb5 | Db5:3 | Ab5:2 G5 | F5:1.5 Eb5:.5 B4 | D5:.5 F5:.5 D5 Bb4 | E5:.5 Db5:.5 Bb4 C5 | Ab4 C5 G5 |'
    tune = line(one + 'F5:2 D5 | Eb5:3 | F#5:1.5 D5:.5 Bb4 |', meter=3)
    middle = line('C5 Eb5 G5 | F5:3 | Bb5 G5 D5 | Eb5:3 | A5 G5 Eb5 | C5:2 D5 | Ab5 F5 Eb5 | D5 B4 D5 |', 36, meter=3)
    last = line(one + 'F5 G5 D5 | Eb5:3 | Eb5:3 |', 60, meter=3)
    q.add('violin', BAND['violin'], tune + last, 0, sing=64, scoop=26, room=.34, swing=False)
    q.add('cello', BAND['cello'], shift(middle, up=-12) + guide(bars(form, 20, 32, 3), 56, 48, 64, 70), -2, sing=58, scoop=20, room=.34, swing=False)
    left, right = [], []
    for t, n, ch in form:
        left.append([t, 1.1, near(ch.bass, 41, 34, 46), 74])
        for i, stack in enumerate(voicings([(t, n, ch)], 55, 70, 3)):
            right += [[t + k, .7, p, 56 - 5 * (k == 2)] for k in (1, 2) for p in stack[2]]
    q.add('piano', BAND['piano'], left + right + answer(form[:-1], tune + middle + last, 74, 91, 1.4, v=60) + run(63, 87, 93, 2, [3, 7, 10], 58), -5, room=.28, swing=False)
    return q


def fade_out():
    """You made it. The full orchestra stands up."""
    q = Cue('success', 84, slow=(24, .9, 33), tail=4)
    form = chart('Ab6 Bb13 | Eb6 G7#5 | Cm7 Eb9 | Ab6 Abm6 | Gm7 C7b9 | Fm7 Bb13 | Abm6 | Eb69 |')
    tune = line('''C5 Eb5 Ab5 D5 | Bb4:.5 C5:.5 Bb4:.5 G5:1.5 F5:.5 B4:.5 | C5:.5 D5:.5 C5:.5 G5:1 Db5:.5 F5:.5 Bb4:.5 | C5:.5 D5:.5 C5:.5 Ab5:1.5 G5:.5 F5:.5 |
        D5 F5 E5 Db5 | C5:.5 Eb5:.5 G5 F5 D5 | Eb5:2 F5 Ab5 | G5:4 |''')
    strings(q, tune, 0, low=guide(form, 58, 48, 64), swing=False)
    brass(q, [x + y for x, y in zip(hold(bars(form, 0, 1), 56, 77, 4, 96), stabs(form, [(8, 1.8), (12, 1.8), (16, 1.8), (20, 1.8), (22, 1.8), (24, 3.9), (28, 4)], 56, 77, 4, v=98))], -4, sing=24, swing=False)
    q.add('horns', BAND['horns'], hold(form, 50, 67, 4, 82), -5, room=.45, swing=False)
    q.add('harp', BAND['harp'], arpeggio(bars(form, 1, 7), 44, 86, .25, 64) + run(51, 99, 26.2, 1.8, [3, 7, 10, 0, 5], 78), -9, room=.45, swing=False)
    q.add('bells', BAND['chimes'], line('r:4 | Eb4:4 | r:4 | r:4 | r:4 | r:4 | r:4 | Eb4:2 Bb4:2 |'), -13, room=.5, swing=False)
    q.add('timp', BAND['timp'], roll(2, 2, 46, 40, 104, 9) + [[4, 1, 51, 104], [12, 1, 44, 92], [20, 1, 41, 90], [22, 1, 46, 92]] + roll(24, 4, 44, 40, 106, 9) + roll(28, 3.4, 51, 104, 46, 9), -9, room=.35, swing=False)
    q.add('basses', BAND['basses'], two(form), -6, room=.3, swing=False)
    q.add('cymbals', BAND['kit'], [[4, 3, CRASH, 96], [28, 4, CRASH, 112]] + roll(26, 2, CRASH, 14, 60, 12), -14, room=.3, swing=False)
    return q


def strike_the_set():
    """You did not. Somebody is still at the piano."""
    q = Cue('crisis', 62, slow=(20, .8, 29), tail=4)
    form = chart('Cm6 | Abmaj7 G7#5 | Cm7 Am7b5 | Abmaj7 | Fm9 | Dm7b5 G7b9 | Cm6 |')
    tune = line('G4:.5 Ab4:.5 G4:.5 Eb5:1.5 D5 | C5:1.5 B4:.5 C5:.5 Eb4:1.5 | G4:.5 Ab4:.5 G4:.5 Eb5:1.5 C5 | G4:3 r | Ab4:.5 Bb4:.5 Ab4:.5 G5:1.5 F5 | Ab4 D5 B4:2 | C5:4 |')
    q.add('piano', BAND['piano'], tune + [n for c in hold(form, 48, 62, 3, 48) for n in c] + [[t, n, near(ch.bass, 39, 32, 44), 58] for t, n, ch in form], 0, room=.42, swing=False)
    q.add('clarinet', BAND['clarinet'], line('r:4 | r:4 | r:4 | r:1 C5:.5 D5:.5 Eb5 G5 | r:4 | r:4 | r:1 G5:.5 F5:.5 Eb5 A4 |'), -5, sing=40, scoop=30, room=.4, swing=False)
    q.add('celli', BAND['celli'], guide(bars(form, 3, 7), 55, 43, 60, 56), -10, sing=36, room=.4, swing=False)
    return q


# ================================================================ 1933: before the Code had teeth

def option_day():
    """Two beats to the bar and everybody under contract until Friday."""
    q = Cue('pre_code_1', 196, swing=.58, tail=1.2)
    turn, home = 'F6 | Abdim | Gm7 | C9 | F6 | D7 | G9 | C7 |', 'F6 | Abdim | Gm7 | C9 | F6 F7 | Bb6 Bbm6 | F6 C7 | F6 |'
    form = chart('F6 | Abdim | Gm7 | C7#5 |' + turn + home + 'A7 | A7 | D9 | D9 | G9 | G9 | C7 | C7#5 |' + home + turn + home + home + 'G9 C7 | F6 |')
    first = 'C5:.5 D5:.5 F5:1.5 D5:.5 C5 | r:.5 B4:.5 D5:.5 F5 D5:.5 B4 | Bb4:.5 D5:.5 G5:1.5 F5:.5 D5 | E5 D5:.5 Bb4:1.5 r |'
    A = first + 'C5:.5 D5:.5 F5:1.5 A5:.5 F5 | F#5 A5:.5 C6 A5:.5 F#5 | A5:1.5 G5:.5 F5:.5 D5:.5 B4 | C5 E5:.5 G5 r:1.5 |'
    Z = first + 'C5:.5 F5:.5 A5:.5 C6:.5 Eb6 C6 | D6 Bb5:.5 F5:.5 Db6 Bb5 | C6:.5 A5:.5 F5:.5 D5:.5 E5:.5 G5:.5 Bb5 | A5:.5 F5:1.5 r:2 |'
    B = '''r E5:.5 G5:.5 C#6 A5 | G5:1.5 E5:.5 C#5:2 | r F#5:.5 A5:.5 C6:1.5 A5:.5 | A5:1.5 F#5:.5 D5:2 | r B5:.5 A5:.5 F5 D5 | B4:.5 D5:.5 F5:.5 A5:1.5 G5 |
        G5 E5:.5 G5:.5 Bb5 G5 | Ab5:2 E5 C5 |'''
    a1, a2, b, a3 = line(A, 16), line(Z, 48), line(B, 80), line(Z, 112)
    out = line(Z, 208)
    solo = line('''C6:1.5 A5:.5 C6:.5 D6:.5 C6 | B5:1.5 Ab5:.5 B5:.5 D6:.5 B5 | Bb5:1.5 G5:.5 Bb5:.5 D6:.5 F6 | E6:.5 D6:.5 C6:.5 Bb5:.5 G5 r |
        r:.5 C5:.5 F5:.5 A5:.5 C6:.5 A5:.5 F5 | r:.5 F#5:.5 A5:.5 C6:.5 D6:.5 C6:.5 A5 | G5:.5 B5:.5 D6:.5 F6:.5 A6:.5 F6:.5 D6:.5 B5:.5 | C6:.5 r:.5 E6 C6:.5 Bb5:.5 r |
        F6:.5 F6:.5 r:.5 F6 D6:.5 C6 | F6:.5 F6:.5 r:.5 F6 D6:.5 B5 | F6:.5 F6:.5 r:.5 F6 D6:.5 Bb5 | E6:1.5 D6:.5 C6:.5 Bb5:.5 r |
        A5:.5 C6:.5 F6:.5 A6:.5 Eb6:.5 C6:.5 A5:.5 F5:.5 | D6:.5 Bb5:.5 F5:.5 G5:.5 Db6:.5 Bb5:.5 G5:.5 F5:.5 | C6:.5 Ab5:.5 A5:.5 F5:.5 E5:.5 G5:.5 Bb5:.5 D6:.5 | C6 F5 r:2 |''', 144)
    ride = line('A6:3 F6 | Ab6:3 F6 | G6:2 F6 D6 | E6:2 G6 r | A6 F6 Eb6 C6 | D6 F6 Db6 F6 | C6:.5 D6:.5 F6:.5 A6:.5 G6 E6 | F6:2 r:2 |', 208)
    reeds(q, block(form, shift(a1 + a2 + a3 + out, up=-12)), 0)
    head = line('F5 r:.5 F5:.5 A5:.5 F5:1.5 | F5 r:.5 F5:.5 B5:.5 F5:1.5 | G5 r:.5 G5:.5 Bb5:.5 D6:1.5 | C6:.5 Ab5:.5 E5 r:2 |')
    kicks = stabs(form, [30.5, 31.5, 46, 47, 62.5, 63, 126.5, 127] + [t + k for t in range(144, 206, 8) for k in (1.5, 3, 5.5)] + [240, 241.5, 243, (244, .5)], 62, 81, 4)
    brass(q, [x + y + z for x, y, z in zip(block(form, head), kicks, stabs(form, [220, 220.5, 222.5, 228, 229.5, 236], 62, 81, 4))], -2)
    q.add('trumpet', BAND['trumpet'], b, 0, sing=36, scoop=30, room=.2, short=(.5, .75))
    q.add('sax hum', BAND['tenor'], hold(bars(form, 20, 28), 51, 65, 3, 58), -11, sing=30)
    q.add('clarinet', BAND['clarinet'], run(65, 89, 13.5, 2.4, [0, 2, 4, 7, 8, 10], 90) + solo + ride + line('C6:.5 D6:.5 F6 r A6 | F6:.5 r:3.5 |', 240), -.5, sing=34, scoop=30, room=.2, short=(.5, .9))
    q.add('piano', BAND['upright'], stride(bars(form, 4, 60)), -10, room=.14)
    q.add('banjo', BAND['banjo'], chops(form[:-1], (0, 1, 2, 3), 53, 70, 4, .22), -12, room=.1)
    q.add('bass', BAND['bass'], two(form), -3.5, room=.06)
    q.add('tuba', BAND['tuba'], two(form), -9, room=.12, short=(1, .7))
    q.add('drums', BAND['jazz'], drums(bars(form, 0, 60), 'two') + [[240, .3, SNARE, 88], [241.5, .3, SNARE, 84], [243, .3, SNARE, 92], [244, .3, CRASH, 100], [244, .3, KICK, 96]], -8, room=.12)
    return q


def rent_party():
    """Stage four, after hours. The piano is the studio's; the gin is the drummer's."""
    q = Cue('pre_code_2', 126, swing=.65, slow=(190, .5, 200), tail=2)
    turn, home = 'Dm6 | Bb9 A7 | Dm6 | D9 | Gm6 | Dm6 | E9 | A7#5 |', 'Dm6 | Bb9 A7 | Dm6 | D9 | Gm6 | Dm6 | E9 A7 | Dm6 |'
    form = chart('Dm6 | Bb9 A7 |' + turn + home + 'F6 | C7 | F6 | F7 | Bb6 | Bdim | F6 D7b9 | Gm7 A7 |' + home + turn + home)
    first = '''r:.5 A4:.5 D5:.5 F5:.5 E5 D5 | F5:.5 D5:.5 Bb4 C#5 A4 | r:.5 A4:.5 D5:.5 F5:.5 A5 F5 | F#5 E5:.5 C5:1.5 r |
        r:.5 D5:.5 G5:.5 Bb5:.5 A5 G5 | F5:.5 D5:.5 B4 A4:2 |'''
    A = first + 'G#4:.5 B4:.5 D5:.5 F#5 E5:.5 D5 | C#5 F5 C#5 r |'
    Z = first + 'B4:.5 D5:.5 G#5:.5 F#5:.5 E5:.5 C#5:.5 G4 | D5 r:3 |'
    a1, a2, a3, a4 = line(A, 8), line(Z, 40), line(Z, 104), line(Z, 168)
    middle = line('''C6:.5 A5:.5 F5:.5 A5:.5 C6 D6 | E6:1/3 D6:1/3 C6:1/3 Bb5 G5:.5 E5:.5 C6 | r:.5 F5:.5 A5:.5 C6:.5 F6:.5 D6:.5 C6 | Eb6:1.5 C6:.5 A5:.5 F5:.5 Eb5 |
        D5:.5 F5:.5 G5:.5 Bb5:.5 D6 Bb5 | D6:.5 F6:.5 Ab6:.5 F6:.5 D6:.5 B5:.5 Ab5 | A5:.5 C6:.5 F6 Eb6:.5 C6:.5 A5:.5 F#5:.5 | G5:.5 Bb5:.5 D6 C#6:.5 A5:.5 G5:.5 E5:.5 |''', 72)
    over = line('A5:2 B5:2 | Bb5:2 C#6:2 | D6:3 r | C6:2 A5 F#5 | G5:.5 Bb5:.5 D6 E6:2 | D6:3 r | B5:2 C#6:2 | D6:.5 A5:.5 F5:.5 D5:.5 r:2 |', 104)
    hot = line('''D5:.5 F5:.5 A5:.5 B5:1.5 A5 | Ab5:.5 F5:.5 D5 C#5:.5 E5:.5 G5 | F5:.5 D5:.5 A4:.5 D5:.5 F5 D5 | F#5:.5 A5:.5 C6:.5 E6:1.5 C6 |
        Bb5:.5 D6:.5 E6:.5 D6:.5 Bb5 G5 | A5:.5 F5:.5 D5:.5 F5:.5 A5:2 | G#5:.5 B5:.5 D6:.5 F#6:1.5 D6 | C#6:.5 A5:.5 F5:.5 C#5:.5 A4 r |''', 136)
    q.add('harmon', BAND['harmon'], a1 + a2 + a3 + a4, 0, sing=50, scoop=50, room=.2, short=(.5, .85))
    q.add('clarinet', BAND['clarinet'], block(form, a2, 2)[1] + over + hot + shift(block(form, a4, 3)[2], up=12), -2, sing=40, scoop=40, room=.2, short=(.5, .9))
    left = stride(form[:-1]) + [[196, 3, 38, 84], [196, 3, 50, 74]]
    right = line('D6:.5 F6:.5 D6:.5 B5:.5 A5 F5 | D6:.5 Bb5:.5 F5:.5 D5:.5 C#5:.5 E5:.5 G5 |') + middle + [[t + .02, d, p - 12, 68] for t, d, p in middle if d > .4] + \
        answer(bars(form, 2, 18), a1 + a2, 77, 93, 1) + answer(bars(form, 26, 34), a3, 77, 93, 1, seed=9) + line('A5:.5 D6:.5 F6:.5 A6 B6:1.5 |', 196)
    q.add('left hand', BAND['upright'], left, -6, room=.16)
    q.add('right hand', BAND['upright'], right, -3, room=.16)
    q.add('guitar', BAND['steel'], chops(bars(form, 10, 50), n=3), -13, room=.1)
    q.add('bass', BAND['bass'], two(bars(form, 2, 26)) + walk(bars(form, 26, 49), 8) + two(bars(form, 49, 50)), -4, room=.06)
    q.add('drums', BAND['brush'], drums(bars(form, 2, 50), 'brush', loud=2), -10, room=.12)
    return q


# ================================================================ 1934: everybody dances, nobody touches

def commissary_stomp():
    """A riff, a better riff, and the brass section's opinion of both."""
    q = Cue('code_era_1', 152, swing=.64, tail=1.4)
    turn = 'Ab6 | Ab6 | Ab6 | Ab9 | Db9 | Ddim | Ab6 F7 | Bbm7 Eb7 |'
    home = 'Ab6 | Ab6 | Ab6 | Ab9 | Db9 | Ddim | Bbm7 Eb9 | Ab6 |'
    form = chart('Ab6 | Db9 | Ab6 | Eb7#5 |' + turn + home + 'C7 | C7 | F9 | F9 | Bb9 | Bb9 | Eb9 | Eb7#5 |' + home + turn + home + home + 'Bbm7 Eb9 | Ab6 |')
    riff = 'r:.5 Eb5:.5 F5:.5 Ab5 F5:.5 Ab5:.5 B5:.5 | C6:1.5 Ab5:.5 F5:.5 Eb5:.5 r |'
    first = riff + 'r:.5 Eb5:.5 F5:.5 Ab5 F5:.5 Ab5:.5 B5:.5 | C6:1.5 Ab5:.5 Gb5 r | r:.5 Eb5:.5 F5:.5 Ab5 F5:.5 Ab5:.5 B5:.5 | B5:1.5 Ab5:.5 F5:.5 D5:.5 r |'
    A = first + 'C6:.5 Ab5:.5 Eb5:.5 C5:.5 A4:.5 C5:.5 Eb5:.5 F5:.5 | Ab5 F5:.5 Db5:.5 G5 r |'
    Z = first + 'Db6:.5 Bb5:.5 Ab5:.5 F5:.5 G5:.5 F5:.5 Db5:.5 Bb4:.5 | C5:.5 Ab5:1.5 r:2 |'
    B = '''G5:1.5 E5:.5 G5:.5 Bb5:1.5 | Bb5:.5 G5:.5 E5 r:2 | G5:1.5 Eb5:.5 G5:.5 A5:1.5 | A5:.5 F5:.5 Eb5 r:2 | F5:1.5 D5:.5 F5:.5 Ab5:1.5 |
        C6 Ab5:.5 F5 D5:.5 F5 | G5:.5 Bb5:.5 Db6:1.5 Bb5:.5 G5 | B5:2 G5 r |'''
    a1, a2, b, a3 = line(A, 16), line(Z, 48), line(B, 80), line(Z, 112)
    shout = line('''r:.5 Eb5:.5 r Ab5:.5 Eb5:.5 r | C6:1.5 Ab5:.5 r:2 | r:.5 Eb5:.5 r Ab5:.5 Eb5:.5 r | C6:1.5 Ab5:.5 Bb5 r | r:.5 Ab5:.5 r B5:.5 Ab5:.5 r | B5:1.5 Ab5:.5 F5 r |
        Bb5:.5 Db6 Bb5:.5 G5 Bb5 | C6:.5 Ab5 r:2.5 |''', 208)
    solo = line('''r C5:.5 C5:.5 r:.5 C5 Ab4:.5 | F4 Ab4:.5 F4:.5 Eb4:2 | r C5:.5 C5:.5 r:.5 C5 Eb5:.5 | Db5:.5 C5:.5 Bb4:.5 Ab4:.5 Gb4:2 |
        F4:.5 Ab4:.5 B4:.5 Db5:.5 Eb5 Db5 | D5:1.5 B4:.5 Ab4:.5 F4:.5 D4 | Eb4:.5 Ab4:.5 C5:.5 Eb5 C5:.5 A4:.5 F4:.5 | Ab4:.5 F4:.5 Db4:.5 F4:.5 G4 r |
        r:.5 Eb5:.5 Eb5:.5 C5:.5 Ab4 C5 | B4:.5 C5:1.5 r:2 | r:.5 Eb5:.5 Eb5:.5 C5:.5 Ab4 F4 | Gb4:.5 Ab4:.5 C5:.5 Eb5:1.5 C5 |
        B4:.5 Ab4:.5 F4:.5 Eb4:.5 Db4 F4 | Ab4:.5 B4:.5 D5:.5 F5:1.5 D5 | Db5:.5 Bb4:.5 F4:.5 Ab4:.5 G4:.5 Bb4:.5 Db5:.5 F5:.5 | Eb5:.5 C5:.5 Ab4 r:2 |''', 144)
    reeds(q, block(form, shift(a1 + a2 + a3 + line(Z, 208), up=-12)), 0)
    calls = [t + k for t in (16, 24, 48, 56, 112, 120) for k in (7, 7.5)] + [46, 47, 78.5, 126.5, 134.5]
    back = [t + k for t in range(144, 208, 8) for k in (3.5, 4.5, 6)]
    brass(q, [w + x + y + z for w, x, y, z in zip(block(form, b), stabs(form, calls + back, 60, 80, 4), block(form, shout), stabs(form, [240.5, 242, 243.5, (244, .5)], 63, 84, 4, v=118))], -.5)
    q.add('tenor', BAND['tenor'], solo, .5, sing=40, scoop=44, room=.18, short=(.5, .92))
    q.add('sax hum', BAND['alto'], hold(bars(form, 20, 28), 53, 67, 3, 58), -11, sing=30)
    q.add('piano', BAND['piano'], line('r:4 | r:2 Eb6:.5 F6:.5 r | r:.5 Ab5:.5 B5:.5 C6 Ab5:.5 r | r:4 |') + comp(bars(form, 4, 60), 12, busy=.7), -10, room=.14)
    q.add('guitar', BAND['guitar'], chops(form[:-1]), -11.5, room=.08)
    q.add('bass', BAND['bass'], walk(form[:-1], 6) + [[244, .6, 32, 100]], -3, room=.05)
    q.add('drums', BAND['jazz'], drums(bars(form, 0, 4), 'hat') + drums(bars(form, 4, 36), 'hat', 5) + drums(bars(form, 36, 60), 'ride', 6) + roll(238.5, 1.5, SNARE, 40, 100, 6) +
          [[t, .3, p, 100] for t in (240.5, 242, 243.5, 244) for p in (SNARE, KICK)] + [[244, .4, CRASH, 104]], -7.5, room=.12)
    return q


def fade_in():
    """For the hour after the rushes. The trombone player is thinking of somebody."""
    q = Cue('code_era_2', 82, swing=.58, slow=(132, .6, 143), tail=3)
    first = 'Gmaj7 | Bm7b5 E7b9 | Am7 | Am7 D7b9 | Bm7 Bbdim | Am7 D13 |'
    form = chart('Cmaj7 Cm6 | Bm7 E7b9 | Am7 D13 |' + first + 'G6 E7b9 | Am7 D7 |' + first + 'G6 | G6 |' + 'Cm7 | F7 | Bbmaj7 | Bbmaj7 | Bm7b5 | E7b9 | Am7 | D7b9 |' + first + 'G6 Cm6 | G69 |')
    A = 'D4 B4:2 A4 | A4:1.5 F4:.5 G#4 B4 | C5:3 B4:.5 A4:.5 | G4 E4 F#4 Eb4 | F#4:1.5 D4:.5 E4 G4 | E4 C5 B4:2 |'
    a1, a2 = line(A + 'D5 B4 G#4 F4 | E4 C5 A4 F#4 |', 12), line(A + 'G4:3 r | r:4 |', 44)
    b = line('''Eb5:1.5 D5:.5 Eb5 G5 | A5:2 G5:.5 F5:.5 Eb5 | D5:3 F5 | A5:3 r | A5:1.5 F5:.5 D5 B4 | G#5:1.5 F5:.5 D5 E5 | E5 C5:.5 E5:.5 G5:2 | F#5 Eb5 C5 A4 |''', 76)
    a3 = line(A + 'G4:2 A4 Eb4 | G4:4 |', 108)
    q.add('trombone', BAND['trombone'], a1 + a3, 0, sing=54, scoop=40, room=.3)
    strings(q, line('E5:2 Eb5:2 | D5:2 G#5:2 | G5:2 B5:2 |') + shift(a2, up=12) + guide(bars(form, 27, 35), 83, 74, 88, 66), -2, low=guide(bars(form, 0, 3), 60, 50, 64) + guide(bars(form, 11, 35), 59, 50, 64))
    trio = block(bars(form, 19, 27), b, 3)
    for i, chair in enumerate(trio):
        q.add(f'clarinet {i}', BAND['clarinet'], chair, -1 - 2.5 * (i > 0), sing=40, scoop=24, room=.26, lag=.005 * i)
    q.add('sax hum', BAND['tenor'], hold(bars(form, 3, 19), 50, 64, 3, 56) + hold(bars(form, 27, 34), 50, 64, 3, 56), -8, sing=34, room=.2)
    q.add('celesta', BAND['celesta'], answer(bars(form, 3, 11), a1, 79, 96, 1.4) + line('r:4 | r:.5 D6:.5 G6:.5 B6:.5 A6 D6 |', 68) + answer(bars(form, 27, 34), a3, 79, 96, 1.4, seed=4) + line('r:1 B5:.5 D6:.5 E6:.5 A6:1.5 |', 136), -10, room=.42)
    q.add('harp', BAND['harp'], arpeggio(bars(form, 0, 3), 43, 84, .5) + arpeggio(bars(form, 11, 17), 43, 79, .5, 52) + run(50, 90, 106.4, 1.5, [2, 3, 6, 9, 0], 60) + run(43, 91, 136, 2.4, [7, 9, 11, 2, 4], 58), -10, swing=False, room=.45)
    q.add('piano', BAND['piano'], comp(bars(form, 3, 34), 21, busy=.6, loud=56), -11, room=.2)
    q.add('guitar', BAND['guitar'], chops(bars(form, 3, 34), loud=60), -12.5, room=.1)
    q.add('bass', BAND['bass'], two(form), -4.5, room=.08)
    q.add('drums', BAND['brush'], drums(bars(form, 3, 34), 'brush', loud=-8), -10.5, room=.14)
    return q


# ================================================================ 1941: for the duration

def write_stage_nine():
    """Everyone from Stage Nine is overseas. This is for them."""
    q = Cue('war_era_1', 80, swing=.6, slow=(134, .6, 143), tail=3)
    first = 'Fmaj7 | Gm7 C9 | Am7 Abdim | Gm7 C7b9 | Fmaj7 F7 | Bbmaj7 Bbm6 |'
    form = chart('Dm7 G9 | Gm7 C13 | F6 C7#5 |' + first + 'Am7 D7b9 | Gm7 C7#5 |' + first + 'Am7 D9 Gm7 C9 | F6 |' + 'Cm7 F9 | Bbmaj7 | Cm7 F7b9 | Bbmaj7 | Dm7 G9 | Cmaj7 | Gm7 | C7#5 |' + first + 'Am7 D9 Gm7 C9 | F69 |')
    A = 'A4 C5 F5:1.5 E5:.5 | D5:2 Bb4 D5 | C5 E5 D5 B4 | Bb4:1.5 A4:.5 Bb4 Db5 | C5 F5 A5:1.5 G5:.5 | F5:2 Db5 F5 |'
    a1, a2 = line(A + 'E5 C5 Eb5 C5 | D5 Bb4 Ab4:2 |', 12), line(A + 'E5 F#5 F5 D5 | C5:3 r |', 44)
    b = line('G5:1.5 Eb5:.5 A5:2 | F5 D5 F5:2 | Eb5:1.5 C5:.5 Gb5:2 | D5:3 r | A5:1.5 F5:.5 B5:2 | G5 E5 B4:2 | D5 Bb4 D5 G5 | E5:2 Ab5:2 |', 76)
    a3 = line(A + 'E5 F#5 F5 E5 | F5:4 |', 108)
    lead = line('F5 E5 D5 B4 | D5:1.5 C5:.5 A4 Bb4 | A4:2 Ab4:2 |') + a1 + a2 + a3
    lines = block(form, lead, 4, double=True)
    for i, (name, notes) in enumerate(zip(['clarinet', 'alto', 'alto', 'tenor', 'tenor'], lines)):
        q.add(f'reed {i}', BAND[name], notes, [0, -4.5, -5, -5, -2.5][i], sing=[54, 44, 44, 44, 50][i], scoop=22, room=.26, lag=.004 * i)
    q.add('trumpet', BAND['harmon'], b, -.5, sing=44, scoop=30, room=.3)
    strings(q, guide(bars(form, 11, 19), 81, 74, 88, 62) + guide(bars(form, 19, 27), 79, 72, 86, 66) + guide(bars(form, 27, 35), 84, 76, 91, 68), -6, low=guide(bars(form, 11, 35), 57, 48, 62, 62))
    wah = [t + k for t in range(12, 72, 8) for k in (6.5, 7.5)] + [t + k for t in range(108, 132, 8) for k in (6.5, 7.5)]
    brass(q, stabs(form, [(t, .42) for t in wah], 60, 77, 4, v=74), -9, 'harmon')
    q.add('horn pad', BAND['trombone'], hold(bars(form, 19, 27), 48, 62, 3, 54), -10, sing=26, room=.3)
    q.add('piano', BAND['piano'], comp(bars(form, 3, 34), 17, busy=.5, loud=54) + line('r:1 A5:.5 C6:.5 D6:.5 G6:1.5 |', 136), -12, room=.2)
    q.add('guitar', BAND['guitar'], chops(bars(form, 3, 34), loud=62), -13.5, room=.1)
    q.add('bass', BAND['bass'], two(form), -4.5, room=.08)
    q.add('drums', BAND['brush'], drums(bars(form, 3, 34), 'brush', loud=-8), -12, room=.14)
    return q


def swing_shift():
    """Midnight to eight, eight to the bar."""
    q = Cue('war_era_2', 166, swing=.66, tail=1.4)
    blues = 'C6 | F9 | C6 | C7 | F9 | F9 | C6 | A7 | Dm7 | G7 | C6 A7 | Dm7 G7 |'
    form = chart('C6 | C6 | C6 | G7 |' + blues * 4 + 'Dm7 G7 | C6 |')
    riff = '''E5:.5 G5:.5 r:.5 E5:.5 G5:.5 A5:.5 r | Eb5:.5 G5:.5 r:.5 Eb5:.5 G5:.5 A5:.5 r | E5:.5 G5:.5 A5:.5 C6 A5:.5 G5:.5 E5:.5 | G5:.5 E5:.5 C5:.5 Bb4:1.5 r |
        Eb5:.5 G5:.5 r:.5 Eb5:.5 G5:.5 A5:.5 r | C6 A5:.5 G5:.5 Eb5:.5 C5:.5 r | E5:.5 G5:.5 r:.5 E5:.5 G5:.5 A5:.5 r | G5 E5:.5 C#5:.5 A4 r |
        F5:.5 A5:.5 C6:.5 A5 F5:.5 D5 | F5:.5 D5:.5 B4:.5 G4:.5 A4:.5 B4:.5 D5:.5 F5:.5 | E5 r:.5 G5:.5 E5:.5 C#5:1.5 | D5:.5 F5:.5 r:.5 G5:.5 r:2 |'''
    one, two_, four = line(riff, 16), line(riff, 64), line(riff, 160)
    trio = block(form, one, 3)
    for i, chair in enumerate(trio):
        q.add(f'sister {i}', BAND['clarinet'], chair, -.5 - 2 * (i > 0), sing=34, scoop=30, room=.18, short=(.5, .75), lag=.004 * i)
    reeds(q, block(form, shift(two_ + four, up=-12)), 0)
    hits = [t + k for t in range(64, 112, 8) for k in (3, 7)] + [t + k for t in range(112, 160, 8) for k in (2.5, 4.5)]
    shout = line('''C6 r:.5 C6 A5:.5 r | C6 r:.5 C6 A5:.5 r | C6 r:.5 C6 D6:.5 r | D6:.5 C6:.5 Bb5:2 r | C6 r:.5 C6 A5:.5 r | D6 C6:.5 A5:1.5 r | C6 r:.5 C6 A5:.5 r | C#6 A5:.5 G5:1.5 r |
        A5 r:.5 A5 C6:.5 r | B5 r:.5 B5 D6:.5 r | C6:.5 A5:.5 r C#6:2 | D6:.5 C6:.5 r:.5 B5:.5 r:2 |''', 160)
    brass(q, [w + x + y for w, x, y in zip(stabs(form, hits, 60, 79, 4), block(form, shout), stabs(form, [208.5, 210, 211.5, (212, .5)], 64, 84, 4, v=118))], -1)
    q.add('tenor', BAND['tenor'], line('''C5:.5 C5:.5 r:.5 C5:.5 r:.5 C5:.5 A4:.5 C5:.5 | Eb5:1.5 C5:.5 A4:.5 F4:.5 r | C5:.5 C5:.5 r:.5 C5:.5 r:.5 Eb5:.5 E5:.5 C5:.5 | G4:.5 Bb4:.5 C5:.5 E5:.5 D5:.5 C5:.5 Bb4:.5 G4:.5 |
        A4 C5:.5 Eb5:1.5 r | A4 C5:.5 F5:1.5 Eb5:.5 C5:.5 | G4:.5 A4:.5 C5:.5 E5:.5 G4:.5 A4:.5 C5:.5 E5:.5 | C#5 A4:.5 G4:.5 E4:.5 C#4:.5 r |
        D4:.5 F4:.5 A4:.5 C5:.5 F5 D5 | B4:.5 D5:.5 F5:.5 D5:.5 B4:.5 Ab4:.5 G4 | E4:.5 G4:.5 C5:.5 E5:.5 C#5:.5 A4:.5 G4:.5 E4:.5 | F4:.5 A4:.5 r:.5 B4:.5 r:2 |''', 112), .5, sing=40, scoop=50, room=.18, short=(.5, .9))
    q.add('left hand', BAND['piano'], boogie(form[:-1]) + [[212, .5, 36, 100]], -5.5, room=.1)
    q.add('right hand', BAND['piano'], line('r:4 | r:2 Eb6:1/3 E6:1/3 G6:1/3 C6 | Eb6:.5 E6:.5 G6:.5 E6:.5 C6 A5 | B5:.5 D6:.5 F6 r:2 |') + comp(bars(form, 4, 52), 25, 60, 77, busy=.6), -9, room=.12)
    q.add('guitar', BAND['guitar'], chops(form[:-1]), -12, room=.08)
    q.add('bass', BAND['bass'], walk(form[:-1], 10) + [[212, .6, 36, 100]], -4, room=.05)
    q.add('drums', BAND['jazz'], drums(bars(form, 0, 4), 'hat') + drums(bars(form, 4, 52), 'shuffle', 7, 12) + [[t, .3, p, 102] for t in (208.5, 210, 211.5, 212) for p in (SNARE, KICK)] +
          [[212, .4, CRASH, 104]], -7.5, room=.12)
    return q


# ================================================================ 1946: the lights are lower

def morals_clause():
    """She came in at a quarter to three and asked for her negative back."""
    q = Cue('post_war_1', 66, swing=.62, slow=(96, .5, 103), tail=4)
    first = 'Cm9 | Am7b5 D7b9 | Abmaj7 | G7#5 | Cm7 | F9 | Dm7b5 G7b9 |'
    form = chart('Cm9 | Cm6 |' + first + 'Cm6 |' + 'Fm9 | Bb13 | Ebmaj7 | Abmaj7 | Dm7b5 | G7b9 | Cm9 | G7#5 |' + first + 'Cmmaj7 |')
    A = 'r G4:.5 Bb4:.5 D5:2 | C5:.5 Eb5:.5 A4 C5:.5 F#4:1.5 | G4:3 r | r:.5 B4:.5 F5 Eb5 B4 | r G4:.5 Bb4:.5 Eb5:1.5 D5:.5 | C5 A4:.5 C5:.5 G5:2 | F5 D5:.5 Ab4:.5 B4 Ab4 |'
    a1, a2 = line(A + 'A4:3 r |', 8), line(A + 'B4:4 |', 72)
    b = line('r:.5 C5:.5 Eb5:.5 G5:.5 Ab5:2 | G5:1.5 F5:.5 D5:2 | r:.5 Bb4:.5 D5:.5 F5:.5 G5:2 | Eb5:1.5 C5:.5 G4:2 | r:.5 Ab4:.5 C5:.5 D5:.5 F5:2 | Ab5 F5 D5 B4 | Eb5:2 D5 Bb4 | B4 Eb5 F5:2 |', 40)
    q.add('tenor', BAND['tenor'], a1 + a2, 0, sing=58, scoop=60, room=.36, lag=.03)
    q.add('harmon', BAND['harmon'], b + line('r:4 | r:2.5 F#5:.5 A5 | r:4 | r:4 | r:4 | r:4 | r:4 | r:2 G5:2 |', 72), -1, sing=50, scoop=40, room=.4, lag=.02)
    q.add('vibes', BAND['vibes'], line('G5:.5 Bb5:.5 D6:.5 Eb6:2.5 | A5:.5 C6:.5 D6:.5 G6:2.5 |') + answer(bars(form, 2, 10), a1, 72, 91, 1, v=62) + answer(bars(form, 10, 18), b, 74, 91, .5, v=56) + answer(bars(form, 18, 25), a2, 72, 91, 1, v=60, seed=8) +
          line('Eb5:.5 G5:.5 B5:.5 D6:2.5 |', 100), -5, room=.45, loose=.012)
    q.add('piano', BAND['piano'], comp(bars(form, 2, 25), 27, 52, 70, busy=.7, loud=50) + [[0, 4, 36, 60], [4, 4, 36, 54], [100, 4, 36, 62], [100, 4, 48, 54]], -7.5, room=.3)
    q.add('fog', BAND['violas'], hold(bars(form, 10, 26), 50, 69, 3, 50), -10.5, sing=30, room=.5)
    q.add('celli', BAND['celli'], guide(bars(form, 10, 26), 51, 43, 58, 54), -9, sing=36, room=.5)
    q.add('bass', BAND['bass'], two(form), -4, room=.12)
    q.add('drums', BAND['brush'], drums(bars(form, 1, 25), 'brush', loud=-10, fills=0), -9.5, room=.22)
    return q


def net_profits():
    """Five men in a room too small for four. Nobody has seen any net."""
    q = Cue('post_war_2', 178, swing=.6, tail=1.6)
    turn, home = 'Fm7 | Bbm7 Eb9 | Abmaj7 | Dbmaj7 | Gm7b5 | C7b9 | Fm6 | C7#5 |', 'Fm7 | Bbm7 Eb9 | Abmaj7 | Dbmaj7 | Gm7b5 | C7b9 | Fm6 | Fm6 |'
    middle = 'Bbm7 | Eb9 | Abmaj7 | Abmaj7 | Abm7 | Db9 | Gbmaj7 | C7b9 |'
    form = chart(turn + home + middle + home + turn + home + middle + home + 'Gm7b5 C7#5 | Fm6 |')
    first = '''r:.5 C5:.5 F5:.5 G5:.5 Ab5:.5 G5:.5 F5:.5 Eb5:.5 | Db5 F5:.5 Ab5:.5 G5:.5 F5:.5 Db5:.5 Bb4:.5 | C5:1.5 Eb5 r:1.5 | r:.5 F5:.5 Ab5:.5 C6:.5 Bb5:.5 Ab5:.5 F5:.5 Db5:.5 |
        Bb4 Db5:.5 F5:.5 G5 F5:.5 Db5:.5 | E5 G5:.5 Bb5:.5 Db6:.5 Bb5:.5 G5:.5 E5:.5 |'''
    A, Z = first + 'F5 D5:.5 C5:.5 Ab4 r | r:2 Ab5 E5 |', first + 'F5:.5 Ab5:.5 r:.5 D5 C5:.5 r | r:4 |'
    B = 'Db5:.5 F5:.5 Ab5:1.5 F5:.5 Db5 | G5 F5:.5 Db5:.5 Bb4:2 | C5:.5 Eb5:.5 G5:1.5 Eb5:.5 C5 | Eb5 C5 r:2 | B4:.5 Eb5:.5 Gb5:1.5 Eb5:.5 B4 | F5 Eb5:.5 B4:.5 Ab4:2 | Bb4:.5 Db5:.5 F5:1.5 Db5:.5 Bb4 | E5 Db5:.5 Bb4:.5 G4 r |'
    head = line(A) + line(Z, 32) + line(B, 64) + line(Z, 96)
    out = line(B, 192) + line(Z, 224)
    solo = line('''r:.5 C6:.5 Ab5:.5 C6:.5 Eb6:.5 C6:.5 Ab5:.5 F5:.5 | Bb5:.5 Db6:.5 F6:.5 Ab6:.5 G6:.5 F6:.5 Db6:.5 Bb5:.5 | C6:.5 B5:.5 C6:.5 Eb6:.5 G6 r | r:.5 F6:.5 Eb6:.5 C6:.5 Ab5:.5 F5:.5 Ab5:.5 C6:.5 |
        Db6 Bb5:.5 G5:.5 F5:.5 G5:.5 Bb5:.5 Db6:.5 | E6:.5 Db6:.5 Bb5:.5 G5:.5 E5:.5 G5:.5 Bb5:.5 Db6:.5 | C6:1.5 D6:.5 C6:.5 Ab5:.5 F5 | r E5:.5 Ab5:.5 C6 Bb5 |''', 128)
    last = line('''Ab4:.5 C5:.5 Eb5:.5 C5:.5 Ab4:.5 F4:.5 Ab4:.5 C5:.5 | Db5:.5 F5:.5 Ab5:.5 F5:.5 G5:.5 Eb5:.5 Db5:.5 Bb4:.5 | C5 Eb5:.5 G5:1.5 r | r:.5 Ab5:.5 F5:.5 C5:.5 Db5:.5 F5:.5 Ab5:.5 C6:.5 |
        Bb5:.5 G5:.5 F5:.5 Db5:.5 Bb4 Db5 | E5:.5 G5:.5 Bb5:.5 G5:.5 E5:.5 Db5:.5 C5:.5 Bb4:.5 | Ab4:.5 B4:.5 C5:.5 D5:.5 F5 D5 | C5:.5 Ab4:.5 F4 r:2 |''', 160)
    both = head + out
    locked = block(form, both, 4, double=True)  # the piano plays the tune with all ten fingers
    q.add('locked hands', BAND['piano'], [n + [76 if i in (0, 4) else 58] for i, c in enumerate(locked) for n in c], -3, room=.16)
    q.add('vibes', BAND['vibes'], both + solo, -2, room=.26, loose=.008)
    q.add('guitar', BAND['guitar'], shift(both, up=-12) + last, -4, room=.16, loose=.008)
    q.add('piano', BAND['piano'], comp(bars(form, 32, 48), 35, busy=.8) + line('r:.5 Db6:.5 C6:.5 Ab5:.5 r E5 | D6:.5 r:3.5 |', 256), -9, room=.16)
    q.add('bass', BAND['bass'], walk(form[:-1], 12) + [[260, .7, 29, 96]], -3.5, room=.08)
    q.add('drums', BAND['brush'], drums(form[:-1], 'brush', 13, loud=0) + [[260, .3, KICK, 80], [260, .3, SNARE, 84]], -9, room=.14)
    return q


# ================================================================ when the bank calls

def line_two():
    """The bank is on line two. It has been on line two since Tuesday."""
    q = Cue('tension', 104, tail=1.5)
    form = chart('Cm | Cm | Abmaj7 | G7 | Cm | Cdim | Dm7b5 | G7b9 |' + 'Fm | Cm | Dm7b5 | G7b9 | Cm | Gbdim | Dm7b5 G7 | Cm |' + 'Cm | Cm | Abmaj7 | G7 | Fm6 | Abm6 | G7b9 | Cm |')
    tick = []
    for t, n, ch in form:
        low, third, fifth = near(ch.bass, 40, 36, 47), near(ch.pcs[1], 51, 46, 58), near(ch.pcs[2], 55, 50, 62)
        tick += [[t + i * .5, .3, p, v] for i, (p, v) in enumerate([(low, 92), (fifth, 60), (third, 66), (fifth, 60), (low + 12, 74), (fifth, 58), (third, 66), (third + 1 if third + 1 != fifth else third - 1, 70)][:int(n * 2)])]
    q.add('pizz', BAND['pizz'], tick, -2, room=.3, swing=False)
    q.add('bassoon', BAND['bassoon'], line('''r:4 | r:2 G3:.5 Ab3:.5 G3:.5 F#3:.5 | G3 Eb3 C3:2 | r:2 B2:.5 D3:.5 F3 | Eb3:.5 D3:.5 C3 r:2 | r Gb3:.5 A3:.5 C4 Eb3 | F3:1.5 D3:.5 Ab3 F3 | B2:2 r:2 |
        Ab3:.5 G3:.5 F3 C4 Ab3 | G3:1.5 Eb3:.5 C3:2 | r:.5 F3:.5 Ab3:.5 C4:.5 D4 C4 | B3:1.5 Ab3:.5 F3:2 | Eb3:.5 F3:.5 G3 C4 G3 | A3 Gb3 Eb3 C3 | D3 F3 B2 G3 | C3:3 r |'''), 0, sing=30, scoop=16, room=.28, swing=False)
    q.add('english', BAND['english'], line('r:4 | r:1 G4:.5 Ab4:.5 G4 Eb4 | C5:1.5 Bb4:.5 Ab4 G4 | F4 D4 B3:2 | C4:.5 D4:.5 F4 Ab4 D5 | B4 Ab4 F4 Eb4 | D4:.5 F4:.5 Ab4 B4 F4 | Eb4:3 r |', 64), -1, sing=40, scoop=20, room=.34, swing=False)
    q.add('trem', BAND['trem'], hold(bars(form, 4, 8), 60, 74, 3, 44) + hold(bars(form, 11, 15), 60, 76, 3, 52) + hold(bars(form, 19, 23), 62, 79, 3, 60), -11, room=.4, swing=False)
    q.add('celesta', BAND['celesta'], line('r:4 | r:4 | r:4 | r:2 F6:.5 D6:.5 B5 | r:4 | r:2 A5:.5 C6:.5 Eb6 | r:4 | r:1 Ab6 F6 D6 |') + line('r:2 G6:.5 Eb6:.5 C6 | r:4 | r:4 | r:2 F6:.5 D6:.5 B5 | r:4 | r:4 | r:4 | r:1 G5:.5 C6:.5 Eb6:2 |', 64), -9, room=.45, swing=False)
    q.add('blocks', BAND['blocks'], [[t, .2, 76 if t % 2 else 71, 70 if t % 4 else 84] for t in range(0, 95)], -14, room=.2, swing=False)
    q.add('basses', BAND['basses'], [[t, min(n, 1.4), near(ch.bass, 33, 28, 40), 74] for t, n, ch in form], -8, room=.3, swing=False)
    q.add('horns', BAND['horns'], stabs(form, [(14, 1.6), (30, 1.6), (46, 1.6), (62, .4), (78, 1.6), (88, 3.6)], 48, 64, 4, v=70), -9, room=.4, swing=False)
    return q


# ================================================================ coming attractions
# Every trailer is cut to one grid, 84 to the minute, and every bed is laid out
# the same way so the projectionist can leave out a section the picture has no use for.

TRAILER = dict(emblem=(0, 4), line=(4, 4), answer=(8, 4), star=(12, 4), card=(16, 8), hit=(24, 4), title=(28, 6), end=(34, 4))


def bed(name):
    return Cue(name, 84, tail=2.6)


def crash_cuts(q, form, low=36, level=-6, bright=True):
    """Four cuts and a title: every one of them lands on somebody's drum."""
    q.add('cuts', BAND['timp'], [[t, .8, p, 112] for t, p in zip((24, 25, 26, 27), (low + 7, low + 8, low + 10, low + 11))] + [[28, 1.5, low + 12, 120]] + roll(23, 1, low + 7, 30, 96, 12) +
          roll(36.6, 1, low + 12, 70, 100, 12) + [[34, 1, low + 12, 112]], level, room=.4, swing=False)
    q.add('plates', BAND['kit'], [[t, 1, CRASH, v] for t, v in ((0, 88), (24, 84), (25, 74), (26, 84), (27, 90), (28, 116), (34, 108))] + [[t, .8, 35, 110] for t in (0, 24, 25, 26, 27, 28, 34)], level - 3, room=.35, swing=False)


def bed_heart():
    """Romance, drama, lives of great men."""
    q = bed('trailer_heart')
    form = chart('Ebmaj7 Abmaj7 | Eb6 Cm7 | Fm9 Bb7b9 | Gm7 C9 | Fm7 Bb13 | Ebmaj7 C7b9 | Fm7 Abm6 Bb13 Bdim | Ebmaj7 Abmaj7 | Abm6 Bb13 | Eb69 |')
    form = [c for c in form if c[0] < 32] + [(32, 2, Chord('Abm6')), (34, 4, Chord('Eb69'))]
    tune = line('''r:1 Bb4 Eb5 G5 | G5:1.5 F5:.5 Eb5 D5 | C5 Ab5:1.5 G5:.5 B4 | D5 F5:.5 G5:.5 A5 Bb5 | r:4 | r:4 | C5 F5 D5 Ab5 |''')
    grand = line('Bb5:1.5 G5:.5 Eb5 F5 |', 28) + [[32, 1, 80], [33, 1, 83], [34, 4, 82]]
    strings(q, tune + grand, 0, low=guide(form, 58, 50, 65), swing=False)
    q.add('solo', BAND['violin'], line('Ab4:.5 C5:.5 Eb5 G5:.5 F5:.5 D5 | F5:.5 Eb5:.5 Bb4 D5:.5 E5:.5 Db5 |', 16), -1, sing=62, scoop=20, room=.5, swing=False)
    brass(q, [x + y for x, y in zip(block(form, line('Bb4 Eb5 G5 C6 |')), stabs(form, [(24, .9), (25, .9), (26, .9), (27, .9), (28, 1.8), (30, 1.8), (32, 1.8), (34, 3.8)], 58, 77, 4, v=108))], -2, sing=20, swing=False)
    q.add('horns', BAND['horns'], hold(form, 51, 67, 4, 80), -6, room=.5, swing=False)
    q.add('harp', BAND['harp'], run(39, 87, 2.6, 1.4, [3, 7, 10, 0], 78) + arpeggio(bars(form, 1, 6), 44, 86, .25, 62) + arpeggio(bars(form, 7, 8), 44, 88, .25, 76) + run(39, 99, 33, 1, [3, 7, 10, 0, 5], 86), -8, room=.5, swing=False)
    q.add('basses', BAND['basses'], two(form), -6, room=.3, swing=False)
    crash_cuts(q, form, 39)
    return q


def bed_laughs():
    """Comedies and musicals. The xylophone has been drinking."""
    q = bed('trailer_laughs')
    form = [(t, .999 if n < 2 else n, c) for t, n, c in chart('F6 D7 G9 C7 | F6 Abdim | Gm7 C7 | Bbmaj7 Bbm6 | F6 D7 | G9 C7#5 | F6 F#dim Gm7 Abdim | F6 D7 | G9 C7 | F6 |')]
    form = [c for c in form if c[0] < 32] + [(32, 1, Chord('G9')), (33, 1, Chord('C7')), (34, 4, Chord('F6'))]
    hop = line('''C6:.25 D6:.25 F6:.5 r:.25 D6:.25 C6:.5 B5:.25 D6:.25 F6:.5 D6:.25 B5:.75 | Bb5:.25 D6:.25 G6:.5 r:.25 F6:.25 D6:.5 E6:.5 D6:.25 Bb5:.25 C6 |''', 4)
    reeds(q, block(form, shift(line('C6:.5 F6:.5 A6:.5 C7:.5 D7 C7 |', 0) + hop + line('C6:.5 D6:.25 F6:.75 C6:.5 F#6:.5 C6:.5 A5 |', 28) + [[32, .5, 81], [32.5, .5, 83], [33, .5, 84], [33.5, .5, 88], [34, .5, 89], [35, .4, 89]], up=-12)), 0, 'clarinet', swing=False)
    q.add('xylo', BAND['xylo'], hop + run(65, 101, 23.2, .8, [5, 7, 9, 10, 0, 2, 4], 90) + line('F6:.25 C6:.25 D6:.25 F6:.25 r:3 |', 24) + line('A6:.25 F6:.25 C6:.25 D6:.25 F6:.5 r:.5 F#6:.25 D6:.25 C6:.25 A5:.25 C6:.5 r:.5 |', 28) + run(65, 101, 33.2, .8, [5, 7, 9, 0, 2], 96), -5, room=.2, swing=False)
    q.add('sweet', BAND['alto'], line('F5:1.5 D5:.5 Db5 F5 |', 12), 0, sing=60, scoop=60, room=.3, swing=False)
    q.add('bassoon', BAND['bassoon'], line('F3:.5 A3:.25 C4:.25 A3:.5 F3:.5 F#3:.5 A3:.25 C4:.25 D4 | G3:.5 B3:.25 D4:.25 B3:.5 G3:.5 C4:.5 E4:.5 Ab3 |', 16), 0, sing=16, room=.25, swing=False)
    q.add('tiptoe', BAND['pizz'], [[t + k, .3, p, 84] for t, n, stack in voicings(bars(form, 4, 6), 57, 74, 3) for k in (.5, 1.5) for p in stack] + [[t, .3, p, 92] for t, p in zip(range(16, 24), (41, 45, 42, 45, 43, 47, 48, 44))], -4, room=.25, swing=False)
    kicks = [(0, .3), (.75, .25), (1.5, .4), (2.5, .3), (3, .9), (7.5, .2), (7.75, .2), (11, .25), (11.5, .4), (24, .3), (25, .3), (26, .3), (27, .3), (28, .5), (28.75, .25), (29.5, .4), (30, .5), (30.75, .25), (31.5, .4), (32, .4), (33, .4), (34, .4), (35, .5)]
    brass(q, stabs(form, kicks, 62, 81, 4, v=108), -2, swing=False)
    pump = lambda a, b: [[t, .4, p, v] for t0, n, ch in form if a <= t0 < b for k in range(int(round(n))) for t, p, v in ((t0 + k, near(ch.bass if k % 2 == 0 else ch.pcs[2], 38, 31, 45), 98), )]
    q.add('bass', BAND['bass'], pump(0, 34) + [[34, .5, 41, 100], [35, .6, 29, 104]], -4, room=.06, swing=False)
    chinks = [[t0 + k + .5, .25, p, 80] for (t0, n, ch), (_, _, stack) in zip(form, voicings(form, 53, 69, 4)) if t0 < 34 for k in range(int(round(n))) for p in stack]
    q.add('banjo', BAND['banjo'], chinks, -9, room=.1, swing=False)
    q.add('piano', BAND['upright'], chinks, -10, room=.14, swing=False)
    q.add('blocks', BAND['blocks'], [[t, .2, p, 96] for t, p in ((7, 76), (7.25, 74), (7.5, 71), (11.75, 76), (16.5, 71), (18.5, 74), (20.5, 71), (22.5, 74), (23, 76))], -9, room=.2, swing=False)
    beat = []
    for t in range(0, 34):
        if not 12 <= t < 24:
            beat += [[t, .2, KICK, 90], [t + .5, .2, SNARE, 78], [t + .25, .2, SNARE, 36], [t + .75, .2, SNARE, 44]]
    q.add('drums', BAND['jazz'], beat + [[t, .5, CRASH, 100] for t in (0, 24, 25, 26, 27, 28, 34)] + [[34, .2, KICK, 100], [35, .3, KICK, 104], [35, .3, SPLASH, 100]] + roll(23.4, .6, SNARE, 50, 100), -7, room=.14, swing=False)
    return q


def bed_saddle():
    """Westerns and anything with a boat."""
    q = bed('trailer_saddle')
    form = chart('D C | D | C G | Bm7 Em7 | Em7 A7 | D A7 | D Eb E7 A7 | D C | Bb A7 | D |'.replace('Bb A7', 'Bb C'))
    form = [c for c in form if c[0] < 34] + [(34, 4, Chord('D'))]
    call = line('D5:.75 D5:.25 A5 G5:.5 E5:.5 G5 | A5:1.5 F#5:.5 D5:.5 E5:.5 F#5 | G5:1.5 E5:.5 D5 B4 |')
    ride = line('D5 A5:1.5 G5:.25 F#5:.25 G5:.5 E5:.5 |', 28) + [[32, 1, 82], [33, 1, 84], [34, 4, 86]]
    q.add('lead horns', BAND['horns'], shift(call + ride, up=-12), -1, sing=14, room=.45, swing=False)
    brass(q, [x + y for x, y in zip(block(form, call[:5] + ride), stabs(form, [(7, .3), (7.5, .4), (11, .3), (11.5, .4), (24, .8), (25, .8), (26, .8), (27, .8)], 60, 78, 4, v=112))], -1, swing=False)
    strings(q, line('F#5 D5:.5 E5:.5 G5:1.5 B4:.5 |', 12) + ride, -3, swing=False, low=line('B3:2 E4:2 |', 12))
    gallop = []
    for t, n, stack in voicings(form, 50, 66, 3):
        if not 12 <= t < 24 and t < 34:
            gallop += [[t + k + o, .16, p, v] for k in range(int(n)) for o, v in ((0, 92), (.5, 70), (.75, 78)) for p in stack]
    q.add('gallop', BAND['violas'], gallop, -6, room=.3, swing=False)
    q.add('low gallop', BAND['celli'], [[t, d, p - 12, v] for t, d, p, v in gallop], -7, room=.3, swing=False)
    q.add('oboe', BAND['oboe'], line('B4:.5 D5:.5 E5 C#5:.5 A4:.5 B4 | F#5:.5 E5:.5 D5 E5:.5 C#5:.5 A4 |', 16), -1, sing=44, scoop=14, room=.45, swing=False)
    q.add('guitar', BAND['steel'], arpeggio(bars(form, 4, 6), 45, 76, .5, 74), -6, room=.25, swing=False)
    q.add('basses', BAND['basses'], two(form), -6, room=.3, swing=False)
    snare = [[t + o, .1, SNARE, v] for t in range(0, 34) if not 12 <= t < 24 for o, v in ((0, 84), (.5, 58), (.75, 66))]
    q.add('snare', BAND['kit'], snare + roll(23, 1, SNARE, 30, 104), -10, room=.25, swing=False)
    crash_cuts(q, form, 38)
    return q


def bed_shadow():
    """Gangsters, private eyes, and the women who hire them."""
    q = bed('trailer_shadow')
    form = chart('Cm Abmaj7 | Cm6 | Ab7 G7b9 | Fm9 Bb13 | Cm7 Am7b5 | Abmaj7 G7#5 | Cm Dbmaj7 Dm7b5 Ebdim | Cm6 Ab7 | Ab7 G7b9 | Cmmaj7 |')
    form = [c for c in form if c[0] < 32] + [(32, 2, Chord('G7b9')), (34, 4, Chord('Cmmaj7'))]
    call = line('C5:.75 C5:.25 Eb5 G5 Ab5 | r:.5 G5:.25 F#5:.25 G5 Eb5 C5 | r:.5 Eb5:.25 D5:.25 Eb5 F5 B4 |')
    top = line('C5:.5 Eb5:.5 G5 F#5:.5 Eb5:.5 C5 |', 28) + [[32, 1, 77], [33, 1, 83], [34, 4, 83]]
    brass(q, [x + y for x, y in zip(block(form, call), stabs(form, [(24, .8), (25, .8), (26, .8), (27, .8)], 58, 77, 4, v=118))], -1, swing=False)
    brass(q, block(form, top), 0, 'trumpet', 'horns', swing=False, sing=16)
    q.add('growl', BAND['tuba'], [[t, .8, p, 118] for t, p in ((0, 36), (24, 36), (25, 37), (26, 38), (27, 39), (28, 36), (34, 36))], -4, room=.3, swing=False)
    q.add('alto', BAND['alto'], line('r:.5 C5:.5 Eb5:.5 G5:.5 F5:1.5 D5:.5 |', 12), 1, sing=70, scoop=90, room=.5, swing=False)
    q.add('harmon', BAND['harmon'], line('r:1 Eb5:.5 D5:.5 C5 A4 | r:1 G4:.5 C5:.5 Eb5 B4 |', 16), -1, sing=44, scoop=50, room=.5, swing=False)
    walk_ = []
    for t, n, ch in form:
        if t < 34:
            low = near(ch.bass, 36, 31, 42)
            walk_ += [[t + k * .5, .4, low + s, 92] for k, s in enumerate(([0, 0, 7, 6] * 2)[:int(n * 2)])]
    q.add('bass', BAND['bass'], walk_ + [[34, 3, 36, 90]], -4, room=.1, swing=False)
    q.add('low', BAND['bassoon'], [[t, d, p if p > 33 else p + 12, v] for t, d, p, v in walk_], -10, room=.2, swing=False)
    q.add('vibes', BAND['vibes'], line('G5:.5 A5:.5 C6 G5:.5 Eb5:.5 A5 | r:2 F5:.5 Eb5:.5 B4 |', 16) + line('Eb5:.25 G5:.25 B5:.25 D6:3.25 |', 34), -7, room=.5, swing=False)
    q.add('trem', BAND['trem'], hold(form, 58, 74, 3, 66), -9, room=.4, swing=False)
    q.add('strings', BAND['violins'], shift(top, up=12), -5, sing=40, room=.45, swing=False)
    q.add('snare', BAND['brush'], [[t + o, .2, SNARE, v] for t in range(4, 24) for o, v in ((.5, 62),)] + [[t, .2, FOOT, 70] for t in range(5, 24, 2)], -12, room=.2, swing=False)
    q.add('tommy gun', BAND['kit'], [[26 + k / 8, .06, SNARE, 118 - k % 3 * 16] for k in range(7)], -9, room=.3, swing=False)
    crash_cuts(q, form, 36)
    return q


def bed_cellar():
    """Horror and thrillers. Do not go down there."""
    q = bed('trailer_cellar')
    form = chart('Cdim | Cdim Dbdim | Ddim Ebdim | Abm Em | Cdim | Bdim | Cdim Dbdim Ddim Ebdim | Cm | Gbdim | Cm |')
    form = [c for c in form if c[0] < 32] + [(32, 2, Chord('G7b9')), (34, 4, Chord('Cm'))]
    creep = line('C4 Eb4 Gb4 A4 | C5:1.5 B4:.5 Db5 G4 | D5:1.5 C5:.5 Eb5 A4 |')
    organ = line('C5 Eb5 D5 F#5 |', 28) + [[32, 1, 77], [33, 1, 80], [34, 4, 79]]
    q.add('organ', BAND['organ'], [n for c in block(form, organ, 4, double=True) for n in c] + [[0, 4, p, 80] for p in (36, 48, 54, 60)] + [[28, 6, 36, 90], [34, 4, 24, 90], [34, 4, 36, 90]], -1, room=.6, swing=False)
    q.add('trem', BAND['trem'], hold(form, 60, 79, 4, 78), -4, room=.45, swing=False)
    q.add('high trem', (20, 44), [[4, 4, 84, 52], [8, 2, 86, 60], [10, 2, 87, 66], [16, 8, 83, 48]] + roll(22, 2, 96, 20, 70, 8), -11, room=.5, swing=False)
    q.add('celli', BAND['celli'], shift(creep, up=-12), -2, sing=50, scoop=20, room=.45, swing=False)
    q.add('basses', BAND['basses'], shift(creep, up=-24) + [[28, 6, 36, 100], [34, 4, 36, 100]], -4, room=.4, swing=False)
    q.add('choir', BAND['choir'], hold(bars(form, 3, 4), 60, 76, 3, 70) + [[[28, 2, 72, 92], [30, 2, 75, 92], [32, 2, 77, 96], [34, 4, 72, 90]], [[34, 4, 63, 90]]], -5, room=.6, swing=False)
    q.add('celesta', BAND['celesta'], line('Eb6:.5 B5:.5 Ab5 G5:.5 B5:.5 E5 |', 12), -3, room=.6, swing=False)
    q.add('steps', BAND['pizz'], [[t, .4, p, v] for t, p, v in ((16, 36, 80), (17, 39, 84), (18, 42, 88), (19, 45, 92), (20, 35, 84), (21, 38, 90), (22, 41, 96), (22.5, 44, 100), (23, 47, 104))], -3, room=.5, swing=False)
    stab = [[t, .6, p, 118] for t, low in zip((24, 25, 26, 27), (60, 61, 62, 63)) for p in (low, low + 1, low + 6, low + 12, low + 13)]
    q.add('knives', BAND['violins'], stab, -1, room=.4, swing=False)
    q.add('blare', BAND['trombone'], [[t, .7, p, 118] for t, low in zip((24, 25, 26, 27), (48, 49, 50, 51)) for p in (low, low + 6)] + [[0, 3.5, 48, 90], [0, 3.5, 54, 90], [28, 2, 48, 110], [28, 2, 55, 110], [34, 3.5, 48, 104], [34, 3.5, 51, 104]], -4, room=.45, swing=False)
    q.add('toll', BAND['chimes'], [[0, 4, 48, 100], [28, 4, 48, 108], [34, 4, 48, 104]], -8, room=.7, swing=False)
    q.add('heart', BAND['drum'], [[t + o, .3, 40, v] for t in range(4, 24, 2) for o, v in ((0, 92), (.5, 70))], -8, room=.35, swing=False)
    crash_cuts(q, form, 36)
    return q


def bed_colors():
    """War pictures. The drummer was in the last one."""
    q = bed('trailer_colors')
    form = chart('Bb Eb6 | Bb Gm7 | Eb6 F7 | Ebmaj7 Ebm6 | Bb/D Cm7 | Cm7 F7 | Bb Bdim Cm7 C#dim | Bb Eb6 | Ebm6 F7 | Bb |')
    form = [c for c in form if c[0] < 32] + [(32, 1, Chord('Ebm6')), (33, 1, Chord('F7')), (34, 4, Chord('Bb'))]
    call = line('F4:.75 F4:.25 Bb4 D5:.75 F5:.25 Eb5 | D5:.75 C5:.25 Bb4 D5:.5 Bb4:.5 G4 | Eb5:.75 D5:.25 C5 A4:.5 C5:.5 F5 |')
    march = line('F5:.75 F5:.25 Bb5 G5:.75 F5:.25 Eb5 |', 28) + [[32, 1, 78], [33, 1, 81], [34, 4, 82]]
    brass(q, [x + y + z for x, y, z in zip(block(form, call), stabs(form, [(24, .8), (25, .8), (26, .8), (27, .8)], 58, 77, 4, v=114), block(form, march))], 0, swing=False)
    q.add('horns', BAND['horns'], hold([c for c in form if not 16 <= c[0] < 24], 50, 66, 4, 76), -7, room=.45, swing=False)
    strings(q, line('G4 Bb4:.5 C5:.5 Bb4 Gb5 |', 12) + march, -2, low=guide(bars(form, 3, 4), 55, 48, 62), swing=False)
    q.add('bugle', BAND['trumpet'], line('F4:.5 Bb4:.5 D5 Bb4:.5 C5:1.5 | r:1 F4:.5 Bb4:.5 F5:2 |', 16), 0, sing=24, room=.7, swing=False)
    q.add('basses', BAND['basses'], two(form), -6, room=.3, swing=False)
    q.add('tuba', BAND['tuba'], two([c for c in form if not 12 <= c[0] < 24]), -8, room=.25, swing=False)
    beat = []
    for t in range(0, 34):
        soft = -34 if 12 <= t < 24 else 0
        beat += [[t + o, .08, SNARE, max(16, v + soft)] for o, v in ((0, 92), (.25, 56), (.5, 74), (.625, 50), (.75, 64))]
    q.add('field drum', BAND['kit'], beat + roll(23, 1, SNARE, 30, 108) + roll(34, 2, SNARE, 90, 40), -9, room=.3, swing=False)
    crash_cuts(q, form, 34)
    return q


# ================================================================ the newsreel
# Two of them, because not everything that happens is a parade. Both are laid
# out alike at 120 to the minute: a title, four subjects and a last chord.

NEWS = dict(title=(0, 6), shot=(6, 16), end=(70, 6))
SUBJECTS = [NEWS['shot'][0] + n * NEWS['shot'][1] for n in range(4)]


def bed_newsreel():
    """Bridges, bathing suits and the Governor, all at one tempo."""
    q = Cue('newsreel', 120, tail=2)
    form = chart('F6 Db9 |') + [(4, 2, Chord('C7'))] + chart('''F6 | Dm7 | Gm7 | C7 | Bb6 | Bbm6 Eb9 | F6 D7b9 | Gm7 C7 |
        Dm7 | G9 | Gm7 | C7 | F6 | D7b9 | G9 C7 | F6 C7 |''', 6) + [(70, 6, Chord('F6'))]
    call = line('C5:.75 C5:.25 F5:.5 A5:.5 Ab5:.75 F5:.25 Ab5:.5 B5:.5 |') + line('Bb5 G5:.5 E5:.5 |', 4, meter=2)
    tune = line('''C6:.5 A5:.5 F5:.5 A5:.5 C6:.5 D6:.5 C6 | A5:.5 F5:.5 D5:.5 F5:.5 A5:.5 C6:.5 D6 | Bb5:.5 D6:.5 F6 D6:.5 Bb5:.5 G5 | E6:.5 C6:.5 Bb5:.5 G5:.5 E5:.5 G5:.5 Bb5 |
        D6:.5 Bb5:.5 G5:.5 Bb5:.5 D6:.5 F6:.5 D6 | Db6:.5 Bb5:.5 G5:.5 Bb5:.5 Db6:.5 F6:.5 Eb6 | C6:.5 A5:.5 F5:.5 A5:.5 Eb6:.5 C6:.5 A5 | Bb5:.5 D6:.5 F6 E6:.5 C6:.5 Bb5 |
        A5:.5 F5:.5 D5:.5 F5:.5 A5:.5 C6:.5 D6 | B5:.5 A5:.5 G5:.5 F5:.5 D5:.5 F5:.5 A5 | G5:.5 Bb5:.5 D6 F6:.5 D6:.5 Bb5 | E5:.5 G5:.5 Bb5:.5 C6:.5 E6:.5 D6:.5 C6 |
        A5:.5 C6:.5 F6 F6:.5 C6:.5 A5 | F#5:.5 A5:.5 C6:.5 Eb6:.5 D6:.5 C6:.5 A5 | B5:.5 D6:.5 F6:.5 D6:.5 E6:.5 C6:.5 Bb5 | A5:.5 C6:.5 F6:.5 A6:.5 G6:.5 E6:.5 C6 | F6:.5 C6:.5 A5:.5 C6:.5 F6 r |''', 6)
    strings(q, tune, 0, swing=False)
    q.add('piccolo', BAND['piccolo'], shift(tune, up=12), -7, room=.35, swing=False, short=(.5, .7))
    brass(q, [x + y for x, y in zip(block(form, call), stabs(form, [(t + k, d) for t in SUBJECTS for k, d in ((0, .4), (3.5, .3), (4, .5), (8, .4), (11.5, .3), (12, .5))] + [(70, .5), (72, 1.4)], 60, 79, 4, v=106))], -1, swing=False)
    q.add('tenors', BAND['horns'], guide(form[3:-1], 60, 53, 67, 88), -4, sing=20, room=.4, swing=False)
    q.add('basses', BAND['basses'], two(form), -6, room=.3, swing=False)
    q.add('tuba', BAND['tuba'], two(form), -8, room=.25, swing=False)
    beat = [[t + o, .08, SNARE, v] for t in range(6, 70) for o, v in ((0, 84), (.25, 48), (.5, 68), (.75, 56))]
    q.add('drum', BAND['kit'], roll(0, .7, SNARE, 60, 100) + roll(4, 2, SNARE, 40, 104) + beat + [[t, 1.5, CRASH, 92] for t in (0, *SUBJECTS, 70, 72)] + [[t, .3, 35, 100] for t in range(6, 73, 2)], -9, room=.25, swing=False)
    q.add('timp', BAND['timp'], roll(4, 2, 36, 40, 104, 10) + [[t, 1, p, 104] for t, p in ((0, 41), (6, 41), (22, 46), (38, 38), (54, 41), (70, 41), (72, 41))], -9, room=.35, swing=False)
    return q


def bed_grave():
    """The other kind of news."""
    q = Cue('newsreel_grave', 120, tail=3)
    form = [(0, 4, Chord('Cm')), (4, 2, Chord('G7b9'))] + chart('''Cm | Ab6 | Fm6 | G7 | Cm | Abmaj7 | Dm7b5 | G7b9 |
        Fm6 | Cm | Dm7b5 | G7 | Cm | Ab6 | Fm6 | G7 |''', 6) + [(70, 6, Chord('Cm'))]
    tune = line('C4:2 Eb4 G4 |') + line('Ab4 B4 |', 4, meter=2) + line('''G4:3 C5 | Eb5:2 D5 C5 | D5:1.5 C5:.5 Ab4:2 | B4:4 | C5:2 D5 Eb5 | G5:3 Eb5 | F5:1.5 Eb5:.5 D5 Ab4 | B4:4 |
        Ab4:2 C5 D5 | Eb5:3 C5 | F5:2 D5 Ab4 | B4:2 D5:2 | G5:3 Eb5 | C5:2 D5 Eb5 | D5:1.5 C5:.5 Ab4:2 | D5:2 B4:2 |''', 6) + line('C5:6 |', 70, meter=6)
    q.add('horns', BAND['horns'], tune, 0, sing=16, room=.5, swing=False)
    q.add('trombones', BAND['trombone'], hold(form, 46, 62, 3, 74), -5, sing=14, room=.45, swing=False)
    strings(q, shift([n for n in tune if n[0] >= 38], up=12), -4, low=guide(form, 55, 46, 60, 78), swing=False)
    q.add('basses', BAND['basses'], [[t, n * .97, near(ch.bass, 33, 28, 40), 84] for t, n, ch in form], -6, room=.35, swing=False)
    slow = [[t + o, .1, SNARE, v] for t in range(6, 70, 4) for o, v in ((0, 76), (1.5, 48), (1.75, 54), (2, 68), (3, 58), (3.5, 46), (3.75, 52))]
    q.add('muffled drum', BAND['kit'], roll(0, 6, SNARE, 22, 74, 12) + slow + roll(70, 4, SNARE, 60, 20, 12), -11, room=.4, swing=False, bright=2600)
    q.add('timp', BAND['timp'], roll(4, 2, 43, 36, 96, 9) + [[t, 1.6, p, 96] for t, p in ((0, 36), (6, 36), (22, 36), (38, 41), (54, 36), (70, 36))] + roll(70, 4, 36, 92, 30, 9), -7, room=.45, swing=False)
    q.add('toll', BAND['chimes'], [[0, 4, 48, 84], [38, 4, 48, 70], [70, 4, 48, 92]], -11, room=.7, swing=False)
    return q


SONGS = [above_the_title, at_the_palace, rubber_chicken, fade_out, strike_the_set, option_day, rent_party, commissary_stomp, fade_in, write_stage_nine, swing_shift,
         morals_clause, net_profits, line_two]
BEDS = [bed_heart, bed_laughs, bed_saddle, bed_shadow, bed_cellar, bed_colors, bed_newsreel, bed_grave]
