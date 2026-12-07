.PHONY: lint test build

lint:
	pnpm exec prettier --check .
	pnpm exec eslint .
	pnpm --recursive run check
	actionlint

test:
	pnpm exec vitest run

build:
	pnpm --recursive run build
