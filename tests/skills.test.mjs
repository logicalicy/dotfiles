// Checks the public skill catalogue, file purposes and instruction contracts.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const skills = new URL('../.agents/skills/', import.meta.url);
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const readSkill = name => readFileSync(new URL(`${name}/SKILL.md`, skills), 'utf8');

const expectedSkills = [
  'ai-eval', 'code-readability', 'create-commit-msg', 'declarative-code', 'error-handling', 'facet', 'goal-discovery', 'hhh-ai-evals', 'onboarding', 'review-code-cross-model',
  'review-plan-cross-model', 'review-pr-cross-model', 'scannable-writing', 'summarize-work',
  'testing-conventions', 'verify-and-replay',
];

describe('portable skill catalogue', () => {
  it('contains the expected skills', () => assert.deepEqual(readdirSync(skills).sort(), expectedSkills));

  it('keeps AI eval explicitly invoked', () => {
    const policy = readFileSync(new URL('ai-eval/agents/openai.yaml', skills), 'utf8');
    assert.match(policy, /^policy:\n  allow_implicit_invocation: false\n$/);
  });

  it('states the purpose of each maintained JavaScript module in one short comment', () => {
    for (const directory of ['scripts', 'examples', 'tests']) {
      const root = new URL(`../${directory}/`, import.meta.url);
      const modules = readdirSync(root, { recursive: true }).filter(path => path.endsWith('.mjs'));
      for (const path of modules) {
        const firstLine = readFileSync(new URL(path, root), 'utf8').split('\n')[0];
        assert.match(firstLine, /^\/\/ [A-Z].+\.$/, `${directory}/${path}`);
        assert.ok(firstLine.slice(3).split(/\s+/).length <= 25, `${directory}/${path}`);
      }
    }
  });

  expectedSkills.forEach(name => {
    it(`discovers and links ${name}`, () => {
      const content = readSkill(name);
      assert.match(content, new RegExp(`^---\\nname: ${name}\\ndescription: .+\\n---\\n`));
      assert.match(content, /^- \*\*[^*]+\*\* /m);
      assert.ok(readme.includes(`.agents/skills/${name}/SKILL.md`));
    });
  });

  [
    ['create-commit-msg', /Print commands for the user to run/],
    ['create-commit-msg', /git add -- <paths>/],
    ['onboarding', /Deliver one layer and wait/],
    ['review-plan-cross-model', /realistic input.*plausible but wrong result/],
    ['summarize-work', /QA steps.*Replay/],
    ['declarative-code', /Dependency injection.*Pass external clients/],
    ['code-readability', /Comments.*surprising constraint/],
    ['error-handling', /Boundary validation.*Distinguish valid absence, empty results and failed operations/],
  ].forEach(([name, requirement]) => {
    it(`retains the ${name} instruction for ${requirement.source}`, () => assert.match(readSkill(name), requirement));
  });
});
