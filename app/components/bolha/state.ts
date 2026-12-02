/* State saved in the browser (on the real site: an account). No DOM besides localStorage. */
import { NI, inf } from './data';

interface StateShape {
  f: string[];
  seen: Record<string, number>;
  visited: string[];
  palp: Record<string, string>;
  alertsSeen: number;
  voterId: string;
}

function loadState(): StateShape {
  let parsed: Partial<StateShape> = {};
  try {
    const raw = localStorage.getItem('bolhabr');
    parsed = raw ? JSON.parse(raw) : {};
  } catch {
    parsed = {};
  }
  return {
    f: parsed.f ?? [],
    seen: parsed.seen ?? {},
    visited: parsed.visited ?? [],
    palp: parsed.palp ?? {},
    alertsSeen: parsed.alertsSeen ?? 0,
    /* Anonymous id, just to stop one browser from voting twice on the same
       poll (no login yet) — never sent anywhere except the vote endpoint. */
    voterId: parsed.voterId ?? crypto.randomUUID(),
  };
}

export const ST = loadState();
export const NOW = Date.now();
export const PREV: Record<string, number> = { ...ST.seen };
save(); // persist voterId immediately if this was just generated

export function save() {
  try {
    localStorage.setItem('bolhabr', JSON.stringify(ST));
  } catch {
    /* ignore */
  }
}

export const pub = (n: { m: number }) => NOW - n.m * 60000;
export const isF = (k: string) => ST.f.includes(k);
export const pk = (c: { ni: number; si: number; i: number }) => 'p' + c.ni + '.' + c.si + '.' + c.i;

export const keyLabel = (k: string): string => {
  const p = k.slice(1).split('.').map(Number);
  if (k[0] === 'n') return NI[p[0]].n;
  if (k[0] === 's') return NI[p[0]].s[p[1]][0];
  return inf(p[0], p[1], p[2]).name;
};

export const followsNews = (n: { ni: number; si: number; who: number[] }) =>
  isF('n' + n.ni) || isF('s' + n.ni + '.' + n.si) || n.who.some((i) => isF('p' + n.ni + '.' + n.si + '.' + i));
