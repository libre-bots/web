FROM node:26-slim AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install --global "$(node -p "require('./package.json').packageManager")"
COPY ui/package.json ui/
COPY site/package.json site/
COPY dashboard/package.json dashboard/
RUN pnpm install --frozen-lockfile --filter @librebots/dashboard...
COPY ui ui
COPY dashboard dashboard
RUN pnpm --filter @librebots/dashboard run build \
    && pnpm --filter @librebots/dashboard deploy --prod /deploy

FROM node:26-slim
WORKDIR /app
COPY --from=build /deploy/package.json ./
COPY --from=build /deploy/node_modules ./node_modules
COPY --from=build /app/dashboard/build ./build
ARG VERSION=0.0.0
ENV NODE_ENV=production PORT=3000 APP_VERSION=$VERSION
COPY --chmod=755 entrypoint.sh /usr/local/bin/entrypoint.sh
USER node
EXPOSE 3000
ENTRYPOINT ["entrypoint.sh"]
CMD ["node", "build"]
