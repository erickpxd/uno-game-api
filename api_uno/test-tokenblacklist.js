// Simple test to verify TokenBlacklist works
const { TokenBlacklist } = require('./dist/utils/auth');

console.log('Testing TokenBlacklist...');

// Test 1: Add token and check if it's blacklisted
const token1 = 'test.jwt.token';
TokenBlacklist.addToken(token1);
const result1 = TokenBlacklist.isTokenBlacklisted(token1);
console.log(`Test 1 - Token added: ${result1} (expected: true)`);

// Test 2: Check non-blacklisted token
const token2 = 'not.blacklisted.token';
const result2 = TokenBlacklist.isTokenBlacklisted(token2);
console.log(`Test 2 - Token not added: ${result2} (expected: false)`);

// Test 3: Empty string
const result3 = TokenBlacklist.isTokenBlacklisted('');
console.log(`Test 3 - Empty string: ${result3} (expected: false)`);

console.log('TokenBlacklist tests completed.');
