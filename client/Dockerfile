FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
COPY client/package.json ./client/
RUN npm install --workspace=client --include-workspace-root=false || npm install --prefix client
COPY client ./client
WORKDIR /app/client
ENV VITE_API_URL=/api
RUN npm run build

FROM nginx:1.27-alpine
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/client/dist /usr/share/nginx/html
EXPOSE 80
