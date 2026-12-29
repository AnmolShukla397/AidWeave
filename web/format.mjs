export const percent = value => value >= 1 ? '100' : String(Math.min(99.9, Math.round(Math.max(0,value) * 1000) / 10));
