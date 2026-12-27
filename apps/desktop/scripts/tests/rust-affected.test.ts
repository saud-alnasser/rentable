import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { parseTurbo, reasons, rustPathspecs } from '../rust-affected.mjs';

/**
 * Effort 881: CI runs the Rust steps for a change that can affect the Rust side, and only then.
 * The first half classifies commits in a small repository of its own; the last test reads this
 * one, and fails when a Rust file starts to read a file the `test:rust` task does not name.
 */

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));

const TURBO = `{
	"tasks": {
		// a comment
		"test": { "outputs": [] },
		"test:rust": { "inputs": ["tauri/**", "!tauri/gen/**", "$TURBO_ROOT$/packages/sql/**"] }
	}
}
`;

const WORKFLOW = `env:
  KEY: one

jobs:
  integration:
    steps:
      - uses: actions/checkout@v7
      - name: 'classify'
        id: changed
        run: node classify

      - name: '🧹 lint'
        run: eslint .

      # why the tests run
      - name: 'test rust'
        if: steps.changed.outputs.rust == 'true'
        run: pnpm test:rust
`;

const FILES: Record<string, string> = {
	'turbo.json': TURBO,
	'package.json': JSON.stringify({ scripts: { lint: 'eslint .', 'test:rust': 'turbo run' } }),
	'pnpm-lock.yaml': 'one',
	'.github/workflows/integration.yml': WORKFLOW,
	'.github/workflows/release.yml': 'one',
	'apps/desktop/package.json': JSON.stringify({ scripts: { 'test:rust': 'cargo test' } }),
	'apps/desktop/scripts/rust-affected.mjs': 'one',
	'apps/desktop/src/app.css': 'one',
	'apps/desktop/tauri/src/lib.rs': 'one',
	'apps/desktop/tauri/gen/schema.json': 'one',
	'packages/sql/0000.sql': 'one'
};

let repository: string;

function git(...args: string[]) {
	return execFileSync('git', args, { cwd: repository, encoding: 'utf8' }).trim();
}

function write(files: Record<string, string>) {
	for (const [name, text] of Object.entries(files)) {
		const file = path.join(repository, name);

		mkdirSync(path.dirname(file), { recursive: true });
		writeFileSync(file, text);
	}
}

function commit() {
	git('add', '--all');
	git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '--quiet', '--message', 'change');
}

function why(files: Record<string, string>) {
	write(files);
	commit();

	return reasons('base', repository);
}

before(() => {
	repository = mkdtempSync(path.join(tmpdir(), 'rust-affected-'));
	git('init', '--quiet');
	git('config', 'core.autocrlf', 'false');
	git('config', 'commit.gpgsign', 'false');
	write(FILES);
	commit();
	git('tag', 'base');
});

beforeEach(() => {
	git('reset', '--quiet', '--hard', 'base');
});

after(() => {
	rmSync(repository, { recursive: true, force: true });
});

test('a lint flag, a dependency, another workflow and the frontend are not Rust', () => {
	assert.deepEqual(
		why({
			'package.json': JSON.stringify({
				scripts: { lint: 'eslint . -c 4', 'test:rust': 'turbo run' }
			}),
			'pnpm-lock.yaml': 'two',
			'.github/workflows/integration.yml': WORKFLOW.replace('eslint .', 'eslint . -c 4').replace(
				'why the tests run',
				'why they run'
			),
			'.github/workflows/release.yml': 'two',
			'apps/desktop/package.json': JSON.stringify({
				scripts: { 'test:rust': 'cargo test' },
				devDependencies: { vite: '9' }
			}),
			'apps/desktop/src/app.css': 'two',
			'apps/desktop/tauri/gen/schema.json': 'two',
			'turbo.json': TURBO.replace('"outputs": []', '"outputs": ["a"]')
		}),
		[]
	);
});

test('a file the task names is Rust, in the crate or outside it', () => {
	assert.deepEqual(
		why({ 'apps/desktop/tauri/src/lib.rs': 'two', 'packages/sql/0000.sql': 'two' }),
		['apps/desktop/tauri/src/lib.rs', 'packages/sql/0000.sql']
	);
});

test('a file moved out of the crate is Rust', () => {
	git('mv', 'apps/desktop/tauri/src/lib.rs', 'apps/desktop/src/lib.rs');
	commit();

	assert.deepEqual(reasons('base', repository), ['apps/desktop/tauri/src/lib.rs']);
});

test('a file taken off the list in the change that edits it is still Rust', () => {
	assert.deepEqual(
		why({
			'turbo.json': TURBO.replace(', "$TURBO_ROOT$/packages/sql/**"', ''),
			'packages/sql/0000.sql': 'two'
		}),
		['packages/sql/0000.sql', 'the test:rust task']
	);
});

test('how the Rust tests are run is Rust', () => {
	const step = WORKFLOW.replace('run: pnpm test:rust', 'run: pnpm test:rust --force');

	for (const [file, text, reason] of [
		['.github/workflows/integration.yml', step, 'how CI runs the Rust steps'],
		[
			'.github/workflows/integration.yml',
			WORKFLOW.replace('KEY: one', 'KEY: two'),
			'how CI runs the Rust steps'
		],
		['package.json', '{"scripts":{"test:rust":"true"}}', 'the root test:rust script'],
		[
			'apps/desktop/package.json',
			'{"scripts":{"test:rust":"true"}}',
			'the desktop test:rust script'
		]
	]) {
		git('reset', '--quiet', '--hard', 'base');
		assert.deepEqual(why({ [file]: text }), [reason]);
	}
});

