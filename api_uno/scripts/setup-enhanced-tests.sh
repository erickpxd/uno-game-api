#!/bin/bash

# Enhanced Test Setup Script
# This script sets up the improved test suite for the UNO API

echo "🧪 Setting up Enhanced Test Suite for UNO API..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the api_uno directory"
    exit 1
fi

# Install required dependencies
echo "📦 Installing test dependencies..."
npm install --save-dev @faker-js/faker socket.io-client

# Check if installation was successful
if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Create directories if they don't exist
echo "📁 Creating test directories..."
mkdir -p src/__tests__/e2e
mkdir -p src/__tests__/services
mkdir -p src/__tests__/utils
mkdir -p src/__tests__/improved-unit-tests

# Update package.json with new test scripts if they don't exist
echo "⚙️ Updating package.json scripts..."

# Check if test:websocket script exists
if ! grep -q "test:websocket" package.json; then
    # Create a backup
    cp package.json package.json.backup
    
    # Add new test scripts using Node.js to modify JSON
    node -e "
    const fs = require('fs');
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    if (!pkg.scripts['test:websocket']) {
        pkg.scripts['test:websocket'] = 'jest --testPathPattern=\"websocket\" --verbose';
    }
    if (!pkg.scripts['test:enhanced']) {
        pkg.scripts['test:enhanced'] = 'jest --testPathPattern=\"enhanced|complex\" --verbose';
    }
    if (!pkg.scripts['test:performance']) {
        pkg.scripts['test:performance'] = 'jest --testPathPattern=\"performance|enhanced\" --verbose --detectOpenHandles';
    }
    if (!pkg.scripts['test:all-new']) {
        pkg.scripts['test:all-new'] = 'jest --testPathPattern=\"websocket|enhanced|complex\" --verbose';
    }
    
    fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
    "
    echo "✅ Added new test scripts to package.json"
else
    echo "ℹ️ Test scripts already exist in package.json"
fi

# Verify all test files are in place
echo "🔍 Verifying test files..."

test_files=(
    "src/__tests__/e2e/websocket-realtime.e2e.test.ts"
    "src/__tests__/e2e/complex-game-scenarios.e2e.test.ts"
    "src/__tests__/services/websocket-service.test.ts"
    "src/__tests__/utils/enhanced-test-utils.ts"
    "src/__tests__/improved-unit-tests/uno-game-service-enhanced.test.ts"
)

missing_files=()

for file in "${test_files[@]}"; do
    if [ ! -f "$file" ]; then
        missing_files+=("$file")
    fi
done

if [ ${#missing_files[@]} -gt 0 ]; then
    echo "⚠️ Some test files are missing:"
    for file in "${missing_files[@]}"; do
        echo "   - $file"
    done
    echo "ℹ️ Please ensure all test files are copied to their respective directories"
else
    echo "✅ All test files are in place"
fi

# Run a quick test to verify setup
echo "🧪 Running quick test verification..."
npm test -- --testPathPattern="app.test.ts" --passWithNoTests --silent

if [ $? -eq 0 ]; then
    echo "✅ Test environment is working correctly"
else
    echo "⚠️ There might be issues with the test environment"
fi

# Check if WebSocket dependencies are available
echo "🔌 Checking WebSocket dependencies..."
node -e "
try {
    require('socket.io-client');
    console.log('✅ socket.io-client is available');
} catch (e) {
    console.log('❌ socket.io-client not found');
}

try {
    require('@faker-js/faker');
    console.log('✅ @faker-js/faker is available');
} catch (e) {
    console.log('❌ @faker-js/faker not found');
}
"

echo ""
echo "🎉 Enhanced Test Suite Setup Complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Run 'npm run test:all-new' to test new functionality"
echo "2. Run 'npm run test:websocket' for WebSocket-specific tests"
echo "3. Run 'npm run test:performance' for performance benchmarks"
echo "4. Run 'npm run test:e2e' for full E2E test suite"
echo ""
echo "📊 Available Test Commands:"
echo "   npm test                    # Run all tests"
echo "   npm run test:websocket      # WebSocket tests only"
echo "   npm run test:enhanced       # Enhanced unit tests"
echo "   npm run test:performance    # Performance tests"
echo "   npm run test:all-new        # All new tests"
echo "   npm run test:e2e           # E2E tests"
echo ""
echo "📖 Documentation:"
echo "   - COMPREHENSIVE_TEST_REPORT.md  # Detailed analysis"
echo "   - TEST_ANALYSIS_AND_IMPROVEMENTS.md  # Implementation guide"
echo ""
echo "🚀 Happy Testing!"
