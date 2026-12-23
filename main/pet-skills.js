// 桌宠技能目录：pet_space/.skills/<name>/SKILL.md
// 扫描每个技能的 frontmatter（name + description），生成技能目录区块并维护在 note.md 最上方。
// 只改写带有 pet-skills 标记的顶部区块，note.md 其余内容原样保留。
const fs = require('fs');
const path = require('path');

const START_MARK = '<!-- pet-skills:start -->';
const END_MARK = '<!-- pet-skills:end -->';
const TOP_BLOCK_RE = /^<!-- pet-skills:start -->[\s\S]*?<!-- pet-skills:end -->[ \t]*(?:\r?\n)*/;

function parseFrontmatter(text) {
  const source = String(text || '').replace(/^\uFEFF/, '');
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line.trim());
    if (!kv) continue;
    let value = kv[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    fields[kv[1]] = value.trim();
  }
  return fields;
}

function scanPetSkills(petSpaceDir) {
  const skillsDir = path.join(petSpaceDir, '.skills');
  let entries = [];
  try {
    entries = fs.readdirSync(skillsDir, { withFileTypes: true });
  } catch {
    return [];
  }
  const skills = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const skillFile = path.join(skillsDir, entry.name, 'SKILL.md');
    let source = '';
    try {
      source = fs.readFileSync(skillFile, 'utf8');
    } catch {
      continue;
    }
    const fields = parseFrontmatter(source);
    const name = String(fields?.name || '').trim();
    const description = String(fields?.description || '').replace(/\s+/g, ' ').trim();
    if (!name || !description) {
      console.warn(`[pet-skills] 跳过 ${entry.name}/SKILL.md：缺少 name 或 description`);
      continue;
    }
    skills.push({
      name,
      description,
      dir: entry.name,
      relPath: `pet_space/.skills/${entry.name}/SKILL.md`,
    });
  }
  skills.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
  return skills;
}

function renderSkillsBlock(skills) {
  const lines = [START_MARK, '# 桌宠技能', ''];
  if (!skills.length) {
    lines.push('（暂无技能）');
  } else {
    for (const skill of skills) {
      lines.push(`- **${skill.name}**：${skill.description}`);
      lines.push(`  完整说明：\`${skill.relPath}\``);
    }
  }
  lines.push(END_MARK);
  return lines.join('\n');
}

function syncPetSkillsNote(petSpaceDir) {
  const notePath = path.join(petSpaceDir, 'note.md');
  const skills = scanPetSkills(petSpaceDir);
  const block = renderSkillsBlock(skills);
  let original = '';
  try {
    original = fs.readFileSync(notePath, 'utf8');
  } catch {
    original = '';
  }
  let body = original.replace(/^\uFEFF/, '');
  if (TOP_BLOCK_RE.test(body)) body = body.replace(TOP_BLOCK_RE, '');
  body = body.replace(/^\r?\n+/, '');
  const next = block + '\n' + (body.trim() ? '\n' + body : '\n');
  if (next === original) return { changed: false, skills, block };
  const tmpPath = notePath + '.tmp-' + process.pid;
  fs.writeFileSync(tmpPath, next, 'utf8');
  fs.renameSync(tmpPath, notePath);
  return { changed: true, skills, block };
}

module.exports = { parseFrontmatter, scanPetSkills, renderSkillsBlock, syncPetSkillsNote, START_MARK, END_MARK };