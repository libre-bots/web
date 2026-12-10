FROM node:26-slim AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install --global "$(node -p "require('./package.json').packageManager")"
COPY ui/package.json ui/
COPY site/package.json site/
COPY dashboard/package.json dashboard/
RUN pnpm install --frozen-lockfile --filter @librebots/site...
COPY ui ui
COPY site site
COPY roadmap roadmap
RUN pnpm --filter @librebots/site run build \
    && pnpm --filter @librebots/site deploy --prod /deploy

FROM node:26-slim
WORKDIR /app
COPY --from=build /deploy/package.json ./
COPY --from=build /deploy/node_modules ./node_modules
COPY --from=build /app/site/dist ./dist
ARG VERSION=0.0.0
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321 APP_VERSION=$VERSION
COPY --chmod=755 entrypoint.sh /usr/local/bin/entrypoint.sh
USER node
EXPOSE 4321
ENTRYPOINT ["entrypoint.sh"]
CMD ["node", "dist/server/entry.mjs"]
