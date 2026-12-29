FROM node:20-alpine
LABEL org.opencontainers.image.source="https://github.com/blureshot/css-paged-media-print-calc" \
      org.opencontainers.image.description="CSS @page print calculator: page sizes, margins, bleed, mm/in/pt/px and device pixels per DPI. Offline CLI." \
      org.opencontainers.image.licenses="MIT"
WORKDIR /app
COPY package.json LICENSE ./
COPY src ./src
COPY bin ./bin
USER node
ENTRYPOINT ["node", "/app/bin/print-calc.js"]
CMD ["--help"]
