FROM node:20-alpine
WORKDIR /app

COPY package.json ./
COPY tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/worker/package.json apps/worker/package.json
COPY apps/web/package.json apps/web/package.json

RUN npm install

COPY . .
RUN npm run build --workspace @fractal/worker

EXPOSE 3002
CMD ["npm", "run", "start", "--workspace", "@fractal/worker"]
