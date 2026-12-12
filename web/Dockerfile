FROM node:alpine as BUILD_IMAGE
WORKDIR /app
COPY package.json package-lock.json ./
COPY ./.env.local ./.env.local
COPY ./.env.local ./.env
COPY ./.env.local ./.env.production
# COPY ./envs/.env.staging ./.env.production

# install dependencies
RUN npm install
COPY . .
# build
RUN npm run build
# remove dev dependencies
RUN npm prune --production
FROM node:alpine
WORKDIR /app

# RUN apk update && apk add bash curl
# copy from build image
COPY --from=BUILD_IMAGE /app/next.config.ts ./next.config.ts
# COPY --from=BUILD_IMAGE /app/next.config.mjs ./next.config.mjs
COPY --from=BUILD_IMAGE /app/package.json ./package.json
COPY --from=BUILD_IMAGE /app/package-lock.json ./package-lock.json
COPY --from=BUILD_IMAGE /app/node_modules ./node_modules
COPY --from=BUILD_IMAGE /app/.next ./.next
COPY --from=BUILD_IMAGE /app/public ./public
COPY ./.env.local ./.env.local
COPY ./.env.local ./.env
COPY ./.env.local ./.env.production
COPY ./.env.local /app/.env.local
COPY ./.env.local /app/.env
COPY ./.env.local /app/.env.production
EXPOSE 3000
CMD ["npm", "start"]