FROM node:10.16.3-alpine as static-content-builder

WORKDIR /app
COPY ./package.json ./

RUN npm install

COPY src src
COPY public public

# We need the following to add prefix to the static content resource urls
ARG cev_version="v0.3.0"
ENV PUBLIC_URL="/apps/cev-ui/${cev_version}"

RUN npm run build

FROM nginx:1.19-alpine
COPY --from=static-content-builder /app/build/ /usr/share/nginx/html
WORKDIR /etc/nginx/html
# The following is for healthcheck
RUN echo "healthy" > index.html
COPY nginx.conf /etc/nginx/conf.d/default.conf