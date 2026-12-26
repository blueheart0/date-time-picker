export function createLocalDate(
  year: number, month: number, day: number,
  hour = 0, minute = 0, second = 0, ms = 0
): Date {
  // Seed the clock on a day without a transition before setting the target day.
  const date = new Date(2000, 0, 15, hour, minute, second, ms);
  const dayOffset = date.getDate() - 15;
  date.setFullYear(year, month, day + dayOffset);
  return date;
}

export function createUtcDate(
  year: number, month: number, day: number,
  hour = 0, minute = 0, second = 0, ms = 0
): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  date.setUTCHours(hour, minute, second, ms);
  return date;
}

/** A wall-clock date uses UTC storage so local-style calendar operations have no DST. */
export class WallDate extends Date {
  getFullYear() { return this.getUTCFullYear(); }
  getMonth() { return this.getUTCMonth(); }
  getDate() { return this.getUTCDate(); }
  getDay() { return this.getUTCDay(); }
  getHours() { return this.getUTCHours(); }
  getMinutes() { return this.getUTCMinutes(); }
  getSeconds() { return this.getUTCSeconds(); }
  getMilliseconds() { return this.getUTCMilliseconds(); }
  getTimezoneOffset() { return 0; }

  setFullYear(...args: Parameters<Date["setFullYear"]>) { return this.setUTCFullYear(...args); }
  setMonth(...args: Parameters<Date["setMonth"]>) { return this.setUTCMonth(...args); }
  setDate(day: number) { return this.setUTCDate(day); }
  setHours(...args: Parameters<Date["setHours"]>) { return this.setUTCHours(...args); }
  setMinutes(...args: Parameters<Date["setMinutes"]>) { return this.setUTCMinutes(...args); }
  setSeconds(...args: Parameters<Date["setSeconds"]>) { return this.setUTCSeconds(...args); }
  setMilliseconds(ms: number) { return this.setUTCMilliseconds(ms); }
}
