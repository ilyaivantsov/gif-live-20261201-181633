FROM node:22.18.0-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json ./
COPY api ./api
COPY core ./core
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:22.18.0-bookworm-slim
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
# Точка запуска API
CMD ["node", "dist/api/main.js"]
