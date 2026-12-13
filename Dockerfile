FROM node:22-alpine
WORKDIR /app
COPY index.html style.css parser.js growth.js who-tables.js app.js offline.js manifest.json icon-192.png icon-512.png due.js due-voice.js sw.js sync.js supervisor.html server.js ./
ENV DB_PATH=/app/data/kural-demo.db
EXPOSE 8080
CMD ["node","server.js"]
