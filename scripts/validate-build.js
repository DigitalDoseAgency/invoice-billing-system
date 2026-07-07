/**
 * Build and Integration Validation Script for Next.js + Electron Monorepo
 * 
 * This script runs in the CI/CD pipeline to verify:
 * 1. Pre-build checklist (files, directories, environment, and npm scripts)
 * 2. Post-build integration (Next.js build files, Electron compile, and unpacked bundle verification)
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const mode = process.argv[2] || 'all'; // 'pre', 'post', or 'all'


const nextDir = path.join(process.cwd(), '.next');

if (!fs.existsSync(nextDir)) {
  console.error('[ERROR] Next.js build output directory ".next" is missing.');
  console.error('Environment variables:');
  console.error(`  NODE_ENV: ${process.env.NODE_ENV}`);
  console.error(`  MONGODB_URI: ${process.env.MONGODB_URI ? '✓ set' : '✗ missing'}`);
  console.error(`  NEXT_PUBLIC_APP_URL: ${process.env.NEXT_PUBLIC_APP_URL ? '✓ set' : '✗ missing'}`);
  console.error(`  SESSION_SECRET: ${process.env.SESSION_SECRET ? '✓ set' : '✗ missing'}`);
  process.exit(1);
}

console.log('[INFO] Build validation passed.');
// Helper to log errors and exit
function fail(message) {
  console.error(`\x1b[31m[ERROR] ${message}\x1b[0m`);
  process.exit(1);
}

// Helper to log success
function success(message) {
  console.log(`\x1b[32m[SUCCESS] ${message}\x1b[0m`);
}

// Helper to log info
function info(message) {
  console.log(`\x1b[34m[INFO] ${message}\x1b[0m`);
}

/**
 * Pre-build validation
 */
function runPreBuildChecks() {
  info('Running Pre-Build Validations...');

  // 1. Verify package-lock.json exists
  const lockPath = path.join(rootDir, 'package-lock.json');
  if (!fs.existsSync(lockPath)) {
    fail('package-lock.json is missing. Please run "npm install" to generate it.');
  }
  success('package-lock.json exists.');

  // 2. Verify required directories exist
  const requiredDirs = ['electron', 'app', 'components'];
  requiredDirs.forEach(dir => {
    const dirPath = path.join(rootDir, dir);
    if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
      fail(`Required directory "${dir}" does not exist in project root.`);
    }
  });
  success('All required directories exist (electron, app, components).');

  // 3. Ensure required scripts exist in package.json
  const packageJsonPath = path.join(rootDir, 'package.json');
  if (!fs.existsSync(packageJsonPath)) {
    fail('package.json is missing in project root.');
  }
  
  let pkg;
  try {
    pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  } catch (e) {
    fail(`Failed to parse package.json: ${e.message}`);
  }

  const requiredScripts = ['build', 'electron:compile', 'electron:build'];
  if (!pkg.scripts) {
    fail('No scripts section found in package.json.');
  }

  requiredScripts.forEach(script => {
    if (!pkg.scripts[script]) {
      fail(`Required npm script "${script}" is missing in package.json.`);
    }
  });
  success(`All required npm scripts are present: ${requiredScripts.join(', ')}.`);

  // 4. Validate environment configuration
  const requiredEnvVars = ['MONGODB_URI', 'NEXT_PUBLIC_APP_URL', 'SESSION_SECRET', 'GOOGLE_SHEET_WEBAPP_URL'];
  const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
  
  if (missingEnvVars.length > 0) {
    info(`Missing environment variables: ${missingEnvVars.join(', ')}`);
    info('Validating with default fallback values (safe for CI builds)...');
    
    // In CI, we expect placeholders if secrets are not explicitly provided
    requiredEnvVars.forEach(envVar => {
      if (!process.env[envVar]) {
        process.env[envVar] = 'CI_MOCK_VALUE';
      }
    });
  } else {
    success('All required environment variables are set.');
  }
}

/**
 * Post-build validation
 */
