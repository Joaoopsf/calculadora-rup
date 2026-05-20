#!/bin/bash
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

# Install npm dependencies
npm install --prefer-offline 2>/dev/null || npm install

# Install markitdown (converts PDF, Word, images, Excel → Markdown)
# cffi is needed to fix conflict between system cryptography and pip packages
pip install --quiet cffi markitdown[all]
