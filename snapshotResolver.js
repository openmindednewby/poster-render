const path = require('path');

const platformDir = process.platform === 'linux' ? ['linux'] : [];

/** Keeps pixel snapshots per platform: Linux reads __snapshots__/linux, every other platform __snapshots__. */
module.exports = {
  resolveSnapshotPath: (testPath, extension) => path.join(path.dirname(testPath), '__snapshots__', ...platformDir, path.basename(testPath) + extension),
  resolveTestPath: (snapshotPath, extension) => {
    const dir = path.dirname(snapshotPath);
    const up = path.basename(dir) === 'linux' ? ['..', '..'] : ['..'];
    return path.join(dir, ...up, path.basename(snapshotPath, extension));
  },
  testPathForConsistencyCheck: path.join('src', 'render', 'example.test.ts'),
};
