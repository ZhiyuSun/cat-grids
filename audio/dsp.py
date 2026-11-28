"""dsp.py — a small synthesis kit: every sound in the film is made here (no samples)."""
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)


def T(d):
    return np.arange(int(max(0.0, d) * SR)) / SR


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, a=0.005, d=0.1, s=0.6, r=0.2, dur=None):
    """ADSR over n samples; dur = time before release starts (s)."""
    t = np.arange(n) / SR
    dur = dur if dur is not None else max(0, n / SR - r)
    e = np.where(t < a, t / max(a, 1e-6), np.where(t < a + d, 1 - (1 - s) * (t - a) / max(d, 1e-6), s))
    rel = np.clip((t - dur) / max(r, 1e-6), 0, 1)
    return e * (1 - rel)


def lp(x, f, o=2):
    b, a = signal.butter(o, min(0.99, f / (SR / 2)), 'low'); return signal.lfilter(b, a, x)


def hp(x, f, o=2):
    b, a = signal.butter(o, max(1e-4, f / (SR / 2)), 'high'); return signal.lfilter(b, a, x)


def bp(x, lo, hi, o=2):
    b, a = signal.butter(o, [max(1e-4, lo / (SR / 2)), min(0.99, hi / (SR / 2))], 'band'); return signal.lfilter(b, a, x)


def reso(x, f, q=8):
    b, a = signal.iirpeak(min(0.99, f / (SR / 2)), q); return signal.lfilter(b, a, x)


def noise(d):
    return rng.standard_normal(int(d * SR))


# ---------------- tonal instruments ----------------
def pluck(f, d=1.2, bright=0.5, decay=0.996):
    """Karplus–Strong string: lute, lyre, shamisen, guzheng, harpsichord, harp."""
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p) * 0.8
    buf = lp(buf, 800 + bright * 9000, 1)
    out = np.zeros(n); i = 0
    while i < n:
        k = min(p, n - i); out[i:i + k] = buf[:k]
        nb = decay * 0.5 * (buf + np.roll(buf, -1)); buf = nb; i += k
    return out * env(n, 0.001, 0.05, 1, min(0.3, d * 0.3))


def shamisen(f, d=0.8):
    x = pluck(f, d, 0.95, 0.993); buzz = np.tanh(x * 3) * 0.4; return (x * 0.7 + buzz) + 0.25 * noise(d)[: len(x)] * np.exp(-T(d)[: len(x)] * 60) * 0.3


def harpsichord(f, d=0.9):
    return pluck(f, d, 1.0, 0.995) + 0.4 * pluck(f * 2, d, 1.0, 0.993)


def sine(f, d, a=0.01, r=0.3, vib=0.0, vr=5.0):
    t = T(d); ph = 2 * np.pi * f * t + vib * np.sin(2 * np.pi * vr * t) * (f / vr) * 0.002 * 2 * np.pi
    return np.sin(ph) * env(len(t), a, 0.1, 0.9, r)


def organ(f, d, drawbars=(1, 0.6, 0.4, 0.25, 0.15), a=0.04, r=0.25):
    t = T(d); x = sum(w * np.sin(2 * np.pi * f * h * t) for h, w in zip((1, 2, 3, 4, 6), drawbars))
    return x / sum(drawbars) * env(len(t), a, 0.1, 0.9, r)


def square(f, d, duty=0.5, a=0.002, r=0.05, slide=0.0):
    t = T(d); ff = f * (1 + slide * t / max(d, 1e-6)); ph = np.cumsum(ff) / SR
    return (np.where(np.mod(ph, 1) < duty, 1.0, -1.0)) * env(len(t), a, 0.05, 0.8, r) * 0.5


def tri(f, d, a=0.002, r=0.05):
    t = T(d); ph = np.mod(f * t, 1); return (4 * np.abs(ph - 0.5) - 1) * env(len(t), a, 0.05, 0.9, r)


def saw(f, d, cutoff=2400, a=0.02, r=0.2):
    t = T(d); x = 2 * np.mod(f * t, 1) - 1; return lp(x, cutoff) * env(len(t), a, 0.2, 0.8, r)


def fm(f, d, ratio=3.5, index=3.0, decay=4.0, a=0.002):
    """FM bell / glockenspiel / vibraphone / electric piano."""
    t = T(d); m = index * np.exp(-t * decay * 0.6) * np.sin(2 * np.pi * f * ratio * t)
    return np.sin(2 * np.pi * f * t + m) * np.exp(-t * decay) * np.minimum(1, t / a)


