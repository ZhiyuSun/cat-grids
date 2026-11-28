"""build.py — the whole soundtrack, synthesised. One harmonic clock (120 BPM, C–Am–F–G per 2-second bar) runs under the
whole film; each world re-orchestrates it with its own instruments. The cat's motif (a falling third + purr) plays when it sits.
Output: audio/mix.wav (48 kHz stereo)."""
import json, os
import numpy as np
from dsp import *

ROOT = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(ROOT, 'timeline.json')))
DUR = TL[-1]['t0'] + TL[-1]['dur'] + 1.0
N = int(DUR * SR)
MUS = np.zeros((N, 2)); SFX = np.zeros((N, 2)); CAT = np.zeros((N, 2))
BEAT = 0.5; BAR = 2.0
CHORDS = [(60, (0, 4, 7)), (57, (0, 3, 7)), (53, (0, 4, 7)), (55, (0, 4, 7))]  # C Am F G
SCALE = [0, 2, 4, 5, 7, 9, 11]


def add(bus, t, x, g=1.0, pan=0.0):
    if x.ndim == 1: x = stereo(x, pan)
    i = int(t * SR)
    if i >= N or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[: N - i]; bus[i:i + len(x)] += x * g


SC = {m['id']: m for m in TL}
T0 = SC['s00_thermal']['t0']
KEYUP = (SC['s10_xray']['t0'], SC['s15_seal']['t0'])
# (root, chord intervals) per half-bar: Cmaj7 | Am7 | Fmaj7 | G6 | Em7 | A7 | Dm7 Fm6 | G7sus4 G7
PROG = [(60, (0, 4, 7, 11))] * 2 + [(57, (0, 3, 7, 10))] * 2 + [(53, (0, 4, 7, 11))] * 2 + [(55, (0, 4, 7, 9))] * 2 + \
       [(52, (0, 3, 7, 10))] * 2 + [(57, (0, 4, 7, 10))] * 2 + [(62, (0, 3, 7, 10)), (53, (0, 3, 7, 9))] + [(55, (0, 5, 7, 10)), (55, (0, 4, 7, 10))]
# the theme: 8 bars, (beat, midi, beats)
THEME = [
    [(0, 76, 1.5), (1.5, 74, 0.5), (2, 72, 1), (3, 79, 1)],
    [(0, 76, 2), (2, 72, 0.5), (2.5, 74, 0.5), (3, 76, 1)],
    [(0, 77, 1.5), (1.5, 76, 0.5), (2, 74, 1), (3, 72, 1)],
    [(0, 74, 3), (3, 67, 1)],
    [(0, 71, 1.5), (1.5, 72, 0.5), (2, 74, 1), (3, 79, 1)],
    [(0, 76, 1.5), (1.5, 73, 0.5), (2, 76, 1), (3, 81, 1)],
    [(0, 77, 1), (1, 76, 0.5), (1.5, 74, 0.5), (2, 80, 1), (3, 77, 1)],
    [(0, 77, 1), (1, 76, 1), (2, 74, 2)],
]
def key_at(t): return 2 if KEYUP[0] <= t < KEYUP[1] else 0
def chord_at(t):
    r, iv = PROG[int(np.floor((t - T0) / 1.0)) % 16]; return r + key_at(t), iv
