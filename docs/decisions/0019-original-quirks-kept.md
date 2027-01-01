# 0019. Original quirks kept

- Status: accepted
- Date: 2027-01-01

## Context

The original has behaviour that looks like a bug. A port that "fixes" it no longer matches.

## Decision

Kept and listed in one place: "increase speed" is a no-op (the prompt takes Y or N, the test looks for `"P"`; proven in real QBasic, QB64 and 7 of 8 copies found); score prints times 100 (format `#,###,#00`: port prints `score` then literal `00`, comma after 3 digits, -10 shows `-1000`); background colours 8-15 fold with `AND 7`, blink bit 0 (14 on 12 gives attr `0x4E`); rounding to even via a `cint` helper; `PEEK/POKE 1047` is a no-op. README says "every copy I could find", not "every version". Limit: DOSBox-X EGA, not real hardware.

## Consequences

See the decision text for the limits.
