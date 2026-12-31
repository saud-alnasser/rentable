// Holds every glob in `.aep/rules/` and `.aep/notes/` to the tree (effort 840, requirement and
// criterion 18), and every `[[link]]` in them to a page. A rule or a note is opened for the files
// its globs match, so a glob that matches nothing turns it off without a word: the directory it
// named moved, and the convention it carried stops reaching the files that moved with it (spec,
// *Risks*: *A moved rule stops loading*).
//
// The tree is what git tracks, not what is on this disk: a generated directory a build leaves
// behind (`tauri/migrations/`, gitignored) would otherwise keep a glob alive on one machine and
// not on another. A rule writes its globs as `paths:` followed by one `  - glob` per line, a note
// as `about:` with commas between them.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { globSync, readFileSync } from 'node:fs';
import { matchesGlob } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const REPOSITORY = fileURLToPath(new URL('../../../..', import.meta.url));
const GOVERNED = ['.aep/rules/*.md', '.aep/notes/**/*.md'];

/** The globs a governed file's frontmatter declares, or none where it declares none. */
function globsOf(text: string): string[] {
	const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
	const globs: string[] = [];
	let listing = false;

	for (const line of frontmatter.split(/\r?\n/)) {
		const about = /^about:\s*(.+)$/.exec(line)?.[1];

		if (about) {
			globs.push(...about.split(',').map((glob) => glob.trim()));
			listing = false;
		} else if (/^paths:\s*$/.test(line)) {
			listing = true;
		} else if (listing && /^\s+-\s+/.test(line)) {
			globs.push(line.replace(/^\s+-\s+/, '').replace(/^(['"])(.*)\1$/, '$2'));
		} else {
			listing = false;
		}
	}

	return globs;
}

function tracked(): string[] {
	return execFileSync('git', ['ls-files'], { cwd: REPOSITORY, encoding: 'utf8' })
		.split('\n')
		.filter(Boolean);
}

function governed(): string[] {
	return GOVERNED.flatMap((pattern) => globSync(pattern, { cwd: REPOSITORY }))
		.map((path) => path.split('\\').join('/'))
		.sort();
}

function dead(files: readonly string[]): string[] {
	return governed().flatMap((path) =>
		globsOf(readFileSync(`${REPOSITORY}/${path}`, 'utf8'))
			.filter((glob) => !files.some((file) => matchesGlob(file, glob)))
			.map((glob) => `${path}: ${glob}`)
	);
}

/** The pages a text links to as `[[page]]`, `[[page#section]]` or `[[page|words]]`. */
function linksOf(text: string): string[] {
	return [...text.matchAll(/\[\[([^\]|#\n]+)[^\]\n]*\]\]/g)].map(([, page]) => page.trim());
}

function broken(files: readonly string[], path: string, text: string): string[] {
	return linksOf(text)
		.filter((page) => !files.includes(`.aep/${page}.md`))
		.map((page) => `${path}: [[${page}]]`);
}

test('every rule and note glob matches a file in the tree', () => {
	assert.deepEqual(
		dead(tracked()),
		[],
		'a glob matching nothing turns its rule or note off: point it at where its subject lives now'
	);
});

test('every link in a rule or a note leads to a page', () => {
	const files = tracked();

	assert.deepEqual(
		governed().flatMap((path) =>
			broken(files, path, readFileSync(`${REPOSITORY}/${path}`, 'utf8'))
		),
		[],
		'a link that leads nowhere loses what it pointed to: point it at where that page is now'
	);
});

test('a link is read with its section or its words, and one without a page is broken', () => {
	const text = 'see [[rules/data#undo]], [[notes/turso|Turso]] and [[contexts/gone]]';
	const files = ['.aep/rules/data.md', '.aep/notes/turso.md'];

	assert.deepEqual(linksOf(text), ['rules/data', 'notes/turso', 'contexts/gone']);
	assert.deepEqual(broken(files, 'page.md', text), ['page.md: [[contexts/gone]]']);
});

test('the frontmatter is read as rules and notes write it', () => {
	assert.deepEqual(
		globsOf('---\npaths:\n  - apps/desktop/src/**\n  - \'packages/x/**\'\nuse-when: "y"\n---\n'),
		['apps/desktop/src/**', 'packages/x/**']
	);
	assert.deepEqual(globsOf('---\nuse-when: "y"\n---\n# no paths\n'), []);
	assert.deepEqual(globsOf('---\nwhen: y\nabout: apps/desktop/src/**, packages/x/**\n---\n'), [
		'apps/desktop/src/**',
		'packages/x/**'
	]);
});

test('a glob naming a directory that moved is dead', () => {
	const files = ['apps/desktop/src/lib/shell/component/frame.svelte'];

	assert.ok(files.some((file) => matchesGlob(file, 'apps/desktop/src/lib/shell/**')));
	assert.ok(!files.some((file) => matchesGlob(file, 'apps/desktop/src/lib/layout/**')));
});