def ctone(t, k, octave=0):
    root, iv = chord_at(t); n = len(iv); return root + iv[k % n] + 12 * (k // n) + 12 * octave
def bar_index(bs): return int(round((bs - T0) / BAR)) % 8
PENT = [0, 2, 4, 7, 9]
def to_pent(n, key=0):
    pc = (n - key) % 12; best = min(PENT, key=lambda q: min(abs(q - pc), 12 - abs(q - pc)))
    d = best - pc; d = d - 12 if d > 6 else d + 12 if d < -6 else d; return n + d

# ---------------- orchestration per world ----------------
# each: lead(f,d) instrument, lead pattern [(beat, chord-tone index, beats)], pad/arp, bass kind, drums {name:[beats]}, gains, fx
def P(*xs): return list(xs)
W = {}
W['s00_thermal'] = dict(lead=lambda f, d: vibes(f, d * 1.6), pat=P((0, 4, 2), (2.5, 2, 1)), oct=0, bass='sub', bpat=P(0, 1), drums={'kick': [0, 0.5]}, lg=0.32, bg=0.35, dg=0.25, verb=0.45)
W['s_egypt'] = dict(lead=lambda f, d: flute(f, d), pat=P((0, 4, 1.5), (1.5, 3, 0.5), (2, 2, 1), (3, 1, 1)), oct=0, arp=lambda f, d: pluck(f, d, 0.7), apat=P(0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5), bass='pluck', bpat=P(0, 2), drums={'drum_lo': [0, 1.5, 2], 'drum_hi': [1, 2.5, 3, 3.5]}, scale_shift={4: 3}, lg=0.32, ag=0.18, bg=0.4, dg=0.35, verb=0.35)
W['s_roman'] = dict(lead=lambda f, d: pluck(f, d * 1.5, 0.8), pat=P((0, 3, 1), (1, 4, 1), (2, 5, 1), (3, 4, 1)), oct=0, arp=lambda f, d: pluck(f, d, 0.5), apat=P(0, 1, 2, 3), bass='pluck', bpat=P(0, 2), drums={'shaker': [0.5, 1.5, 2.5, 3.5], 'drum_lo': [0, 2]}, lg=0.3, ag=0.15, bg=0.35, dg=0.25, verb=0.3)
W['s_type'] = dict(lead=lambda f, d: pluck(f, d * 2, 0.35, 0.998), pat=P((0, 4, 1.5), (1.5, 3, 0.5), (2, 1, 2)), oct=0, bass='pluck', bpat=P(0), drums={'woodblock': [0, 1, 2, 3]}, pent=True, lg=0.35, bg=0.3, dg=0.25, verb=0.35)
W['s_medieval'] = dict(lead=lambda f, d: flute(f, d, 0.08, 0.3), pat=P((0, 3, 2), (2, 2, 1), (3, 1, 1)), oct=0, pad=lambda f, d: organ(f, d, (1, 0.3, 0.5, 0.1, 0.05)), bass='sub', bpat=P(0), drums={}, lg=0.3, pg=0.16, bg=0.25, verb=0.6)
W['s02_glass'] = dict(lead=lambda f, d: organ(f, d * 1.2, (1, 0.6, 0.3, 0.12, 0.05)), pat=P((0, 5, 1), (1, 4, 1), (2, 3, 1), (3, 4, 1)), oct=0, pad=lambda f, d: organ(f, d), bass='sub', bpat=P(0), drums={}, lg=0.2, pg=0.2, bg=0.3, verb=0.65)
W['s_suzhou'] = dict(lead=lambda f, d: flute(f, d, 0.18, 0.8), pat=P((0, 4, 2), (2, 3, 1), (3, 1, 1)), oct=0, arp=lambda f, d: pluck(f, d * 1.5, 0.45, 0.997), apat=P(0, 0.75, 1.5, 2, 2.75, 3.5), bass='pluck', bpat=P(0), drums={}, pent=True, lg=0.28, ag=0.16, bg=0.3, verb=0.45)
W['s_vermeer'] = dict(lead=lambda f, d: bowed(f, d, 2400), pat=P((0, 3, 2), (2, 4, 1), (3, 2, 1)), oct=-1, arp=lambda f, d: harpsichord(f, d), apat=P(0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5), bass='pluck', bpat=P(0, 2), drums={}, lg=0.22, ag=0.12, bg=0.3, verb=0.4)
W['s01_ukiyoe'] = dict(lead=lambda f, d: shamisen(f, d), pat=P((0, 4, 0.5), (0.5, 4, 0.5), (1, 3, 1), (2.5, 1, 1)), oct=0, arp=lambda f, d: pluck(f, d * 1.5, 0.6, 0.997), apat=P(0, 1.5, 3), bass='sub', bpat=P(0), drums={'taiko': [0, 3]}, pent=True, lg=0.3, ag=0.14, bg=0.25, dg=0.4, verb=0.35)
W['s03_mondrian'] = dict(lead=lambda f, d: piano(f, d * 1.2), pat=P((0, 3, 0.5), (0.75, 4, 0.5), (1.5, 5, 0.5), (2, 4, 0.5), (2.75, 3, 0.5), (3.5, 2, 0.5)), oct=0, bass='pluck', bpat=P(0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5), walking=True, drums={'brush': [0, 1, 2, 3], 'hat': [1, 3]}, lg=0.28, bg=0.3, dg=0.3, verb=0.25)
W['s_warhol'] = dict(lead=lambda f, d: organ(f, d, (1, 0.8, 0.6, 0.4, 0.2), 0.005, 0.05), pat=P((0, 4, 0.5), (0.5, 4, 0.5), (1, 5, 1), (2, 4, 0.5), (2.5, 3, 1.5)), oct=0, bass='saw', bpat=P(0, 1, 2, 3), drums={'kick': [0, 2], 'clap': [1, 3], 'hat': [0.5, 1.5, 2.5, 3.5]}, lg=0.22, bg=0.3, dg=0.35, verb=0.2)
W['s04_manga'] = dict(lead=lambda f, d: fm(f, d, 2.0, 1.2, 3.0), pat=P((0, 4, 0.5), (0.5, 5, 0.5), (1, 6, 1), (2, 5, 0.5), (2.5, 4, 1.5)), oct=0, bass='saw', bpat=P(0, 1.5, 2, 3.5), drums={'kick': [0, 2], 'snare': [1, 3], 'hat': [0.5, 1.5, 2.5, 3.5]}, lg=0.25, bg=0.3, dg=0.32, verb=0.25)
W['s_jigsaw'] = dict(lead=lambda f, d: harp(f, d * 1.5), pat=P((0, 4, 0.5), (0.5, 5, 0.5), (1, 3, 0.5), (1.5, 4, 0.5), (2, 2, 1), (3, 3, 1)), oct=0, bass='sub', bpat=P(0), drums={}, lg=0.3, bg=0.25, verb=0.45)
W['s_crossword'] = dict(lead=lambda f, d: piano(f, d), pat=P((0, 3, 1), (1, 4, 0.5), (1.5, 5, 0.5), (2, 4, 1), (3, 3, 1)), oct=0, bass='pluck', bpat=P(0, 2), drums={'woodblock_hi': [0.5, 1.5, 2.5, 3.5]}, lg=0.28, bg=0.3, dg=0.18, verb=0.3)
W['s_tetris'] = dict(lead=lambda f, d: square(f, d, 0.25), pat=P((0, 5, 0.5), (0.5, 3, 0.25), (0.75, 4, 0.25), (1, 5, 0.5), (1.5, 4, 0.25), (1.75, 3, 0.25), (2, 2, 0.5), (2.5, 2, 0.25), (2.75, 4, 0.25), (3, 5, 1)), oct=0, bass='chip', bpat=P(0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5), drums={'chip': [0, 1, 2, 3]}, crush=True, lg=0.18, bg=0.22, dg=0.25, verb=0.0)
W['s05_pixel'] = dict(lead=lambda f, d: square(f, d, 0.5), pat=P((0, 3, 0.5), (0.5, 4, 0.5), (1, 5, 1), (2, 4, 0.5), (2.5, 3, 0.5), (3, 2, 1)), oct=0, arp=lambda f, d: square(f, d, 0.125) * 0.5, apat=P(0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75), bass='chip', bpat=P(0, 1, 2, 3), drums={'chip': [1, 3]}, crush=True, lg=0.17, ag=0.08, bg=0.22, dg=0.2, verb=0.1)
W['s_mine'] = dict(lead=lambda f, d: epiano(f, d), pat=P((0, 3, 1), (1.5, 4, 0.5), (2, 2, 2)), oct=0, bass='sub', bpat=P(0, 2), drums={'hat': [0.5, 1.5, 2.5, 3.5]}, lg=0.25, bg=0.3, dg=0.12, verb=0.3)
W['s08_crt'] = dict(lead=lambda f, d: square(f, d, 0.5, 0.001, 0.02) * 0.7, pat=P((0, 5, 0.25), (0.5, 4, 0.25), (1, 5, 0.25), (1.5, 3, 0.25), (2, 5, 0.25), (3, 2, 0.25)), oct=0, bass='saw', bpat=P(0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5), drums={'kick': [0, 1, 2, 3]}, lg=0.12, bg=0.28, dg=0.28, verb=0.15)
W['s06_sheet'] = dict(lead=lambda f, d: epiano(f, d), pat=P((0, 3, 1), (1, 2, 1), (2, 4, 1), (3, 3, 1)), oct=0, pad=lambda f, d: organ(f, d, (1, 0.2, 0.1, 0, 0)), bass='pluck', bpat=P(0, 2), drums={'brush': [1, 3]}, lg=0.22, pg=0.08, bg=0.28, dg=0.18, verb=0.3)
W['s07_metro'] = dict(lead=lambda f, d: lp(vibes(f, d), 2600), pat=P((0, 5, 0.5), (0.5, 4, 0.5), (1, 3, 1), (2, 4, 0.5), (2.5, 5, 1.5)), oct=0, bass='saw', bpat=P(0, 0.5, 1.5, 2, 2.5, 3.5), drums={'kick': [0, 2], 'hat': [0.5, 1, 1.5, 2.5, 3, 3.5]}, lg=0.22, bg=0.28, dg=0.25, verb=0.3)
W['s09_manual'] = dict(lead=lambda f, d: pluck(f, d, 0.9, 0.994), pat=P((0, 3, 0.5), (0.5, 4, 0.5), (1, 5, 0.5), (1.5, 4, 0.5), (2, 3, 1), (3, 4, 1)), oct=0, arp=lambda f, d: harp(f, d), apat=P(1, 3), bass='pluck', bpat=P(0, 1, 2, 3), drums={'shaker': [0.5, 1.5, 2.5, 3.5], 'clap': [1, 3]}, lg=0.28, ag=0.12, bg=0.3, dg=0.22, verb=0.25)
W['s_zoom'] = dict(lead=lambda f, d: epiano(f, d * 1.5), pat=P((0, 4, 1.5), (1.5, 3, 0.5), (2, 2, 2)), oct=0, bass='sub', bpat=P(0, 1.75, 2), drums={'kick': [0, 1.75, 2], 'snare': [1, 3], 'hat': [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]}, lofi=True, lg=0.24, bg=0.3, dg=0.25, verb=0.25)
W['s10_xray'] = dict(lead=lambda f, d: sine(f, d, 0.2, 0.4), pat=P((0, 4, 2), (2, 3, 2)), oct=0, pad=lambda f, d: saw(f, d, 900, 0.3, 0.4), bass='sub', bpat=P(0, 2), drums={'kick': [0, 2]}, lg=0.18, pg=0.08, bg=0.3, dg=0.22, verb=0.4)
W['s_tilt'] = dict(lead=lambda f, d: marimba(f, d * 1.2), pat=P((0, 3, 0.5), (0.5, 5, 0.5), (1, 4, 0.5), (1.5, 6, 0.5), (2, 5, 0.5), (2.5, 4, 0.5), (3, 3, 1)), oct=0, arp=lambda f, d: pluck(f, d, 0.8), apat=P(0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5), bass='pluck', bpat=P(0, 2), drums={'shaker': [0.5, 1.5, 2.5, 3.5]}, lg=0.32, ag=0.1, bg=0.28, dg=0.2, verb=0.25)
W['s11_sat'] = dict(lead=lambda f, d: sine(f, d, 0.3, 0.6), pat=P((0, 4, 4)), oct=0, pad=lambda f, d: saw(f, d, 1200, 0.5, 0.6), bass='sub', bpat=P(0), drums={}, lg=0.18, pg=0.1, bg=0.3, verb=0.55)
W['s_film'] = dict(lead=lambda f, d: piano(f, d), pat=P((0, 3, 0.5), (0.5, 4, 0.5), (1, 5, 0.5), (1.5, 4, 0.5), (2, 3, 0.5), (2.5, 2, 0.5), (3, 1, 1)), oct=0, bass='pluck', bpat=P(0, 1, 2, 3), drums={'hat': [0.5, 1.5, 2.5, 3.5]}, tinny=True, lg=0.3, bg=0.25, dg=0.12, verb=0.2)
W['s12_card'] = dict(lead=lambda f, d: piano(f, d * 1.5), pat=P((0, 3, 2), (2, 2, 2)), oct=0, bass='sub', bpat=P(0), drums={}, lg=0.24, bg=0.2, verb=0.4)
W['s13_sub'] = dict(lead=None, bass='sub', bpat=P(0, 2), drums={}, bg=0.22, verb=0.3)
W['s14_bar'] = dict(lead=None, bass=None, drums={})
W['s15_seal'] = dict(lead=None, bass=None, drums={})
W['s16_end'] = dict(lead=None, bass=None, drums={})


def note_of(t, idx, octave, w):
    n = ctone(t, idx, octave)
    return to_pent(n, key_at(t)) if w.get('pent') else n

# mid-film acceleration: the game/computer worlds get a driving kick + 8th hats on top of their own kit
for _id in ('s_tetris', 's05_pixel', 's_mine', 's08_crt', 's06_sheet', 's07_metro'):
    d = dict(W[_id].get('drums') or {}); d['kick'] = sorted(set(d.get('kick', [])) | {0, 1, 2, 3}); d['hat'] = sorted(set(d.get('hat', [])) | {0.5, 1.5, 2.5, 3.5, 1, 3})
    W[_id]['drums'] = d; W[_id]['dg'] = max(W[_id].get('dg', 0.2), 0.24)


# ---- v3: the arc. Thermal opens on a lone piano; climax in the film strip; act three thins out; new worlds
W['s00_thermal'] = dict(lead=lambda f, d: piano2(f, d + 1.2, 0.55), oct=0, pad=lambda f, d: strings(f, d, 0.8, 0.8, 1500), bass='sub', bpat=P(0), drums={}, lg=0.42, pg=0.035, bg=0.22, verb=0.35)
W['s_ice'] = dict(lead=lambda f, d: marimba(f, d * 1.4), oct=0, arp=lambda f, d: pluck(f, d * 1.4, 0.55, 0.997), apat=P(0, 1, 1.5, 2.5, 3), bass='pluck', bpat=P(0, 2, 3.5), drums={'brush': [1, 3], 'woodblock_hi': [3.5]}, lg=0.32, ag=0.12, bg=0.32, dg=0.2, verb=0.35)
W['s_captcha'] = dict(lead=lambda f, d: epiano(f, d * 1.3), oct=0, arp=lambda f, d: square(f, d * 0.5, 0.25, 0.002, 0.05) * 0.5, apat=P(0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5), bass='saw', bpat=P(0, 1, 2, 3), drums={'kick': [0, 1, 2, 3], 'clap': [1, 3], 'hat': [0.5, 1.5, 2.5, 3.5]}, lg=0.28, ag=0.07, bg=0.26, dg=0.22, verb=0.25)
W['s_film'] = dict(lead=lambda f, d: piano2(f, d + 1.0, 0.85), dbl=0.55, oct=0, pad=lambda f, d: strings(f, d, 0.25, 0.4, 3200), arp=lambda f, d: harpsichord(f, d), apat=P(0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5), bass='pluck', bpat=P(0, 1, 2, 3), drums={'kick': [0, 2], 'snare': [1, 3], 'hat': [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]}, lg=0.36, pg=0.08, ag=0.08, bg=0.34, dg=0.2, verb=0.3)
W['s12_card'] = dict(lead=lambda f, d: piano2(f, d + 1.4, 0.6), oct=0, pad=lambda f, d: strings(f, d, 0.6, 0.8, 2000), bass='sub', bpat=P(0), drums={}, lg=0.38, pg=0.05, bg=0.2, verb=0.4)
W['s13_sub'] = dict(lead=lambda f, d: piano2(f, d + 1.6, 0.4), oct=0, bass='sub', bpat=P(0), drums={}, lg=0.26, bg=0.16, verb=0.45)
W['s_danmaku'] = dict(lead=lambda f, d: piano2(f, d + 1.0, 0.5), oct=0, bass='sub', bpat=P(0, 2), drums={'brush': [1, 3]}, lg=0.3, bg=0.18, dg=0.12, verb=0.2, lofi=True)

for _k, _g in {'s_egypt': 0.68, 's_medieval': 0.72, 's07_metro': 0.8, 's08_crt': 0.85, 's04_manga': 0.85, 's_suzhou': 0.85, 's10_xray': 1.1, 's11_sat': 1.15, 's_film': 1.45, 's_captcha': 1.05}.items(): W[_k]['mg'] = _g


def render_world(m):
    w = W.get(m['id']); t0, t1 = m['t0'], m['t0'] + m['dur']
    if not w: return
    a, b = max(0, t0 - 0.3), t1 + 0.5  # overlap: equal-power cross-fade at boundaries, tails ring into the next world
    buf = np.zeros((int((b - a + 3) * SR), 2))
    def put(t, x, g, pan=0.0):
        i = int((t - a) * SR); x = stereo(x, pan) if x.ndim == 1 else x; x = x[: len(buf) - i]; buf[i:i + len(x)] += x * g
    bar0 = T0 + np.floor((a - T0) / BAR) * BAR
    for bs in np.arange(bar0, b, BAR):
        if w.get('lead'):
            for (bt, n, ln) in THEME[bar_index(bs)]:
                t = bs + bt * BEAT
                if not (a <= t < b): continue
                n = n + key_at(t) + 12 * w.get('oct', 0) + w.get('transpose', 0)
                if w.get('pent'): n = to_pent(n, key_at(t))
                put(t, w['lead'](mtof(n), ln * BEAT + 0.25), w['lg'], 0.12)
                if w.get('dbl'): put(t, w['lead'](mtof(n - 12), ln * BEAT + 0.25), w['lg'] * w['dbl'], -0.12)
        if w.get('arp'):
            for k, bt in enumerate(w['apat']):
                t = bs + bt * BEAT
                if a <= t < b: put(t, w['arp'](mtof(note_of(t, k % 3, 0, w)), 0.6), w.get('ag', 0.12), -0.3 + 0.2 * (k % 3))
        if w.get('pad'):
            t = bs
            for half in (0, 1):
                th = t + half * BAR / 2
                if a <= th + 0.01 < b:
                    for k in range(3): put(max(a, th), w['pad'](mtof(ctone(th, k + 1, 0)), BAR / 2 + 0.15), w.get('pg', 0.12), -0.4 + 0.4 * k)
        if w.get('bass'):
            for k, bt in enumerate(w['bpat']):
                t = bs + bt * BEAT
                if not (a <= t < b): continue
                root = chord_at(t)[0] - 24
                if w.get('walking'): root += [0, 4, 7, 9, 12, 9, 7, 4][k % 8]
                put(t, bass(mtof(root), BEAT * (1 if len(w['bpat']) > 2 else 2) + 0.05, w['bass']), w.get('bg', 0.3))
        for name, beats in (w.get('drums') or {}).items():
            for bt in beats:
                t = bs + bt * BEAT
                if not (a <= t < b): continue
                x = {'kick': lambda: kick(), 'snare': lambda: snare(), 'hat': lambda: hat(), 'shaker': lambda: shaker(), 'clap': lambda: clap(), 'brush': lambda: brush(), 'woodblock': lambda: woodblock(), 'woodblock_hi': lambda: woodblock(1600, 0.08), 'drum_lo': lambda: frame_drum(True), 'drum_hi': lambda: frame_drum(False), 'taiko': lambda: taiko(), 'chip': lambda: chip_noise()}[name]()
                if name in ('hat', 'shaker', 'woodblock_hi', 'chip'): x = warm(x, 5000, 0.35) * 0.6  # tame the ticking top end
                put(t, x, w.get('dg', 0.25), 0.1 if name in ('hat', 'shaker') else 0)
    mono = buf.mean(1)
    if w.get('crush'): buf = stereo(bitcrush(mono, 5, 4), 0)
    if w.get('lofi'): buf = stereo(lp(mono, 3500) + 0.01 * noise(len(mono) / SR)[: len(mono)], 0)
    if w.get('tinny'): buf = stereo(tele(mono) * 1.4, 0)
    if w.get('verb'): wet = reverb(buf.mean(1), w['verb'], 1.0); buf = buf + stereo(wet[: len(buf)] - buf.mean(1), 0) * 0.4
    # fade edges (cross-fade with neighbours)
    n = int((b - a) * SR); buf = buf[:n]; fi = int(0.3 * SR); fo = int(0.5 * SR)
    buf[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi))[:, None]; buf[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))[:, None]
    buf = buf - lp(buf.T, 110, 2).T * 0.4  # less low-mid mud
    add(MUS, a, buf, w.get('mg', 1.0))