def vibes(f, d=1.6):
    t = T(d); return fm(f, d, 4.0, 1.4, 2.2) * (1 + 0.25 * np.sin(2 * np.pi * 5.5 * t))


def glock(f, d=1.2):
    return fm(f, d, 3.5, 2.0, 3.5) * 0.8 + fm(f * 2.76, d, 1.0, 0.2, 6) * 0.2


def epiano(f, d=1.2):
    return fm(f, d, 1.0, 1.6, 2.4) * 0.8 + fm(f, d, 14.0, 0.6, 9) * 0.2


def piano(f, d=1.4):
    t = T(d); x = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * np.exp(-t * (1.6 + k * 0.9)) / k for k in range(1, 7))
    return x * np.minimum(1, t / 0.003) * 0.8


def flute(f, d, breath=0.12, vib=0.6):
    """ney / xiao / medieval flute: sine + 2nd harmonic + breath, with delayed vibrato."""
    t = T(d); v = 1 + 0.006 * vib * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.4)
    ph = 2 * np.pi * np.cumsum(f * v) / SR
    x = np.sin(ph) + 0.2 * np.sin(2 * ph) + breath * bp(noise(d), f * 0.8, f * 3)[: len(t)]
    return x * env(len(t), 0.06, 0.1, 0.85, 0.25)


def bowed(f, d, cutoff=1800):
    """viol / bass: filtered saw with slow attack."""
    t = T(d); v = 1 + 0.004 * np.sin(2 * np.pi * 5 * t); ph = np.cumsum(f * v) / SR
    return lp(2 * np.mod(ph, 1) - 1, cutoff) * env(len(t), 0.08, 0.1, 0.9, 0.2)


def bass(f, d, kind='pluck'):
    if kind == 'sub': return np.sin(2 * np.pi * f * T(d)) * env(int(d * SR), 0.005, 0.1, 0.8, 0.1)
    if kind == 'saw': return saw(f, d, 600, 0.005, 0.08)
    if kind == 'chip': return tri(f, d) * 0.8
    return pluck(f, d, 0.2, 0.998) * 1.4


# ---------------- percussion ----------------
def kick(d=0.35, f0=150, f1=48):
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * 35); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def snare(d=0.22):
    t = T(d); return (0.6 * hp(noise(d), 1500) + 0.4 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 22)


def hat(d=0.06, open_=False):
    t = T(d if not open_ else 0.25); return hp(noise(len(t) / SR), 7000) * np.exp(-t * (60 if not open_ else 14)) * 0.5


def shaker(d=0.08):
    t = T(d); return bp(noise(d), 4000, 10000) * np.sin(np.pi * t / d) * 0.4


def woodblock(f=900, d=0.12):
    t = T(d); return reso(noise(d) * np.exp(-t * 80), f, 30) * 4 + np.sin(2 * np.pi * f * t) * np.exp(-t * 40) * 0.3


def frame_drum(low=True, d=0.4):
    t = T(d); f = 90 if low else 260; return np.sin(2 * np.pi * f * t) * np.exp(-t * (8 if low else 18)) + bp(noise(d), 400, 3000) * np.exp(-t * 30) * 0.4


def taiko(d=0.8):
    t = T(d); f = 60 + 40 * np.exp(-t * 20); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * 1.2 + lp(noise(d), 600) * np.exp(-t * 18) * 0.5


def clap(d=0.2):
    t = T(d); x = np.zeros_like(t); n = bp(noise(d), 1000, 4000)
    for k in (0, 0.01, 0.02): x += n * np.exp(-np.maximum(0, t - k) * 60) * (t >= k)
    return x * 0.6


def brush(d=0.18):
    t = T(d); return bp(noise(d), 2000, 9000) * np.sin(np.pi * np.clip(t / d, 0, 1)) * 0.35


