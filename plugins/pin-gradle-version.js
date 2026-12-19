// Pins the Gradle wrapper that `expo prebuild` writes. The template's Gradle 9.9.3 ships Kotlin 2.4, which
// cannot compile React Native 0.88's Gradle plugin (Kotlin 2.2); MerchantApp and DriverApp use 9.4.1.
const { withDangerousMod } = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');

const GRADLE_VERSION = '9.4.1';

module.exports = function pinGradleVersion(config) {
  return withDangerousMod(config, [
    'android',
    (c) => {
      const file = path.join(c.modRequest.platformProjectRoot, 'gradle/wrapper/gradle-wrapper.properties');
      const text = fs.readFileSync(file, 'utf8');
      fs.writeFileSync(file, text.replace(/gradle-[\d.]+-(bin|all)\.zip/, `gradle-${GRADLE_VERSION}-$1.zip`));
      return c;
    },
  ]);
};
