#!/usr/bin/env node

/**
 * Script to check and fix environment files to ensure they have the correct NODE_ENV
 * values according to Next.js standards
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Define paths
const rootDir = path.resolve(__dirname, '..');

// Environment configurations - what NODE_ENV should be for each file
const envConfigs = {
  '.env.development': 'development',
  '.env.local': '',  // Can work with any NODE_ENV
  '.env.qa': 'production', // QA should use production NODE_ENV
  '.env.production': 'production',
  '.env.test': 'test'
};

// Define corresponding environment values
const appEnvValues = {
  '.env.qa': 'qa',
  '.env.production': 'production',
  '.env': 'development', // Default for local development
};

console.log('Checking environment files for correct environment values...');

// Get all env files
let envFiles;
try {
  const result = execSync('ls -la .env*', { cwd: rootDir, encoding: 'utf8' });
  envFiles = result.split('\n')
    .filter(line => line.trim().length > 0)
    .map(line => {
      const parts = line.split(' ');
      return parts[parts.length - 1];
    })
    .filter(file => file.startsWith('.env'));
} catch (error) {
  console.error('Error listing environment files:', error.message);
  process.exit(1);
}

console.log(`Found ${envFiles.length} environment files: ${envFiles.join(', ')}`);

// Check each file
for (const envFile of envFiles) {
  const filePath = path.join(rootDir, envFile);
  
  try {
    if (!fs.existsSync(filePath)) {
      console.log(`File ${envFile} not found, skipping.`);
      continue;
    }
    
    let content = fs.readFileSync(filePath, 'utf8');
    const expectedNodeEnv = envConfigs[envFile];
    
    if (!expectedNodeEnv) {
      console.log(`No specific NODE_ENV required for ${envFile}, skipping check.`);
      // We will still check NEXT_PUBLIC_APP_ENV though
    } else {
      // Check if NODE_ENV is already set
      const nodeEnvMatch = content.match(/^NODE_ENV\s*=\s*(.*)$/m);
      
      if (!nodeEnvMatch) {
        // NODE_ENV not found, add it
        console.log(`Adding NODE_ENV=${expectedNodeEnv} to ${envFile}`);
        content = `NODE_ENV=${expectedNodeEnv}\n${content}`;
        fs.writeFileSync(filePath, content);
      } else if (nodeEnvMatch[1].trim() !== expectedNodeEnv) {
        // NODE_ENV found but incorrect
        console.log(`Updating NODE_ENV from "${nodeEnvMatch[1]}" to "${expectedNodeEnv}" in ${envFile}`);
        content = content.replace(/^NODE_ENV\s*=\s*.*$/m, `NODE_ENV=${expectedNodeEnv}`);
        fs.writeFileSync(filePath, content);
      } else {
        console.log(`✅ ${envFile} has correct NODE_ENV=${expectedNodeEnv}`);
      }
    }
    
    // Remove old APP_ENV if it exists (we're consolidating to NEXT_PUBLIC_APP_ENV)
    const appEnvMatch = content.match(/^APP_ENV\s*=\s*(.*)$/m);
    if (appEnvMatch) {
      console.log(`Removing APP_ENV from ${envFile} (replacing with NEXT_PUBLIC_APP_ENV)`);
      content = content.replace(/^APP_ENV\s*=\s*.*$/m, '');
      // Clean up any empty lines
      content = content.replace(/\n\s*\n/g, '\n');
      fs.writeFileSync(filePath, content);
    }
    
    // Remove old NEXT_PUBLIC_ENV if it exists (we're consolidating to NEXT_PUBLIC_APP_ENV)
    const publicEnvMatch = content.match(/^NEXT_PUBLIC_ENV\s*=\s*(.*)$/m);
    if (publicEnvMatch) {
      console.log(`Removing NEXT_PUBLIC_ENV from ${envFile} (replacing with NEXT_PUBLIC_APP_ENV)`);
      content = content.replace(/^NEXT_PUBLIC_ENV\s*=\s*.*$/m, '');
      // Clean up any empty lines
      content = content.replace(/\n\s*\n/g, '\n');
      fs.writeFileSync(filePath, content);
    }
    
    // Check NEXT_PUBLIC_APP_ENV for consistency
    const expectedAppEnv = appEnvValues[envFile];
    if (expectedAppEnv) {
      const nextPublicAppEnvMatch = content.match(/^NEXT_PUBLIC_APP_ENV\s*=\s*(.*)$/m);
      
      if (!nextPublicAppEnvMatch) {
        // NEXT_PUBLIC_APP_ENV not found, add it
        console.log(`Adding NEXT_PUBLIC_APP_ENV=${expectedAppEnv} to ${envFile}`);
        content = `${content}\nNEXT_PUBLIC_APP_ENV=${expectedAppEnv}`;
        fs.writeFileSync(filePath, content);
      } else if (nextPublicAppEnvMatch[1].trim() !== expectedAppEnv) {
        // NEXT_PUBLIC_APP_ENV found but incorrect
        console.log(`Updating NEXT_PUBLIC_APP_ENV from "${nextPublicAppEnvMatch[1]}" to "${expectedAppEnv}" in ${envFile}`);
        content = content.replace(/^NEXT_PUBLIC_APP_ENV\s*=\s*.*$/m, `NEXT_PUBLIC_APP_ENV=${expectedAppEnv}`);
        fs.writeFileSync(filePath, content);
      } else {
        console.log(`✅ ${envFile} has correct NEXT_PUBLIC_APP_ENV=${expectedAppEnv}`);
      }
    }
  } catch (error) {
    console.error(`Error processing ${envFile}:`, error.message);
  }
}

console.log('\nEnvironment file check complete. You can now run the build commands without warnings.');
console.log('Your environment variables are now consolidated:');
console.log('- QA environment: NODE_ENV=production, NEXT_PUBLIC_APP_ENV=qa');
console.log('- Production environment: NODE_ENV=production, NEXT_PUBLIC_APP_ENV=production');
console.log('- Development environment: NODE_ENV=development, NEXT_PUBLIC_APP_ENV=development');
console.log('\nNote: NEXT_PUBLIC_APP_ENV is accessible in both browser and server code, replacing the older APP_ENV and NEXT_PUBLIC_ENV.'); 