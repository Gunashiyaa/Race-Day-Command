# Use a lightweight Node image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Install a simple server to serve the static files
RUN npm install -g serve

# Expose the Cloud Run port
EXPOSE 8080

# Serve the build folder on port 8080
CMD ["serve", "-s", "dist", "-l", "8080"]
