# JFDI Brain MCP Server Dockerfile

FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json ./
RUN npm install

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Create brain directory mount point
RUN mkdir -p /app/brain

ENV BRAIN_DIR=/app/brain

CMD ["npm", "start"]