for m in TL: render_world(m)

# ---- the arc: a string section under everything from the history worlds to the climax, then thinning out
ARC = [(SC['s00_thermal']['t0'] + 6, 0.0), (SC['s_egypt']['t0'], 0.035), (SC['s03_mondrian']['t0'], 0.05), (SC['s_tetris']['t0'], 0.03), (SC['s09_manual']['t0'], 0.06),
       (SC['s10_xray']['t0'], 0.09), (SC['s_film']['t0'], 0.12), (SC['s12_card']['t0'] + 3, 0.09), (SC['s13_sub']['t0'], 0.05), (SC['s_danmaku']['t0'] + 3, 0.03), (SC['s14_bar']['t0'] + 1.0, 0.0)]
def arc_g(t):
    xs, ys = zip(*ARC); return float(np.interp(t, xs, ys, left=0, right=0))
STR = np.zeros((N, 2))
t = T0
while t < SC['s14_bar']['t0'] + 1.5:
    g = arc_g(t + 0.5)
    if g > 0.001:
        for k in range(4):
            n = ctone(t, k, 0) - (12 if k == 0 else 0)
            add(STR, t, strings(mtof(n), 1.25, 0.3, 0.5, 2400), g, -0.5 + k * 0.33)
    t += 1.0
add(MUS, 0, hall(STR, 0.35, 2.8), 1.0)
CEL = np.zeros((N, 2)); t = SC['s_egypt']['t0']
while t < SC['s14_bar']['t0']:
    g = arc_g(t + 0.5) * 2.2
    if g > 0.02:
        for half, k in ((0, 0), (1.0, 1)):
            th = t + half; root, iv = chord_at(th); n = root - 12 + iv[k]
            if n > 55: n -= 12
            add(CEL, th, bowed(mtof(n), 1.05, 1300), g, 0.25)
    t += BAR
