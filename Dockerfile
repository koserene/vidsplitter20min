# Use an official Node image
FROM node:20

# Install FFmpeg
RUN apt-get update && apt-get install -y ffmpeg && apt-get clean

# Set working directory
WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy rest of app
COPY . .

# Expose port for Render
EXPOSE 10000

# Run the server
CMD ["npm", "start"]
