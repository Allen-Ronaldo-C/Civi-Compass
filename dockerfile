# Step 1: Use Node.js
FROM node:20-slim

# Step 2: Set working directory
WORKDIR /usr/src/app

# Step 3: Copy package files and install ALL dependencies (including Vite)
COPY package*.json ./
RUN npm install

# Step 4: Copy all source code
COPY . .

# Step 5: Build the frontend (creates the 'dist' folder)
RUN npm run build

# Step 6: Inform Cloud Run about the port
EXPOSE 8080

# Step 7: Start the Express server
CMD [ "node", "server.js" ]