add(MUS, 0, hall(CEL, 0.3, 2.4), 1.0)
# the lift into the new key (x-ray): a rising swell
add(MUS, KEYUP[0] - 1.2, hall(strings(mtof(62), 1.6, 1.2, 0.3, 3000) + strings(mtof(66), 1.6, 1.2, 0.3, 3000), 0.3), 0.12)

# ---------------- the cat: meow (look) + motif + purr (sit), footsteps while it walks ----------------
DUCK = []  # moments the music steps back so the cat's little trill is heard
TIMBRE = {'s05_pixel': 'chip', 's_tetris': 'chip', 's_mine': 'chip', 's08_crt': 'chip', 's00_thermal': 'soft', 's_film': 'tele', 's14_bar': 'soft'}
for i, m in enumerate(TL):
    if m.get('sit') is None or m['id'] in ('s16_end',): continue
    w = W.get(m['id'], {}); ts = m['t0'] + m['sit']
    kind = TIMBRE.get(m['id'], 'voice')
    mw = meow(0.5, 520 + (i % 5) * 25)
    if kind == 'chip':
        mw = np.zeros(int(0.5 * SR)); a1 = square(880, 0.18, 0.5, 0.002, 0.05, 0.4); a2 = square(660, 0.25, 0.5); mw[: len(a1)] += a1; i2 = int(0.2 * SR); mw[i2:i2 + len(a2)] += a2[: len(mw) - i2]; mw = bitcrush(mw, 5, 4) * 0.5
    if kind == 'tele': mw = tele(mw) * 1.2
    if kind == 'soft': mw = lp(mw, 1800) * 0.8
    add(CAT, ts, mw, 0.9, 0.0)
    lead = w.get('lead')
    if lead:  # the motif on the world's own instrument: a falling third
        n1, n2 = ctone(ts, 1, 2), ctone(ts, 0, 2)
        add(CAT, ts, lead(mtof(n1), 0.45), 0.35, 0.2); add(CAT, ts + 0.5, lead(mtof(n2), 0.9), 0.35, 0.2)
    if kind != 'chip': add(CAT, ts + 0.55, mrrp(0.34, 470 + (i % 4) * 20), 1.0); add(CAT, ts + 0.8, soft_purr(0.8), 0.3)
    DUCK.append(ts + 0.55)

