# candidates/

Proposals for components the system doesn't have yet, raised by the projects that need them.
Nothing here is part of the design system. The full rules in Thai are `../docs/rules/component-candidate.md`.

- `candidates/<name>/candidate.yaml` is the proposal. Copy `_template.candidate.yaml` and fill every field.
  The registry page reads these files, so keep to `key: value` on one line, with `>-` for a folded `problem`
- `candidates/<name>/demo.tsx` is the example, a default-exported component built from `--otpds-` tokens only,
  so the team can look at the thing before deciding. The registry page imports it; do not add a separate story
- `stage`, `page` and `size` group the proposal on the registry page. `stage` is the Atomic Design layer of the
  Figma file, `page` is the target Figma page or the word ใหม่ for a new one, and `size` is small when the example
  fits on a card or large when it only fits in the modal
- MUST NOT put a candidate in `components/`, import one from a prototype, or ship one in a product.
  A candidate becomes real only after the team accepts it and it is built through the Figma flow in `../components/AGENTS.md`
- MUST open a Pull Request that touches `candidates/` and nothing else, so a proposal never rides along with other work
- MUST give every proposal an `expires` date, at most 30 days after `submitted`. The stand-in in the asking project
  dies on that date. The weekly job opens an issue for anything still `proposed` past it
- `npm run verify:candidates` checks the files against the template. `npm run verify:candidates-expired` adds the expiry check
- There is **no workflow status**. Accepting means building it into the system; rejecting means deleting
  the folder. Either way the folder goes away, so the registry only ever holds undecided proposals
- `exists` answers "does something like this already exist, and where": `none`, `octopus`, `other`
  (another project built its own), `both`. Only the Design System team sets it, in the Pull Request
  that decides the proposal. Name the existing thing in `triedInstead` or `notes`
