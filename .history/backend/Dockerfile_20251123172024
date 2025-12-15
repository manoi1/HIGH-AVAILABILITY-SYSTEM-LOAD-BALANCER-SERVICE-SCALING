# Dockerfile

# Menggunakan Node.js versi LTS sebagai base image
FROM node:lts-alpine 

# Set working directory di dalam container
WORKDIR /app

# Copy package.json dan package-lock.json untuk menginstal dependencies
COPY package*.json ./

# Instal dependencies (tanpa dependencies pengembangan)
RUN npm install --production

# Copy sisa kode aplikasi ke working directory
# Termasuk app.js, data.js, dll.
COPY . .

# Expose port yang digunakan oleh aplikasi Node.js Anda (Port 3000)
EXPOSE 3000

# Perintah untuk menjalankan aplikasi saat container diluncurkan
CMD ["node", "app.js"]