test('what cannot be read is an error, which the workflow takes for Rust', () => {
	assert.throws(() => reasons('no-such-commit', repository));
	assert.throws(() => rustPathspecs({ tasks: { 'test:rust': { inputs: ['$TURBO_DEFAULT$'] } } }));
	assert.throws(() =>
		why({ '.github/workflows/integration.yml': WORKFLOW.replace("rust == 'true'", 'rust') })
	);
});

test('a change to what decides whether the Rust steps run is Rust', () => {
	assert.deepEqual(why({ 'apps/desktop/scripts/rust-affected.mjs': 'two' }), [
		'apps/desktop/scripts/rust-affected.mjs'
	]);

	for (const [from, to] of [
		['id: changed', 'id: renamed'],
		['node classify', 'echo false'],
		['checkout@v7', 'checkout@v8'],
		["      - name: '🧹 lint'", "      - run: rustup default 1.80\n      - name: '🧹 lint'"],
		['run: eslint .', 'run: echo RUSTFLAGS=x >> "$GITHUB_ENV"']
	]) {
		git('reset', '--quiet', '--hard', 'base');
		assert.deepEqual(why({ '.github/workflows/integration.yml': WORKFLOW.replace(from, to) }), [
			'how CI runs the Rust steps'
		]);
	}
});

test('the workflow asks the script, and takes anything but false for Rust', () => {
	const workflow = readFileSync(path.join(ROOT, '.github/workflows/integration.yml'), 'utf8');
	const step = workflow.split(/^(?= {6}- )/m).find((text) => /^ {8}id: changed$/m.test(text));

	assert.ok(step, 'no step has the id the Rust conditions read');
	// whole, since one line more or another base would turn the Rust steps off without a word
	assert.equal(
		step
			.split('\n')
			.slice(1)
			.filter((line) => line.trim() && !line.trim().startsWith('#'))
			.join('\n'),
		[
			'        id: changed',
			'        run: |',
			"          rust=$(node apps/desktop/scripts/rust-affected.mjs '${{ github.event.pull_request.base.sha }}') || rust=true",
			'          if [ "$rust" != \'false\' ]; then rust=true; fi',
			'          echo "rust=$rust" | tee -a "$GITHUB_OUTPUT"'
		].join('\n')
	);
});

/**
 * Every path outside the crate that the Rust side names: in its Rust files, its manifest
 * and Tauri's configuration, as one literal or as a chain of `.join("..")`. A path put together in
 * any other way is not seen.
 */
function readOutsideTheCrate() {
	const crate = path.join(ROOT, 'apps/desktop/tauri');
	const sources = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
		cwd: crate,
		encoding: 'utf8'
	})
		.split('\n')
		.filter((name) => /\.rs$|^Cargo\.toml$|^tauri[^/]*\.json$/.test(name))
		.map((name) => path.join(crate, name));

	return sources.flatMap((source) => {
		const named: string[] = [];
		const text = readFileSync(source, 'utf8').replace(
			/(?:\.join\(\s*"[^"]*"\s*\)\s*)+/g,
			(chain) => {
				const parts = [...chain.matchAll(/"([^"]*)"/g)].map(([, part]) => part);

				// a list's `.join("\n")` is no path
				if (!parts.some((part) => part.startsWith('..'))) return chain;

				named.push(path.resolve(crate, ...parts));

				return '';
			}
		);

		for (const [, include, name] of text.matchAll(/(include_\w+!\(\s*)?"((?:\.\.\/)+[^"\s]*)"/g)) {
			// `include_str!` starts at the source, and every other path at the crate
			named.push(path.resolve(include ? path.dirname(source) : crate, name));
		}

		return (
			named
				.filter((file) => path.relative(crate, file).startsWith('..'))
				// a `{name}` that `format!` fills in is any name
				.map((file) =>
					path
						.relative(ROOT, file)
						.replaceAll('\\', '/')
						.replace(/\{\w*\}/g, '*')
				)
		);
	});
}

test('the test:rust task names every file the Rust side reads outside its crate', () => {
	const listed = (...specs: string[]) =>
		execFileSync('git', ['ls-files', '--', ...specs], { cwd: ROOT, encoding: 'utf8' })
			.split('\n')
			.filter(Boolean);
	const inputs = new Set(
		listed(...rustPathspecs(parseTurbo(readFileSync(path.join(ROOT, 'turbo.json'), 'utf8'))))
	);
	const read = readOutsideTheCrate();
	// `.env` and the frontend's build: no pull request changes a file git ignores
	const isIgnored = (name: string) =>
		spawnSync('git', ['check-ignore', '--quiet', name], { cwd: ROOT }).status === 0;

	assert.ok(read.length > 0, 'no Rust source was seen to read a file outside the crate');

	for (const name of read) {
		if (isIgnored(name)) continue;

		const files = listed(`:(top)${name}`);

		assert.ok(files.length > 0, `${name} is read by a Rust source and is not in the repository`);
		assert.deepEqual(
			files.filter((file) => !inputs.has(file)),
			[],
			'read by a Rust source: name it in the inputs of test:rust in turbo.json'
		);
	}
});
