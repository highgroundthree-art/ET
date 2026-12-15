# Setup Instructions

## What can be set up from this ZIP

The printable anonymous-code materials can be regenerated from `source/supporting-tools/build_et_identifiers.py` after installing Python and `python-docx`.

The actual ET app cannot be rebuilt from this ZIP until the Emergent application export is added to `source/app-source/`.

## Identifier document regeneration

1. Create a Python virtual environment.
2. Install `python-docx`.
3. Run `python source/supporting-tools/build_et_identifiers.py` from a writable directory.
4. The script writes 36 new codes (Word file and CSV) to `output/`. Keep them off GitHub. The codes already in `data/` and `docs/` are public: do not use them for students.
5. Open the Word file and print single-sided at actual size.

## Application verification after source export

Because the framework and package manager are unknown until export, use the repository's own README and lock file. Do not guess installation commands. Before launching:

1. Inspect package manifests and lock files.
2. Create local secret values outside Git.
3. Use only synthetic test data.
4. Run automated tests.
5. Verify authentication and authorization.
6. Verify session isolation.
7. Run the answer-rule test suite.
8. Run the scrolling and responsive-layout tests.
9. Verify instructor reports and deletion.
10. Publish only after preview tests pass.

