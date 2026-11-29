# Build the Vite + React app
FROM node:22-alpine AS build

WORKDIR /app

# Install dependencies first to take advantage of Docker layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy the source and create the production bundle
COPY . .
RUN npm run build

# Serve the static production bundle
FROM nginx:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
