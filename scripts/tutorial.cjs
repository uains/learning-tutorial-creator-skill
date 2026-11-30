#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const PROGRESS_FILE = 'progress.json';
const PROGRESS_START = '<!-- progress:start -->';
const PROGRESS_END = '<!-- progress:end -->';
const INDEX_START = '<!-- tutorials:start -->';
const INDEX_END = '<!-- tutorials:end -->';
const STATUS_MARK = { pending: '[ ]', done: '[x]', skipped: '[~]' };
const LEVEL_LABEL = { beginner: '入门', intermediate: '中级', advanced: '高级' };

function fail(message) {
  process.stdout.write(JSON.stringify({ error: message }) + '\n');
  process.exit(1);
}

function emit(value) {
  process.stdout.write(JSON.stringify(value, null, 2) + '\n');
  process.exit(0);
}

function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    fail(`cannot read ${path.basename(file)}: ${err.message}`);
  }
}

function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

function lessonPath(module, lesson) {
  return path.posix.join('modules', module.dir, 'lessons', `${lesson.slug}.md`);
}

function flatten(roadmap) {
  const rows = [];
  for (const stage of roadmap.stages || []) {
    for (const module of stage.modules || []) {
      for (const lesson of module.lessons || []) {
        rows.push({ stage, module, lesson });
      }
    }
  }
  return rows;
}

function validateRoadmap(roadmap) {
  const errors = [];
  if (!roadmap || typeof roadmap !== 'object') return ['roadmap.json must be a JSON object'];
  if (!roadmap.tutorial || !roadmap.tutorial.id || !roadmap.tutorial.title) {
    errors.push('tutorial.id and tutorial.title are required');
  }
  if (!Array.isArray(roadmap.stages) || roadmap.stages.length === 0) {
    return errors.concat(['stages must be a non-empty array']);
  }

  const byId = new Map();
  roadmap.stages.forEach((stage, si) => {
    const sLabel = stage.id || `stages[${si}]`;
    if (!stage.id || !stage.title) errors.push(`${sLabel}: id and title are required`);
    if (!Array.isArray(stage.modules) || stage.modules.length === 0) {
      errors.push(`${sLabel}: modules must be a non-empty array`);
    }
    (stage.modules || []).forEach((module, mi) => {
      const mLabel = `${sLabel}.modules[${mi}]`;
      if (!module.id || !module.title || !module.dir) errors.push(`${mLabel}: id, title and dir are required`);
      if (!Array.isArray(module.lessons) || module.lessons.length === 0) {
        errors.push(`${mLabel}: lessons must be a non-empty array`);
      }
      (module.lessons || []).forEach((lesson, li) => {
        const lLabel = `${mLabel}.lessons[${li}]`;
        if (!lesson.id || !lesson.title || !lesson.slug) errors.push(`${lLabel}: id, title and slug are required`);
        if (byId.has(lesson.id)) errors.push(`duplicate lesson id: ${lesson.id}`);
        byId.set(lesson.id, lesson);
      });
    });
  });

  for (const [id, lesson] of byId) {
    for (const dep of lesson.depends_on || []) {
      if (!byId.has(dep)) errors.push(`lesson ${id} depends on unknown lesson ${dep}`);
    }
  }

  const state = new Map();
  const stack = [];
  const visit = (id) => {
    if (state.get(id) === 1) {
      errors.push(`dependency cycle: ${stack.slice(stack.indexOf(id)).concat(id).join(' -> ')}`);
      return;
    }
    if (state.get(id) === 2) return;
    state.set(id, 1);
    stack.push(id);
    for (const dep of byId.get(id).depends_on || []) {
      if (byId.has(dep)) visit(dep);
    }
    stack.pop();
    state.set(id, 2);
  };
  for (const id of byId.keys()) visit(id);

  return errors;
}

function loadRoadmap(dir) {
  const roadmap = readJSON(path.join(dir, 'roadmap.json'));
  const errors = validateRoadmap(roadmap);
  if (errors.length) fail(`invalid roadmap: ${errors.join('; ')}`);
  return roadmap;
}

function newEntry() {
  return { status: 'pending', completed_at: null, self_rating: null, feedback: null };
}

function loadProgress(dir, roadmap) {
  const file = path.join(dir, PROGRESS_FILE);
  if (!fs.existsSync(file)) fail(`progress.json not found in ${dir}; run init first`);
  const progress = readJSON(file);
  const rows = flatten(roadmap);
  const known = new Set(rows.map((r) => r.lesson.id));
  for (const id of Object.keys(progress.lessons)) {
    if (!known.has(id)) delete progress.lessons[id];
  }
  for (const { lesson } of rows) {
    if (!progress.lessons[lesson.id]) progress.lessons[lesson.id] = newEntry();
  }
  return { progress, rows };
}

function saveProgress(dir, progress) {
  progress.last_active_at = new Date().toISOString();
  writeJSON(path.join(dir, PROGRESS_FILE), progress);
}

