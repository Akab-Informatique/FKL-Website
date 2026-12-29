# 1) Build the site from content/ and src/
FROM node:22-alpine AS build
WORKDIR /app
COPY build.js ./
COPY content ./content
COPY src ./src
RUN node build.js

# 2) Serve only the generated files. The management page is deliberately not included.
FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/site /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q --spider http://127.0.0.1/ || exit 1
