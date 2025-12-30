#!/bin/bash

# Set MongoDB connection string (replace with your actual MongoDB URI)
export MONGODB_URI="mongodb+srv://your_username:your_password@cluster.mongodb.net/office_system"

# Start Firebase Emulators
echo "🚀 Starting Firebase Emulators..."
echo "📦 Functions will use MongoDB at: $MONGODB_URI"
echo ""
firebase emulators:start --only functions,auth,storage