function describe(ctx, row) {
  if (!row) return null;
  const { stage, module, lesson } = row;
  const entry = ctx.progress.lessons[lesson.id];
  const relative = lessonPath(module, lesson);
  return {
    id: lesson.id,
    title: lesson.title,
    summary: lesson.summary || '',
    estimated_minutes: lesson.estimated_minutes || null,
    stage: { id: stage.id, title: stage.title },
    module: { id: module.id, title: module.title },
    path: relative,
    file_exists: fs.existsSync(path.join(ctx.dir, relative)),
    status: entry.status,
    depends_on: lesson.depends_on || [],
    unmet_dependencies: (lesson.depends_on || []).filter((d) => ctx.progress.lessons[d].status === 'pending'),
  };
}

function summarize(ctx) {
  const { rows, progress, roadmap } = ctx;
  const statusOf = (r) => progress.lessons[r.lesson.id].status;
  const count = (s) => rows.filter((r) => statusOf(r) === s).length;
  const done = count('done');
  const pending = count('pending');
  const byStage = roadmap.stages.map((stage) => {
    const stageRows = rows.filter((r) => r.stage.id === stage.id);
    return {
      id: stage.id,
      title: stage.title,
      done: stageRows.filter((r) => statusOf(r) === 'done').length,
      total: stageRows.length,
    };
  });
  return {
    tutorial_id: roadmap.tutorial.id,
    total: rows.length,
    done,
    skipped: count('skipped'),
    pending,
    percent_done: rows.length ? Math.round((done / rows.length) * 100) : 0,
    started_at: progress.started_at,
    last_active_at: progress.last_active_at,
    finished: pending === 0,
    current: describe(ctx, rows.find((r) => statusOf(r) === 'pending')),
    by_stage: byStage,
  };
}

function parseArgs(argv) {
  const args = { _: [], rating: null, feedback: null, force: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--rating') args.rating = argv[++i];
    else if (a === '--feedback') args.feedback = argv[++i];
    else if (a === '--force') args.force = true;
    else args._.push(a);
  }
  return args;
}

function cnNumber(n) {
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (n < 10) return digits[n];
  if (n === 10) return '十';
  if (n < 20) return `十${digits[n % 10]}`;
  return `${digits[Math.floor(n / 10)]}十${n % 10 ? digits[n % 10] : ''}`;
}

function cell(value) {
  return String(value === undefined || value === null ? '' : value).replace(/\|/g, '\\|');
}

function replaceBlock(file, start, end, block) {
  const text = fs.readFileSync(file, 'utf8');
  const a = text.indexOf(start);
  const b = text.indexOf(end, a + start.length);
  if (a === -1 || b === -1) fail(`missing ${start} / ${end} markers in ${path.basename(file)}`);
  fs.writeFileSync(file, `${text.slice(0, a + start.length)}\n${block}\n${text.slice(b)}`);
}

function stageLabel(stage, index) {
  return /^[一二三四五六七八九十]+、/.test(stage.title) ? stage.title : `${cnNumber(index + 1)}、${stage.title}`;
}

function hoursText(minutes) {
  return minutes >= 60 ? `约 ${Math.round(minutes / 60)} 小时` : `${minutes} 分钟`;
}

function countLessons(roadmap) {
  return flatten(roadmap).length;
}

function renderTutorial(ctx) {
  const { dir, roadmap, progress } = ctx;
  const rows = flatten(roadmap);
  const statusOf = (id) => (progress && progress.lessons[id] && progress.lessons[id].status) || 'pending';
  const lines = ['| 阶段 | 模块 | 课 | 时长 | 状态 |', '|---|---|---|---|---|'];
  rows.forEach((row, index) => {
    const label = stageLabel(row.stage, roadmap.stages.indexOf(row.stage));
    const mark = STATUS_MARK[statusOf(row.lesson.id)] || STATUS_MARK.pending;
    lines.push(`| ${cell(label)} | ${cell(row.module.title)} | ${index + 1}. ${cell(row.lesson.title)} | ${cell(row.lesson.estimated_minutes)} | ${mark} |`);
  });
  const minutes = roadmap.tutorial.estimated_minutes || rows.reduce((n, r) => n + (r.lesson.estimated_minutes || 0), 0);
  const profile = roadmap.tutorial.learner_profile || {};
  let total = `总时长约 ${minutes} 分钟（${hoursText(minutes)}）`;
  if (profile.minutes_per_day && profile.days) {
    total += `，按每天 ${profile.minutes_per_day} 分钟计约 ${profile.days} 天`;
  }
  lines.push('', `${total}。`);

  const readme = path.join(dir, 'README.md');
  replaceBlock(readme, PROGRESS_START, PROGRESS_END, lines.join('\n'));
  const done = rows.filter((r) => statusOf(r.lesson.id) === 'done').length;
  const skipped = rows.filter((r) => statusOf(r.lesson.id) === 'skipped').length;
  return { readme, total: rows.length, done, skipped, pending: rows.length - done - skipped };
}

