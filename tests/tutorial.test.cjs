'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.join(__dirname, '..');
const SCRIPT = path.join(REPO, 'scripts', 'tutorial.cjs');

function run(args) {
  const result = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
  let json = null;
  try {
    json = JSON.parse(result.stdout);
  } catch {
    json = null;
  }
  return { code: result.status, json, stdout: result.stdout, stderr: result.stderr };
}

function tmpdir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'ltc-'));
}

function lesson(id, slug, title, extra = {}) {
  return { id, slug, title, summary: `${title} 简介`, estimated_minutes: 30, depends_on: [], ...extra };
}

function demoRoadmap() {
  return {
    schema_version: '1.0',
    tutorial: {
      id: 'demo',
      title: '演示教程',
      tagline: '演示主题',
      language: 'zh-CN',
      goal: '目标描述',
      audience: '开发者',
      prerequisites: [],
      estimated_minutes: 120,
      created_at: '2026-01-01',
      learner_profile: { level: 'beginner', minutes_per_day: 30, days: 4, notes: '' },
    },
    final_project: { title: '最终项目', file: 'assessments/final-project.md' },
    stages: [
      {
        id: 'stage-01',
        title: '基础',
        objective: '打基础',
        modules: [
          {
            id: 'module-01',
            dir: '01-basics',
            title: '基础模块',
            summary: 's',
            estimated_minutes: 90,
            lessons: [
              lesson('lesson-01-01', '01-a', '第一课'),
              lesson('lesson-01-02', '02-b', '第二课', { depends_on: ['lesson-01-01'] }),
            ],
          },
        ],
      },
      {
        id: 'stage-02',
        title: '进阶',
        objective: '进阶',
        modules: [
          {
            id: 'module-02',
            dir: '02-advanced',
            title: '进阶模块',
            summary: 's',
            estimated_minutes: 30,
            lessons: [lesson('lesson-02-01', '01-c', '第三课')],
          },
        ],
      },
    ],
  };
}

function makeTutorial(roadmap = demoRoadmap()) {
  const dir = tmpdir();
  fs.writeFileSync(path.join(dir, 'roadmap.json'), JSON.stringify(roadmap, null, 2));
  fs.writeFileSync(
    path.join(dir, 'README.md'),
    '# 演示\n\n## 学习路线\n\n<!-- progress:start -->\n旧内容\n<!-- progress:end -->\n\n## 如何使用\n'
  );
  return dir;
}

function writeLesson(dir, relative) {
  const file = path.join(dir, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, '# lesson\n');
}

function readProgress(dir) {
  return JSON.parse(fs.readFileSync(path.join(dir, 'progress.json'), 'utf8'));
}

test('init creates progress with every lesson pending', () => {
  const dir = makeTutorial();
  const init = run(['init', dir]);
  assert.equal(init.code, 0);
  assert.equal(init.json.total, 3);
  const progress = readProgress(dir);
  assert.deepEqual(Object.keys(progress.lessons).sort(), ['lesson-01-01', 'lesson-01-02', 'lesson-02-01']);
  assert.ok(Object.values(progress.lessons).every((entry) => entry.status === 'pending'));

  const status = run(['status', dir]);
  assert.equal(status.json.done, 0);
  assert.equal(status.json.percent_done, 0);
  assert.equal(status.json.current.id, 'lesson-01-01');
});

test('init keeps existing progress when syncing roadmap changes', () => {
  const dir = makeTutorial();
  run(['init', dir]);
  writeLesson(dir, 'modules/01-basics/lessons/01-a.md');
  assert.equal(run(['complete', dir, 'lesson-01-01', '--rating', '4']).code, 0);

  const roadmap = demoRoadmap();
  roadmap.stages[1].modules[0].lessons.push(lesson('lesson-02-02', '02-d', '第四课'));
  fs.writeFileSync(path.join(dir, 'roadmap.json'), JSON.stringify(roadmap, null, 2));

  const init = run(['init', dir]);
  assert.equal(init.code, 0);
  assert.equal(init.json.total, 4);
  assert.equal(readProgress(dir).lessons['lesson-01-01'].status, 'done');
  assert.equal(readProgress(dir).lessons['lesson-01-01'].self_rating, 4);
});

test('roadmap validation rejects duplicates, unknown dependencies and cycles', () => {
  const duplicate = demoRoadmap();
  duplicate.stages[0].modules[0].lessons[1].id = 'lesson-01-01';
  assert.match(run(['init', makeTutorial(duplicate)]).json.error, /duplicate lesson id/);

  const unknown = demoRoadmap();
  unknown.stages[1].modules[0].lessons[0].depends_on = ['missing'];
  assert.match(run(['init', makeTutorial(unknown)]).json.error, /unknown lesson missing/);

  const cycle = demoRoadmap();
  cycle.stages[0].modules[0].lessons[0].depends_on = ['lesson-01-02'];
  assert.match(run(['init', makeTutorial(cycle)]).json.error, /dependency cycle/);
});

