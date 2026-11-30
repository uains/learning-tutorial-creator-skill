#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const PROGRESS_FILE = 'progress.json';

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
  const args = { _: [], rating: null, feedback: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--rating') args.rating = argv[++i];
    else if (a === '--feedback') args.feedback = argv[++i];
    else args._.push(a);
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const [command, target, lessonId] = args._;

if (!command) {
  fail('usage: tutorial.cjs <init|status|next|complete|skip> <tutorial-dir> [lesson-id] [--rating 1-5] [--feedback "..."]');
}
if (!['init', 'status', 'next', 'complete', 'skip'].includes(command)) fail(`unknown command: ${command}`);
if (!target) fail('tutorial directory is required');

const dir = path.resolve(target);
if (!fs.existsSync(dir)) fail(`directory not found: ${dir}`);

const roadmap = loadRoadmap(dir);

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
