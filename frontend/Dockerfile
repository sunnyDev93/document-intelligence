FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files only
COPY package*.json ./

# Install dependencies
RUN npm install

# Expose port 3000 for Vite dev server
EXPOSE 3000

# Run development server
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]