import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parseFrontmatter, scanPetSkills, renderSkillsBlock, syncPetSkillsNote, START_MARK, END_MARK } = require('../main/pet-skills.js');

assert.deepEqual(parseFrontmatter('---\nname: "甲"\ndescription: 说明\n---\nbody'), { name: '甲', description: '说明' });
assert.equal(parseFrontmatter('no frontmatter'), null);
assert.deepEqual(parseFrontmatter('\uFEFF---\nname: x\ndescription: y\n---'), { name: 'x', description: 'y' });

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-skills-'));
try {
  const skillsDir = path.join(dir, 'skills');
  fs.mkdirSync(path.join(skillsDir, 'b-skill'), { recursive: true });
  fs.mkdirSync(path.join(skillsDir, 'a-skill'), { recursive: true });
  fs.mkdirSync(path.join(skillsDir, 'bad-skill'), { recursive: true });
  fs.mkdirSync(path.join(skillsDir, '.hidden'), { recursive: true });
  fs.writeFileSync(path.join(skillsDir, 'b-skill', 'SKILL.md'), '---\nname: 乙\ndescription: 第二\n---\n内容');
  fs.writeFileSync(path.join(skillsDir, 'a-skill', 'SKILL.md'), '---\nname: 甲\ndescription: 第一   多行\n---\n内容');
  fs.writeFileSync(path.join(skillsDir, 'bad-skill', 'SKILL.md'), '---\nname: 坏\n---\n');
  fs.writeFileSync(path.join(dir, 'note.md'), '\n\n原有笔记\n第二行\n');

  const skills = scanPetSkills(dir);
  assert.deepEqual(skills.map((s) => s.name), ['甲', '乙']);
  assert.equal(skills[0].description, '第一 多行');
  const block = renderSkillsBlock(skills);
  assert.match(block, new RegExp(START_MARK));
  assert.match(block, /完整说明：`pet_space\/skills\/a-skill\/SKILL.md`/);

  const first = syncPetSkillsNote(dir);
  assert.equal(first.changed, true);
  const note1 = fs.readFileSync(path.join(dir, 'note.md'), 'utf8');
  assert.match(note1, /^<!-- pet-skills:start -->/);
  assert.match(note1, /原有笔记\n第二行/);
  assert.equal((note1.match(new RegExp(START_MARK, 'g')) || []).length, 1);

  const second = syncPetSkillsNote(dir);
  assert.equal(second.changed, false);
  assert.equal(fs.readFileSync(path.join(dir, 'note.md'), 'utf8'), note1);

  fs.rmSync(path.join(skillsDir, 'a-skill'), { recursive: true, force: true });
  const third = syncPetSkillsNote(dir);
  assert.equal(third.changed, true);
  const note3 = fs.readFileSync(path.join(dir, 'note.md'), 'utf8');
  assert.equal(note3.includes('甲'), false);
  assert.match(note3, /乙/);
  assert.equal(note3.includes(END_MARK), true);
  assert.match(note3, /原有笔记\n第二行/);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

console.log('pet skills tests passed');