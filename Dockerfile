# Build stage
FROM node:20-alpine AS builder
WORKDIR /app

# Install pnpm via corepack and install dependencies
COPY package.json .
RUN corepack enable && pnpm install

# Copy the source code and build the production bundle
COPY . .
RUN pnpm build

# Production stage
FROM nginx:stable-alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