test('complete requires a generated lesson file unless --force is passed', () => {
  const dir = makeTutorial();
  run(['init', dir]);
  const blocked = run(['complete', dir, 'lesson-01-01']);
  assert.equal(blocked.code, 1);
  assert.match(blocked.json.error, /not generated/);

  const forced = run(['complete', dir, 'lesson-01-01', '--force']);
  assert.equal(forced.code, 0);
  assert.equal(readProgress(dir).lessons['lesson-01-01'].status, 'done');
});

test('complete blocks on pending prerequisites and accepts rating bounds', () => {
  const dir = makeTutorial();
  run(['init', dir]);
  writeLesson(dir, 'modules/01-basics/lessons/02-b.md');
  assert.match(run(['complete', dir, 'lesson-01-02']).json.error, /unfinished prerequisite/);

  writeLesson(dir, 'modules/01-basics/lessons/01-a.md');
  assert.match(run(['complete', dir, 'lesson-01-01', '--rating', '9']).json.error, /rating/);

  const done = run(['complete', dir, 'lesson-01-01', '--rating', '5', '--feedback', '很清楚']);
  assert.equal(done.code, 0);
  assert.equal(done.json.done, 1);

  const dependent = run(['complete', dir, 'lesson-01-02']);
  assert.equal(dependent.code, 0);
  assert.equal(dependent.json.done, 2);
});

test('skipped lessons satisfy prerequisites', () => {
  const dir = makeTutorial();
  run(['init', dir]);
  assert.equal(run(['skip', dir, 'lesson-01-01']).code, 0);
  writeLesson(dir, 'modules/01-basics/lessons/02-b.md');
  const done = run(['complete', dir, 'lesson-01-02']);
  assert.equal(done.code, 0);
  assert.equal(done.json.skipped, 1);
});

test('finishing every lesson reports finished and no current lesson', () => {
  const dir = makeTutorial();
  run(['init', dir]);
  for (const id of ['lesson-01-01', 'lesson-01-02', 'lesson-02-01']) {
    run(['complete', dir, id, '--force']);
  }
  const next = run(['next', dir]);
  assert.equal(next.json.finished, true);
  assert.equal(next.json.current, null);
  assert.equal(next.json.percent_done, 100);
});

test('render rewrites the roadmap table from progress and keeps markers', () => {
  const dir = makeTutorial();
  run(['init', dir]);
  writeLesson(dir, 'modules/01-basics/lessons/01-a.md');
  run(['complete', dir, 'lesson-01-01']);
  run(['skip', dir, 'lesson-02-01']);

  const rendered = run(['render', dir]);
  assert.equal(rendered.code, 0);
  assert.equal(rendered.json.done, 1);
  assert.equal(rendered.json.skipped, 1);

  const readme = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
  assert.match(readme, /<!-- progress:start -->/);
  assert.match(readme, /<!-- progress:end -->/);
  assert.doesNotMatch(readme, /旧内容/);
  assert.match(readme, /\| 1\. 第一课 \| 30 \| \[x\] \|/);
  assert.match(readme, /\| 2\. 第二课 \| 30 \| \[ \] \|/);
  assert.match(readme, /\| 3\. 第三课 \| 30 \| \[~\] \|/);
  assert.match(readme, /\| 一、基础 \| 基础模块 \|/);
  assert.match(readme, /\| 二、进阶 \| 进阶模块 \|/);
  assert.match(readme, /总时长约 120 分钟（约 2 小时），按每天 30 分钟计约 4 天。/);
});

test('render works without progress and does not create one', () => {
  const dir = makeTutorial();
  const rendered = run(['render', dir]);
  assert.equal(rendered.code, 0);
  assert.equal(rendered.json.pending, 3);
  assert.equal(fs.existsSync(path.join(dir, 'progress.json')), false);
  const readme = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
  assert.equal((readme.match(/\[ \]/g) || []).length, 3);
});

test('render fails when README markers are missing', () => {
  const dir = makeTutorial();
  fs.writeFileSync(path.join(dir, 'README.md'), '# no markers\n');
  const rendered = run(['render', dir]);
  assert.equal(rendered.code, 1);
  assert.match(rendered.json.error, /missing .*progress:start/);
});

