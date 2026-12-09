FROM mcr.microsoft.com/playwright:v1.65.2-noble
WORKDIR /workspace
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
