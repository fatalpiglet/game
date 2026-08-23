const SUFFIXES = ['', 'K', 'M', 'B', 'T'];

export function formatMoney(value, { withUnit = true } = {}) {
  const sign = value < 0 ? '-' : '';
  const absolute = Math.abs(value);

  let text;
  if (absolute < 1000) {
    const decimals = absolute >= 100 ? 0 : absolute >= 10 ? 1 : 2;
    text = Number(absolute.toFixed(decimals)).toString();
  } else {
    let scaled = absolute;
    let index = 0;
    while (scaled >= 1000 && index < SUFFIXES.length - 1) {
      scaled /= 1000;
      index += 1;
    }
    const decimals = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
    text = `${Number(scaled.toFixed(decimals))}${SUFFIXES[index]}`;
  }

  return `${sign}${text}${withUnit ? ' ₽' : ''}`;
}

export function formatPerSecond(value) {
  return `${formatMoney(value)}/сек`;
}

export function formatPercent(value) {
  return `${Math.round(value * 100)}%`;
}
