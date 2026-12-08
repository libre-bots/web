.PHONY: lint test build links

lint:
	pnpm exec prettier --check .
	pnpm exec eslint .
	pnpm --recursive run check
	actionlint

test:
	pnpm exec vitest run

build:
	pnpm --recursive run build

links: build
	pnpm --filter @librebots/site run links
