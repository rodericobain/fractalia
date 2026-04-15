#!/usr/bin/env bash
set -euo pipefail

bash ./scripts/bootstrap-local.sh
npm run dev