# footsteps of the one cat between worlds (same rule as V.gcat: from a.t1-0.9 to b.t0+arr)
NOWALK = {'s15_seal', 's16_end', 's_intro', 'test'}
for a, b in zip(TL, TL[1:]):
    if a['id'] in NOWALK or b['id'] in NOWALK or a['id'] in ('s14_bar', 's13_sub'): continue
    t0, t1 = a['t0'] + a['dur'] - 0.9, b['t0'] + (b.get('arr') or 0)
    k0 = int(np.ceil(t0 * 1.7 * 2)); k1 = int(t1 * 1.7 * 2)
    for k in range(k0, k1): add(SFX, k / 3.4, paw(), 0.25, -0.2 if k % 2 else 0.2)

# ---------------- transitions ----------------
def whoosh(d=0.9, up=True):
    t = T(d); f = np.linspace(400, 3000, len(t)) if up else np.linspace(3000, 400, len(t)); x = noise(d); y = np.zeros_like(x)
    for i in range(0, len(x), 1200): y[i:i + 1200] = bp(x[max(0, i - 2000): i + 1200], f[i] * 0.6, f[i] * 1.4)[-len(x[i:i + 1200]):]
    return y * np.sin(np.pi * t / d) ** 2 * 0.7


def shimmer(d=1.0):
    t = T(d); x = sum(fm(mtof(84 + k * 7), d, 3.5, 1.2, 2.5) * np.exp(-((t - k * 0.06) ** 2) * 0) for k in range(4)); return x * np.sin(np.pi * t / d) * 0.25


def mx(*parts):
    """mix arrays of different lengths; a part may be (offset_seconds, array)."""
    parts = [p if isinstance(p, tuple) else (0.0, p) for p in parts]; n = max(int(o * SR) + len(x) for o, x in parts); y = np.zeros(n)
    for o, x in parts: i = int(o * SR); y[i:i + len(x)] += x
    return y


