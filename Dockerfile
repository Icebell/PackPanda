# Build stage
FROM node:22.13-alpine AS builder
WORKDIR /app

# Install pnpm and install dependencies
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
RUN npm install -g pnpm@latest
RUN pnpm install --frozen-lockfile

# Copy the remaining source code and build the production bundle
COPY . .
RUN pnpm build

# Production stage
FROM nginx:stable-alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
