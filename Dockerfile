FROM node:22 AS buildstage
LABEL stage="builder"
ENV NODE_OPTIONS="--max-old-space-size=2048"

WORKDIR /app

COPY ./package.json /app

COPY . .

RUN npm install --force

COPY ./ /app

RUN npm run build
RUN ls -lh /app/ && ls -lh /app/dist/

FROM nginx:alpine
RUN apk update && apk add bash tzdata && rm -rf /var/cache/apt/*

ENV TZ=America/Sao_Paulo
ENV TimeZone=America/Sao_Paulo
ARG BUILD_DATE=today
ENV BUILD_DATE=${BUILD_DATE}
RUN echo $BUILD_DATE

COPY --from=buildstage /app/dist/master-front/browser /usr/share/nginx/html
COPY ./nginx.conf /etc/nginx/conf.d/default.conf
WORKDIR /app
