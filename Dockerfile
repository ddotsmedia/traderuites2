# Stage 1: build the static site
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: serve with nginx
FROM nginx:1.27-alpine
RUN apk add --no-cache nodejs
COPY deploy/admin-auth/server.mjs /opt/admin-auth/server.mjs
COPY --chmod=755 deploy/admin-auth/start.sh /docker-entrypoint.d/90-admin-auth.sh
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
