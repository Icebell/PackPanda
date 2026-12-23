# Build stage
FROM node:24-alpine AS builder
WORKDIR /app

# Install pnpm and install dependencies
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
RUN npm install -g pnpm@latest
RUN pnpm install --frozen-lockfile

# Copy the remaining source code and build the production bundle
COPY . .
RUN pnpm build

# Production stage
FROM nginx:1.30.9-alpine AS production
# Pull in Alpine package fixes released after the base image was built
RUN apk upgrade --no-cache
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
