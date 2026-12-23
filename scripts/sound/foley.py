"""The effects man. A room full of junk: crowds built one voice and one pair of
hands at a time, a projector, a cash register, and paper being torn slowly.
Each function returns a mono take at RATE; NOISES says how loud each one sits."""
from band import *

rng = np.random.default_rng(1933)
T = lambda s: int(s * RATE)


def filt(x, lo=None, hi=None, order=2):
    if lo and hi:
        return signal.sosfilt(signal.butter(order, [lo, hi], 'bp', fs=RATE, output='sos'), x)
    return signal.sosfilt(signal.butter(order, lo or hi, 'hp' if lo else 'lp', fs=RATE, output='sos'), x)


def hiss(s, lo=None, hi=None, order=2):
    x = rng.standard_normal(T(s))
    return filt(x, lo, hi, order) if lo or hi else x


def fall(s, half):
    """Decay that loses half its height every `half` seconds."""
    return .5 ** (np.arange(T(s)) / RATE / half)


def ring(s, partials):
    """Struck metal, wood or glass: [(hertz, height, half-life)]."""
    t = np.arange(T(s)) / RATE
    return sum(a * np.sin(2 * np.pi * f * t + rng.random() * 6) * .5 ** (t / h) for f, a, h in partials)


def put(tape, x, at, gain=1.):
    i = T(at)
    n = min(len(x), len(tape) - i)
    if n > 0:
        tape[i:i + n] += x[:n] * gain
    return tape


def hush(x, a=.004, z=.03):
    x = x.copy()
    a, z = max(1, T(a)), max(1, T(z))
    x[:a] *= np.linspace(0, 1, a)
    x[-z:] *= np.linspace(1, 0, z)
    return x


def room(x, seconds=.35, wet=.25, dark=5200, seed=3):
    h = hall(seconds, dark, seed)
    y = np.concatenate([x, np.zeros(T(seconds * .7))])
    return y + wet * signal.fftconvolve(y, h)[:len(y)]


def loop(x, seam=.8):
    """Fold the end over the beginning so it can go round for ever."""
    n = T(seam)
    fade = np.sqrt(np.linspace(0, 1, n))
    y = x[:-n].copy()
    y[:n] = y[:n] * fade + x[-n:] * fade[::-1]
    return y


# ---------------------------------------------------------------- people

VOWELS = [(730, 1090, 2440), (570, 840, 2410), (440, 1020, 2240), (300, 870, 2240), (530, 1840, 2480), (390, 1990, 2550), (270, 2290, 3010), (640, 1190, 2390), (490, 1350, 1690)]


def voice(s, pitch, busy=.7, spread=1.12):
    """One person saying nothing in particular."""
    out, at = np.zeros(T(s)), rng.random() * .5
    while at < s - .1:
        if rng.random() > busy:  # listening
            at += .3 + rng.random() * .9
            continue
        for _ in range(rng.integers(3, 11)):
            long = .09 + rng.random() * .15
            if at + long > s:
                break
            n = T(long)
            f0 = pitch * spread ** rng.normal(0, 1) * np.linspace(1.05, .93, n)
            buzz = signal.sawtooth(2 * np.pi * np.cumsum(f0) / RATE) * .5 + rng.standard_normal(n) * .12
            said = np.zeros(n)
            stretch = 1 + (pitch - 140) / 900
            for (f, w, g) in zip(VOWELS[rng.integers(len(VOWELS))], (90, 110, 170), (1, .55, .22)):
                b, a = signal.iirpeak(min(f * stretch, 9000), f * stretch / w, fs=RATE)
                said += g * signal.lfilter(b, a, buzz)
            if rng.random() < .45:
                k = min(n, T(.045))
                said[:k] += hiss(.045, 1800, 6500)[:k] * np.hanning(k) * .16
            out[T(at):T(at) + n] += said * np.hanning(n) ** .6 * (.6 + rng.random() * .6)
            at += long * (.92 + rng.random() * .25)
        at += .15 + rng.random() * .5
    return out


def crowd(s=9, people=46):
    x = sum(voice(s, rng.uniform(95, 150) if i % 2 else rng.uniform(175, 250)) * rng.uniform(.25, 1) ** 1.6 for i in range(people))
    x = filt(x, 180, 3800) + hiss(s, 200, 1400) * .012 * people ** .5
    wet = signal.fftconvolve(x, hall(1.1, 3000, 9))[:len(x)]
    return loop(x * .55 + wet * .9, 1.2)