def chip_noise(d=0.08):
    n = int(d * SR); x = np.repeat(rng.choice([-1.0, 1.0], n // 40 + 1), 40)[:n]; return x * np.exp(-T(d) * 40) * 0.4


# ---------------- the cat ----------------
def meow(d=0.5, f0=520, bright=1.0):
    """formant-synthesised 'mi-a-u': glottal pulses through moving formants."""
    t = T(d); u = t / d
    f = f0 * (0.85 + 0.55 * np.sin(np.pi * np.clip(u * 1.1, 0, 1)) ** 1.3)
    ph = np.cumsum(f) / SR; src = (2 * np.mod(ph, 1) - 1) + 0.03 * rng.standard_normal(len(t))
    F1 = np.interp(u, [0, 0.35, 0.7, 1], [400, 900, 700, 350]); F2 = np.interp(u, [0, 0.35, 0.7, 1], [2200, 1500, 1100, 800])
    out = np.zeros_like(t); blk = 480
    for i in range(0, len(t), blk):
        seg = src[max(0, i - 2000): i + blk]
        y = reso(seg, F1[i], 6) + 0.6 * reso(seg, F2[i], 9) + 0.25 * reso(seg, 3000 * bright, 12)
        out[i:i + blk] = y[-len(src[i:i + blk]):]
    return out * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.7 * 0.35


def purr(d=1.6, rate=24):
    t = T(d); am = 0.45 + 0.55 * np.clip(np.sin(2 * np.pi * rate * t) * 2, -1, 1) ** 2
    x = lp(noise(d), 180, 2) * 6 + lp(noise(d), 600, 2) * 0.8
    return x * am * env(len(t), 0.15, 0.2, 0.85, 0.4)


def paw(d=0.07):
    t = T(d); return lp(noise(d), 900) * np.exp(-t * 70) * 0.6


# ---------------- effects ----------------
def reverb(x, mix=0.25, size=1.0, damp=4000):
    combs = [int(SR * s * size) for s in (0.0297, 0.0371, 0.0411, 0.0437)]; y = np.zeros(len(x) + int(SR * 1.5 * size))
    xx = np.concatenate([x, np.zeros(len(y) - len(x))]); wet = np.zeros_like(y)
    for c in combs:
        b = np.zeros(c + 1); b[0] = 1; a = np.zeros(c + 1); a[0] = 1; a[c] = -0.82
        wet += signal.lfilter(b, a, lp(xx, damp, 1))
    for ap in (225, 556, 441):
        b = np.zeros(ap + 1); b[0] = -0.5; b[ap] = 1; a = np.zeros(ap + 1); a[0] = 1; a[ap] = -0.5; wet = signal.lfilter(b, a, wet)
    return (1 - mix) * xx + mix * wet / len(combs)


def bitcrush(x, bits=5, down=6):
    y = np.repeat(x[::down], down)[: len(x)]; q = 2 ** bits; return np.round(y * q) / q


def tele(x):
    return np.tanh(bp(x, 350, 3200) * 2) * 0.7


def stereo(x, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4); return np.stack([x * l, x * r], 1)


# ---------------- v3 additions: richer piano, string section, hall reverb, master bus ----------------
def piano2(f, d=2.0, vel=0.8):
    """inharmonic partials with per-partial decay, two slightly detuned strings, hammer thump, soft release."""
    t = T(d); B = 0.00025 * (f / 261.6) ** 0.5; x = np.zeros(len(t))
    for k in range(1, 11):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 16000: break
        a = (vel ** (0.6 + k * 0.12)) / k ** 1.1; dk = 0.8 + k * 0.55 + f / 900
        x += a * (np.sin(2 * np.pi * fk * t) + 0.6 * np.sin(2 * np.pi * fk * 1.0012 * t + k)) * np.exp(-t * dk)
    thump = lp(noise(0.03), 900)[: len(t)] * 0.15 * vel; x[: len(thump)] += thump * np.exp(-np.arange(len(thump)) / SR * 120)
    return x * np.minimum(1, t / 0.002) * 0.45 * env(len(t), 0.001, 0.01, 1, min(0.35, d * 0.3))


def strings(f, d, a=0.35, r=0.6, bright=2600):
    """a small section: 5 detuned saws per note, slow bow, gentle vibrato, low-passed."""
    t = T(d); x = np.zeros(len(t))
    for j, det in enumerate((-0.11, -0.05, 0, 0.05, 0.11)):
        v = 1 + 0.003 * np.sin(2 * np.pi * (4.8 + j * 0.3) * t + j); ph = np.cumsum(f * (1 + det / 100) * v) / SR + j * 0.21
        x += 2 * np.mod(ph, 1) - 1
    return lp(x / 5, bright, 2) * env(len(t), a, 0.2, 0.9, r)


def celesta(f, d=1.6):
    return fm(f, d, 4.0, 1.0, 2.6) * 0.7 + np.sin(2 * np.pi * f * 2 * T(d)) * np.exp(-T(d) * 5) * 0.2


def guqin(f, d=2.4, slide=0.0):
    """plucked silk string: dark Karplus–Strong + a slow downward glide (吟猱) and a woody body."""
    x = pluck(f, d, 0.18, 0.9988); t = T(d)[: len(x)]
    if slide: x = x * (1 + 0.0 * t)  # placeholder: pitch glide simulated by a short ring-mod wobble
    wob = 1 + 0.15 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.5) * np.exp(-t * 0.8)
    return lp(x * wob, 3200) * 1.3


_IR = {}
def hall_ir(sec=2.4, seed=3):
    if (sec, seed) in _IR: return _IR[(sec, seed)]
    r = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR
    irs = []
    for ch in range(2):
        nz = r.standard_normal(n)
        lo = lp(nz, 1800, 1) * np.exp(-t * 2.4); hi = hp(nz, 1800, 1) * np.exp(-t * 6.5)
        ir = (lo + 0.5 * hi); pre = int(0.018 * SR); ir = np.concatenate([np.zeros(pre), ir])[:n]
        for k, (dt, g) in enumerate([(0.011, 0.5), (0.019, 0.35), (0.027, 0.3), (0.041, 0.22)]):
            i = int((dt + ch * 0.003) * SR); ir[i] += g * (1 if (k + ch) % 2 else -1)
        irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    _IR[(sec, seed)] = np.stack(irs, 1); return _IR[(sec, seed)]


def hall(x, mix=0.25, sec=2.4):
    """stereo convolution reverb on a stereo (n,2) or mono signal."""
    from scipy.signal import fftconvolve
    if x.ndim == 1: x = np.stack([x, x], 1)
    ir = hall_ir(sec); wet = np.stack([fftconvolve(x[:, 0], ir[:, 0])[: len(x)], fftconvolve(x[:, 1], ir[:, 1])[: len(x)]], 1)
    return x * (1 - mix) + wet * mix * 0.9


def glue(x, thresh=0.12, ratio=2.5, att=0.01, rel=0.25):
    """slow RMS bus compressor (stereo-linked)."""
    m = np.sqrt(lp(np.mean(x ** 2, 1), 8, 1).clip(1e-12))
    over = np.maximum(1, m / thresh); g = over ** (1 / ratio - 1)
    return x * g[:, None]


# ---- v5: softer mallets and strings, a warm tone shelf
def marimba(f, d=1.0):
    t = T(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t * (3 + f / 500)) + 0.25 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * (14 + f / 150))
    return x * np.minimum(1, t / 0.003) * 0.7