function renderIndex(awesomeDir) {
  const slugs = fs.readdirSync(awesomeDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(awesomeDir, entry.name, 'roadmap.json')))
    .map((entry) => entry.name)
    .sort();
  if (!slugs.length) fail(`no tutorials found under ${awesomeDir}`);

  const lines = ['| 教程 | 主题 | 难度 | 规模 | 预计时长 | 入口 |', '|---|---|---|---|---|---|'];
  const tutorials = [];
  for (const slug of slugs) {
    const roadmap = readJSON(path.join(awesomeDir, slug, 'roadmap.json'));
    const errors = validateRoadmap(roadmap);
    if (errors.length) fail(`invalid roadmap for ${slug}: ${errors.join('; ')}`);
    const tutorial = roadmap.tutorial;
    const modules = roadmap.stages.reduce((n, stage) => n + stage.modules.length, 0);
    const lessons = countLessons(roadmap);
    const level = (tutorial.learner_profile && tutorial.learner_profile.level) || '';
    const minutes = tutorial.estimated_minutes || 0;
    lines.push(
      `| ${cell(tutorial.title)} | ${cell(tutorial.tagline || tutorial.goal)} | ${cell(LEVEL_LABEL[level] || level || '—')} ` +
      `| ${roadmap.stages.length} 阶段 / ${modules} 模块 / ${lessons} 课 | ${minutes ? hoursText(minutes) : '—'} | [${slug}](${slug}/README.md) |`
    );
    tutorials.push({ id: tutorial.id, title: tutorial.title, slug });
  }

  const indexFile = path.join(awesomeDir, 'README.md');
  replaceBlock(indexFile, INDEX_START, INDEX_END, lines.join('\n'));
  return { index_file: indexFile, tutorials };
}

const USAGE = [
  'node tutorial.cjs <init|status|next|complete|skip|render> <tutorial-dir> [lesson-id] [--rating 1-5] [--feedback "..."] [--force]',
  'node tutorial.cjs index <awesome-dir>',
].join('\n');

const args = parseArgs(process.argv.slice(2));
const [command, target, lessonId] = args._;

if (!command) fail(`usage: ${USAGE}`);
if (!['init', 'status', 'next', 'complete', 'skip', 'render', 'index'].includes(command)) {
  fail(`unknown command: ${command}`);
}
if (!target) fail('directory is required');
const dir = path.resolve(target);
if (!fs.existsSync(dir)) fail(`directory not found: ${dir}`);

if (command === 'index') {
  emit({ ok: true, command, ...renderIndex(dir) });
}

const roadmap = loadRoadmap(dir);

if (command === 'render') {
  const progressFile = path.join(dir, PROGRESS_FILE);
  const progress = fs.existsSync(progressFile) ? readJSON(progressFile) : null;
  emit({ ok: true, command, tutorial_id: roadmap.tutorial.id, ...renderTutorial({ dir, roadmap, progress }) });
}

if (command === 'init') {
  const rows = flatten(roadmap);
  const file = path.join(dir, PROGRESS_FILE);
  const progress = fs.existsSync(file) ? readJSON(file) : {
    schema_version: '1.0',
    tutorial_id: roadmap.tutorial.id,
    started_at: null,
    last_active_at: null,
    lessons: {},
  };
  const known = new Set(rows.map((r) => r.lesson.id));
  for (const id of Object.keys(progress.lessons)) {
    if (!known.has(id)) delete progress.lessons[id];
  }
  for (const { lesson } of rows) {
    if (!progress.lessons[lesson.id]) progress.lessons[lesson.id] = newEntry();
  }
  saveProgress(dir, progress);
  emit({ ok: true, command: 'init', tutorial_id: roadmap.tutorial.id, total: rows.length, progress_file: file });
}

const ctx = { dir, roadmap, ...loadProgress(dir, roadmap) };

if (command === 'status' || command === 'next') {
  emit({ ok: true, command, ...summarize(ctx) });
}

if (command === 'complete' || command === 'skip') {
  const row = ctx.rows.find((r) => r.lesson.id === lessonId);
  if (!row) fail(`lesson not found: ${lessonId}`);
  const entry = ctx.progress.lessons[lessonId];
  if (entry.status !== 'pending') fail(`lesson ${lessonId} is already ${entry.status}`);

  if (command === 'complete') {
    const relative = lessonPath(row.module, row.lesson);
    if (!args.force && !fs.existsSync(path.join(dir, relative))) {
      fail(`lesson ${lessonId} is not generated yet (${relative}); generate it first, or pass --force`);
    }
    if (!ctx.progress.started_at) ctx.progress.started_at = new Date().toISOString();
    for (const dep of row.lesson.depends_on || []) {
      if (ctx.progress.lessons[dep].status === 'pending') fail(`lesson ${lessonId} has unfinished prerequisite: ${dep}`);
    }
    if (args.rating !== null) {
      const n = Number(args.rating);
      if (!Number.isInteger(n) || n < 1 || n > 5) fail('--rating must be an integer 1-5');
      entry.self_rating = n;
    }
    if (args.feedback) entry.feedback = args.feedback;
    entry.status = 'done';
    entry.completed_at = new Date().toISOString();
  } else {
    entry.status = 'skipped';
  }

  saveProgress(dir, ctx.progress);
  emit({ ok: true, command, lesson_id: lessonId, ...summarize(ctx) });
}
