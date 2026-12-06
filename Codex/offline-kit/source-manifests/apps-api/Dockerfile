FROM node:24-alpine AS dependencies
WORKDIR /workspace
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci

FROM node:24-alpine AS production-dependencies
WORKDIR /workspace
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci --omit=dev --omit=optional

FROM dependencies AS build
COPY tsconfig.base.json ./
COPY apps/api apps/api
RUN npm run build -w @ai-school/api

FROM dependencies AS migration
WORKDIR /app
COPY apps/api/prisma ./prisma
COPY apps/api/prisma7.config.ts ./prisma7.config.ts
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node
CMD ["npx", "prisma", "migrate", "deploy", "--config", "prisma7.config.ts"]

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=production-dependencies /workspace/node_modules ./node_modules
COPY --from=build /workspace/apps/api/dist ./dist
RUN mkdir -p /app/data /app/media /app/backups && chown -R node:node /app/data /app/media /app/backups
USER node
EXPOSE 4000
CMD ["node", "dist/main.js"]
