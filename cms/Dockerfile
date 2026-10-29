FROM node:22-bookworm-slim AS build
WORKDIR /opt/app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /opt/app
COPY --from=build /opt/app ./
RUN npm prune --omit=dev
EXPOSE 1337
CMD ["npm", "run", "start"]