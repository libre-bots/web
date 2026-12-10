.PHONY: lint test build links og reference

lint:
	pnpm exec prettier --check .
	pnpm exec eslint .
	pnpm --recursive run check
	uv run --locked --project reference ruff check reference
	uv run --locked --project reference ruff format --check reference
	actionlint

test:
	pnpm exec vitest run

build:
	pnpm --recursive run build

links: build
	pnpm --filter @librebots/site run links

og:
	pnpm --filter @librebots/site run og

reference:
	uv run --locked --project reference python reference/kit.py
	uv run --locked --project reference python reference/hub.py
