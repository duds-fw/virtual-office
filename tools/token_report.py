#!/usr/bin/env python3
"""The office's token spend report.

Every /api call of the office needs an owner credential, so the credential is
resolved the way tools/agency_check.py resolves it: AGENCY_OWNER_SECRET holds
either the path of the secret file or the secret itself; without it the
default is ~/.config/virtual-office/owner.secret. The secret is never printed
and never written anywhere.

The report leaves through stdout and exits non-zero when the office refuses
the request, so a caller can tell a report from a failure.
"""
import json, os, subprocess, sys

BASE = 'http://127.0.0.1:9012'
DEFAULT_SECRET = os.path.expanduser('~/.config/virtual-office/owner.secret')
DEFAULT_SECRET_LABEL = '~/.config/virtual-office/owner.secret'

def owner_token():
    """The owner credential, or None when it cannot be read.

    The secret lives in ~/.config/virtual-office/owner.secret (0600);
    AGENCY_OWNER_SECRET may point at that file or hold the secret itself.
    It is never printed.
    """
    raw = os.environ.get('AGENCY_OWNER_SECRET')
    if raw:
        if os.path.isfile(raw):
            try:
                with open(raw) as fh:
                    secret = fh.read().strip()
            except OSError:
                return None
        else:
            secret = raw.strip()
        return 'owner.' + secret if secret else None
    try:
        with open(DEFAULT_SECRET) as fh:
            secret = fh.read().strip()
    except OSError:
        return None
    return 'owner.' + secret if secret else None

def api(path, token, timeout=60):
    """(status, body) for one authenticated call to the office."""
    cmd = ['curl', '-s', '-m', str(timeout), '-w', '\n%{http_code}',
           '-H', f'X-Agency-Token: {token}', BASE + path]
    out = subprocess.run(cmd, capture_output=True, text=True).stdout
    body, _, code = out.rpartition('\n')
    status = int(code.strip()) if code.strip().isdigit() else 0
    try:
        return status, json.loads(body)
    except Exception:
        return status, {'raw': body[:300]}

def compact(n):
    """11905815 -> 11.9M ; 24500 -> 24.5K ; 812 -> 812"""
    n = float(n or 0)
    a = abs(n)
    if a >= 1e9: return f'{n/1e9:.1f}B'
    if a >= 1e6: return f'{n/1e6:.2f}M'
    if a >= 1e4: return f'{n/1e3:.1f}K'
    if a >= 1000: return f'{n/1e3:.2f}K'
    return str(int(n))

def main():
    token = owner_token()
    if token is None:
        print('no owner credential could be read: set AGENCY_OWNER_SECRET to the path '
              f'of the secret file (or to the secret itself), or provision '
              f'{DEFAULT_SECRET_LABEL} (here: {DEFAULT_SECRET})',
              file=sys.stderr)
        return 2

    status, d = api('/api/agency/tokens', token)

    if status in (401, 403):
        print('the office refused the request as unauthorized: the owner credential '
              'was not accepted (check AGENCY_OWNER_SECRET and '
              f'{DEFAULT_SECRET_LABEL})', file=sys.stderr)
        return 3

    if status != 200 or not isinstance(d, dict) or 'percent' not in d:
        print(f'the office did not answer the token report (HTTP {status}); '
              f'is the office running on {BASE}?', file=sys.stderr)
        return 4

    u = d.get('usage') or {}
    pct = round(d['percent'] * 100, 1)

    print('TOKEN BUDGET')
    print(f"  autopilot today   {compact(d['spentToday'])} of {compact(d['budget'])}   ({pct}%)   "
          f"{'OK' if d['allowed'] else 'BLOCKED'}")
    print(f"  office lifetime  {compact(u.get('total',0))} tokens   "
          f"${u.get('cost',0):.2f}   cache reads {compact(u.get('cacheRead',0))}")
    print(f"  sessions         {u.get('sessionCount',0)}")
    # How often the office's own measurement failed. The office counts the
    # collections it attempts and the ones that fail, named to the day they
    # belong to. A payload that does not carry the count says so: a missing
    # figure is not a measured zero.
    c = d.get('collections')
    if isinstance(c, dict):
        print(f"  collections      {c.get('attempts',0)} attempted   {c.get('failures',0)} failed"
              f"   (day {c.get('day') or 'unknown'})")
    else:
        print("  collections      NOT REPORTED by the office")

    print('\n  OFFICE SPEND TODAY BY ROLE (autopilot only)')
    roles = [r for r in u.get('byRole', []) if r.get('todayAutopilotTokens', 0) > 0]
    if not roles:
        print('    (none recorded today)')
    else:
        total = sum(r.get('todayAutopilotTokens', 0) for r in roles)
        for r in roles:
            name = r.get('name') or r.get('matrixRole')
            spent = r.get('todayAutopilotTokens', 0)
            share = (spent / total * 100) if total else 0
            bar = '#' * int(share / 5)
            print(f"    {name:<22} {compact(spent):>8}   {share:>5.1f}%  {bar}")

    print('\n  TOP SESSIONS (all-time)')
    for s in u.get('bySession', [])[:8]:
        who = s.get('name') or s.get('agent') or '—'
        scope = 'auto' if s.get('root') == 'autopilot' else 'human'
        print(f"    {who:<20} {compact(s['tokens']):>8}  {scope:<6} {s.get('outcome') or 'running':<10} {s['title'][:34]}")
    return 0

if __name__ == '__main__':
    sys.exit(main())
