FROM node:20-alpine

RUN apk add --no-cache bash

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

# Set registry + retry to avoid ECONNRESET
RUN npm config set registry https://registry.npmjs.org/ \
  && npm config set fetch-retries 5 \
  && npm config set fetch-retry-mintimeout 20000 \
  && npm config set fetch-retry-maxtimeout 120000 \
  && npm ci

# Generate Prisma Client
RUN npx prisma generate

COPY . .

RUN npm install -g ts-node

# Init Stock & migrate database
RUN chmod +x docker-entrypoint.sh

ENTRYPOINT ["./docker-entrypoint.sh"]

EXPOSE 3000

CMD ["npm", "run", "start:dev"]