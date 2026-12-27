import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Whether a change can affect the Rust side, for the integration workflow, which spends most of
 * its time there: `node rust-affected.mjs <base commit>` prints `true` or `false`, and why.
 *
 * The files that count are the `inputs` of the `test:rust` task in `turbo.json`, so CI and turbo
 * cannot disagree about them. Beside those, only a change to how CI runs the Rust steps counts,
 * this file included. A manifest or the lockfile does not: cargo reads none of them.
 *
 * Runs before `pnpm install`, so it imports nothing but node.
 */

const DESKTOP = 'apps/desktop';
const SELF = `${DESKTOP}/scripts/rust-affected.mjs`;
const WORKFLOW = '.github/workflows/integration.yml';
const RUST_CONDITION = "steps.changed.outputs.rust == 'true'";

/** `turbo.json`, whose comments each stand on a line of their own. */
export function parseTurbo(text) {
	return JSON.parse(withoutLines(text, '//'));
}

/** The inputs of `test:rust`, as the pathspecs git reads from anywhere in the repository. */
export function rustPathspecs(turbo) {
	return turbo.tasks['test:rust'].inputs.map((input) => {
		const excluded = input.startsWith('!');
		const glob = excluded ? input.slice(1) : input;
		const fromRoot = glob.startsWith('$TURBO_ROOT$/')
			? glob.slice('$TURBO_ROOT$/'.length)
			: `${DESKTOP}/${glob}`;

		return `:(top,glob${excluded ? ',exclude' : ''})${fromRoot}`;
	});
}

/**
 * How the workflow runs the Rust steps: its header, those steps, and every step that sets
 * something up or decides something. Only a step that just runs a command of its own is left out.
 */
export function rustSteps(workflow) {
	const [header, ...steps] = withoutLines(workflow, '#').split(/^(?= {6}- )/m);
	const isRust = (step) => step.includes(RUST_CONDITION);

	if (!steps.some(isRust)) {
		throw new Error(`no step of ${WORKFLOW} has the condition ${RUST_CONDITION}`);
	}

	return [
		header,
		...steps.filter((step) => isRust(step) || /^ {6}(- | {2})(id|uses):/m.test(step))
	].join('');
}

/** Why the change from `base` to `HEAD` can affect the Rust side; empty where it cannot. */
export function reasons(base, cwd) {
	const git = (...args) =>
		execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
	const changed = (what, file, read) =>
		read(git('show', `${base}:${file}`)) === read(git('show', `HEAD:${file}`)) ? [] : [what];
	const script = (text) => JSON.parse(text).scripts['test:rust'];
	// both sides' lists, so that taking a file off the list does not hide a change to it
	const pathspecs = [base, 'HEAD'].map((commit) =>
		rustPathspecs(parseTurbo(git('show', `${commit}:turbo.json`)))
	);
	const files = pathspecs.flatMap((specs) =>
		git('diff', '--name-only', '--no-renames', base, 'HEAD', '--', `:(top)${SELF}`, ...specs)
			.split('\n')
			.filter(Boolean)
	);

	return [
		...new Set(files),
		...changed('the test:rust task', 'turbo.json', (text) => {
			const { tasks, ...rest } = parseTurbo(text);

			return JSON.stringify([rest, tasks['test:rust']]);
		}),
		...changed('the root test:rust script', 'package.json', script),
		...changed('the desktop test:rust script', `${DESKTOP}/package.json`, script),
		...changed('how CI runs the Rust steps', WORKFLOW, rustSteps)
	];
}

function withoutLines(text, comment) {
	return text
		.split(/\r?\n/)
		.filter((line) => !line.trimStart().startsWith(comment))
		.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const why = reasons(process.argv[2], process.cwd());

	console.error(why.length > 0 ? why.join('\n') : 'nothing the Rust side reads has changed');
	console.log(why.length > 0);
}