test('index builds the collection table from tutorial roadmaps', () => {
  const awesome = tmpdir();
  fs.writeFileSync(
    path.join(awesome, 'README.md'),
    '# 合集\n\n<!-- tutorials:start -->\n旧表格\n<!-- tutorials:end -->\n'
  );
  for (const [slug, level] of [['beta-demo', 'intermediate'], ['alpha-demo', 'beginner']]) {
    const roadmap = demoRoadmap();
    roadmap.tutorial.id = slug;
    roadmap.tutorial.title = `教程 ${slug}`;
    roadmap.tutorial.tagline = `主题 ${slug}`;
    roadmap.tutorial.learner_profile.level = level;
    fs.mkdirSync(path.join(awesome, slug));
    fs.writeFileSync(path.join(awesome, slug, 'roadmap.json'), JSON.stringify(roadmap, null, 2));
  }

  const indexed = run(['index', awesome]);
  assert.equal(indexed.code, 0);
  assert.deepEqual(indexed.json.tutorials.map((t) => t.slug), ['alpha-demo', 'beta-demo']);

  const readme = fs.readFileSync(path.join(awesome, 'README.md'), 'utf8');
  assert.doesNotMatch(readme, /旧表格/);
  assert.match(readme, /\| 教程 alpha-demo \| 主题 alpha-demo \| 入门 \| 2 阶段 \/ 2 模块 \/ 3 课 \| 约 2 小时 \| \[alpha-demo\]\(alpha-demo\/README\.md\) \|/);
  assert.match(readme, /\| 教程 beta-demo \| 主题 beta-demo \| 中级 \|/);
});

test('index fails when a tutorial roadmap is invalid', () => {
  const awesome = tmpdir();
  fs.writeFileSync(path.join(awesome, 'README.md'), '<!-- tutorials:start -->\n<!-- tutorials:end -->\n');
  fs.mkdirSync(path.join(awesome, 'broken'));
  fs.writeFileSync(path.join(awesome, 'broken', 'roadmap.json'), '{"tutorial":{},"stages":[]}');
  const indexed = run(['index', awesome]);
  assert.equal(indexed.code, 1);
  assert.match(indexed.json.error, /invalid roadmap for broken/);
});

