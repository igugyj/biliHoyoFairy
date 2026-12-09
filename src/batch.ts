// 名单批量解析（纯逻辑，无 DOM）：把粘贴/文件/URL 来的一批文本解析成 UID 与 UP 名两组。
// 拆分（空格/逗号/换行/分号/顿号）→ 纯数字或 uid: 前缀=UID，up: 前缀或其它=名称；跳过 ! # 注释行首。
// 以 / 开头的整行（以及 up:/.../）按一条正则保留：正则里可能含空格或逗号，按普通分词会被拆断。
import { regexRuleParts } from './match/normalize';

export interface ParsedNameList {
  uids: string[];
  names: string[];
}

export function parseNameList(raw: string): ParsedNameList {
  const uids: string[] = [];
  const names: string[] = [];
  const seen = new Set<string>();
  const addUid = (u: string) => {
    if (!seen.has(u)) {
      seen.add(u);
      uids.push(u);
    }
  };
  const addToken = (tok: string) => {
    const t = (tok || '').trim();
    if (!t || t[0] === '!' || t[0] === '#') return;
    let m;
    if ((m = t.match(/^uid:\s*(\d+)$/i))) addUid(m[1]);
    else if ((m = t.match(/^up:\s*(.+)$/i))) {
      const nm = m[1].trim();
      if (nm) names.push(nm);
    } else if (/^\d{3,}$/.test(t)) addUid(t);
    else names.push(t);
  };
  for (const ln of String(raw || '').split(/\r?\n/)) {
    const line = ln.trim();
    if (!line) continue;
    if (regexRuleParts(line)) {
      names.push(line);
      continue;
    }
    const up = line.match(/^up:\s*(.+)$/i);
    if (up && regexRuleParts(up[1].trim())) {
      names.push(up[1].trim());
      continue;
    }
    line.split(/[\s,，;；、]+/).forEach(addToken);
  }
  return { uids, names };
}