def harp(f, d=1.6):
    return lp(pluck(f, d, 0.28, 0.9975), 3500) * 1.2


def tubular(f, d=3.0):  # a low, round church bell
    t = T(d); x = np.zeros(len(t))
    for k, (r, a, dk) in enumerate([(1, 1, 1.2), (2.76, 0.4, 2.0), (5.4, 0.18, 3.5), (0.5, 0.3, 0.9)]): x += a * np.sin(2 * np.pi * f * r * t + k) * np.exp(-t * dk)
    return lp(x * np.minimum(1, t / 0.004), 4000) * 0.5


def warm(x, cut=6500, keep=0.55):
    """a gentle high shelf: keep part of the top end, roll off the rest."""
    if x.ndim == 2: return np.stack([warm(x[:, 0], cut, keep), warm(x[:, 1], cut, keep)], 1)
    lo = lp(x, cut, 2); return lo + (x - lo) * keep


def mrrp(d=0.3, f0=420):
    """the little trill a cat makes when it settles: a short voiced 'mrrp' with a tongue-roll flutter, rising."""
    t = T(d); u = t / d
    f = f0 * (0.9 + 0.25 * u)
    ph = np.cumsum(f) / SR; src = (2 * np.mod(ph, 1) - 1)
    y = reso(src, 600, 5) + 0.5 * reso(src, 1400, 8)
    flutter = 0.55 + 0.45 * np.sin(2 * np.pi * 27 * t)
    return lp(y * flutter * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.8, 3200) * 0.3


def soft_purr(d=0.8):
    """a light purr: no sub rumble, just a gentle fluttering breath, quickly faded."""
    t = T(d); am = 0.5 + 0.5 * np.sin(2 * np.pi * 26 * t) ** 2
    x = bp(noise(d), 160, 700)
    return x * am * env(len(t), 0.08, 0.15, 0.7, d * 0.6) * 0.6


def chorus(x, depth=0.0025, base=0.014, rate=(0.31, 0.43), mix=0.22):
    """two slowly wandering delay taps (one per side): widens and softens synthetic tones."""
    n = len(x); idx = np.arange(n); out = x.copy()
    for ch in range(2):
        d = (base + depth * np.sin(2 * np.pi * rate[ch] * idx / SR + ch)) * SR
        src = np.clip(idx - d, 0, n - 1); i0 = src.astype(int); fr = src - i0; i1 = np.minimum(i0 + 1, n - 1)
        out[:, ch] = x[:, ch] * (1 - mix) + (x[i0, ch] * (1 - fr) + x[i1, ch] * fr) * mix
    return out
