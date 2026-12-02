type ClassValue = string | false | null | undefined | Record<string, boolean>;

/** 조건부 클래스 결합. 참인 문자열과, 값이 참인 객체 키만 공백으로 잇는다. */
export function cx(...values: ClassValue[]): string {
  const classes: string[] = [];
  for (const value of values) {
    if (!value) continue;
    if (typeof value === 'string') {
      classes.push(value);
      continue;
    }
    for (const [name, on] of Object.entries(value)) {
      if (on) classes.push(name);
    }
  }
  return classes.join(' ');
}