test('committed collection files are in sync with the generator', () => {
  const copy = tmpdir();
  const source = path.join(REPO, 'awesome');
  fs.cpSync(source, copy, { recursive: true });
  for (const entry of fs.readdirSync(copy, { withFileTypes: true })) {
    if (entry.isDirectory()) fs.rmSync(path.join(copy, entry.name, 'progress.json'), { force: true });
  }
  fs.rmSync(path.join(copy, 'progress.json'), { force: true });

  assert.equal(run(['index', copy]).code, 0);
  assert.equal(
    fs.readFileSync(path.join(copy, 'README.md'), 'utf8'),
    fs.readFileSync(path.join(source, 'README.md'), 'utf8')
  );

  for (const entry of fs.readdirSync(copy, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const rendered = run(['render', path.join(copy, entry.name)]);
    assert.equal(rendered.code, 0, `render failed for ${entry.name}`);
    assert.equal(
      fs.readFileSync(path.join(copy, entry.name, 'README.md'), 'utf8'),
      fs.readFileSync(path.join(source, entry.name, 'README.md'), 'utf8'),
      `${entry.name}/README.md is stale; run render`
    );
  }
});

test('next --from returns a specific lesson for review', () => {
  const dir = makeTutorial();
  run(['init', dir]);

  const from = run(['next', dir, '--from', 'lesson-02-01']);
  assert.equal(from.code, 0);
  assert.equal(from.json.from, 'lesson-02-01');
  assert.equal(from.json.lesson.id, 'lesson-02-01');
  assert.equal(from.json.lesson.status, 'pending');

  assert.match(run(['next', dir, '--from', 'missing']).json.error, /lesson not found/);

  writeLesson(dir, 'modules/01-basics/lessons/01-a.md');
  run(['complete', dir, 'lesson-01-01']);
  const done = run(['next', dir, '--from', 'lesson-01-01']);
  assert.equal(done.json.lesson.status, 'done');
});

test('export builds a markdown study summary with or without progress', () => {
  const dir = makeTutorial();
  run(['init', dir]);
  writeLesson(dir, 'modules/01-basics/lessons/01-a.md');
  run(['complete', dir, 'lesson-01-01', '--rating', '2', '--feedback', 'poll 没懂']);

  const exp = run(['export', dir]);
  assert.equal(exp.code, 0);
  assert.match(exp.json.markdown, /# 学习总结：演示教程/);
  assert.match(exp.json.markdown, /完成 1 · 跳过 0 · 待学 2/);
  assert.match(exp.json.markdown, /poll 没懂/);
  assert.match(exp.json.markdown, /## 卡点与反馈/);

  const fresh = makeTutorial();
  const bare = run(['export', fresh]);
  assert.equal(bare.code, 0);
  assert.match(bare.json.markdown, /待学 3/);
});

test('validate reports contribution readiness without failing the command', () => {
  const dir = makeTutorial();

  // 尚无 learning-skill.json：命令成功返回，但 passed 为 false
  let v = run(['validate', dir]);
  assert.equal(v.code, 0);
  assert.equal(v.json.passed, false);

  // 缺 license 应被点名
  fs.writeFileSync(
    path.join(dir, 'learning-skill.json'),
    JSON.stringify({ format: 'learning-skill', id: 'demo', version: '0.1.0', title: '演示', roadmap: 'roadmap.json' })
  );
  v = run(['validate', dir]);
  assert.match(JSON.stringify(v.json.checks), /license/);

  // 补齐全部条件后通过
  fs.writeFileSync(
    path.join(dir, 'learning-skill.json'),
    JSON.stringify({
      format: 'learning-skill',
      id: 'demo',
      version: '0.1.0',
      title: '演示',
      license: 'CC-BY-4.0',
      roadmap: 'roadmap.json',
    })
  );
  fs.mkdirSync(path.join(dir, 'modules', '01-basics', 'lessons'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'modules', '01-basics', 'module.json'),
    JSON.stringify({
      id: 'module-01',
      stage_id: 'stage-01',
      title: '基础模块',
      lessons: [
        { id: 'lesson-01-01', title: '第一课', file: 'lessons/01-a.md' },
        { id: 'lesson-01-02', title: '第二课', file: 'lessons/02-b.md' },
      ],
    })
  );
  fs.mkdirSync(path.join(dir, 'modules', '02-advanced', 'lessons'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'modules', '02-advanced', 'module.json'),
    JSON.stringify({
      id: 'module-02',
      stage_id: 'stage-02',
      title: '进阶模块',
      lessons: [{ id: 'lesson-02-01', title: '第三课', file: 'lessons/01-c.md' }],
    })
  );
  for (const rel of [
    'modules/01-basics/lessons/01-a.md',
    'modules/01-basics/lessons/02-b.md',
    'modules/02-advanced/lessons/01-c.md',
  ]) {
    writeLesson(dir, rel);
  }
  fs.mkdirSync(path.join(dir, 'assessments'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'assessments', 'final-project.md'), '# project\n');
  fs.mkdirSync(path.join(dir, 'resources'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'resources', 'resources.json'), '[]');

  v = run(['validate', dir]);
  assert.equal(v.json.passed, true);
  assert.equal(v.json.failed, 0);

  // 出现 progress.json 后应标记为未就绪（贡献前不含私人进度）
  run(['init', dir]);
  v = run(['validate', dir]);
  assert.equal(v.json.passed, false);
  assert.match(JSON.stringify(v.json.checks), /progress\.json/);
});

test('SKILL.md metadata and demo.svg are valid', (t) => {
  const skill = fs.readFileSync(path.join(REPO, 'SKILL.md'), 'utf8');
  const name = skill.match(/^name: (.+)$/m)[1].trim();
  const description = skill.match(/^description: (.+)$/m)[1].trim();

  // Agent Skill 规范：name 为小写 kebab-case，且与安装时的 Skill 目录名一致
  // （.claude/skills/<name>/）。GitHub 的仓库/克隆目录名与 Skill 名是两回事，
  // 因此不做 basename 断言。
  assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/, 'name must be kebab-case');
  assert.ok(name.length > 0 && name.length <= 64, 'name must be 1-64 chars');
  assert.ok(description.length > 0 && description.length <= 1024);

  // 适配器与文档引用的 Skill 名应与 frontmatter 一致
  const cursorRule = fs.readFileSync(
    path.join(REPO, 'adapters', 'cursor', 'learning-tutorial-creator.mdc'),
    'utf8'
  );
  assert.ok(cursorRule.includes(name), 'cursor adapter should reference the skill name');
  const readme = fs.readFileSync(path.join(REPO, 'README.md'), 'utf8');
  assert.ok(readme.includes(name), 'README install snippet should reference the skill name');

  const check = spawnSync('xmllint', ['--noout', path.join(REPO, 'assets', 'demo.svg')], { encoding: 'utf8' });
  if (check.error && check.error.code === 'ENOENT') t.skip('xmllint not installed');
  else assert.equal(check.status, 0, check.stderr);
});