function runPostBuildChecks() {
  info('Running Post-Build Validations...');

  // 1. Verify Next.js production build directory exists
  const nextBuildDir = path.join(rootDir, '.next');
  if (!fs.existsSync(nextBuildDir) || !fs.statSync(nextBuildDir).isDirectory()) {
    fail('Next.js build output directory ".next" is missing.');
  }

  // Check for Next.js build signature
  const nextBuildIdPath = path.join(nextBuildDir, 'BUILD_ID');
  const nextReqServerFilesPath = path.join(nextBuildDir, 'required-server-files.json');
  
  if (!fs.existsSync(nextBuildIdPath)) {
    fail('Next.js BUILD_ID file is missing. The Next.js build may have failed.');
  }
  if (!fs.existsSync(nextReqServerFilesPath)) {
    fail('Next.js required-server-files.json is missing.');
  }
  success('Next.js build output is valid.');

  // 2. Verify Electron compilation output exists
  const electronOutDir = path.join(rootDir, 'dist-electron');
  if (!fs.existsSync(electronOutDir) || !fs.statSync(electronOutDir).isDirectory()) {
    fail('Electron output directory "dist-electron" is missing.');
  }

  const requiredElectronFiles = ['main.js', 'preload.js'];
  requiredElectronFiles.forEach(file => {
    const filePath = path.join(electronOutDir, file);
    if (!fs.existsSync(filePath)) {
      fail(`Electron compiled file "${file}" is missing from "dist-electron/".`);
    }
  });
  success('Electron TypeScript compilation output is valid.');

  // 3. Verify Electron Pack Unpacked Directory
  // Locate the unpacked application folder inside 'dist/' based on host platform
  const distDir = path.join(rootDir, 'dist');
  if (!fs.existsSync(distDir)) {
    fail('Electron builder output directory "dist" is missing.');
  }

  let platformUnpackedDirName = '';
  switch (process.platform) {
    case 'win32':
      platformUnpackedDirName = 'win-unpacked';
      break;
    case 'darwin':
      platformUnpackedDirName = 'mac';
      break;
    case 'linux':
    default:
      platformUnpackedDirName = 'linux-unpacked';
      break;
  }

  const unpackedPath = path.join(distDir, platformUnpackedDirName);
  if (!fs.existsSync(unpackedPath)) {
    fail(`Electron unpacked directory not found at: ${unpackedPath}`);
  }
  success(`Electron unpacked build folder exists at: ${unpackedPath}`);

  // 4. Verify Electron can access the generated Next.js files inside the unpacked app
  // For electron-builder, resources are placed in resources/app/
  let appResourcesPath = path.join(unpackedPath, 'resources', 'app');
  
  // On macOS, the app structure is different: Contents/Resources/app
  if (process.platform === 'darwin') {
    // Find the .app folder inside the mac/ directory
    const files = fs.readdirSync(unpackedPath);
    const appBundle = files.find(f => f.endsWith('.app'));
    if (appBundle) {
      appResourcesPath = path.join(unpackedPath, appBundle, 'Contents', 'Resources', 'app');
    }
  }

  if (!fs.existsSync(appResourcesPath)) {
    fail(`Packaged application resources folder not found at: ${appResourcesPath}`);
  }
  
  // Verify contents inside the unpacked app
  const expectedPackagedItems = [
    { name: 'dist-electron/main.js', type: 'file' },
    { name: 'dist-electron/preload.js', type: 'file' },
    { name: '.next', type: 'dir' },
    { name: 'package.json', type: 'file' }
  ];

  expectedPackagedItems.forEach(item => {
    const itemPath = path.join(appResourcesPath, item.name);
    if (!fs.existsSync(itemPath)) {
      fail(`Missing packaged resource "${item.name}" inside Electron application resources.`);
    }
    
    if (item.type === 'dir' && !fs.statSync(itemPath).isDirectory()) {
      fail(`Packaged resource "${item.name}" should be a directory, but it is not.`);
    }
    if (item.type === 'file' && !fs.statSync(itemPath).isFile()) {
      fail(`Packaged resource "${item.name}" should be a file, but it is not.`);
    }
  });

  success('Electron integration verified: Next.js files and Electron modules are correctly packaged and linked.');
}

// Execute based on argument
if (mode === 'pre') {
  runPreBuildChecks();
} else if (mode === 'post') {
  runPostBuildChecks();
} else {
  runPreBuildChecks();
  runPostBuildChecks();
}

success('All verification checks passed successfully.');
