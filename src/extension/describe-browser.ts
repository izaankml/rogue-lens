/**
 * Names the browser, its major version and the operating system, such as "Chrome 131 on macOS",
 * leaving out the rest of the user agent string.
 */
export function describeBrowser(userAgent: string): string {
  const browserPatterns: [name: string, pattern: RegExp][] = [
    ["Firefox", /Firefox\/(\d+)/],
    ["Edge", /Edg\/(\d+)/],
    ["Opera", /OPR\/(\d+)/],
    ["Chrome", /Chrome\/(\d+)/],
  ];
  const browser =
    browserPatterns
      .map(([name, pattern]) => {
        const majorVersion = pattern.exec(userAgent)?.[1];
        return majorVersion ? `${name} ${majorVersion}` : null;
      })
      .find(Boolean) ?? "Unknown browser";
  const operatingSystems: [name: string, pattern: RegExp][] = [
    ["Windows", /Windows/],
    ["Android", /Android/],
    ["ChromeOS", /CrOS/],
    ["macOS", /Macintosh|Mac OS X/],
    ["Linux", /Linux/],
  ];
  const operatingSystem = operatingSystems.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? "unknown system";
  return `${browser} on ${operatingSystem}`;
}