TRSFX = {
    'morph': lambda: mx(whoosh(1.3) * 0.35, *[(0.15 + k * 0.07, hp(noise(0.05), 2500) * np.exp(-T(0.05) * 60) * 0.5) for k in range(12)], (0.95, woodblock(1800, 0.04) * 0.6)),
    'iris': lambda: mx(shimmer(1.0), whoosh(0.9) * 0.3), 'scan': lambda: mx(whoosh(0.9), 0.2 * sine(120, 0.9)), 'mosaic': lambda: mx(*[(rng.uniform(0, 0.8), woodblock(rng.uniform(1500, 3500), 0.05) * 0.25) for _ in range(30)]),
    'flash': lambda: mx(glock(mtof(96), 1.0) * 0.6, shimmer(0.7)), 'doors': lambda: mx(lp(noise(0.9), 1200) * np.sin(np.pi * T(0.9) / 0.9) * 0.6, woodblock(400, 0.2)),
    'roll': lambda: lp(noise(1.0), 300) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * T(1.0))) * np.sin(np.pi * T(1.0) / 1.0) * 1.4, 'shatter': lambda: hp(noise(0.7), 2000) * np.exp(-T(0.7) * 5) * 0.8,
    'cells': lambda: mx(*[(k * 0.05, woodblock(2400, 0.04) * 0.3) for k in range(12)]), 'pixel': lambda: bitcrush(whoosh(0.7, False), 3, 16),
    'crt': lambda: mx(sine(15000, 0.3) * 0.08, lp(noise(0.12), 3000) * 0.8, sine(80, 0.4) * np.exp(-T(0.4) * 8)), 'out': lambda: whoosh(1.0, False),
    'dissolve': lambda: np.zeros(10), 'slow': lambda: np.zeros(10),
}
for a, b in zip(TL, TL[1:]):
    tr = a.get('tr'); bt = b['t0']
    if tr == 'stamp': continue
    x = TRSFX.get(tr, lambda: np.zeros(10))(); add(SFX, bt - len(x) / SR / 2, x, 0.5)

# ---------------- in-world events (scene-local times) ----------------
def thud(d=0.6):
    return kick(d, 120, 40) * 1.2 + lp(noise(d), 400) * np.exp(-T(d) * 20) * 0.6


def clack():
    return woodblock(rng.uniform(700, 1300), 0.1)


def ding(f=1318.5):
    return fm(f, 1.2, 1.0, 0.8, 2.5) * 0.6


def blip(f=880, d=0.05):
    return square(f, d, 0.5) * 0.4


def keys(n=12, d=1.2):
    x = np.zeros(int(d * SR))
    for k in range(n):
        i = int(rng.uniform(0, d - 0.06) * SR); c = woodblock(rng.uniform(2500, 4000), 0.04) * 0.5; x[i:i + len(c)] += c[: len(x) - i]
    return x


def tear():
    return hp(noise(0.35), 1500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 40 * T(0.35)))) * np.exp(-T(0.35) * 4) * 0.6


def chime(notes=(76, 72, 67, 72)):
    x = np.zeros(int(1.6 * SR))
    for k, n in enumerate(notes):
        y = vibes(mtof(n), 1.0); i = int(k * 0.3 * SR); x[i:i + len(y)] += y[: len(x) - i]
    return x * 0.5


def pour(d=2.0):
    return bp(noise(d), 600, 2400) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * T(d))) * 0.15


def glug(d=0.9):
    t = T(d); x = np.zeros(len(t))
    for k in range(7):
        t0 = k * d / 7.5; i = int(t0 * SR); tt = T(0.09); f = 260 + 140 * k + 120 * np.sin(k)
        b = np.sin(2 * np.pi * np.cumsum(f * (1 + 2.5 * tt)) / SR) * np.exp(-tt * 40); x[i:i + len(b)] += b[: len(x) - i]
    return x * 0.5 + lp(noise(d), 600)[: len(x)] * np.sin(np.pi * t / d) * 0.15
def crackle(d=0.8):
    x = np.zeros(int(d * SR)); r = np.random.default_rng(4)
    for k in range(40): i = int(r.uniform(0, d - 0.01) * SR); c = hp(noise(0.006), 4000); x[i:i + len(c)] += c * r.uniform(0.2, 1)
    return x * 0.35