def clap(bright):
    n = .05
    x = hiss(n, 500 * bright, 2600 * bright) * fall(n, .0032 + .003 * rng.random())
    return x + ring(n, [(rng.uniform(850, 1300) * bright, .5, .006)])


def hands(s, people, rate=4.4, up=.35, down=1.2, hold=None):
    """Applause: everybody starts late and nobody wants to be last."""
    out = np.zeros(T(s + .1))
    for _ in range(people):
        near_, bright, mine = rng.uniform(.18, 1) ** 1.8, rng.uniform(.75, 1.3), rate * rng.uniform(.8, 1.22)
        t, stop = rng.random() ** 1.6 * up * 2, s - rng.random() ** .8 * down
        while t < stop:
            put(out, clap(bright), t, near_ * rng.uniform(.6, 1.1))
            t += rng.normal(1, .1) / mine
    out = signal.fftconvolve(out, hall(1.3, 5200, 21))[:T(s)] * 1.3 + out[:T(s)] * .6
    return hush(out, .02, min(.7, down))


def cheer(s, people=24):
    """Whooping, for people in evening dress."""
    out = np.zeros(T(s))
    for i in range(people):
        long = rng.uniform(.5, 1.3)
        n, at = T(long), rng.random() ** 1.3 * (s - long)
        f0 = rng.uniform(190, 300) * (1.7 if i % 2 else 1) * (1 + .22 * np.sin(np.pi * np.linspace(0, 1, n)) + .012 * np.sin(2 * np.pi * 5.5 * np.arange(n) / RATE))
        buzz = signal.sawtooth(2 * np.pi * np.cumsum(f0) / RATE) + rng.standard_normal(n) * .3
        said = sum(g * signal.lfilter(*signal.iirpeak(f, f / w, fs=RATE), buzz) for f, w, g in ((720, 130, 1), (1180, 160, .8), (2600, 260, .4)))
        put(out, said * np.hanning(n) ** .5, at, rng.uniform(.2, 1))
    return signal.fftconvolve(filt(out, 300, 5000), hall(1.4, 4200, 5))[:T(s)]


def whistle(long=.5):
    n = T(long)
    f = np.interp(np.linspace(0, 1, n), [0, .35, .55, 1], [1900, 2900, 2300, 3100])
    return (np.sin(2 * np.pi * np.cumsum(f) / RATE) + rng.standard_normal(n) * .08) * np.hanning(n) ** .4


def ovation():
    x = hands(5.2, 150, 5, .25, 1.9)
    x += cheer(5.2)[:len(x)] * .22 * np.sqrt((x ** 2).mean()) / .1
    for at in (.7, 1.9, 2.6):
        put(x, whistle(rng.uniform(.4, .6)), at, .09 * np.sqrt((x ** 2).mean()) / .1)
    return x


def cough():
    """One man, in the eleventh row."""
    out = np.zeros(T(1.5))
    for at, long, g in ((.05, .2, 1), (.32, .15, .75), (.98, .17, .5)):
        n = T(long)
        x = rng.standard_normal(n) * 1.2 + signal.sawtooth(2 * np.pi * np.cumsum(np.linspace(170, 110, n)) / RATE) * .5
        y = sum(a * signal.lfilter(*signal.iirpeak(f, f / w, fs=RATE), x) for f, w, a in ((620, 160, 1), (1250, 240, .8), (2600, 420, .45)))
        put(out, y * np.exp(-np.linspace(0, 4.2, n)) * np.minimum(1, np.arange(n) / T(.006)), at, g)
    return room(out, 1.6, .55, 3600)


# ---------------------------------------------------------------- the booth and the street

def projector(s=6):
    """Twenty-four times a second, whether the picture deserves it or not."""
    x = np.zeros(T(s))
    for i in range(int(s * 24)):
        at = i / 24 + rng.normal(0, .0006)
        put(x, hiss(.016, 1400, 5200) * fall(.016, .0022), max(0, at), .8 + rng.random() * .25)
        put(x, hiss(.012, 900, 3000) * fall(.012, .002), max(0, at + .017), .42)
        put(x, ring(.03, [(172, 1, .008), (330, .4, .005)]), max(0, at), .35)
    t = np.arange(T(s)) / RATE
    x += hiss(s, 300, 2400) * .07 * (1 + .3 * np.sin(2 * np.pi * 24 * t)) + .05 * np.sin(2 * np.pi * 120 * t) + .03 * np.sin(2 * np.pi * 240 * t)
    return loop(filt(x, 90, 5200), .5)


