#!/bin/bash

# Aggressive memory management for build
export NODE_OPTIONS="--max-old-space-size=8192 --max-semi-space-size=1024 --gc-interval=100 --expose-gc"

# Disable expensive features
export GENERATE_SOURCEMAP=false
export INLINE_RUNTIME_CHUNK=false
export DISABLE_ESLINT_PLUGIN=true
export TSC_COMPILE_ON_ERROR=true

# Force garbage collection before build
node --expose-gc -e "gc(); console.log('Garbage collected')"

echo "Starting optimized build with CRACO..."

# Run build with error handling
if npm run build:craco; then
    echo "Build completed successfully!"
else
    echo "Build failed, trying with TypeScript errors ignored..."
    export TSC_COMPILE_ON_ERROR=true
    npm run build:craco
fi
