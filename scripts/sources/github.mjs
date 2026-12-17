// Captures the pinned diff for a verified GitHub pull request.
import { command } from '../command.mjs';
import { text } from './files.mjs';
import { diffPaths, git, gitRoot, patch } from './git.mjs';

function githubRepo(input) {
  const match = input.match(/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([a-z\d_.-]+)\/([a-z\d_.-]+?)(?:\.git)?\/?$/i);
  return match && `${match[1]}/${match[2]}`.toLowerCase();
}

function pullRequest(url) {
  const match = url?.match(/^https:\/\/github\.com\/([a-z\d_.-]+)\/([a-z\d_.-]+)\/pull\/([1-9]\d*)\/?$/i);
  if (!match) throw new Error('Provide a full github.com pull request URL.');
  return { repo: `${match[1]}/${match[2]}`.toLowerCase(), number: match[3] };
}

function exactCommit(root, oid) {
  if (!/^[0-9a-f]{40}$/.test(oid ?? '')) throw new Error('GitHub did not return a full commit ID.');
  let objectType;
  try {
    objectType = text(git(root, ['cat-file', '-t', oid])).trim();
  } catch {
    try {
      git(root, ['fetch', '--no-tags', '--no-recurse-submodules', '--no-write-fetch-head', 'origin', oid]);
      objectType = text(git(root, ['cat-file', '-t', oid])).trim();
    } catch {
      throw new Error(`Could not obtain pinned commit ${oid} from origin.`);
    }
  }
  if (objectType !== 'commit') throw new Error(`Pinned object ${oid} is not a commit.`);
}

export function prSnapshot(cwd, values) {
  const root = gitRoot(cwd);
  const target = pullRequest(values.pr);
  const origin = text(git(root, ['remote', 'get-url', 'origin'])).trim();
  if (githubRepo(origin) !== target.repo) throw new Error('The PR repository must match origin.');
  if (!values.account || !/^[a-z\d][a-z\d-]*(?:\[bot\])?$/i.test(values.account)) {
    throw new Error('Supply the expected GitHub login with --account.');
  }
  const github = args => text(command('gh', ['api', '--hostname', 'github.com', ...args], { cwd: root }));
  const account = github(['user', '--jq', '.login']).trim();
  if (account.toLowerCase() !== values.account.toLowerCase()) {
    throw new Error('The authenticated GitHub login differs from --account.');
  }

  const pr = JSON.parse(github([`repos/${target.repo}/pulls/${target.number}`]));
  if (pr.base?.repo?.full_name?.toLowerCase() !== target.repo) {
    throw new Error('GitHub returned a different PR repository.');
  }
  const base = pr.base?.sha;
  const head = pr.head?.sha;
  exactCommit(root, base);
  exactCommit(root, head);
  const ancestor = text(git(root, ['merge-base', base, head])).trim();
  const paths = diffPaths(root, values.path ?? []);
  return {
    revision: { ...target, base, head, mergeBase: ancestor },
    files: [{ label: 'PR patch', text: patch(root, [ancestor, head], paths) }],
  };
}