def splice():
    """The top of the reel: scratches, a pop, and the sound track finding its feet."""
    x = np.zeros(T(.75))
    for _ in range(46):
        put(x, hiss(.006, 700, 6000) * fall(.006, .001), rng.random() * .7, rng.random() ** 3 * 1.6)
    for at, g in ((.02, 1.5), (.24, 1.1), (.46, 1.2)):
        put(x, ring(.03, [(95, 1, .008)]) + hiss(.03, 300, 4000) * fall(.03, .003), at, g)
    return hush(x + hiss(.75, 400, 5000) * .06)


def flashbulb():
    x = hiss(.42, 250, 5200) * fall(.42, .035) + ring(.42, [(140, .9, .02)])
    for at in (.09, .13, .2):
        put(x, ring(.09, [(rng.uniform(3800, 6400), .35, .011), (rng.uniform(5200, 7600), .2, .008)]), at)
    return room(hush(x, .001), .5, .3)


def clack():
    """A letter going up on the marquee."""
    x = hiss(.09, 900, 4200) * fall(.09, .004) + ring(.09, [(1240, .6, .009), (610, .5, .012), (2310, .3, .005)])
    return room(hush(x, .0008), .3, .22)


def marquee():
    x, t = np.zeros(T(1.1)), np.arange(T(1.1)) / RATE
    for i in range(9):
        put(x, hiss(.02, 700, 3500) * fall(.02, .002) + ring(.02, [(420, .5, .005)]), i * .085, .9)
    hum = sum(np.sin(2 * np.pi * 120 * k * t) / k ** .8 for k in (1, 2, 3, 4, 6, 8))
    return hush(filt(x + hum * .09 * np.minimum(1, t / .8), 100, 5000), .001, .3)


def camera():
    """Rolling. A blimp helps, but not much."""
    x = np.zeros(T(1.7))
    at, step = .06, .075
    while at < 1.55:
        put(x, hiss(.01, 1600, 5600) * fall(.01, .0016), at, .5 + rng.random() * .2)
        at += step
        step = max(1 / 24, step * .86)
    return hush(filt(x + hiss(1.7, 500, 2600) * .035 * np.minimum(1, np.arange(T(1.7)) / T(.5)), 200, 5600), .01, .3)


# ---------------------------------------------------------------- the office

def crumple(s, bits, lo=1500, hi=7500):
    x = np.zeros(T(s))
    for _ in range(bits):
        long = rng.uniform(.002, .02)
        put(x, hiss(long, lo, hi) * np.hanning(T(long)), rng.random() * (s - .03), rng.random() ** 2.2)
    return x


