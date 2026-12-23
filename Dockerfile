FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG VITE_API_URL=/api/admin/v1
ARG VITE_COUNTRY=ar
ARG VITE_REVERB_APP_KEY
ENV VITE_API_URL=$VITE_API_URL VITE_COUNTRY=$VITE_COUNTRY VITE_REVERB_APP_KEY=$VITE_REVERB_APP_KEY VITE_USE_MOCKS=false
# Limitar lint al código propio: oxlint no debe recorrer node_modules en la imagen.
RUN npm run lint -- src vite.config.js && npm run build

FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
