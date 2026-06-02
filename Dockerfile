# Build stage
FROM node:22.13-alpine AS builder
WORKDIR /app

# Install pnpm via corepack and install dependencies
COPY package.json pnpm-workspace.yaml ./
RUN corepack enable && corepack prepare pnpm@latest --activate
RUN pnpm install

# Copy the remaining source code and build the production bundle
COPY . .
RUN pnpm build

# Production stage
FROM nginx:stable-alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