def envelope():
    """Wax, then paper, then the card. In that order and not quickly."""
    x = np.zeros(T(.95))
    put(x, ring(.05, [(520, .8, .006), (1500, .5, .004)]) + hiss(.05, 1500, 6000) * fall(.05, .003), .02, .8)
    n = T(.4)
    tear = hiss(.4, 1700, 7600) * (rng.random(n // 60 + 1).repeat(60)[:n] ** 2.4) * np.interp(np.linspace(0, 1, n), [0, .15, .8, 1], [.1, .8, 1, 0])
    put(x, tear, .12, .9)
    put(x, hiss(.22, 900, 5200) * np.hanning(T(.22)), .6, .22)
    put(x, crumple(.35, 26), .5, .6)
    return hush(x, .002, .06)


def paper():
    """A page turned by somebody who has read it."""
    n = T(.3)
    x = hiss(.3, 900, 6800) * np.interp(np.linspace(0, 1, n), [0, .35, .62, .7, 1], [0, .5, 1, .2, 0]) * .6
    put(x, hiss(.03, 700, 5000) * fall(.03, .004), .2, 1)
    return hush(x + crumple(.3, 12) * .5)


def newspaper():
    x = np.zeros(T(.95))
    put(x, crumple(.55, 70, 900, 6500), 0, .9)
    put(x, hiss(.4, 700, 5200) * np.hanning(T(.4)), .05, .3)
    put(x, hiss(.1, 180, 3200) * fall(.1, .008) + ring(.1, [(118, 1.1, .016), (236, .5, .01)]), .58, 1.5)
    return hush(x, .003, .1)


def key(hard=1.):
    x = hiss(.055, 1300, 6200) * fall(.055, .0035) * hard + ring(.055, [(880, .35, .006), (2150, .3, .004), (240, .5, .009)])
    put(x, hiss(.02, 900, 3800) * fall(.02, .003), .032, .35)
    return x


def typewriter():
    x, at = np.zeros(T(1.35)), .01
    for gap in (.11, .1, .16, .09, .12, .1, .19):
        put(x, key(rng.uniform(.8, 1.15)), at, rng.uniform(.75, 1.05))
        at += gap + rng.normal(0, .01)
    put(x, ring(.4, [(2790, .5, .1), (5630, .22, .05), (7900, .1, .03)]), at, .55)
    return room(hush(x, .001, .1), .25, .14)


def telephone():
    """It is never good news. Two bells, one clapper, a box to rattle in."""
    x, long = np.zeros(T(1.9)), 1.35
    for i in range(int(long * 40)):
        f = (1180, 1490)[i % 2]
        put(x, ring(.32, [(f, 1, .07), (f * 2.41, .5, .04), (f * 3.92, .28, .022), (f * 5.6, .12, .012)]) + hiss(.32, 2000, 6000) * fall(.32, .001) * .4, i / 40 + rng.normal(0, .0008), .3)
    return room(hush(x, .001, .4), .3, .16)


def bell(f=2350, s=1.1, half=.17):
    return ring(s, [(f, 1, half), (f * 1.006, .5, half), (f * 2.63, .42, half * .5), (f * 4.7, .2, half * .25)]) + hiss(s, 2500, 7500) * fall(s, .0012) * .5


def cash_register():
    x = np.zeros(T(1.5))
    for at, g in ((0, .7), (.07, 1)):
        put(x, hiss(.07, 500, 3600) * fall(.07, .006) + ring(.07, [(310, .8, .012), (770, .4, .008)]), at, g)
    put(x, bell(2350), .13, .75)
    put(x, hiss(.24, 400, 2600) * np.hanning(T(.24)), .2, .3)
    put(x, ring(.16, [(128, 1, .024), (260, .6, .015)]) + hiss(.16, 300, 2500) * fall(.16, .01), .43, .95)
    for at in (.46, .49, .53):
        put(x, ring(.12, [(rng.uniform(3900, 6200), .5, .02)]), at, .22)
    return hush(x, .001, .2)


def adding_machine():
    """The other kind of arithmetic."""
    x = np.zeros(T(.85))
    for i in range(11):
        put(x, hiss(.022, 900, 4200) * fall(.022, .003) + ring(.022, [(540, .5, .005)]), .02 + i * .034, .4 + .03 * i)
    put(x, hiss(.12, 250, 3000) * fall(.12, .009) + ring(.12, [(152, 1.2, .02), (420, .5, .01)]), .44, 1.3)
    put(x, crumple(.16, 14), .56, .5)
    return hush(x, .001, .1)


def coins():
    x = np.zeros(T(.75))
    for at in (0, .06, .1, .19, .24, .36, .41):
        f = rng.uniform(3300, 5200)
        put(x, ring(.22, [(f, 1, .03), (f * 1.47, .6, .02), (f * 1.83, .3, .012)]) + hiss(.22, 3000, 8000) * fall(.22, .0012) * .4, at + rng.random() * .02, rng.uniform(.35, .9))
    return hush(x, .001, .1)


def clock():
    x = np.zeros(T(.62))
    for at, f, g in ((0, 1720, 1), (.48, 1430, .8)):
        put(x, ring(.05, [(f, .7, .004), (f * 2.3, .3, .002), (410, .5, .007)]) + hiss(.05, 1500, 6000) * fall(.05, .0012), at, g)
    return room(hush(x, .0008), .25, .16)


def click():
    """Bakelite."""
    return hush(ring(.05, [(1080, .7, .004), (460, .8, .007), (2500, .2, .002)]) + hiss(.05, 900, 4200) * fall(.05, .0015), .0008, .012)


def drawer():
    n = T(.2)
    x = hiss(.2, 260, 2300) * np.interp(np.linspace(0, 1, n), [0, .3, .7, 1], [0, .7, .6, 0]) * .5
    put(x, ring(.06, [(210, 1, .01), (470, .5, .007)]) + hiss(.06, 400, 2600) * fall(.06, .004), .13, .9)
    return hush(x)


def stamp():
    """APPROVED. The ink pad, then the desk."""
    x = np.zeros(T(.62))
    put(x, hiss(.07, 300, 2200) * fall(.07, .008) + ring(.07, [(190, .7, .01)]), 0, .45)
    put(x, ring(.24, [(84, 1.5, .034), (163, .9, .022), (322, .45, .012)]) + hiss(.24, 250, 3600) * fall(.24, .009), .2, 1.5)
    return room(hush(x, .001, .1), .3, .15)


def can():
    """A finished picture going into its tin and out of the building."""
    x = np.zeros(T(1.15))
    tin = [(612, 1, .05), (983, .7, .04), (1570, .6, .03), (2410, .4, .02), (3650, .25, .012)]
    put(x, ring(.4, tin) + hiss(.4, 600, 5000) * fall(.4, .005), .01, .8)
    n = T(.3)
    put(x, hiss(.3, 700, 4200) * np.hanning(n) * (1 + .7 * np.sin(2 * np.pi * 15 * np.arange(n) / RATE)), .1, .22)
    put(x, ring(.5, [(f * .93, a, h) for f, a, h in tin]) + ring(.5, [(105, 1.3, .03)]) + hiss(.5, 300, 4000) * fall(.5, .007), .42, 1)
    return room(hush(x, .001, .15), .4, .2)


def buzzer():
    """The intercom. Somebody is outside."""
    t = np.arange(T(.62)) / RATE
    x = signal.square(2 * np.pi * 118 * t, .3) * ((t < .24) | ((t > .32) & (t < .56)))
    return room(hush(filt(x, 260, 2600) + hiss(.62, 800, 3000) * .05, .003, .02), .2, .12)


def rain(s=11):
    x = hiss(s, 700, 5200) * .05
    t = np.arange(T(s)) / RATE
    x *= 1 + .25 * np.sin(2 * np.pi * t * 2 / s) + .15 * np.sin(2 * np.pi * t * 5 / s + 2)
    for _ in range(int(s * 95)):  # on the glass
        put(x, ring(.02, [(rng.uniform(900, 3600), 1, .0035)]) * .5 + hiss(.02, 1200, 6000) * fall(.02, .0015), rng.random() * (s - .03), rng.random() ** 3.5 * .8)
    for _ in range(int(s * 2.2)):  # off the gutter
        put(x, ring(.09, [(rng.uniform(420, 760), 1, .012)]), rng.random() * (s - .1), rng.random() ** 2 * .35)
    return loop(filt(x, 180, 6500), 1.5)


def crickets(s=9):
    x, t = hiss(s, 200, 900) * .012, np.arange(T(s)) / RATE
    for f, rate, g, off in ((4300, 2.1, .5, 0), (4620, 1.7, .32, .2), (3950, 2.6, .2, .1)):
        chirp = (np.sin(2 * np.pi * rate * (t + off)) > .15) * np.maximum(0, np.sin(2 * np.pi * 27 * t)) ** 2
        x += g * .1 * np.sin(2 * np.pi * f * t) * filt(chirp.astype(float), None, 300, 1)
    return loop(x, 1.2)


# ---------------------------------------------------------------- the band, in a hurry

def quick(name, tempo, parts, tail=1., space=.9, stock='optical'):
    q = Cue(name, tempo, tail=tail)
    for args, more in parts:
        q.add(*args, swing=False, **more)
    dry, wet = q.record()
    return master(dry, wet, stock, space, ends=(.004, .25))


def drumroll():
    q = Cue('roll', 60, tail=.35)
    q.add('snare', (128, 48), roll(0, 1.15, SNARE, 26, 112, 19), 0, room=.3, swing=False)
    dry, wet = q.record()
    return master(dry, wet, 'optical', .9, ends=(.01, .2))


def flourish():
    """Something has gone right and somebody has noticed."""
    form = chart('Bb7 Eb6')
    top = line('F5:.25 F5:.25 F5:.5 Bb5 G5:2')
    return quick('flourish', 132, [(('tp', (0, 56), block(form, top), 0), dict(room=.35, short=(.6, .7))), (('tb', (0, 57), [shift(c, up=-12) for c in block(form, top)[-3:]], -3), dict(room=.35, short=(.6, .7))),
                                   (('timp', (0, 47), [[1, .8, 46, 90], [2, 1.6, 51, 104]], -8), dict(room=.35)), (('bells', (0, 9), line('r:2 Bb5:.25 Eb6:.25 G6:1.5'), -9), dict(room=.4))], 1.2)


def fanfare():
    form = chart('Eb6 | Ab6 Bb7 | Eb6 |')
    top = line('Bb4:.5 Bb4:.25 Bb4:.25 Eb5 G5 Bb5 | C6 Ab5:.5 C6:.5 D6 Bb5 | G5:.5 Bb5:.5 Eb6:3 |')
    return quick('fanfare', 126, [(('tp', (0, 56), block(form, top), 0), dict(room=.4, short=(.6, .72))), (('tb', (0, 57), [shift(c, up=-12) for c in block(form, top)[-3:]], -2), dict(room=.4, short=(.6, .72))),
                                  (('horns', (0, 60), hold(form, 51, 67, 4, 82), -5), dict(room=.5)), (('timp', (0, 47), [[0, .8, 51, 100], [4, .8, 44, 96], [6, .8, 46, 96]] + roll(8, 3, 51, 110, 50, 11), -7), dict(room=.4)),
                                  (('plates', (128, 48), [[0, 1, CRASH, 90], [9, 3, CRASH, 112]], -9), dict(room=.4))], 1.6, 1.4)


def bad_news():
    """Two notes, low down."""
    return quick('bad', 92, [(('celli', (40, 48), [[0, .9, 48, 110], [1, 2.4, 47, 118]], 0), dict(room=.4, sing=30)), (('basses', (50, 48), [[0, .9, 36, 110], [1, 2.4, 35, 118]], -2), dict(room=.4)),
                             (('tb', (0, 57), [[1, 2.2, 47, 104], [1, 2.2, 53, 104], [1, 2.2, 56, 100]], -3), dict(room=.4)), (('timp', (0, 47), [[0, .8, 36, 100]] + roll(1, 2, 35, 112, 46, 10), -5), dict(room=.4)),
                             (('trem', (0, 44), [[1, 2.4, 59, 70], [1, 2.4, 65, 74], [1, 2.4, 68, 74]], -7), dict(room=.4))], 1.2)


# name: (the take, how loud it sits next to the music)
NOISES = {
    'crowd': (crowd, -27), 'applause': (lambda: hands(3.6, 90), -20), 'ovation': (ovation, -18), 'claps': (lambda: hands(2.4, 13, 3.6, .5, 1.3), -26), 'cough': (cough, -26),
    'projector': (projector, -29), 'splice': (splice, -25), 'flashbulb': (flashbulb, -21), 'clack': (clack, -27), 'marquee': (marquee, -26), 'camera_roll': (camera, -26),
    'drumroll': (drumroll, -20), 'envelope': (envelope, -23), 'calendar_flip': (paper, -29), 'newspaper': (newspaper, -23), 'typewriter': (typewriter, -23), 'phone_ring': (telephone, -24),
    'cash_register': (cash_register, -22), 'money_positive': (lambda: bell(2350, .8, .12), -28), 'money_negative': (adding_machine, -26), 'coins': (coins, -27), 'clock_tick': (clock, -32),
    'button_click': (click, -30), 'navigation': (drawer, -28), 'greenlight': (stamp, -19), 'film_release': (can, -21), 'alert_info': (lambda: bell(1890, .9, .15), -28), 'alert_warning': (buzzer, -26),
    'alert_critical': (bad_news, -18), 'achievement': (flourish, -19), 'fanfare': (fanfare, -18), 'rain': (rain, -30), 'crickets': (crickets, -36)
}


def take(name):
    make, level = NOISES[name]
    x = make()
    x = filt(x, 60, None)
    x *= 10 ** (level / 20) / loudness(x, 512)
    peak = np.abs(x).max()
    return np.tanh(x / .8) * .8 if peak > .8 else x
