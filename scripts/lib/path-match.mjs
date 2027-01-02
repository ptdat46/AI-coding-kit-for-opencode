export function normalizeWritePath(value) {
  return value.trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '') || '.';
}

export function hasGlob(value) {
  return value.includes('*') || value.includes('?') || value.includes('[') || value.includes('{');
}

export function globRegex(pattern) {
  let source = '^';
  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index];
    if (char === '*' && pattern[index + 1] === '*') {
      if (pattern[index + 2] === '/') {
        source += '(?:.*/)?';
        index += 2;
      } else {
        source += '.*';
        index += 1;
      }
    } else if (char === '*') {
      source += '[^/]*';
    } else if (char === '?') {
      source += '[^/]';
    } else {
      source += /[.+^$()|[\]{}]/.test(char) ? `\\${char}` : char;
    }
  }
  return new RegExp(`${source}/?$`);
}

export function pathPrefix(value) {
  const prefix = value.split(/[*?[{]/, 1)[0].replace(/\/+$/, '');
  return prefix || '.';
}

export function pathsOverlap(left, right) {
  const a = normalizeWritePath(left);
  const b = normalizeWritePath(right);
  if (a === b || a === '.' || b === '.') return true;
  const aGlob = hasGlob(a);
  const bGlob = hasGlob(b);
  if (!aGlob && !bGlob) return a.startsWith(`${b}/`) || b.startsWith(`${a}/`);
  if (aGlob && !bGlob) {
    const prefix = pathPrefix(a);
    return globRegex(a).test(b) || b === prefix || b.startsWith(`${prefix}/`);
  }
  if (!aGlob && bGlob) {
    const prefix = pathPrefix(b);
    return globRegex(b).test(a) || a === prefix || a.startsWith(`${prefix}/`);
  }
  const aPrefix = pathPrefix(a);
  const bPrefix = pathPrefix(b);
  return aPrefix === bPrefix || aPrefix.startsWith(`${bPrefix}/`) || bPrefix.startsWith(`${aPrefix}/`);
}

export function matchesAllowedPath(filePath, allowedPatterns) {
  const target = normalizeWritePath(filePath);
  for (const rawPattern of allowedPatterns) {
    const pattern = normalizeWritePath(rawPattern);
    if (pattern === '.' || pattern === target) return true;
    if (!hasGlob(pattern)) {
      if (target.startsWith(`${pattern}/`)) return true;
    } else if (globRegex(pattern).test(target)) {
      return true;
    }
  }
  return false;
}
