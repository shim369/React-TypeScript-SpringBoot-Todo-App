/** Only http(s) may be used as a link, so a stored "javascript:" URL can never run. */
export function isHttpUrl(value: string): boolean {
  if (!/^https?:\/\/\S+$/i.test(value)) return false;
  return URL.canParse(value);
}

/** "https://react.dev/learn/" -> "react.dev/learn" */
export function displayUrl(value: string): string {
  if (!isHttpUrl(value)) return value;
  const { host, pathname } = new URL(value);
  return (host + pathname).replace(/\/$/, '');
}