EV = {
    's_ice': [(1.3, lambda: glock(mtof(96), 0.6) * 0.25), (2.15, lambda: glug(0.9)), (3.08, lambda: sine(180, 0.25, 0.005, 0.2) * np.exp(-T(0.25) * 10)), (3.4, lambda: brush(0.5)), (3.9, lambda: crackle(0.8)), (4.95, lambda: glug(0.55)[::-1] * 0.7)],
    's_captcha': [(2.4, lambda: lp(woodblock(1500, 0.04), 3000)), (2.7, lambda: whoosh(0.35) * 0.3), (3.45, lambda: lp(woodblock(1500, 0.04), 3000)), (3.75, lambda: whoosh(0.35) * 0.3)] + [(4.45 + k * 0.09, (lambda n=n: marimba(mtof(n), 0.5) * 0.45)) for k, n in enumerate([72, 74, 76, 79, 81, 84, 86, 88])] + [(5.75, lambda: woodblock(2000, 0.04)), (6.0, lambda: square(110, 0.35, 0.5) * 0.25)],
    's_danmaku': [(0.4, lambda: whoosh(1.3, False) * 0.4)] + [(0.7 + k * 0.45, (lambda k=k: lp(blip(900 + 150 * (k % 3), 0.02), 2500) * 0.18)) for k in range(9)] + [(1.7 + k * 0.29, lambda: paw()) for k in range(4)] + [(3.6, lambda: mx(blip(1320, 0.05), (0.06, blip(1760, 0.08)))), (4.4, lambda: marimba(1046.5, 0.5) * 0.4), (4.6, lambda: marimba(1318.5, 0.5) * 0.4)],
    's00_thermal': [(0.0, lambda: lp(noise(12), 200) * 0.05), (6.9, lambda: blip(1760, 0.08)), (7.0, lambda: blip(2349, 0.12))],
    's_egypt': [(1.3, clack), (1.45, clack), (1.6, clack), (1.8, clack)],
    's_roman': [(1.0, lambda: frame_drum(False) * 0.4), (2.6, lambda: shimmer(1.2) * 0.5)],
    's_type': [(0.6, clack), (1.15, lambda: woodblock(500, 0.15)), (2.6, lambda: whoosh(0.6) * 0.5), (3.4, lambda: brush(0.4))],
    's_medieval': [(1.3, lambda: brush(0.5))],
    's02_glass': [(1.7, lambda: tubular(mtof(64), 3.0) * 0.6)],
    's_suzhou': [(1.0, lambda: chime((88, 91, 86)) * 0.5)],
    's_vermeer': [(0.0, pour), (2.8, lambda: shimmer(1.2) * 0.5)],
    's01_ukiyoe': [(2.0, tear), (2.3, lambda: hp(noise(0.25), 3000) * 0.25)],
    's03_mondrian': [(3.4, lambda: lp(noise(1.6), 250) * 0.8 * np.sin(np.pi * T(1.6) / 1.6))],
    's_warhol': [(1.3, lambda: whoosh(0.4)), (1.6, lambda: hp(noise(0.3), 3000) * 0.3)],
    's_jigsaw': [(2.6, lambda: woodblock(2000, 0.06) * 0.8)],
    's_crossword': [(2.4, lambda: brush(0.3)), (2.6, lambda: hp(noise(0.5), 2500) * np.exp(-T(0.5) * 2) * 0.2)],
    's_tetris': [(k * 0.106 + 0.3, lambda: blip(440, 0.03)) for k in range(16)] + [(2.0, lambda: blip(220, 0.08))] + [(2.2 + k * 0.1, lambda: blip(1760 if k % 2 else 1320, 0.05)) for k in range(7)] + [(2.95, lambda: square(523, 0.4, 0.5) * 0.4)],
    's05_pixel': [(0.4, lambda: blip(1320, 0.08)), (0.8, lambda: blip(660, 0.04)), (0.9, lambda: blip(660, 0.04)), (3.0, lambda: square(1046, 0.12, 0.25) * 0.4), (3.15, lambda: square(1568, 0.15, 0.25) * 0.4)],
    's_mine': [(0.15 + k * 0.11, lambda k=k: woodblock(1400 + 300 * (k % 3), 0.02) * 0.35) for k in range(9)] + [(0.0, lambda: lp(noise(1.2), 900) * np.sin(np.pi * T(1.2) / 1.2) * 0.25), (1.35, lambda: woodblock(3000, 0.03)), (1.45, lambda: woodblock(2600, 0.03))],
    's08_crt': [(0.0, lambda: keys(30, 1.6)), (1.25, lambda: blip(220, 0.25))],
    's06_sheet': [(1.4, lambda: whoosh(0.4) * 0.4), (2.6, lambda: ding(1046.5))],
    's07_metro': [(1.3, lambda: lp(chime((76, 79, 84, 79)), 2200) * 0.8), (2.4, lambda: lp(blip(1000, 0.3), 2000) * 0.4)],
    's09_manual': [(1.6, lambda: woodblock(300, 0.2) * 0.8), (2.4, lambda: brush(0.4))],
    's_zoom': [(2.8, lambda: mx(marimba(784, 0.5) * 0.6, (0.12, marimba(1046.5, 0.5) * 0.5)))],
    's10_xray': [(0.0, lambda: sine(60, 2.0) * 0.15), (1.4, lambda: blip(2000, 0.12)), (1.6, lambda: blip(2000, 0.12)), (2.8, lambda: lp(noise(0.8), 300) * 0.3)],
    's_tilt': [(0.9 + k * 0.333, lambda: lp(woodblock(1100, 0.02), 2200) * 0.22) for k in range(12)] + [(0.1, lambda: lp(saw(55, 1.7) * np.sin(np.pi * T(1.7) / 1.7) ** 0.5, 400) * 0.25), (2.33, lambda: bp(noise(0.35), 2000, 3200) * np.exp(-T(0.35) * 6) * 0.25),
               (2.42, lambda: lp(mx(square(392, 0.16, 0.5) + square(494, 0.16, 0.5), (0.22, square(392, 0.3, 0.5) + square(494, 0.3, 0.5))), 1800) * 0.22)],
    's11_sat': [(0.4, lambda: blip(1500, 0.12)), (2.6, lambda: blip(1760, 0.1)), (2.75, lambda: blip(2349, 0.15))],
    's_film': [(0.0, lambda: (0.15 * np.sign(np.sin(2 * np.pi * 24 * T(6)))) * lp(noise(6), 2000) * 0.3), (3.0, lambda: hp(noise(0.5), 3000) * 0.15)],
    's12_card': [(3.4, lambda: hp(noise(0.3), 2500) * 0.2)],
    's13_sub': [(1.9, lambda: hp(noise(0.4), 2000) * 0.2)],
    's14_bar': [(0.0, lambda: lp(noise(8), 150) * 0.04), (2.95, lambda: thud(0.4) * 0.6), (6.6, lambda: woodblock(150, 0.3) * 1.2), (6.85, lambda: woodblock(130, 0.3))],
}
# cold open: seven landings, one hit each, then the title
intro = next(m for m in TL if m['id'] == 's_intro')
PRE = 1.3
add(MUS, intro['t0'], lp(noise(PRE + 0.3), 140) * np.sin(np.pi * T(PRE + 0.3) / (PRE + 0.3)) * 0.12, 1.0)
add(MUS, intro['t0'] + 0.25, hall(piano2(mtof(88), 2.2, 0.35), 0.5)[: int(2.2 * SR)], 0.35)
for k in range(7):
    t = intro['t0'] + PRE + k * 0.4
    add(SFX, t, mx(kick(0.3, 180, 50), hp(noise(0.08), 4000) * np.exp(-T(0.08) * 40) * 0.5), 0.7, 0.0)
    add(CAT, t + 0.03, meow(0.22, 560 + k * 60, 1.1), 0.5, -0.3 + 0.1 * k)
    add(CAT, t + 0.2, mrrp(0.18, 470 + k * 15), 0.2)
