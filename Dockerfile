# syntax=docker/dockerfile:1.7
# One image recipe for the new platform. Targets:
#   api  — Express API + Socket.IO (also runs the email worker with `node apps/api/src/worker.js`)
#   web  — React Router SSR server
# Build: docker build --target api -t tcs-api .   /   docker build --target web -t tcs-web .

FROM node:22-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH CI=true
RUN corepack enable
WORKDIR /app

# Workspace manifests only, so dependency layers cache across code changes.
FROM base AS manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
COPY db/package.json db/

FROM manifests AS build
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
COPY packages/shared packages/shared
COPY apps/web apps/web
# Optional: an absolute API URL when the API lives on another origin. Leave empty when a proxy serves both.
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
RUN pnpm --filter @tcs/web build

FROM manifests AS api-deps
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --prod --filter "@tcs/api..." --filter @tcs/db

FROM manifests AS web-deps
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --prod --filter "@tcs/web..."

FROM base AS api
ENV NODE_ENV=production API_PORT=4000 TRUST_PROXY=true
COPY --from=api-deps /app ./
COPY packages/shared packages/shared
COPY db db
COPY apps/api/src apps/api/src
RUN mkdir -p apps/api/uploads && chown -R node:node apps/api/uploads
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:'+(process.env.API_PORT||4000)+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "apps/api/src/server.js"]

FROM base AS web
ENV NODE_ENV=production PORT=3000
COPY --from=web-deps /app ./
COPY packages/shared packages/shared
COPY --from=build /app/apps/web/build apps/web/build
COPY apps/web/package.json apps/web/
USER node
EXPOSE 3000
WORKDIR /app/apps/web
CMD ["node_modules/.bin/react-router-serve", "./build/server/index.js"]