tt = intro['t0'] + PRE + 2.8
add(SFX, tt, thud(1.0), 0.9)
add(MUS, tt + 0.05, hall(piano2(mtof(48), 3.0, 0.7) + piano2(mtof(64), 3.0, 0.6) + piano2(mtof(71), 3.0, 0.55) + piano2(mtof(76), 3.0, 0.6), 0.4)[: int(3.2 * SR)], 0.55)
add(CAT, tt + 0.95, lp(meow(0.4, 600), 2500), 0.55)
add(SFX, intro['t0'] + intro['dur'] - 0.25, whoosh(0.5) * 0.5, 0.5)
# researcher captions: a soft documentary tick when each box appears
CAPS = {'s00_thermal': [7.3, 8.6, 10.1], 's_egypt': [0.35], 's03_mondrian': [0.35], 's_tetris': [0.3], 's08_crt': [0.3], 's_zoom': [0.35], 's11_sat': [0.35], 's_film': [0.35], 's_captcha': [0.3]}
for m in TL:
    for u in CAPS.get(m['id'], []): add(SFX, m['t0'] + u, lp(mx(marimba(523.25, 0.25), marimba(784, 0.2) * 0.4), 2500), 0.22)

for m in TL:
    for (u, fn) in EV.get(m['id'], []):
        add(SFX, m['t0'] + u, fn(), 0.55)

# ---------------- act three: the stamp, the scroll, the silence, the end ----------------
bar = next(m for m in TL if m['id'] == 's14_bar'); seal = next(m for m in TL if m['id'] == 's15_seal'); end = next(m for m in TL if m['id'] == 's16_end')
stamp_t = seal['t0'] - 1.3 / 2 + 0.3 * 1.3 + 0.12
add(SFX, stamp_t, thud(1.2), 1.0)
# the scroll: guqin-like plucks and a breathy xiao, sparse, after a beat of silence
# the guqin plays the theme, slowly and pentatonic, as the cat walks the scroll
k = 0
for bi in range(4):
    for (bt, n, ln) in THEME[bi]:
        tt = seal['t0'] + 1.2 + (bi * 4 + bt) * 0.62
        if tt > seal['t0'] + seal['sit'] + 0.4: break
        add(MUS, tt, hall(guqin(mtof(to_pent(n - 12)), 2.4), 0.35)[: int(2.6 * SR)], 0.3, -0.2 + 0.1 * (k % 3)); k += 1
add(MUS, seal['t0'] + 3.4, hall(flute(mtof(79), 3.0, 0.2, 0.8), 0.45)[: int(4 * SR)], 0.13, 0.3)
add(MUS, seal['t0'] + 7.4, hall(flute(mtof(76), 3.2, 0.2, 0.8), 0.45)[: int(4 * SR)], 0.12, 0.3)
add(MUS, seal['t0'] + 1.0, lp(noise(10), 120) * 0.05, 1.0)
seal_hit = seal['t0'] + seal['sit'] + 0.6
add(SFX, seal_hit, mx(thud(0.8), woodblock(220, 0.3)), 1.0)
# hard silence after the seal: duck everything for ~1.4 s
i0 = int(seal_hit * SR + 0.25 * SR); i1 = int((seal_hit + 1.6) * SR)
for bus in (MUS, CAT): bus[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None] ** 0.2 * 0 + 0
# end: a soft piano motif under the cards
# end: the theme once more on a lone piano, slower, under the credits; it resolves when the eyes open
EB = 0.78
for bi in range(4):
    for (bt, n, ln) in THEME[bi]:
        tt = end['t0'] + 0.4 + (bi * 4 + bt) * EB
        add(MUS, tt, hall(piano2(mtof(n), ln * EB + 1.6, 0.5), 0.4)[: int((ln * EB + 2.2) * SR)], 0.36, 0.1)
    r, iv = PROG[(bi * 2) % 16]
    for j, v in enumerate(iv[:3]): add(MUS, end['t0'] + 0.4 + bi * 4 * EB, hall(piano2(mtof(r - 12 + v), 4 * EB + 1.2, 0.35), 0.4)[: int((4 * EB + 1.8) * SR)], 0.22, -0.2)
fin = end['t0'] + 12.3
for j, n in enumerate([48, 55, 64, 71, 76]): add(MUS, fin + j * 0.06, hall(piano2(mtof(n), 4.5, 0.45), 0.45)[: int(5 * SR)], 0.24, -0.3 + j * 0.15)
add(CAT, end['t0'] + 12.4, lp(meow(0.45, 600), 2500), 0.6)
add(CAT, end['t0'] + 12.95, mrrp(0.32, 440), 0.45)
add(CAT, end['t0'] + 13.3, soft_purr(1.4), 0.22)

# ---------------- mix ----------------
_dk = np.ones(N)
for d0 in DUCK:
    i0, i1 = int((d0 - 0.08) * SR), int((d0 + 0.45) * SR); L = i1 - i0
    if 0 <= i0 and i1 < N: _dk[i0:i1] = np.minimum(_dk[i0:i1], 1 - 0.4 * np.sin(np.pi * np.linspace(0, 1, L)) ** 0.6)
MUS = MUS * _dk[:, None]
MUS = warm(hall(chorus(MUS), 0.17, 2.2), 6000, 0.5); SFX = warm(SFX, 7000, 0.6); CAT = hall(CAT, 0.1, 1.6)
mix = MUS * 0.9 + SFX * 0.8 + CAT * 1.0
mix = hp(mix.T, 32).T
mix = glue(mix, np.sqrt(np.mean(mix ** 2)) * 1.6, 2.2)
rms = np.sqrt(np.mean(mix ** 2)); mix *= 0.12 / (rms + 1e-9)  # ≈ −16…−14 LUFS for this material
mix = np.tanh(mix * 1.1) * 0.93  # soft limiter (peak < 0.93)
mix = mix[: int((DUR - 1.0) * SR)]
import scipy.io.wavfile as wf
wf.write(os.path.join(ROOT, 'mix.wav'), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('mix.wav', mix.shape[0] / SR, 's  peak', np.max(np.abs(mix)).round(3), 'rms', np.sqrt(np.mean(mix ** 2)).round(3))
