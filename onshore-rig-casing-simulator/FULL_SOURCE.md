# Complete Source Bundle

This document contains the complete contents of the authored text source files and lockfile. Binary verification screenshots are listed in the tree and included with the project, but are not embedded here.

## File tree

```text
onshore-rig-casing-simulator/
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── VERIFICATION.md
├── vite.config.js
├── scripts
│   └── verify-logic.mjs
├── verification-screenshots
│   ├── desktop-overview.png
│   ├── desktop-power-tongs.png
│   ├── desktop-rig-floor.png
│   ├── desktop-wellbore.png
│   └── mobile-overview.png
└── src
    ├── main.js
    ├── styles.css
    ├── audio
    │   └── RigAudio.js
    ├── core
    │   ├── App.js
    │   ├── CrewController.js
    │   ├── EventLog.js
    │   ├── RigController.js
    │   ├── StateMachine.js
    │   └── Telemetry.js
    ├── effects
    │   ├── Dust.js
    │   ├── SafetyZones.js
    │   └── WarningLights.js
    ├── objects
    │   ├── CasingJoint.js
    │   ├── Catwalk.js
    │   ├── HoistingSystem.js
    │   ├── MudSystem.js
    │   ├── PipeRack.js
    │   ├── PowerTongs.js
    │   ├── RigFloor.js
    │   ├── RigMast.js
    │   ├── RigProps.js
    │   ├── Slips.js
    │   ├── WellboreCutaway.js
    │   └── WorkerAvatar.js
    ├── scene
    │   ├── createLights.js
    │   ├── createRigSite.js
    │   └── createScene.js
    ├── ui
    │   ├── HMI.js
    │   ├── Hotspots.js
    │   └── Minimap.js
    └── utils
        ├── animation.js
        ├── geometry.js
        ├── ids.js
        └── math.js
```

## `index.html`

````html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="Educational 3D visualization of a land-rig casing run with live equipment state, telemetry, safety scenarios, and a procedural Three.js scene."
    />
    <meta name="theme-color" content="#071017" />
    <title>Onshore Rig: Casing Run Simulator</title>
  </head>
  <body>
    <div id="app" aria-label="Onshore Rig Casing Run Simulator"></div>
    <noscript>This simulator requires JavaScript and WebGL.</noscript>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
````

## `package-lock.json`

````json
{
  "name": "onshore-rig-casing-run-simulator",
  "version": "1.0.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "onshore-rig-casing-run-simulator",
      "version": "1.0.0",
      "dependencies": {
        "three": "^0.184.0"
      },
      "devDependencies": {
        "vite": "^8.0.16"
      },
      "engines": {
        "node": ">=20.19.0"
      }
    },
    "node_modules/@emnapi/core": {
      "version": "1.10.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@emnapi/core/-/core-1.10.0.tgz",
      "integrity": "sha512-yq6OkJ4p82CAfPl0u9mQebQHKPJkY7WrIuk205cTYnYe+k2Z8YBh11FrbRG/H6ihirqcacOgl2BIO8oyMQLeXw==",
      "dev": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "@emnapi/wasi-threads": "1.2.1",
        "tslib": "^2.4.0"
      }
    },
    "node_modules/@emnapi/runtime": {
      "version": "1.10.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@emnapi/runtime/-/runtime-1.10.0.tgz",
      "integrity": "sha512-ewvYlk86xUoGI0zQRNq/mC+16R1QeDlKQy21Ki3oSYXNgLb45GV1P6A0M+/s6nyCuNDqe5VpaY84BzXGwVbwFA==",
      "dev": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "tslib": "^2.4.0"
      }
    },
    "node_modules/@emnapi/wasi-threads": {
      "version": "1.2.1",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@emnapi/wasi-threads/-/wasi-threads-1.2.1.tgz",
      "integrity": "sha512-uTII7OYF+/Mes/MrcIOYp5yOtSMLBWSIoLPpcgwipoiKbli6k322tcoFsxoIIxPDqW01SQGAgko4EzZi2BNv2w==",
      "dev": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "tslib": "^2.4.0"
      }
    },
    "node_modules/@napi-rs/wasm-runtime": {
      "version": "1.1.5",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@napi-rs/wasm-runtime/-/wasm-runtime-1.1.5.tgz",
      "integrity": "sha512-AWPoBRJ9tsnVhor4sjO7rkni+7p+2IAEFj6cx06UgP10jkQHqay/36uRV/bFkgrh18D9vb4cr8Q0Pthskgzy+Q==",
      "dev": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "@tybys/wasm-util": "^0.10.2"
      },
      "funding": {
        "type": "github",
        "url": "https://github.com/sponsors/Brooooooklyn"
      },
      "peerDependencies": {
        "@emnapi/core": "^1.7.1",
        "@emnapi/runtime": "^1.7.1"
      }
    },
    "node_modules/@oxc-project/types": {
      "version": "0.133.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@oxc-project/types/-/types-0.133.0.tgz",
      "integrity": "sha512-KzkdCd6Uxqnf6l3HOw1xfatAlUURA0g14cvBYFyJ5SaNOQbOUvBr9PKArcPcrNIeRsBdgcUzOGrhKveVpvOIGA==",
      "dev": true,
      "license": "MIT",
      "funding": {
        "url": "https://github.com/sponsors/Boshen"
      }
    },
    "node_modules/@rolldown/binding-android-arm64": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-android-arm64/-/binding-android-arm64-1.0.3.tgz",
      "integrity": "sha512-454rs7jHngixp/NMxd5srYD57OnzSlZ/eFTETjORQHLwJG1lRtmNOJcBerZlfu4GjKqeq8aCCIQrMdHyhI51Hw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-darwin-arm64": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-darwin-arm64/-/binding-darwin-arm64-1.0.3.tgz",
      "integrity": "sha512-PcAhP+ynjURNyy8SKGl5DQP94aGuB/7JrXJb/t7P+hanXvQVMWzUvRRhBAcg/lNRadBhoUPqSoP4xw5tR/KBEA==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-darwin-x64": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-darwin-x64/-/binding-darwin-x64-1.0.3.tgz",
      "integrity": "sha512-9YpfeUvSE2RS7wysJ81uOZkXJz7f7Q55H2Gvp3VEw/EsahqDtrphrZ0EwDLK5vvKOzaCrBsjF8JmnMLcUt78Gg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-freebsd-x64": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-freebsd-x64/-/binding-freebsd-x64-1.0.3.tgz",
      "integrity": "sha512-yB1IlAsSNHncV6SCTL27/MVGR5htvQsoGxIv5KMGXALp+Ll1wYsn+x98M9MW7qa+NdSbvrrY7ANI4wLJ0n1e6g==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-linux-arm-gnueabihf": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-linux-arm-gnueabihf/-/binding-linux-arm-gnueabihf-1.0.3.tgz",
      "integrity": "sha512-Yi30IVAAfLUCy2MseFjbB1jAMDl1VMCAas5StnYp8da9+CKvMd2H2cbEjWcw5NPaPqzvYkVIaF1nNUG+b7u/sw==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-linux-arm64-gnu": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-linux-arm64-gnu/-/binding-linux-arm64-gnu-1.0.3.tgz",
      "integrity": "sha512-jsO7R8To+AdlYgUmN5sHSCZbfhtMBkO0WUx8iORQnPcMMdgr7qM2DQmMwgabs3GhNztdmoKkMKQFHD6DTMCIQw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-linux-arm64-musl": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-linux-arm64-musl/-/binding-linux-arm64-musl-1.0.3.tgz",
      "integrity": "sha512-VWkUHwWriDciit80wleYwKILoR/KMvxh/IdwS/paX+ZgpuRpCrKLUdadJbc0NpBEiyhpYawsJ73j9aCvOH+f7Q==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-linux-ppc64-gnu": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-linux-ppc64-gnu/-/binding-linux-ppc64-gnu-1.0.3.tgz",
      "integrity": "sha512-5f1laC0SlIR0yDbFCd8acUhvJIag6N3zC5P7oUPN6wX0aOma+uKJ0wBDH5aq7I1PVI2ttTlhJwzwRIBnLiSGEg==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-linux-s390x-gnu": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-linux-s390x-gnu/-/binding-linux-s390x-gnu-1.0.3.tgz",
      "integrity": "sha512-Iq4ko0r4XsgbrF/LunNgHtAGLRRVE2kXonAXQ/MV0mC6jQpMOhW1SvtZja2EhC/kd05++bP78dsqBeIQyYJ6Yg==",
      "cpu": [
        "s390x"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-linux-x64-gnu": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-linux-x64-gnu/-/binding-linux-x64-gnu-1.0.3.tgz",
      "integrity": "sha512-B8m6tD5+/N5FeNQFbKlLA/2yVq9ycQP1SeedyEYYKWBNR3ZQbkvIUcNnDNM03lO1l5F2roiiFJGgvoLLyZXtSg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-linux-x64-musl": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-linux-x64-musl/-/binding-linux-x64-musl-1.0.3.tgz",
      "integrity": "sha512-pSdpdUJHkuCxun9LE7jvgUB9qsRgaiyNNCX7m/AvHTcq67AiT/Yhoxvw5zPfhrM8k/BfP8ce/hMOpthKDpEUow==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-openharmony-arm64": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-openharmony-arm64/-/binding-openharmony-arm64-1.0.3.tgz",
      "integrity": "sha512-OXXS3RKJgX2uLwM+gYyuH5omcH8fL1LJs96pZGgtetVCahON57+d4SJHzTgZiOjxgGkSnpXpOsWuPDGAKAigEg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-wasm32-wasi": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-wasm32-wasi/-/binding-wasm32-wasi-1.0.3.tgz",
      "integrity": "sha512-JTtb8BWFynicNSoPrehsCzBtOKjZ6jhMiPFEmOiuXg1Fl8dn2KHQob+GuPSGR0dryQa1PQJbzjF3dqO/whhjLg==",
      "cpu": [
        "wasm32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "@emnapi/core": "1.10.0",
        "@emnapi/runtime": "1.10.0",
        "@napi-rs/wasm-runtime": "^1.1.4"
      },
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-win32-arm64-msvc": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-win32-arm64-msvc/-/binding-win32-arm64-msvc-1.0.3.tgz",
      "integrity": "sha512-gEdFFEN70A/jxb2svrWsN3aDL7OUtmvlOy+6fa2jxG8K0wQ1ZbdeLGnidov6Yu5/733dI5ySfzFlQ/cb0bSz1g==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/binding-win32-x64-msvc": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/binding-win32-x64-msvc/-/binding-win32-x64-msvc-1.0.3.tgz",
      "integrity": "sha512-eXB7CHuaQdqmJcc3koCNtNPmT/bj2gc999kUFgBxG8Ac0NdgXc4rkCHhqrgrhN3zddvvvrgzj1e90SuSfmyIXA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      }
    },
    "node_modules/@rolldown/pluginutils": {
      "version": "1.0.1",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@rolldown/pluginutils/-/pluginutils-1.0.1.tgz",
      "integrity": "sha512-2j9bGt5Jh8hj+vPtgzPtl72j0yRxHAyumoo6TNfAjsLB04UtpSvPbPcDcBMxz7n+9CYB0c1GxQFxYRg2jimqGw==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/@tybys/wasm-util": {
      "version": "0.10.2",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/@tybys/wasm-util/-/wasm-util-0.10.2.tgz",
      "integrity": "sha512-RoBvJ2X0wuKlWFIjrwffGw1IqZHKQqzIchKaadZZfnNpsAYp2mM0h36JtPCjNDAHGgYez/15uMBpfGwchhiMgg==",
      "dev": true,
      "license": "MIT",
      "optional": true,
      "dependencies": {
        "tslib": "^2.4.0"
      }
    },
    "node_modules/detect-libc": {
      "version": "2.1.2",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/detect-libc/-/detect-libc-2.1.2.tgz",
      "integrity": "sha512-Btj2BOOO83o3WyH59e8MgXsxEQVcarkUOpEYrubB0urwnN10yQ364rsiByU11nZlqWYZm05i/of7io4mzihBtQ==",
      "dev": true,
      "license": "Apache-2.0",
      "engines": {
        "node": ">=8"
      }
    },
    "node_modules/fdir": {
      "version": "6.5.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/fdir/-/fdir-6.5.0.tgz",
      "integrity": "sha512-tIbYtZbucOs0BRGqPJkshJUYdL+SDH7dVM8gjy+ERp3WAUjLEFJE+02kanyHtwjWOnwrKYBiwAmM0p4kLJAnXg==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12.0.0"
      },
      "peerDependencies": {
        "picomatch": "^3 || ^4"
      },
      "peerDependenciesMeta": {
        "picomatch": {
          "optional": true
        }
      }
    },
    "node_modules/fsevents": {
      "version": "2.3.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/fsevents/-/fsevents-2.3.3.tgz",
      "integrity": "sha512-5xoDfX+fL7faATnagmWPpbFtwh/R77WmMMqqHGS65C3vvB0YHrgF+B1YmZ3441tMj5n63k0212XNoJwzlhffQw==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": "^8.16.0 || ^10.6.0 || >=11.0.0"
      }
    },
    "node_modules/lightningcss": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss/-/lightningcss-1.32.0.tgz",
      "integrity": "sha512-NXYBzinNrblfraPGyrbPoD19C1h9lfI/1mzgWYvXUTe414Gz/X1FD2XBZSZM7rRTrMA8JL3OtAaGifrIKhQ5yQ==",
      "dev": true,
      "license": "MPL-2.0",
      "dependencies": {
        "detect-libc": "^2.0.3"
      },
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      },
      "optionalDependencies": {
        "lightningcss-android-arm64": "1.32.0",
        "lightningcss-darwin-arm64": "1.32.0",
        "lightningcss-darwin-x64": "1.32.0",
        "lightningcss-freebsd-x64": "1.32.0",
        "lightningcss-linux-arm-gnueabihf": "1.32.0",
        "lightningcss-linux-arm64-gnu": "1.32.0",
        "lightningcss-linux-arm64-musl": "1.32.0",
        "lightningcss-linux-x64-gnu": "1.32.0",
        "lightningcss-linux-x64-musl": "1.32.0",
        "lightningcss-win32-arm64-msvc": "1.32.0",
        "lightningcss-win32-x64-msvc": "1.32.0"
      }
    },
    "node_modules/lightningcss-android-arm64": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-android-arm64/-/lightningcss-android-arm64-1.32.0.tgz",
      "integrity": "sha512-YK7/ClTt4kAK0vo6w3X+Pnm0D2cf2vPHbhOXdoNti1Ga0al1P4TBZhwjATvjNwLEBCnKvjJc2jQgHXH0NEwlAg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-darwin-arm64": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-darwin-arm64/-/lightningcss-darwin-arm64-1.32.0.tgz",
      "integrity": "sha512-RzeG9Ju5bag2Bv1/lwlVJvBE3q6TtXskdZLLCyfg5pt+HLz9BqlICO7LZM7VHNTTn/5PRhHFBSjk5lc4cmscPQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-darwin-x64": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-darwin-x64/-/lightningcss-darwin-x64-1.32.0.tgz",
      "integrity": "sha512-U+QsBp2m/s2wqpUYT/6wnlagdZbtZdndSmut/NJqlCcMLTWp5muCrID+K5UJ6jqD2BFshejCYXniPDbNh73V8w==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-freebsd-x64": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-freebsd-x64/-/lightningcss-freebsd-x64-1.32.0.tgz",
      "integrity": "sha512-JCTigedEksZk3tHTTthnMdVfGf61Fky8Ji2E4YjUTEQX14xiy/lTzXnu1vwiZe3bYe0q+SpsSH/CTeDXK6WHig==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-arm-gnueabihf": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-linux-arm-gnueabihf/-/lightningcss-linux-arm-gnueabihf-1.32.0.tgz",
      "integrity": "sha512-x6rnnpRa2GL0zQOkt6rts3YDPzduLpWvwAF6EMhXFVZXD4tPrBkEFqzGowzCsIWsPjqSK+tyNEODUBXeeVHSkw==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-arm64-gnu": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-linux-arm64-gnu/-/lightningcss-linux-arm64-gnu-1.32.0.tgz",
      "integrity": "sha512-0nnMyoyOLRJXfbMOilaSRcLH3Jw5z9HDNGfT/gwCPgaDjnx0i8w7vBzFLFR1f6CMLKF8gVbebmkUN3fa/kQJpQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-arm64-musl": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-linux-arm64-musl/-/lightningcss-linux-arm64-musl-1.32.0.tgz",
      "integrity": "sha512-UpQkoenr4UJEzgVIYpI80lDFvRmPVg6oqboNHfoH4CQIfNA+HOrZ7Mo7KZP02dC6LjghPQJeBsvXhJod/wnIBg==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-x64-gnu": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-linux-x64-gnu/-/lightningcss-linux-x64-gnu-1.32.0.tgz",
      "integrity": "sha512-V7Qr52IhZmdKPVr+Vtw8o+WLsQJYCTd8loIfpDaMRWGUZfBOYEJeyJIkqGIDMZPwPx24pUMfwSxxI8phr/MbOA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-linux-x64-musl": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-linux-x64-musl/-/lightningcss-linux-x64-musl-1.32.0.tgz",
      "integrity": "sha512-bYcLp+Vb0awsiXg/80uCRezCYHNg1/l3mt0gzHnWV9XP1W5sKa5/TCdGWaR/zBM2PeF/HbsQv/j2URNOiVuxWg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-win32-arm64-msvc": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-win32-arm64-msvc/-/lightningcss-win32-arm64-msvc-1.32.0.tgz",
      "integrity": "sha512-8SbC8BR40pS6baCM8sbtYDSwEVQd4JlFTOlaD3gWGHfThTcABnNDBda6eTZeqbofalIJhFx0qKzgHJmcPTnGdw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/lightningcss-win32-x64-msvc": {
      "version": "1.32.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/lightningcss-win32-x64-msvc/-/lightningcss-win32-x64-msvc-1.32.0.tgz",
      "integrity": "sha512-Amq9B/SoZYdDi1kFrojnoqPLxYhQ4Wo5XiL8EVJrVsB8ARoC1PWW6VGtT0WKCemjy8aC+louJnjS7U18x3b06Q==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MPL-2.0",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">= 12.0.0"
      },
      "funding": {
        "type": "opencollective",
        "url": "https://opencollective.com/parcel"
      }
    },
    "node_modules/nanoid": {
      "version": "3.3.13",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/nanoid/-/nanoid-3.3.13.tgz",
      "integrity": "sha512-sPdqC6ByMVVGvF1ynvvMo0/o+oD1VX7DaHhijt1bFgjvBkHBib4t49GoNDhf2NDta4oeUNlaGbSt5K7qjZ955Q==",
      "dev": true,
      "funding": [
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "license": "MIT",
      "bin": {
        "nanoid": "bin/nanoid.cjs"
      },
      "engines": {
        "node": "^10 || ^12 || ^13.7 || ^14 || >=15.0.1"
      }
    },
    "node_modules/picocolors": {
      "version": "1.1.1",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/picocolors/-/picocolors-1.1.1.tgz",
      "integrity": "sha512-xceH2snhtb5M9liqDsmEw56le376mTZkEX/jEb/RxNFyegNul7eNslCXP9FDj/Lcu0X8KEyMceP2ntpaHrDEVA==",
      "dev": true,
      "license": "ISC"
    },
    "node_modules/picomatch": {
      "version": "4.0.4",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/picomatch/-/picomatch-4.0.4.tgz",
      "integrity": "sha512-QP88BAKvMam/3NxH6vj2o21R6MjxZUAd6nlwAS/pnGvN9IVLocLHxGYIzFhg6fUQ+5th6P4dv4eW9jX3DSIj7A==",
      "dev": true,
      "license": "MIT",
      "engines": {
        "node": ">=12"
      },
      "funding": {
        "url": "https://github.com/sponsors/jonschlinkert"
      }
    },
    "node_modules/postcss": {
      "version": "8.5.15",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/postcss/-/postcss-8.5.15.tgz",
      "integrity": "sha512-FfR8sjd4em2T6fb3I2MwAJU7HWVMr9zba+enmQeeWFfCbm+UOC/0X4DS8XtpUTMwWMGbjKYP7xjfNekzyGmB3A==",
      "dev": true,
      "funding": [
        {
          "type": "opencollective",
          "url": "https://opencollective.com/postcss/"
        },
        {
          "type": "tidelift",
          "url": "https://tidelift.com/funding/github/npm/postcss"
        },
        {
          "type": "github",
          "url": "https://github.com/sponsors/ai"
        }
      ],
      "dependencies": {
        "nanoid": "^3.3.12",
        "picocolors": "^1.1.1",
        "source-map-js": "^1.2.1"
      },
      "engines": {
        "node": "^10 || ^12 || >=14"
      }
    },
    "node_modules/rolldown": {
      "version": "1.0.3",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/rolldown/-/rolldown-1.0.3.tgz",
      "integrity": "sha512-i00lAJ2ks1BYr7rjNjKC7BcqAS7nVfiT3QX1SI5aY+AFHblCmaUf9OE9dbdzDvW6dJxbi2ZCZiy9v3CcwOiX3g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "@oxc-project/types": "=0.133.0",
        "@rolldown/pluginutils": "^1.0.0"
      },
      "bin": {
        "rolldown": "bin/cli.mjs"
      },
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      },
      "optionalDependencies": {
        "@rolldown/binding-android-arm64": "1.0.3",
        "@rolldown/binding-darwin-arm64": "1.0.3",
        "@rolldown/binding-darwin-x64": "1.0.3",
        "@rolldown/binding-freebsd-x64": "1.0.3",
        "@rolldown/binding-linux-arm-gnueabihf": "1.0.3",
        "@rolldown/binding-linux-arm64-gnu": "1.0.3",
        "@rolldown/binding-linux-arm64-musl": "1.0.3",
        "@rolldown/binding-linux-ppc64-gnu": "1.0.3",
        "@rolldown/binding-linux-s390x-gnu": "1.0.3",
        "@rolldown/binding-linux-x64-gnu": "1.0.3",
        "@rolldown/binding-linux-x64-musl": "1.0.3",
        "@rolldown/binding-openharmony-arm64": "1.0.3",
        "@rolldown/binding-wasm32-wasi": "1.0.3",
        "@rolldown/binding-win32-arm64-msvc": "1.0.3",
        "@rolldown/binding-win32-x64-msvc": "1.0.3"
      }
    },
    "node_modules/source-map-js": {
      "version": "1.2.1",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/source-map-js/-/source-map-js-1.2.1.tgz",
      "integrity": "sha512-UXWMKhLOwVKb728IUtQPXxfYU+usdybtUrK/8uGE8CQMvrhOpwvzDBwj0QhSL7MQc7vIsISBG8VQ8+IDQxpfQA==",
      "dev": true,
      "license": "BSD-3-Clause",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/three": {
      "version": "0.184.0",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/three/-/three-0.184.0.tgz",
      "integrity": "sha512-wtTRjG92pM5eUg/KuUnHsqSAlPM296brTOcLgMRqEeylYTh/CdtvKUvCyyCQTzFuStieWxvZb8mVTMvdPyUpxg==",
      "license": "MIT"
    },
    "node_modules/tinyglobby": {
      "version": "0.2.17",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/tinyglobby/-/tinyglobby-0.2.17.tgz",
      "integrity": "sha512-wXR/dYpcqKmfWpEdZjiKJOwCNFndD0DMnrW/cYjVGttEkBfVgcLFHoNrlj47mjOVic9yyNu65alsgF4NQyTa2g==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "fdir": "^6.5.0",
        "picomatch": "^4.0.4"
      },
      "engines": {
        "node": ">=12.0.0"
      },
      "funding": {
        "url": "https://github.com/sponsors/SuperchupuDev"
      }
    },
    "node_modules/tslib": {
      "version": "2.8.1",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/tslib/-/tslib-2.8.1.tgz",
      "integrity": "sha512-oJFu94HQb+KVduSUQL7wnpmqnfmLsOA/nAh6b6EH0wCEoK0/mPeXU6c3wKDV83MkOuHPRHtSXKKU99IBazS/2w==",
      "dev": true,
      "license": "0BSD",
      "optional": true
    },
    "node_modules/vite": {
      "version": "8.0.16",
      "resolved": "https://packages.applied-caas-gateway1.internal.api.openai.org/artifactory/api/npm/npm-public/vite/-/vite-8.0.16.tgz",
      "integrity": "sha512-h9bXPmJichP5fLmVQo3PyaGSDE2n3aPuomeAlVRm0JLmt4rY6zmPKd59HYI4LNW8oTK7tlTsuC7l/m7awx9Jcw==",
      "dev": true,
      "dependencies": {
        "lightningcss": "^1.32.0",
        "picomatch": "^4.0.4",
        "postcss": "^8.5.15",
        "rolldown": "1.0.3",
        "tinyglobby": "^0.2.17"
      },
      "bin": {
        "vite": "bin/vite.js"
      },
      "engines": {
        "node": "^20.19.0 || >=22.12.0"
      },
      "funding": {
        "url": "https://github.com/vitejs/vite?sponsor=1"
      },
      "optionalDependencies": {
        "fsevents": "~2.3.3"
      },
      "peerDependencies": {
        "@types/node": "^20.19.0 || >=22.12.0",
        "@vitejs/devtools": "^0.1.18",
        "esbuild": "^0.27.0 || ^0.28.0",
        "jiti": ">=1.21.0",
        "less": "^4.0.0",
        "sass": "^1.70.0",
        "sass-embedded": "^1.70.0",
        "stylus": ">=0.54.8",
        "sugarss": "^5.0.0",
        "terser": "^5.16.0",
        "tsx": "^4.8.1",
        "yaml": "^2.4.2"
      },
      "peerDependenciesMeta": {
        "@types/node": {
          "optional": true
        },
        "@vitejs/devtools": {
          "optional": true
        },
        "esbuild": {
          "optional": true
        },
        "jiti": {
          "optional": true
        },
        "less": {
          "optional": true
        },
        "sass": {
          "optional": true
        },
        "sass-embedded": {
          "optional": true
        },
        "stylus": {
          "optional": true
        },
        "sugarss": {
          "optional": true
        },
        "terser": {
          "optional": true
        },
        "tsx": {
          "optional": true
        },
        "yaml": {
          "optional": true
        }
      }
    }
  }
}
````

## `package.json`

````json
{
  "name": "onshore-rig-casing-run-simulator",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "vite build",
    "preview": "vite preview --host 0.0.0.0",
    "verify": "node scripts/verify-logic.mjs && vite build"
  },
  "dependencies": {
    "three": "^0.184.0"
  },
  "devDependencies": {
    "vite": "^8.0.16"
  },
  "engines": {
    "node": ">=20.19.0"
  }
}
````

## `README.md`

````markdown
# Onshore Rig: Casing Run Simulator

A procedural Three.js industrial visualization of an onshore casing-running operation. The app combines a finite-state operation cycle with coordinated stylized crew, animated hoisting/catwalk/slips/tongs, live telemetry, diagnostics, a pad minimap, projected 3D hotspots, camera presets, manual equipment control, and safety/fault scenarios.

> Educational visualization only. This project is not field training, an operating procedure, or a substitute for qualified personnel and site-specific controls.

## Run locally

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Verify and build

```bash
npm run verify
```

The verification command runs the simulation logic checks and then creates a production build. To run only the build or preview it:

```bash
npm run build
npm run preview
```

## Controls

- **Start / Pause / Reset / E-Stop** control the automated cycle. E-Stop is latched and requires Reset.
- **Auto / Manual** switches between the finite-state workflow and direct equipment control. Manual equipment buttons are intentionally interlocked in Auto mode.
- **Speed** scales machinery, crew, state timing, and effects from 0.25x to 5x.
- **Scenario** changes lighting, wind, delays, visual safety drills, or fault behavior.
- **Camera presets** move around the pad; Cinematic Orbit enables continuous rotation and mouse/touch orbit remains available.
- **Audio** is synthesized in the browser and starts muted.
- On screens 860 px wide or narrower, use **OPS**, **LIVE SCENE**, and **DATA** to open the full-width mobile drawers without obscuring the scene by default.

During a tong torque fault, normal operation stays interlocked while the tong release control remains available in Manual mode. Safety drills and E-Stop also prevent conflicting mode, scenario, and start commands.

## Browser requirements

Use a current browser with WebGL enabled. The app provides a visible fallback message when WebGL initialization fails.

Verification screenshots are in `verification-screenshots/`; detailed results are in `VERIFICATION.md`.
````

## `VERIFICATION.md`

````markdown
# Verification

Completed in the build environment on June 19, 2026.

## Commands passed

- `npm run dev -- --host 127.0.0.1` started Vite and served the real application entry point with the expected page title.
- `npm run verify` passed. It runs `node scripts/verify-logic.mjs` followed by `vite build`.
- The final Vite build transformed 40 modules and produced the production bundle without build warnings.

There is no standalone lint script in this dependency-light project; no lint dependency was added solely for this polish pass.

## Logic verification

The maintained verification script validated:

- 24 procedural casing joints and 7 coordinated crew avatars.
- Multiple complete automatic casing cycles, joint-count progression, and casing-depth growth.
- Staging, pickup, hoisting, stabbing, tong makeup, tool release, lowering, slips, and cycle completion.
- Duplicate Start rejection and idle Pause interlock.
- Tong torque fault latching and selective manual tong release.
- Dynamic high-wind hold behavior.
- Emergency-stop motion freeze plus scenario, mode, speed, and Start interlocks.
- Immediate red/bright emergency warning beacon state.
- Well-control alert and safety stand-down behavior.
- Explicit Manual-mode staging and every manual equipment action.

## Rendered browser verification

The built app was exercised in Chromium with software WebGL at 1536 × 960 and 390 × 844.

The browser pass confirmed:

- WebGL initialized without the fallback and rendered a nonblank, full-viewport canvas.
- The document had no horizontal or vertical viewport overflow at either size.
- All nine camera presets selected distinct views; mouse orbit switched correctly to Free Orbit.
- Start, Pause, Resume, Reset, E-Stop, speed, mode, scenario, synthesized-audio, and hotspot controls responded through the rendered UI.
- Every manual equipment button affected simulation state in Manual mode and remained interlocked in Auto mode.
- Tong-fault release, E-Stop reset behavior, high-wind/safety scenarios, and disabled-state feedback worked through the UI.
- Mobile OPS and DATA drawers opened, closed, and returned to the unobstructed LIVE SCENE; camera selection closed the OPS drawer automatically.
- The default overview, rig-floor operation, power-tong makeup, and wellbore cutaway were visibly framed. The cutaway showed the live casing string and depth marker after three joints.

No application console errors, page errors, or relevant deprecation warnings remained. Chromium emitted only `GPU stall due to ReadPixels` performance warnings while the software WebGL test runner captured screenshots. Those messages are environment-specific screenshot-readback warnings and do not originate from the app.

## Screenshots

- `verification-screenshots/desktop-overview.png`
- `verification-screenshots/desktop-rig-floor.png`
- `verification-screenshots/desktop-power-tongs.png`
- `verification-screenshots/desktop-wellbore.png`
- `verification-screenshots/mobile-overview.png`

## Remaining blockers

None for the intended educational simulator scope.
````

## `vite.config.js`

````javascript
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
  build: {
    sourcemap: true,
    target: 'es2022',
    chunkSizeWarningLimit: 800,
  },
});
````

## `scripts/verify-logic.mjs`

````text
import * as THREE from 'three';
import { createRigSite } from '../src/scene/createRigSite.js';
import { CrewController } from '../src/core/CrewController.js';
import { RigController } from '../src/core/RigController.js';
import { EventLog } from '../src/core/EventLog.js';

const noop = () => {};

function canvasStub() {
  const context = {
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    fillText: noop,
    measureText: (text) => ({ width: String(text).length * 20 }),
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    beginPath: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
    moveTo: noop,
    lineTo: noop,
    createLinearGradient: () => ({ addColorStop: noop }),
    setTransform: noop,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    putImageData: noop,
    canvas: null,
  };
  const canvas = { width: 512, height: 128, getContext: () => context };
  context.canvas = canvas;
  return canvas;
}

globalThis.document = {
  createElement(tag) {
    if (tag === 'canvas') return canvasStub();
    return { style: {}, append: noop, appendChild: noop, setAttribute: noop };
  },
};
globalThis.window = { devicePixelRatio: 1 };

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function advance(rig, scene, steps, dt = 0.05) {
  for (let index = 0; index < steps; index += 1) {
    rig.update(dt);
    scene.updateMatrixWorld(true);
  }
}

const scene = new THREE.Scene();
const site = createRigSite(scene, { targetDepth: 840 });
const log = new EventLog();
const crew = new CrewController(site.workers);
const rig = new RigController({ site, crew, eventLog: log, targetDepth: 840 });

rig.initialize();
assert(rig.togglePause() === false, 'Pause should be inert while the rig is idle.');
rig.setSpeed(5);
assert(rig.start(), 'Auto run should start.');
assert(!rig.start(), 'A second Start command should be rejected while already running.');
for (let index = 0; index < 1800 && rig.jointCount < 3; index += 1) {
  rig.update(0.05);
  scene.updateMatrixWorld(true);
}
assert(rig.jointCount >= 3, `Expected at least 3 completed joints, got ${rig.jointCount}.`);
assert(rig.casingDepth >= 126, `Expected at least 126 ft, got ${rig.casingDepth}.`);
assert(log.entries.some((entry) => entry.message.includes('Makeup torque reached')), 'Torque completion was not logged.');
assert(log.entries.some((entry) => entry.message.includes('Slips set')), 'Slips-set event was not logged.');

rig.reset();
rig.setSpeed(5);
rig.setScenario('tong_torque_fault');
rig.start();
for (let index = 0; index < 900 && !rig.tongFault; index += 1) rig.update(0.05);
assert(rig.tongFault, 'Tong torque fault did not latch.');
assert(site.powerTongs.clamp > 0.5, 'Tongs did not remain clamped during the fault.');
assert(!rig.setScenario('night_shift'), 'Scenario changes should be blocked while the tong fault is latched.');
assert(rig.scenario === 'tong_torque_fault', 'Blocked scenario command changed the active scenario.');
assert(site.warningLights.mode === 'alert', 'Fault warning beacon mode was overwritten.');
assert(rig.setMode('manual'), 'Manual mode should be available for fault release.');
assert(rig.manualToggleTongsClamp(), 'Manual tong release command should be accepted.');
advance(rig, scene, 20);
assert(!rig.tongFault, 'Manual tong release did not clear the fault.');
assert(site.powerTongs.targetClamp < 0.5, 'Manual release did not command the tongs open.');

rig.reset();
rig.setSpeed(5);
rig.setScenario('high_wind');
rig.start();
for (let index = 0; index < 1200 && !rig.windHold; index += 1) rig.update(0.05);
assert(rig.windHold, 'High-wind scenario did not trigger WIND HOLD.');
const frozenDepth = rig.casingDepth;
const frozenBlockHeight = site.hoist.blockHeight;
const frozenScenario = rig.scenario;
const frozenMode = rig.mode;
const frozenSpeed = rig.speed;
rig.emergencyStop();
advance(rig, scene, 50);
assert(rig.casingDepth === frozenDepth, 'E-stop did not freeze casing depth.');
assert(site.hoist.blockHeight === frozenBlockHeight, 'E-stop did not freeze block height.');
assert(site.warningLights.mode === 'estop', 'E-stop did not latch the warning lights in E-stop mode.');
assert(site.warningLights.beacons[0].userData.lens.material.color.getHex() === 0xff2339, 'E-stop beacon did not turn red.');
assert(site.warningLights.beacons[0].userData.lens.material.emissiveIntensity > 1, 'E-stop beacon was left in a dark pulse phase.');
assert(!rig.setScenario('night_shift'), 'Scenario change should be rejected during E-stop.');
assert(!rig.setMode('manual'), 'Mode change should be rejected during E-stop.');
assert(!rig.setSpeed(0.25), 'Speed change should be rejected during E-stop.');
assert(!rig.start(), 'Start should remain blocked during E-stop.');
assert(rig.scenario === frozenScenario && rig.mode === frozenMode && rig.speed === frozenSpeed, 'E-stop interlock allowed control state to change.');
assert(site.warningLights.mode === 'estop', 'A blocked control command changed the E-stop warning state.');

rig.reset();
assert(rig.setScenario('well_control_alert'), 'Well-control visual drill should activate.');
advance(rig, scene, 100);
assert(rig.safetyScenario === 'WELL CONTROL ALERT DRILL', 'Well-control drill did not activate.');
assert(site.props.statusLamp.material.color.getHex() === 0xff3545, 'BOP alert lamp did not change to red.');
assert(!rig.setMode('manual'), 'Manual mode should be blocked during the well-control drill.');
assert(!rig.manualMoveBlock(1), 'Manual equipment motion should be blocked during the well-control drill.');
assert(!rig.start(), 'Start should be blocked during the well-control drill.');
assert(rig.setScenario('normal'), 'Selecting Normal should clear the safety drill.');
assert(!rig.safetyScenario, 'Safety drill did not clear when returning to Normal.');

rig.reset();
assert(rig.setMode('manual'), 'Manual mode should engage from a reset rig.');
assert(rig.manualSelectNextJoint(), 'Manual joint selection failed.');
assert(rig.manualStageJoint(), 'Manual joint staging failed.');
assert(!rig.manualStageJoint(), 'A duplicate manual stage command should be rejected while staging is active.');
advance(rig, scene, 70);
assert(!rig.manualStageActive, 'Manual stage tween did not complete.');
assert(rig.currentJoint?.connectionStatus === 'STAGED', 'Manual staging did not leave the joint at pickup.');
const initialBlockTarget = site.hoist.targetBlockHeight;
assert(rig.manualMoveBlock(1) && site.hoist.targetBlockHeight > initialBlockTarget, 'Manual block-up command failed.');
assert(rig.manualMoveBlock(-1), 'Manual block-down command failed.');
assert(rig.manualToggleSlips() && site.slips.targetClosed < 0.5, 'Manual slips command failed.');
assert(rig.manualToggleElevator() && site.hoist.targetLatch > 0.5, 'Manual elevator command failed.');
assert(rig.manualToggleTongsSwing() && site.powerTongs.targetSwing > 0.5, 'Manual tong swing command failed.');
assert(rig.manualToggleTongsClamp() && site.powerTongs.targetClamp > 0.5, 'Manual tong clamp command failed.');
const torqueBefore = site.powerTongs.targetTorque;
assert(rig.manualApplyMakeup() && site.powerTongs.targetTorque > torqueBefore, 'Manual makeup command failed.');
assert(rig.toggleCirculation() && rig.circulationEnabled, 'Manual circulation command failed.');
assert(rig.routeCrewSafe() && crew.safe, 'Manual crew safe-route command failed.');

console.log('Rig logic verification passed:');
console.log(`  ${site.pipeRack.joints.length} procedural casing joints`);
console.log(`  ${Object.keys(site.workers).length} coordinated crew avatars`);
console.log('  Auto cycle, manual equipment, safety drills, fault release, wind hold, and E-stop interlocks validated');
````

## `src/audio/RigAudio.js`

````javascript
export class RigAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.humGain = null;
    this.pumpGain = null;
    this.tongGain = null;
    this.alarmGain = null;
    this.muted = true;
  }

  async toggle() {
    if (!this.context) this.#initialize();
    if (this.context.state === 'suspended') await this.context.resume();
    this.muted = !this.muted;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 0.14, this.context.currentTime, 0.05);
    return this.muted;
  }

  #initialize() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error('Web Audio is not supported in this browser.');
    this.context = new AudioContextClass();
    this.master = this.context.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.context.destination);

    const hum = this.context.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 45;
    const humFilter = this.context.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 190;
    this.humGain = this.context.createGain();
    this.humGain.gain.value = 0.18;
    hum.connect(humFilter).connect(this.humGain).connect(this.master);
    hum.start();

    const pump = this.context.createOscillator();
    pump.type = 'square';
    pump.frequency.value = 3.2;
    const pumpFilter = this.context.createBiquadFilter();
    pumpFilter.type = 'lowpass';
    pumpFilter.frequency.value = 90;
    this.pumpGain = this.context.createGain();
    this.pumpGain.gain.value = 0;
    pump.connect(pumpFilter).connect(this.pumpGain).connect(this.master);
    pump.start();

    const tong = this.context.createOscillator();
    tong.type = 'sawtooth';
    tong.frequency.value = 76;
    const tongFilter = this.context.createBiquadFilter();
    tongFilter.type = 'bandpass';
    tongFilter.frequency.value = 420;
    tongFilter.Q.value = 0.7;
    this.tongGain = this.context.createGain();
    this.tongGain.gain.value = 0;
    tong.connect(tongFilter).connect(this.tongGain).connect(this.master);
    tong.start();

    const alarm = this.context.createOscillator();
    alarm.type = 'square';
    alarm.frequency.value = 880;
    this.alarmGain = this.context.createGain();
    this.alarmGain.gain.value = 0;
    alarm.connect(this.alarmGain).connect(this.master);
    alarm.start();
  }

  update(snapshot) {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.humGain.gain.setTargetAtTime(snapshot.running ? 0.2 : 0.1, now, 0.12);
    this.pumpGain.gain.setTargetAtTime(snapshot.mudPumpStatus === 'RUNNING' ? 0.18 : 0, now, 0.08);
    const tongActive = snapshot.tongStatus.includes('ENGAGED');
    this.tongGain.gain.setTargetAtTime(tongActive ? 0.13 + snapshot.tongTorque / 180000 : 0, now, 0.06);
    const alarmActive = snapshot.emergencyStopStatus === 'ENGAGED'
      || snapshot.tongFault
      || snapshot.wellControlStatus === 'ALERT DRILL';
    const chirp = Math.sin(performance.now() * 0.012) > 0.45 ? 0.16 : 0;
    this.alarmGain.gain.setTargetAtTime(alarmActive ? chirp : 0, now, 0.015);
  }
}
````

## `src/core/App.js`

````javascript
import * as THREE from 'three';
import { createScene } from '../scene/createScene.js';
import { createLights } from '../scene/createLights.js';
import { createRigSite } from '../scene/createRigSite.js';
import { CrewController } from './CrewController.js';
import { RigController } from './RigController.js';
import { Telemetry } from './Telemetry.js';
import { EventLog } from './EventLog.js';
import { HMI } from '../ui/HMI.js';
import { Minimap } from '../ui/Minimap.js';
import { Hotspots } from '../ui/Hotspots.js';
import { RigAudio } from '../audio/RigAudio.js';
import { easeInOutCubic } from '../utils/math.js';

const CAMERA_PRESETS = {
  Overview: {
    position: [62, 42, 64],
    target: [0, 18, 0],
  },
  'Rig Floor': {
    position: [21, 16.5, 23],
    target: [0, 10.5, 0],
  },
  'Catwalk / Racks': {
    position: [45, 15, 23],
    target: [21, 5.5, 0],
  },
  'Traveling Block': {
    position: [17, 43, 20],
    target: [0, 38, 0],
  },
  'Power Tongs': {
    position: [4.5, 18.5, 7],
    target: [0, 10.25, 0],
  },
  'Driller Cabin': {
    position: [-16, 15, -14],
    target: [-7.3, 10.5, -5],
  },
  'Wellbore Cutaway': {
    position: [-52, 21, -51],
    target: [-29, 10.8, -20],
  },
  'Top-Down Pad': {
    position: [0.01, 96, 0.01],
    target: [0, 0, 0],
  },
  'Cinematic Orbit': {
    position: [72, 34, 48],
    target: [0, 16, 0],
    autoRotate: true,
  },
};

export class App {
  constructor(root) {
    this.root = root;
    this.activeCamera = 'Overview';
    this.cameraTransition = null;
    this.telemetryTimer = 0;
    this.runningFrame = 0;
    this.isProgrammaticCamera = false;
    this.lastFrameTime = null;
  }

  init() {
    const { scene, camera, renderer, controls } = createScene(this.root);
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.controls = controls;
    this.lights = createLights(scene);
    this.site = createRigSite(scene, { targetDepth: 840 });
    this.eventLog = new EventLog();
    this.crew = new CrewController(this.site.workers);
    this.rig = new RigController({
      site: this.site,
      crew: this.crew,
      eventLog: this.eventLog,
      targetDepth: 840,
    });
    this.telemetry = new Telemetry();
    this.audio = new RigAudio();

    this.hmi = new HMI(this.root, {
      onStart: () => this.rig.start(),
      onPause: () => this.rig.togglePause(),
      onReset: () => {
        this.rig.reset();
        this.setCamera('Overview');
      },
      onEstop: () => this.rig.emergencyStop(),
      onMode: () => {
        const mode = this.rig.mode === 'auto' ? 'manual' : 'auto';
        this.rig.setMode(mode);
      },
      onSpeed: (value) => this.rig.setSpeed(value),
      onScenario: (scenario) => this.rig.setScenario(scenario),
      onCamera: (name) => this.setCamera(name),
      onManual: (command) => this.#manualCommand(command),
      onAudio: async () => {
        try {
          const muted = await this.audio.toggle();
          this.hmi.setAudioMuted(muted);
          this.eventLog.add(muted ? 'Synthesized rig audio muted.' : 'Synthesized rig audio enabled.');
        } catch (error) {
          this.eventLog.add(`Audio unavailable: ${error.message}`, 'warning');
        }
      },
    });

    this.minimap = new Minimap(this.hmi.getMinimapCanvas(), this.site);
    this.hotspots = new Hotspots({
      layer: this.hmi.getHotspotLayer(),
      camera: this.camera,
      renderer: this.renderer,
      site: this.site,
    });

    this.rig.initialize();
    this.#resize();
    this.setCamera('Overview', true);

    window.addEventListener('resize', () => this.#resize());
    this.controls.addEventListener('start', () => {
      if (this.isProgrammaticCamera) return;
      this.controls.autoRotate = false;
      this.activeCamera = 'Free Orbit';
    });

    this.runningFrame = requestAnimationFrame(this.#frame);
  }

  #manualCommand(command) {
    const actions = {
      select: () => this.rig.manualSelectNextJoint(),
      stage: () => this.rig.manualStageJoint(),
      'block-up': () => this.rig.manualMoveBlock(1),
      'block-down': () => this.rig.manualMoveBlock(-1),
      slips: () => this.rig.manualToggleSlips(),
      elevator: () => this.rig.manualToggleElevator(),
      'tong-swing': () => this.rig.manualToggleTongsSwing(),
      'tong-clamp': () => this.rig.manualToggleTongsClamp(),
      makeup: () => this.rig.manualApplyMakeup(),
      circulation: () => this.rig.toggleCirculation(),
      safe: () => this.rig.routeCrewSafe(),
    };
    actions[command]?.();
  }

  #resolveCameraPreset(preset) {
    const target = new THREE.Vector3(...preset.target);
    const position = new THREE.Vector3(...preset.position);
    const aspect = Math.max(0.1, this.camera.aspect || (window.innerWidth / Math.max(1, window.innerHeight)));

    if (aspect < 0.86) {
      const portraitScale = Math.min(1.75, 0.86 / aspect);
      const offset = position.clone().sub(target).multiplyScalar(portraitScale);
      if (offset.length() > 168) offset.setLength(168);
      position.copy(target).add(offset);
    }

    return { position, target };
  }

  setCamera(name, immediate = false) {
    const preset = CAMERA_PRESETS[name];
    if (!preset) return;
    this.activeCamera = name;
    this.controls.autoRotate = false;
    this.isProgrammaticCamera = true;
    const resolved = this.#resolveCameraPreset(preset);

    if (immediate) {
      this.camera.position.copy(resolved.position);
      this.controls.target.copy(resolved.target);
      this.controls.autoRotate = Boolean(preset.autoRotate);
      this.controls.autoRotateSpeed = 0.55;
      this.controls.update();
      this.isProgrammaticCamera = false;
      return;
    }

    this.cameraTransition = {
      elapsed: 0,
      duration: 1.35,
      startPosition: this.camera.position.clone(),
      endPosition: resolved.position,
      startTarget: this.controls.target.clone(),
      endTarget: resolved.target,
      autoRotate: Boolean(preset.autoRotate),
    };
  }

  #updateCamera(dt) {
    if (!this.cameraTransition) return;
    const transition = this.cameraTransition;
    transition.elapsed += dt;
    const raw = Math.min(1, transition.elapsed / transition.duration);
    const t = easeInOutCubic(raw);
    this.camera.position.lerpVectors(transition.startPosition, transition.endPosition, t);
    this.controls.target.lerpVectors(transition.startTarget, transition.endTarget, t);
    if (raw >= 1) {
      this.controls.autoRotate = transition.autoRotate;
      this.controls.autoRotateSpeed = 0.55;
      this.cameraTransition = null;
      this.isProgrammaticCamera = false;
    }
  }

  #resize() {
    const width = this.root.clientWidth || window.innerWidth;
    const height = this.root.clientHeight || window.innerHeight;
    this.camera.aspect = Math.max(0.1, width / Math.max(1, height));
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));

    if (!this.cameraTransition && CAMERA_PRESETS[this.activeCamera]) {
      this.setCamera(this.activeCamera, true);
    }
  }

  #frame = (timestamp) => {
    const now = Number.isFinite(timestamp) ? timestamp : performance.now();
    if (this.lastFrameTime === null) this.lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    this.rig.update(dt);
    const snapshot = this.telemetry.capture(this.rig, this.activeCamera);

    this.lights.setNight(snapshot.isNight);
    this.lights.update(dt, this.scene, this.renderer);
    this.#updateCamera(dt);
    this.controls.update(dt);
    this.site.root.updateMatrixWorld(true);
    this.minimap.draw(snapshot);
    this.hotspots.update(snapshot);
    this.audio.update(snapshot);

    this.telemetryTimer += dt;
    if (this.telemetryTimer >= 0.1) {
      this.telemetryTimer = 0;
      this.hmi.update(snapshot, this.eventLog.entries);
    }

    this.renderer.render(this.scene, this.camera);
    this.runningFrame = requestAnimationFrame(this.#frame);
  };
}
````

## `src/core/CrewController.js`

````javascript
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WELL = V(0, 9.2, 0);

export class CrewController {
  constructor(workers) {
    this.workers = workers;
    this.safe = true;
    this.state = 'RIG_READY';
    this.mustered = false;
    this.positions = {
      driller: {
        station: V(-7.8, 9.0, -5.7),
        safe: V(-7.8, 9.0, -5.7),
        muster: V(-24, 0.1, -23),
      },
      floorhandA: {
        ready: V(-5.2, 8.8, -2.8),
        guide: V(-2.2, 8.8, 1.3),
        slips: V(-1.8, 8.8, -1.2),
        safe: V(-5.8, 8.8, 4.5),
        muster: V(-22.5, 0.1, -23),
      },
      floorhandB: {
        ready: V(5.2, 8.8, -2.8),
        guide: V(2.2, 8.8, 1.3),
        slips: V(1.8, 8.8, -1.2),
        safe: V(5.8, 8.8, 4.5),
        muster: V(-21, 0.1, -23),
      },
      tongOperator: {
        ready: V(-6.2, 8.8, 5.2),
        operate: V(-4.8, 8.8, 3.4),
        safe: V(-8.0, 8.8, 5.8),
        muster: V(-19.5, 0.1, -23),
      },
      rackWorker: {
        ready: V(29.5, 0.1, 5.4),
        signal: V(26.5, 1.1, 3.2),
        safe: V(31, 0.1, 7.5),
        muster: V(-18, 0.1, -23),
      },
      derrickhand: {
        ready: V(2.4, 27.7, -0.2),
        guide: V(1.8, 27.7, 0.2),
        safe: V(3.0, 27.7, -1.1),
        muster: V(3.0, 27.7, -1.1),
      },
      safetyObserver: {
        ready: V(13, 0.1, -10),
        observe: V(11, 0.1, -7.5),
        safe: V(14.5, 0.1, -12),
        muster: V(-16.5, 0.1, -23),
      },
    };
  }

  initialize() {
    for (const [key, worker] of Object.entries(this.workers)) {
      const start = this.positions[key]?.ready || this.positions[key]?.station;
      worker.setPosition(start);
      worker.setDirective({ action: key === 'driller' ? 'operate' : 'idle', lookAt: WELL, status: 'READY' });
    }
  }

  applyState(state, { highWind = false } = {}) {
    this.state = state;
    this.mustered = false;
    const distanceOffset = highWind ? 1.4 : 0;
    const floorSafeA = this.positions.floorhandA.safe.clone().add(V(-distanceOffset, 0, distanceOffset));
    const floorSafeB = this.positions.floorhandB.safe.clone().add(V(distanceOffset, 0, distanceOffset));

    const directives = {
      RIG_READY: {
        driller: ['operate', this.positions.driller.station, 'MONITORING'],
        floorhandA: ['idle', this.positions.floorhandA.ready, 'READY'],
        floorhandB: ['idle', this.positions.floorhandB.ready, 'READY'],
        tongOperator: ['idle', this.positions.tongOperator.ready, 'READY'],
        rackWorker: ['idle', this.positions.rackWorker.ready, 'RACK READY'],
        derrickhand: ['observe', this.positions.derrickhand.ready, 'BOARD READY'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'WATCHING'],
      },
      STAGE_CASING: {
        driller: ['operate', this.positions.driller.station, 'CATWALK CONTROL'],
        floorhandA: ['safe', floorSafeA, 'CLEAR'],
        floorhandB: ['safe', floorSafeB, 'CLEAR'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'CLEAR'],
        rackWorker: ['signal', this.positions.rackWorker.signal, 'STAGING'],
        derrickhand: ['observe', this.positions.derrickhand.safe, 'CLEAR'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      PICKUP_JOINT: {
        driller: ['operate', this.positions.driller.station, 'HOIST CONTROL'],
        floorhandA: ['safe', floorSafeA, 'CLEAR'],
        floorhandB: ['safe', floorSafeB, 'CLEAR'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'CLEAR'],
        rackWorker: ['guide', this.positions.rackWorker.signal, 'GUIDING'],
        derrickhand: ['observe', this.positions.derrickhand.safe, 'LOAD WATCH'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      HOIST_TO_FLOOR: {
        driller: ['operate', this.positions.driller.station, 'HOISTING'],
        floorhandA: ['guide', this.positions.floorhandA.guide, 'GUIDE POSITION'],
        floorhandB: ['guide', this.positions.floorhandB.guide, 'GUIDE POSITION'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'CLEAR'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['guide', this.positions.derrickhand.guide, 'ALIGNING'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      STAB_CONNECTION: {
        driller: ['operate', this.positions.driller.station, 'LOWERING'],
        floorhandA: ['guide', this.positions.floorhandA.guide, 'GUIDING'],
        floorhandB: ['guide', this.positions.floorhandB.guide, 'GUIDING'],
        tongOperator: ['safe', this.positions.tongOperator.ready, 'STANDING BY'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['guide', this.positions.derrickhand.guide, 'STAB ALIGNMENT'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      MAKEUP_CONNECTION: {
        driller: ['operate', this.positions.driller.station, 'TORQUE MONITOR'],
        floorhandA: ['safe', floorSafeA, 'CLEAR OF TONGS'],
        floorhandB: ['safe', floorSafeB, 'CLEAR OF TONGS'],
        tongOperator: ['operate', this.positions.tongOperator.operate, 'OPERATING TONGS'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['observe', this.positions.derrickhand.safe, 'MONITORING'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'TORQUE WATCH'],
      },
      RELEASE_TOOLS: {
        driller: ['operate', this.positions.driller.station, 'TOOLS RELEASE'],
        floorhandA: ['step-back', floorSafeA, 'STEPPING BACK'],
        floorhandB: ['step-back', floorSafeB, 'STEPPING BACK'],
        tongOperator: ['operate', this.positions.tongOperator.operate, 'RELEASING'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['safe', this.positions.derrickhand.safe, 'CLEAR'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      LOWER_CASING: {
        driller: ['operate', this.positions.driller.station, 'LOWERING STRING'],
        floorhandA: ['safe', floorSafeA, 'LOAD CLEAR'],
        floorhandB: ['safe', floorSafeB, 'LOAD CLEAR'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'LOAD CLEAR'],
        rackWorker: ['safe', this.positions.rackWorker.safe, 'CLEAR'],
        derrickhand: ['observe', this.positions.derrickhand.safe, 'STRING WATCH'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      SET_SLIPS: {
        driller: ['operate', this.positions.driller.station, 'SETTING SLIPS'],
        floorhandA: ['operate', this.positions.floorhandA.slips, 'SLIPS'],
        floorhandB: ['operate', this.positions.floorhandB.slips, 'SLIPS'],
        tongOperator: ['safe', this.positions.tongOperator.safe, 'CLEAR'],
        rackWorker: ['idle', this.positions.rackWorker.ready, 'NEXT JOINT'],
        derrickhand: ['observe', this.positions.derrickhand.ready, 'MONITORING'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ZONE WATCH'],
      },
      CYCLE_COMPLETE: {
        driller: ['operate', this.positions.driller.station, 'CYCLE REVIEW'],
        floorhandA: ['idle', this.positions.floorhandA.ready, 'READY'],
        floorhandB: ['idle', this.positions.floorhandB.ready, 'READY'],
        tongOperator: ['idle', this.positions.tongOperator.ready, 'READY'],
        rackWorker: ['signal', this.positions.rackWorker.ready, 'NEXT JOINT'],
        derrickhand: ['observe', this.positions.derrickhand.ready, 'READY'],
        safetyObserver: ['observe', this.positions.safetyObserver.observe, 'ALL CLEAR'],
      },
    }[state] || {};

    for (const [key, worker] of Object.entries(this.workers)) {
      const [action, target, status] = directives[key] || ['safe', this.positions[key]?.safe || worker.group.position, 'SAFE'];
      worker.setDirective({ action, target, lookAt: WELL, status });
    }
    this.#updateSafetyFlag();
  }

  routeSafe({ muster = false } = {}) {
    this.mustered = muster;
    for (const [key, worker] of Object.entries(this.workers)) {
      const positions = this.positions[key];
      const target = muster ? positions.muster : positions.safe;
      worker.setDirective({
        action: 'step-back',
        target,
        lookAt: WELL,
        status: muster ? 'MUSTERING' : 'SAFE ROUTE',
      });
    }
    this.safe = true;
  }

  update(dt, time) {
    for (const worker of Object.values(this.workers)) worker.update(dt, time);
    this.#updateSafetyFlag();
  }

  #updateSafetyFlag() {
    const hazardous = new Set(['PICKUP_JOINT', 'MAKEUP_CONNECTION', 'LOWER_CASING']);
    if (!hazardous.has(this.state)) {
      this.safe = true;
      return;
    }
    const floorA = this.workers.floorhandA.group.position.distanceTo(WELL);
    const floorB = this.workers.floorhandB.group.position.distanceTo(WELL);
    const required = this.state === 'MAKEUP_CONNECTION' ? 4.0 : 2.0;
    this.safe = floorA >= required && floorB >= required;
  }

  reset() {
    this.initialize();
    this.applyState('RIG_READY');
  }
}
````

## `src/core/EventLog.js`

````javascript
import { timestamp } from '../utils/ids.js';

export class EventLog {
  constructor(limit = 120) {
    this.limit = limit;
    this.entries = [];
  }

  add(message, level = 'info') {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      time: timestamp(),
      message,
      level,
    };
    this.entries.unshift(entry);
    if (this.entries.length > this.limit) this.entries.length = this.limit;
    return entry;
  }

  clear() {
    this.entries.length = 0;
  }

  latest(count = 20) {
    return this.entries.slice(0, count);
  }
}
````

## `src/core/RigController.js`

````javascript
import * as THREE from 'three';
import { StateMachine } from './StateMachine.js';
import { TweenManager } from '../utils/animation.js';
import {
  clamp,
  easeInOutCubic,
  lerp,
  quadraticBezier3,
  saturate,
  smootherstep,
  smoothstep,
} from '../utils/math.js';

export const RIG_STATES = Object.freeze({
  READY: 'RIG_READY',
  STAGE: 'STAGE_CASING',
  PICKUP: 'PICKUP_JOINT',
  HOIST: 'HOIST_TO_FLOOR',
  STAB: 'STAB_CONNECTION',
  MAKEUP: 'MAKEUP_CONNECTION',
  RELEASE: 'RELEASE_TOOLS',
  LOWER: 'LOWER_CASING',
  SET_SLIPS: 'SET_SLIPS',
  COMPLETE: 'CYCLE_COMPLETE',
});

const STATE_LABELS = {
  [RIG_STATES.READY]: 'RIG READY',
  [RIG_STATES.STAGE]: 'STAGE CASING',
  [RIG_STATES.PICKUP]: 'PICKUP JOINT',
  [RIG_STATES.HOIST]: 'HOIST TO FLOOR',
  [RIG_STATES.STAB]: 'STAB CONNECTION',
  [RIG_STATES.MAKEUP]: 'MAKEUP CONNECTION',
  [RIG_STATES.RELEASE]: 'RELEASE TOOLS',
  [RIG_STATES.LOWER]: 'LOWER CASING',
  [RIG_STATES.SET_SLIPS]: 'SET SLIPS',
  [RIG_STATES.COMPLETE]: 'CYCLE COMPLETE',
};

const STATE_DURATIONS = {
  [RIG_STATES.READY]: Infinity,
  [RIG_STATES.STAGE]: 4.2,
  [RIG_STATES.PICKUP]: 5.0,
  [RIG_STATES.HOIST]: 3.3,
  [RIG_STATES.STAB]: 3.0,
  [RIG_STATES.MAKEUP]: 4.8,
  [RIG_STATES.RELEASE]: 2.6,
  [RIG_STATES.LOWER]: 5.3,
  [RIG_STATES.SET_SLIPS]: 3.6,
  [RIG_STATES.COMPLETE]: 1.5,
};

const NEXT_STATE = {
  [RIG_STATES.STAGE]: RIG_STATES.PICKUP,
  [RIG_STATES.PICKUP]: RIG_STATES.HOIST,
  [RIG_STATES.HOIST]: RIG_STATES.STAB,
  [RIG_STATES.STAB]: RIG_STATES.MAKEUP,
  [RIG_STATES.MAKEUP]: RIG_STATES.RELEASE,
  [RIG_STATES.RELEASE]: RIG_STATES.LOWER,
  [RIG_STATES.LOWER]: RIG_STATES.SET_SLIPS,
  [RIG_STATES.SET_SLIPS]: RIG_STATES.COMPLETE,
};

const SCENARIOS = new Set([
  'normal',
  'night_shift',
  'high_wind',
  'tong_torque_fault',
  'catwalk_delay',
  'well_control_alert',
  'safety_stand_down',
]);

const tempPosition = new THREE.Vector3();
const tempElevator = new THREE.Vector3();

export class RigController {
  constructor({ site, crew, eventLog, targetDepth = 840 }) {
    this.site = site;
    this.crew = crew;
    this.eventLog = eventLog;
    this.targetDepth = targetDepth;
    this.depthPerJoint = 42;
    this.requiredTorque = 18000;
    this.manualTweens = new TweenManager();

    this.mode = 'auto';
    this.speed = 1;
    this.running = false;
    this.paused = false;
    this.emergencyStopped = false;
    this.scenario = 'normal';
    this.safetyScenario = '';
    this.tongFault = false;
    this.windHold = false;
    this.windSpeed = 8;
    this.windDirection = 0.28;
    this.simulationTime = 0;
    this.operationElapsed = 0;
    this.jointCount = 0;
    this.casingDepth = 0;
    this.currentJoint = null;
    this.currentJointId = '—';
    this.lastJointId = '—';
    this.depthAtLowerStart = 0;
    this.circulationEnabled = false;
    this.stateFlags = {};
    this.catwalkDelayLogged = false;
    this.highWindLogged = false;
    this.manualStatus = 'READY';
    this.manualStageActive = false;

    const definitions = {};
    for (const state of Object.values(RIG_STATES)) {
      definitions[state] = {
        duration: STATE_DURATIONS[state],
        next: state === RIG_STATES.COMPLETE
          ? () => this.#shouldContinue() ? RIG_STATES.STAGE : RIG_STATES.READY
          : NEXT_STATE[state] || null,
      };
    }

    this.stateMachine = new StateMachine({
      definitions,
      initial: RIG_STATES.READY,
      onEnter: (state, previous) => this.#onEnterState(state, previous),
      onExit: (state, next) => this.#onExitState(state, next),
      onUpdate: (state, progress, dt) => this.#updateState(state, progress, dt),
    });
  }

  initialize() {
    this.crew.initialize();
    this.stateMachine.initialize();
    this.eventLog.add('Rig initialized. Procedural equipment checks complete.');
  }

  start() {
    if (this.emergencyStopped) {
      this.eventLog.add('Start blocked: reset required after emergency stop.', 'danger');
      return false;
    }
    if (this.tongFault) {
      this.eventLog.add('Start blocked: tong torque fault remains latched.', 'danger');
      return false;
    }
    if (this.safetyScenario) {
      this.eventLog.add(`Start blocked: ${this.safetyScenario} remains active.`, 'warning');
      return false;
    }
    if (this.running) {
      this.eventLog.add('Start ignored: operation is already active.', 'warning');
      return false;
    }

    this.paused = false;
    this.running = true;
    if (this.mode === 'auto') {
      if (this.stateMachine.state === RIG_STATES.READY) {
        if (!this.#shouldContinue()) {
          this.eventLog.add('Target depth reached. Reset to start a new run.', 'warning');
          this.running = false;
          return false;
        }
        this.stateMachine.transition(RIG_STATES.STAGE);
      } else if (this.stateMachine.holdReason === 'MANUAL') {
        this.stateMachine.clearHold();
      }
    }
    this.eventLog.add(this.mode === 'auto' ? 'Automatic casing operation started.' : 'Manual equipment control enabled.');
    return true;
  }

  togglePause() {
    if (!this.running || this.emergencyStopped || this.safetyScenario) return this.paused;
    this.paused = !this.paused;
    this.eventLog.add(this.paused ? 'Simulation paused.' : 'Simulation resumed.');
    return this.paused;
  }

  reset() {
    this.manualTweens.clear();
    this.mode = 'auto';
    this.speed = 1;
    this.running = false;
    this.paused = false;
    this.emergencyStopped = false;
    this.scenario = 'normal';
    this.safetyScenario = '';
    this.tongFault = false;
    this.windHold = false;
    this.windSpeed = 8;
    this.windDirection = 0.28;
    this.simulationTime = 0;
    this.operationElapsed = 0;
    this.jointCount = 0;
    this.casingDepth = 0;
    this.currentJoint = null;
    this.currentJointId = '—';
    this.lastJointId = '—';
    this.depthAtLowerStart = 0;
    this.circulationEnabled = false;
    this.stateFlags = {};
    this.catwalkDelayLogged = false;
    this.highWindLogged = false;
    this.manualStatus = 'READY';
    this.manualStageActive = false;

    this.site.pipeRack.reset();
    this.site.catwalk.reset();
    this.site.hoist.reset();
    this.site.slips.reset();
    this.site.powerTongs.reset();
    this.site.rigFloor.reset();
    this.site.wellbore.reset();
    this.site.mudSystem.reset();
    this.site.props.setBopAlert(false);
    this.site.warningLights.setMode('normal');
    this.site.safetyZones.setState(RIG_STATES.READY, false);
    this.crew.reset();
    this.stateMachine.reset(RIG_STATES.READY);
    this.eventLog.add('Rig reset complete. All interlocks restored.');
  }

  emergencyStop() {
    if (this.emergencyStopped) return;
    this.emergencyStopped = true;
    this.running = false;
    this.paused = true;
    this.stateMachine.setHold('E-STOP');
    this.site.warningLights.setMode('estop');
    this.eventLog.add('Emergency stop engaged. All simulated motion frozen.', 'danger');
  }

  setMode(mode) {
    const next = mode === 'manual' ? 'manual' : 'auto';
    if (this.emergencyStopped) {
      this.eventLog.add('Mode change blocked: reset required after emergency stop.', 'danger');
      return false;
    }
    if (this.safetyScenario) {
      this.eventLog.add(`Mode change blocked: ${this.safetyScenario} remains active.`, 'warning');
      return false;
    }
    if (this.mode === next) return true;

    this.mode = next;
    this.paused = false;
    if (next === 'manual') {
      this.running = true;
      this.stateMachine.setHold('MANUAL');
      this.manualStatus = this.tongFault ? 'FAULT RELEASE REQUIRED' : 'DIRECT CONTROL';
      this.eventLog.add('Manual mode selected. Automated state progression held.');
    } else {
      this.manualTweens.clear();
      this.manualStageActive = false;
      this.running = false;
      if (!this.tongFault && !this.windHold) this.stateMachine.clearHold();
      this.manualStatus = 'READY';
      this.eventLog.add('Auto mode selected. Press Start to continue the state machine.');
    }
    return true;
  }

  setSpeed(value) {
    if (this.emergencyStopped) return false;
    this.speed = clamp(Number(value) || 1, 0.25, 5);
    return true;
  }

  setScenario(scenario) {
    if (this.emergencyStopped) {
      this.eventLog.add('Scenario change blocked: reset required after emergency stop.', 'danger');
      return false;
    }
    if (this.tongFault) {
      this.eventLog.add('Scenario change blocked while the tong torque fault is latched.', 'danger');
      return false;
    }
    const next = SCENARIOS.has(scenario) ? scenario : 'normal';
    const previousSafetyScenario = this.safetyScenario;
    this.scenario = next;
    this.catwalkDelayLogged = false;
    this.highWindLogged = false;

    if (previousSafetyScenario) {
      this.safetyScenario = '';
      this.site.props.setBopAlert(false);
      this.running = false;
      this.paused = false;
      if (!this.tongFault) this.stateMachine.clearHold();
      this.crew.applyState(this.stateMachine.state);
    }

    if (next === 'normal') {
      this.windHold = false;
      if (!this.tongFault) this.stateMachine.clearHold();
      this.site.warningLights.setMode('normal');
      this.eventLog.add('Normal casing run scenario selected.');
      return true;
    }

    if (next === 'night_shift') {
      this.site.warningLights.setMode('normal');
      this.eventLog.add('Night shift lighting active.');
      return true;
    }

    if (next === 'high_wind') {
      this.site.warningLights.setMode('caution');
      this.eventLog.add('High wind caution active. Hoisting rate reduced.', 'warning');
      return true;
    }

    if (next === 'tong_torque_fault') {
      this.site.warningLights.setMode('caution');
      this.eventLog.add('Tong torque fault scenario armed.', 'warning');
      return true;
    }

    if (next === 'catwalk_delay') {
      this.site.warningLights.setMode('caution');
      this.eventLog.add('Catwalk delay scenario active.', 'warning');
      return true;
    }

    if (next === 'well_control_alert') {
      this.safetyScenario = 'WELL CONTROL ALERT DRILL';
      this.running = false;
      this.paused = false;
      this.stateMachine.setHold('WELL CONTROL ALERT DRILL');
      this.site.warningLights.setMode('alert');
      this.site.props.setBopAlert(true);
      this.site.safetyZones.setState(this.stateMachine.state, true);
      this.crew.routeSafe({ muster: false });
      this.eventLog.add('Well control alert drill active. Operation paused; crew routing safe.', 'danger');
      return true;
    }

    if (next === 'safety_stand_down') {
      this.safetyScenario = 'SAFETY STAND-DOWN';
      this.running = false;
      this.paused = false;
      this.stateMachine.setHold('SAFETY STAND-DOWN');
      this.site.warningLights.setMode('caution');
      this.site.props.setBopAlert(false);
      this.site.safetyZones.setState(this.stateMachine.state, true);
      this.crew.routeSafe({ muster: true });
      this.eventLog.add('Safety stand-down active. Crew moving to muster zone.', 'warning');
      return true;
    }
    return true;
  }

  update(dt) {
    if (this.emergencyStopped) return;
    if (this.paused) return;

    const simDt = Math.min(0.08, dt) * this.speed;
    this.simulationTime += simDt;
    this.#updateWind(simDt);

    if (this.safetyScenario) {
      this.crew.update(simDt, this.simulationTime);
      this.site.warningLights.update(this.simulationTime);
      this.site.safetyZones.update(simDt, this.simulationTime);
      this.site.dust.update(simDt, this.windSpeed, this.windDirection);
      this.site.props.update(simDt, this.simulationTime, this.windSpeed, this.windDirection);
      return;
    }

    if (this.mode === 'auto' && this.running) {
      let rate = this.scenario === 'high_wind' ? 0.65 : 1;
      if (this.scenario === 'catwalk_delay' && this.stateMachine.state === RIG_STATES.STAGE) rate *= 0.42;
      if (!this.stateMachine.holdReason) {
        this.operationElapsed += simDt;
        this.stateMachine.update(simDt * rate);
      } else {
        this.stateMachine.update(0);
      }
    } else if (this.mode === 'manual' && this.running) {
      this.manualTweens.update(simDt);
      this.operationElapsed += simDt;
    }

    this.site.hoist.update(simDt, this.simulationTime);
    this.site.catwalk.update(simDt, this.running);
    this.site.slips.update(simDt);
    this.site.powerTongs.update(simDt, this.site.powerTongs.clamp > 0.75 && this.site.powerTongs.swing > 0.8);
    this.site.mudSystem.update(simDt, this.simulationTime);
    this.crew.update(simDt, this.simulationTime);
    this.currentJoint?.update(this.simulationTime, this.#swayAmount());
    this.site.dust.update(simDt, this.windSpeed, this.windDirection);
    this.site.warningLights.update(this.simulationTime);
    this.site.safetyZones.update(simDt, this.simulationTime);
    this.site.props.update(simDt, this.simulationTime, this.windSpeed, this.windDirection);
  }

  #updateWind() {
    if (this.scenario === 'high_wind') {
      this.windSpeed = 33 + Math.sin(this.simulationTime * 0.33) * 6.2 + Math.sin(this.simulationTime * 0.91) * 1.7;
      this.windDirection = 0.35 + Math.sin(this.simulationTime * 0.14) * 0.22;
      if (this.windSpeed >= 38 && !this.windHold && this.running && this.mode === 'auto') {
        this.windHold = true;
        this.stateMachine.setHold('WIND HOLD');
        this.site.warningLights.setMode('alert');
        this.crew.routeSafe({ muster: false });
        this.eventLog.add(`Wind hold active at ${this.windSpeed.toFixed(1)} mph. Hoisting paused.`, 'warning');
      } else if (this.windHold && this.windSpeed <= 34.5) {
        this.windHold = false;
        if (!this.tongFault) this.stateMachine.clearHold();
        this.site.warningLights.setMode('caution');
        this.crew.applyState(this.stateMachine.state, { highWind: true });
        this.eventLog.add(`Wind hold cleared at ${this.windSpeed.toFixed(1)} mph.`, 'info');
      }
    } else {
      this.windSpeed = 8.5 + Math.sin(this.simulationTime * 0.2) * 1.8;
      this.windDirection = 0.28 + Math.sin(this.simulationTime * 0.1) * 0.08;
      if (this.windHold) {
        this.windHold = false;
        if (!this.tongFault) this.stateMachine.clearHold();
      }
    }
  }

  #swayAmount() {
    if (!this.currentJoint?.suspended) return 0;
    return 0.008 + this.windSpeed * 0.0011;
  }

  #onEnterState(state) {
    this.stateFlags = {};
    this.site.safetyZones.setState(state, false);
    this.crew.applyState(state, { highWind: this.scenario === 'high_wind' });

    switch (state) {
      case RIG_STATES.READY:
        this.site.slips.setClosed(true);
        this.site.hoist.setHeight(49);
        this.site.hoist.setLateralOffset(0);
        this.site.hoist.setLatch(false);
        this.site.powerTongs.reset();
        this.site.catwalk.setProgress(0);
        this.site.catwalk.status = 'LOADED';
        if (this.casingDepth >= this.targetDepth) {
          this.running = false;
          this.eventLog.add('Target casing depth reached. Operation complete.');
        }
        break;
      case RIG_STATES.STAGE:
        this.#ensureCurrentJoint();
        if (!this.currentJoint) {
          this.running = false;
          this.stateMachine.setHold('NO CASING AVAILABLE');
          this.eventLog.add('No casing joints remain in the rack queue.', 'danger');
          break;
        }
        this.currentJoint.connectionStatus = 'STAGING';
        this.currentJoint.setSuspended(false);
        this.stageStart = this.currentJoint.group.position.clone();
        this.stageControl = new THREE.Vector3(30, 2.9, 0);
        this.stageEnd = new THREE.Vector3(15.2, 6.95, 0);
        this.site.catwalk.status = this.scenario === 'catwalk_delay' ? 'DELAYED' : 'STAGING';
        this.eventLog.add(`Joint ${this.currentJoint.id} selected from rack queue.`);
        if (this.scenario === 'catwalk_delay') this.eventLog.add('Catwalk response delay detected.', 'warning');
        break;
      case RIG_STATES.PICKUP:
        this.currentJoint.connectionStatus = 'PICKUP';
        this.site.catwalk.status = 'AT PICKUP';
        this.eventLog.add(`Joint ${this.currentJoint.id} staged on catwalk.`);
        break;
      case RIG_STATES.HOIST:
        this.currentJoint.connectionStatus = 'SUSPENDED';
        this.eventLog.add(`Joint ${this.currentJoint.id} hoisting toward rig floor.`);
        break;
      case RIG_STATES.STAB:
        this.currentJoint.connectionStatus = 'ALIGNING';
        this.eventLog.add('Roughnecks in guide positions; connection alignment active.');
        break;
      case RIG_STATES.MAKEUP:
        this.site.slips.setClosed(true);
        this.currentJoint.connectionStatus = 'STABBED';
        this.eventLog.add('Connection stabbed. Slips holding casing string.');
        break;
      case RIG_STATES.RELEASE:
        this.eventLog.add('Makeup torque reached. Releasing power tongs.');
        break;
      case RIG_STATES.LOWER:
        this.depthAtLowerStart = this.jointCount * this.depthPerJoint;
        this.site.rigFloor.setStringPresent(false);
        this.eventLog.add('Slips preparing to release for casing lower.');
        break;
      case RIG_STATES.SET_SLIPS:
        this.site.rigFloor.setStringPresent(true);
        this.eventLog.add(`Casing lowered ${this.depthPerJoint} ft. Setting slips.`);
        break;
      case RIG_STATES.COMPLETE: {
        const completedId = this.currentJoint?.id || this.currentJointId;
        if (this.currentJoint) {
          this.currentJoint.connectionStatus = 'COMPLETE';
          this.currentJoint.setSuspended(false);
          this.currentJoint.group.visible = false;
        }
        this.jointCount += 1;
        this.casingDepth = Math.min(this.targetDepth, this.jointCount * this.depthPerJoint);
        this.site.wellbore.setDepth(this.casingDepth);
        this.lastJointId = completedId;
        this.currentJointId = completedId;
        this.eventLog.add(`Joint ${completedId} complete. ${this.casingDepth.toFixed(0)} ft casing depth.`);
        this.currentJoint = null;
        this.site.catwalk.status = 'RESETTING';
        this.site.catwalk.setProgress(0);
        break;
      }
      default:
        break;
    }
  }

  #onExitState(state) {
    if (state === RIG_STATES.COMPLETE && !this.#shouldContinue()) this.running = false;
  }

  #updateState(state, progress) {
    if (!this.currentJoint && ![RIG_STATES.READY, RIG_STATES.COMPLETE].includes(state)) return;
    const p = saturate(progress);
    const e = easeInOutCubic(p);

    switch (state) {
      case RIG_STATES.STAGE:
        quadraticBezier3(tempPosition, this.stageStart, this.stageControl, this.stageEnd, e);
        this.currentJoint.setPose(tempPosition, Math.PI / 2);
        this.site.catwalk.setProgress(e);
        if (p > 0.72 && !this.stateFlags.staged) {
          this.stateFlags.staged = true;
          this.eventLog.add(`Catwalk rollers advancing ${this.currentJoint.id} to pickup position.`);
        }
        break;

      case RIG_STATES.PICKUP: {
        if (p < 0.36) {
          const approach = smoothstep(p / 0.36);
          this.site.hoist.setHeight(lerp(49, 26, approach));
          this.site.hoist.setLateralOffset(lerp(0, 8.5, approach));
          this.site.hoist.setLatch(false);
          this.currentJoint.setPose(this.stageEnd, Math.PI / 2);
        } else {
          const lift = easeInOutCubic((p - 0.36) / 0.64);
          this.site.hoist.setLatch(true);
          this.site.hoist.setHeight(lerp(26, 31, lift));
          this.site.hoist.setLateralOffset(lerp(8.5, 3.2, lift));
          const targetCenter = tempElevator.set(
            lerp(8.5, 3.2, lift),
            lerp(13.2, 31 - 8.45 - this.currentJoint.length / 2, lift),
            0,
          );
          tempPosition.lerpVectors(this.stageEnd, targetCenter, lift);
          this.currentJoint.setPose(tempPosition, lerp(Math.PI / 2, 0, lift));
          this.currentJoint.setSuspended(true);
          if (!this.stateFlags.latched) {
            this.stateFlags.latched = true;
            this.eventLog.add('Casing elevators latched.');
          }
        }
        break;
      }

      case RIG_STATES.HOIST:
        this.site.hoist.setHeight(lerp(31, 36, e));
        this.site.hoist.setLateralOffset(lerp(3.2, 0, e));
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        if (p > 0.6 && !this.stateFlags.floor) {
          this.stateFlags.floor = true;
          this.eventLog.add('Joint suspended over rig floor; guide positions confirmed.');
        }
        break;

      case RIG_STATES.STAB:
        this.site.hoist.setHeight(lerp(36, 28.9, e));
        this.site.hoist.setLateralOffset(0);
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        if (p > 0.86 && !this.stateFlags.stabbed) {
          this.stateFlags.stabbed = true;
          this.currentJoint.connectionStatus = 'STABBED';
          this.eventLog.add('Connection seated in coupling.');
        }
        break;

      case RIG_STATES.MAKEUP: {
        this.site.hoist.setHeight(28.9);
        this.site.hoist.setLateralOffset(0);
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        this.site.slips.setClosed(true);
        const swing = smoothstep(p / 0.26);
        const clampAmount = smoothstep((p - 0.22) / 0.2);
        const torqueAmount = smootherstep((p - 0.4) / 0.48);
        this.site.powerTongs.setSwing(swing > 0.01, true);
        this.site.powerTongs.swing = swing;
        this.site.powerTongs.targetSwing = swing;
        this.site.powerTongs.setClamp(clampAmount > 0.01, true);
        this.site.powerTongs.clamp = clampAmount;
        this.site.powerTongs.targetClamp = clampAmount;
        this.site.powerTongs.setTorque(this.requiredTorque * torqueAmount);
        this.site.powerTongs.rotationAmount += torqueAmount * 0.08;

        if (p > 0.24 && !this.stateFlags.tongIn) {
          this.stateFlags.tongIn = true;
          this.eventLog.add('Power tongs swung in.');
        }
        if (p > 0.4 && !this.stateFlags.clamped) {
          this.stateFlags.clamped = true;
          this.eventLog.add('Power tongs clamped.');
        }

        if (
          this.scenario === 'tong_torque_fault'
          && torqueAmount >= 0.58
          && !this.tongFault
        ) {
          this.tongFault = true;
          this.stateMachine.setHold('TONG TORQUE FAULT');
          this.site.warningLights.setMode('alert');
          this.eventLog.add('Tong torque fault detected. Makeup stopped with tongs clamped.', 'danger');
        }

        if (p > 0.9 && !this.stateFlags.torqueComplete) {
          this.stateFlags.torqueComplete = true;
          this.currentJoint.connectionStatus = 'MADE UP';
          this.eventLog.add(`Makeup torque reached ${this.requiredTorque.toLocaleString()} ft·lbf.`);
        }
        break;
      }

      case RIG_STATES.RELEASE: {
        this.site.hoist.setHeight(28.9);
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        const releaseClamp = 1 - smoothstep(p / 0.42);
        const releaseSwing = 1 - smoothstep((p - 0.2) / 0.68);
        this.site.powerTongs.clamp = releaseClamp;
        this.site.powerTongs.targetClamp = releaseClamp;
        this.site.powerTongs.swing = releaseSwing;
        this.site.powerTongs.targetSwing = releaseSwing;
        this.site.powerTongs.setTorque(lerp(this.requiredTorque, 0, e));
        if (p > 0.5 && !this.stateFlags.released) {
          this.stateFlags.released = true;
          this.eventLog.add('Power tongs released and clear of well center.');
        }
        break;
      }

      case RIG_STATES.LOWER: {
        const lowering = saturate((p - 0.12) / 0.88);
        const lowerEase = easeInOutCubic(lowering);
        this.site.slips.setClosed(p < 0.1);
        this.site.hoist.setHeight(lerp(28.9, 16.4, lowerEase));
        this.site.hoist.setLateralOffset(0);
        this.site.hoist.setLatch(true);
        this.#attachJointToElevator();
        this.casingDepth = Math.min(this.targetDepth, this.depthAtLowerStart + this.depthPerJoint * lowerEase);
        this.site.wellbore.setDepth(this.casingDepth);
        if (p > 0.12 && !this.stateFlags.slipsOpen) {
          this.stateFlags.slipsOpen = true;
          this.eventLog.add('Slips opened. Casing string lowering.');
        }
        break;
      }

      case RIG_STATES.SET_SLIPS: {
        this.site.slips.setClosed(p > 0.18);
        this.site.hoist.setLatch(p < 0.43);
        const returnProgress = smoothstep((p - 0.32) / 0.68);
        this.site.hoist.setHeight(lerp(16.4, 49, returnProgress));
        this.site.hoist.setLateralOffset(0);
        if (this.currentJoint) {
          if (p < 0.4) this.#attachJointToElevator();
          else this.currentJoint.group.visible = false;
        }
        if (p > 0.25 && !this.stateFlags.slipsSet) {
          this.stateFlags.slipsSet = true;
          this.eventLog.add('Slips set and holding casing string.');
        }
        if (p > 0.48 && !this.stateFlags.elevatorOpen) {
          this.stateFlags.elevatorOpen = true;
          this.eventLog.add('Elevators unlatched; traveling block returning home.');
        }
        break;
      }

      default:
        break;
    }
  }

  #attachJointToElevator() {
    const x = this.site.hoist.lateralOffset;
    const elevatorY = this.site.hoist.blockHeight - 8.45;
    tempPosition.set(x, elevatorY - this.currentJoint.length / 2, 0);
    this.currentJoint.setPose(tempPosition, 0);
    this.currentJoint.setSuspended(true);
  }

  #ensureCurrentJoint() {
    if (this.currentJoint) return this.currentJoint;
    this.currentJoint = this.site.pipeRack.dequeue();
    if (this.currentJoint) {
      this.currentJointId = this.currentJoint.id;
      this.currentJoint.group.visible = true;
    }
    return this.currentJoint;
  }

  #shouldContinue() {
    return this.casingDepth < this.targetDepth && this.site.pipeRack.remaining() > 0;
  }

  #ensureManual() {
    if (this.emergencyStopped) {
      this.eventLog.add('Manual command blocked: reset required after emergency stop.', 'danger');
      return false;
    }
    if (this.safetyScenario) {
      this.eventLog.add(`Manual command blocked: ${this.safetyScenario} remains active.`, 'warning');
      return false;
    }
    if (this.mode !== 'manual') {
      this.eventLog.add('Manual command blocked: switch the mode selector to MANUAL.', 'warning');
      return false;
    }
    this.running = true;
    this.paused = false;
    return true;
  }

  manualSelectNextJoint() {
    if (!this.#ensureManual()) return false;
    if (this.currentJoint) {
      this.eventLog.add(`Joint ${this.currentJoint.id} already selected.`, 'warning');
      return false;
    }
    const joint = this.#ensureCurrentJoint();
    if (!joint) {
      this.eventLog.add('No casing joints remain in queue.', 'danger');
      return false;
    }
    this.manualStatus = 'JOINT SELECTED';
    this.eventLog.add(`Manual selection: ${joint.id}.`);
    return true;
  }

  manualStageJoint() {
    if (!this.#ensureManual()) return false;
    if (this.manualStageActive) {
      this.eventLog.add('Manual stage ignored: a joint is already moving on the catwalk.', 'warning');
      return false;
    }
    const joint = this.#ensureCurrentJoint();
    if (!joint) return false;
    if (joint.connectionStatus === 'STAGED') {
      this.eventLog.add(`Joint ${joint.id} is already staged.`, 'warning');
      return false;
    }

    const start = joint.group.position.clone();
    const control = new THREE.Vector3(30, 2.9, 0);
    const end = new THREE.Vector3(15.2, 6.95, 0);
    this.manualStageActive = true;
    joint.connectionStatus = 'MANUAL STAGING';
    this.site.catwalk.status = 'MANUAL STAGE';
    this.manualStatus = 'STAGING JOINT';
    this.manualTweens.add({
      duration: 2.8,
      onUpdate: (value) => {
        quadraticBezier3(tempPosition, start, control, end, value);
        joint.setPose(tempPosition, Math.PI / 2);
        this.site.catwalk.setProgress(value);
      },
      onComplete: () => {
        this.manualStageActive = false;
        joint.connectionStatus = 'STAGED';
        this.site.catwalk.status = 'AT PICKUP';
        this.manualStatus = 'JOINT STAGED';
        this.eventLog.add(`Manual stage complete: ${joint.id}.`);
      },
    });
    this.eventLog.add(`Manual stage command issued for ${joint.id}.`);
    return true;
  }

  manualMoveBlock(direction) {
    if (!this.#ensureManual()) return false;
    const delta = direction > 0 ? 3 : -3;
    this.site.hoist.setHeight(this.site.hoist.targetBlockHeight + delta, false);
    this.manualStatus = direction > 0 ? 'BLOCK RAISING' : 'BLOCK LOWERING';
    this.eventLog.add(direction > 0 ? 'Manual block raise command.' : 'Manual block lower command.');
    return true;
  }

  manualToggleSlips() {
    if (!this.#ensureManual()) return false;
    const close = this.site.slips.targetClosed < 0.5;
    this.site.slips.setClosed(close, false);
    this.manualStatus = close ? 'SLIPS CLOSING' : 'SLIPS OPENING';
    this.eventLog.add(close ? 'Manual slips close command.' : 'Manual slips open command.');
    return true;
  }

  manualToggleElevator() {
    if (!this.#ensureManual()) return false;
    const latch = this.site.hoist.targetLatch < 0.5;
    this.site.hoist.setLatch(latch, false);
    if (this.currentJoint) this.currentJoint.setSuspended(latch);
    this.manualStatus = latch ? 'ELEVATORS LATCHING' : 'ELEVATORS OPENING';
    this.eventLog.add(latch ? 'Manual elevator latch command.' : 'Manual elevator unlatch command.');
    return true;
  }

  manualToggleTongsSwing() {
    if (!this.#ensureManual()) return false;
    if (this.tongFault) {
      this.eventLog.add('Tong swing blocked while the torque fault is latched.', 'danger');
      return false;
    }
    const engaged = this.site.powerTongs.targetSwing < 0.5;
    this.site.powerTongs.setSwing(engaged, false);
    this.manualStatus = engaged ? 'TONGS SWINGING IN' : 'TONGS SWINGING OUT';
    this.eventLog.add(engaged ? 'Manual tongs swing-in command.' : 'Manual tongs swing-out command.');
    return true;
  }

  manualToggleTongsClamp() {
    if (!this.#ensureManual()) return false;
    const clamp = this.site.powerTongs.targetClamp < 0.5;
    this.site.powerTongs.setClamp(clamp, false);
    if (!clamp && this.tongFault) {
      this.tongFault = false;
      this.site.powerTongs.setTorque(0);
      this.stateMachine.clearHold();
      this.site.warningLights.setMode(this.scenario === 'high_wind' ? 'caution' : 'normal');
      this.eventLog.add('Tong torque fault cleared by manual release.', 'warning');
    }
    this.manualStatus = clamp ? 'TONGS CLAMPING' : 'TONGS RELEASING';
    this.eventLog.add(clamp ? 'Manual tongs clamp command.' : 'Manual tongs release command.');
    return true;
  }

  manualApplyMakeup() {
    if (!this.#ensureManual()) return false;
    if (this.tongFault) {
      this.eventLog.add('Manual makeup blocked while the torque fault is latched.', 'danger');
      return false;
    }
    this.site.powerTongs.setSwing(true, false);
    this.site.powerTongs.setClamp(true, false);
    this.site.powerTongs.addRotation(0.4, 1400);
    if (this.currentJoint) this.currentJoint.connectionStatus = 'MANUAL MAKEUP';
    this.manualStatus = 'APPLYING ROTATION';
    this.eventLog.add(`Manual makeup rotation applied; torque ${this.site.powerTongs.targetTorque.toFixed(0)} ft·lbf.`);
    return true;
  }

  toggleCirculation() {
    if (!this.#ensureManual()) return false;
    if (this.tongFault) {
      this.eventLog.add('Circulation control blocked while the torque fault is latched.', 'danger');
      return false;
    }
    this.circulationEnabled = !this.circulationEnabled;
    this.site.mudSystem.setCirculating(this.circulationEnabled);
    this.manualStatus = this.circulationEnabled ? 'CIRCULATION ON' : 'CIRCULATION OFF';
    this.eventLog.add(this.circulationEnabled ? 'Circulation visualization enabled.' : 'Circulation visualization disabled.');
    return true;
  }

  routeCrewSafe() {
    if (!this.#ensureManual()) return false;
    this.crew.routeSafe({ muster: false });
    this.manualStatus = 'CREW ROUTING SAFE';
    this.eventLog.add('Crew routed to safe positions.');
    return true;
  }

  getSnapshot() {
    const state = this.stateMachine.state;
    const activeJoint = this.currentJoint;
    const stringWeight = 105 + this.casingDepth * 0.16;
    const hoisting = [RIG_STATES.PICKUP, RIG_STATES.HOIST, RIG_STATES.STAB, RIG_STATES.LOWER].includes(state);
    const suspendedWeight = activeJoint?.suspended ? activeJoint.weight : 0;
    const hookload = this.site.slips.closed > 0.72 && state === RIG_STATES.MAKEUP
      ? 38 + suspendedWeight
      : hoisting
        ? stringWeight + suspendedWeight + Math.sin(this.simulationTime * 2.2) * 3.5
        : 22 + suspendedWeight * 0.45;
    const circulation = this.circulationEnabled || (state === RIG_STATES.LOWER && this.site.mudSystem.targetCirculating);
    const standpipePressure = circulation ? 2360 + Math.sin(this.simulationTime * 4.5) * 70 : 0;
    const pitVolume = 512.6 - this.casingDepth * 0.006 + (circulation ? Math.sin(this.simulationTime * 1.2) * 0.35 : 0);
    const remainingDepth = Math.max(0, this.targetDepth - this.casingDepth);
    const cycleSeconds = 33.3;
    const estimatedSecondsRemaining = (remainingDepth / this.depthPerJoint) * cycleSeconds / Math.max(0.25, this.speed);
    const operationProgress = clamp((this.casingDepth / this.targetDepth) * 100, 0, 100);

    let currentState = STATE_LABELS[state];
    if (this.emergencyStopped) currentState = 'E-STOP';
    else if (this.tongFault) currentState = 'TONG TORQUE FAULT';
    else if (this.windHold) currentState = 'WIND HOLD';
    else if (this.safetyScenario) currentState = this.safetyScenario;
    else if (this.paused) currentState = `PAUSED · ${STATE_LABELS[state]}`;
    else if (this.mode === 'manual') currentState = `MANUAL · ${this.manualStatus}`;

    let wellControlStatus = 'NORMAL';
    if (this.safetyScenario === 'WELL CONTROL ALERT DRILL') wellControlStatus = 'ALERT DRILL';
    else if (this.emergencyStopped) wellControlStatus = 'E-STOP HOLD';

    return {
      currentState,
      stateKey: state,
      stateProgress: this.stateMachine.progress * 100,
      operationProgress,
      running: this.running,
      paused: this.paused,
      mode: this.mode,
      speed: this.speed,
      scenario: this.scenario,
      safetyScenario: this.safetyScenario,
      manualStatus: this.manualStatus,
      manualBusy: this.manualStageActive,
      hasCurrentJoint: Boolean(activeJoint),
      jointCount: this.jointCount,
      jointsRemaining: this.site.pipeRack.remaining(),
      currentJointId: activeJoint?.id || this.currentJointId || '—',
      currentJointStatus: activeJoint?.connectionStatus || (this.jointCount ? 'STRING HELD' : 'QUEUED'),
      casingDepth: this.casingDepth,
      targetDepth: this.targetDepth,
      blockHeight: this.site.hoist.blockHeight,
      hookload: Math.max(0, hookload),
      tongTorque: this.site.powerTongs.torque,
      slipStatus: this.site.slips.closed > 0.72 ? 'LOCKED' : this.site.slips.closed < 0.25 ? 'OPEN' : 'MOVING',
      elevatorStatus: this.site.hoist.latch > 0.72 ? 'LATCHED' : this.site.hoist.latch < 0.25 ? 'OPEN' : 'MOVING',
      slipsTargetClosed: this.site.slips.targetClosed >= 0.5,
      elevatorTargetLatched: this.site.hoist.targetLatch >= 0.5,
      tongsTargetEngaged: this.site.powerTongs.targetSwing >= 0.5,
      tongsTargetClamped: this.site.powerTongs.targetClamp >= 0.5,
      tongStatus: this.tongFault
        ? 'FAULT · CLAMPED'
        : this.site.powerTongs.swing > 0.75
          ? this.site.powerTongs.clamp > 0.72 ? 'ENGAGED · CLAMPED' : 'ENGAGED'
          : 'PARKED',
      catwalkStatus: this.site.catwalk.status,
      crewSafetyStatus: this.emergencyStopped
        ? 'FROZEN'
        : this.safetyScenario
          ? this.safetyScenario === 'SAFETY STAND-DOWN' ? 'MUSTERING' : 'SAFE ROUTE'
          : this.crew.safe ? 'CLEAR' : 'CHECK ZONE',
      windSpeed: this.windSpeed,
      windDirection: this.windDirection,
      mudPumpStatus: circulation ? 'RUNNING' : 'OFF',
      standpipePressure,
      pitVolume,
      wellControlStatus,
      estimatedSecondsRemaining,
      emergencyStopStatus: this.emergencyStopped ? 'ENGAGED' : 'CLEAR',
      circulation,
      isNight: this.scenario === 'night_shift',
      holdReason: this.stateMachine.holdReason,
      tongFault: this.tongFault,
      windHold: this.windHold,
    };
  }
}
````

## `src/core/StateMachine.js`

````javascript
import { saturate } from '../utils/math.js';

export class StateMachine {
  constructor({ definitions, initial, onEnter, onExit, onUpdate, onTransition }) {
    this.definitions = definitions;
    this.state = initial;
    this.elapsed = 0;
    this.holdReason = '';
    this.onEnter = onEnter;
    this.onExit = onExit;
    this.onUpdate = onUpdate;
    this.onTransition = onTransition;
    this.entered = false;
  }

  get definition() {
    return this.definitions[this.state] || { duration: Infinity, next: null };
  }

  get progress() {
    if (!Number.isFinite(this.definition.duration)) return 0;
    return saturate(this.elapsed / Math.max(0.001, this.definition.duration));
  }

  initialize() {
    if (this.entered) return;
    this.entered = true;
    this.onEnter?.(this.state, null);
  }

  update(dt) {
    this.initialize();
    if (this.holdReason) {
      this.onUpdate?.(this.state, this.progress, 0, true);
      return;
    }

    this.elapsed += dt;
    const progress = this.progress;
    this.onUpdate?.(this.state, progress, dt, false);

    if (Number.isFinite(this.definition.duration) && this.elapsed >= this.definition.duration) {
      const next = typeof this.definition.next === 'function'
        ? this.definition.next()
        : this.definition.next;
      if (next) this.transition(next);
    }
  }

  transition(nextState) {
    if (!this.definitions[nextState]) throw new Error(`Unknown state: ${nextState}`);
    const previous = this.state;
    this.onExit?.(previous, nextState);
    this.state = nextState;
    this.elapsed = 0;
    this.holdReason = '';
    this.onTransition?.(previous, nextState);
    this.onEnter?.(nextState, previous);
  }

  setHold(reason) {
    this.holdReason = reason;
  }

  clearHold() {
    this.holdReason = '';
  }

  reset(initialState) {
    const previous = this.state;
    this.state = initialState;
    this.elapsed = 0;
    this.holdReason = '';
    this.entered = true;
    this.onEnter?.(initialState, previous);
  }
}
````

## `src/core/Telemetry.js`

````javascript
import { formatDuration, formatNumber } from '../utils/math.js';

export class Telemetry {
  constructor() {
    this.lastSnapshot = null;
  }

  capture(controller, activeCamera) {
    const raw = controller.getSnapshot();
    const snapshot = {
      ...raw,
      activeCamera,
      progressLabel: `${formatNumber(raw.operationProgress, 0)}%`,
      stateProgressLabel: `${formatNumber(raw.stateProgress, 0)}%`,
      depthLabel: `${formatNumber(raw.casingDepth, 1)} ft`,
      targetDepthLabel: `${formatNumber(raw.targetDepth, 0)} ft`,
      blockHeightLabel: `${formatNumber(raw.blockHeight, 1)} ft`,
      hookloadLabel: `${formatNumber(raw.hookload, 0)} klbf`,
      torqueLabel: `${formatNumber(raw.tongTorque, 0)} ft·lbf`,
      windLabel: `${formatNumber(raw.windSpeed, 1)} mph`,
      standpipeLabel: `${formatNumber(raw.standpipePressure, 0)} psi`,
      pitVolumeLabel: `${formatNumber(raw.pitVolume, 1)} bbl`,
      etaLabel: formatDuration(raw.estimatedSecondsRemaining),
      speedLabel: `${raw.speed.toFixed(raw.speed < 1 ? 2 : 1)}x`,
    };
    this.lastSnapshot = snapshot;
    return snapshot;
  }
}
````

## `src/effects/Dust.js`

````javascript
import * as THREE from 'three';

export class Dust {
  constructor({ count = 260, radius = 48 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Dust and wind particles';
    this.radius = radius;
    this.count = count;
    this.velocities = new Float32Array(count * 3);
    this.positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      this.#resetParticle(i, true);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xb8a38a,
      size: 0.16,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.points = new THREE.Points(geometry, material);
    this.group.add(this.points);
  }

  #resetParticle(index, randomizeX = false) {
    const i = index * 3;
    this.positions[i] = randomizeX ? (Math.random() - 0.5) * this.radius * 2 : -this.radius;
    this.positions[i + 1] = 0.15 + Math.random() * 6.0;
    this.positions[i + 2] = (Math.random() - 0.5) * this.radius * 1.6;
    this.velocities[i] = 0.7 + Math.random() * 1.3;
    this.velocities[i + 1] = (Math.random() - 0.5) * 0.08;
    this.velocities[i + 2] = (Math.random() - 0.5) * 0.18;
  }

  update(dt, windSpeed = 8, windDirection = 0.25) {
    const windScale = 0.18 + windSpeed / 18;
    const dx = Math.cos(windDirection) * windScale;
    const dz = Math.sin(windDirection) * windScale;
    for (let index = 0; index < this.count; index += 1) {
      const i = index * 3;
      this.positions[i] += (this.velocities[i] * dx) * dt;
      this.positions[i + 1] += this.velocities[i + 1] * dt;
      this.positions[i + 2] += (this.velocities[i + 2] + dz) * dt;
      if (
        this.positions[i] > this.radius
        || this.positions[i] < -this.radius
        || Math.abs(this.positions[i + 2]) > this.radius
        || this.positions[i + 1] < 0
        || this.positions[i + 1] > 7
      ) this.#resetParticle(index, false);
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.material.opacity = Math.min(0.58, 0.16 + windSpeed / 90);
  }
}
````

## `src/effects/SafetyZones.js`

````javascript
import * as THREE from 'three';
import { damp } from '../utils/math.js';

function zoneMesh(radius, color) {
  const geometry = new THREE.RingGeometry(radius * 0.78, radius, 64);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export class SafetyZones {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Live safety zones';
    this.wellZone = zoneMesh(5.2, 0xf5b820);
    this.wellZone.position.y = 8.83;
    this.catwalkZone = zoneMesh(5.6, 0x40d7e3);
    this.catwalkZone.position.set(23, 0.08, 0);
    this.catwalkZone.scale.z = 0.48;
    this.musterZone = zoneMesh(4.6, 0x4ad685);
    this.musterZone.position.set(-20, 0.09, -23);
    this.targetRing = zoneMesh(1.9, 0x40d7e3);
    this.targetRing.position.y = 8.86;
    this.targetRing.material.opacity = 0;
    this.group.add(this.wellZone, this.catwalkZone, this.musterZone, this.targetRing);
    this.wellIntensity = 0.16;
    this.targetWellIntensity = 0.16;
    this.catwalkIntensity = 0.12;
    this.targetCatwalkIntensity = 0.12;
    this.targetAlignmentIntensity = 0;
  }

  setState(state, alert = false) {
    this.targetWellIntensity = ['PICKUP_JOINT', 'HOIST_TO_FLOOR', 'STAB_CONNECTION', 'MAKEUP_CONNECTION', 'LOWER_CASING'].includes(state) ? 0.33 : 0.12;
    this.targetCatwalkIntensity = ['STAGE_CASING', 'PICKUP_JOINT'].includes(state) ? 0.34 : 0.1;
    this.targetAlignmentIntensity = state === 'STAB_CONNECTION' ? 0.55 : 0;
    const color = alert ? 0xff263d : state === 'MAKEUP_CONNECTION' ? 0xe86e25 : 0xf5b820;
    this.wellZone.material.color.setHex(color);
  }

  update(dt, time) {
    this.wellIntensity = damp(this.wellIntensity, this.targetWellIntensity, 6, dt);
    this.catwalkIntensity = damp(this.catwalkIntensity, this.targetCatwalkIntensity, 6, dt);
    this.wellZone.material.opacity = this.wellIntensity * (0.82 + Math.sin(time * 2.3) * 0.18);
    this.catwalkZone.material.opacity = this.catwalkIntensity * (0.82 + Math.sin(time * 2.1 + 1) * 0.18);
    this.targetRing.material.opacity = damp(this.targetRing.material.opacity, this.targetAlignmentIntensity, 7, dt);
    this.targetRing.rotation.z += dt * 0.4;
    this.musterZone.material.opacity = 0.14 + Math.sin(time * 1.8) * 0.025;
  }
}
````

## `src/effects/WarningLights.js`

````javascript
import * as THREE from 'three';
import { cylinder, material } from '../utils/geometry.js';

const COLORS = {
  normal: { color: 0x4ad685, emissive: 0x146038 },
  caution: { color: 0xf5b820, emissive: 0x8a5b04 },
  alert: { color: 0xff5b45, emissive: 0x951f14 },
  estop: { color: 0xff2339, emissive: 0xb00016 },
};

export class WarningLights {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Warning beacons';
    this.mode = 'normal';
    this.beacons = [];
    const positions = [
      [-9, 10.6, -7.6],
      [9, 10.6, -7.6],
      [9, 10.6, 7.6],
      [-9, 10.6, 7.6],
      [0, 60.8, 0],
      [28.5, 3.4, 2.3],
      [-25, 5.2, 18],
    ];
    for (let index = 0; index < positions.length; index += 1) {
      const beaconGroup = new THREE.Group();
      beaconGroup.position.set(...positions[index]);
      const base = cylinder(0.25, 0.22, material('darkSteel'), 16);
      const lensMaterial = new THREE.MeshStandardMaterial({
        color: COLORS.normal.color,
        emissive: COLORS.normal.emissive,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.9,
      });
      const lens = cylinder(0.19, 0.38, lensMaterial, 18);
      lens.position.y = 0.3;
      const point = new THREE.PointLight(COLORS.normal.color, 0, 7, 2);
      point.position.y = 0.42;
      beaconGroup.add(base, lens, point);
      beaconGroup.userData = { lens, point, phase: index * 0.73 };
      this.beacons.push(beaconGroup);
      this.group.add(beaconGroup);
    }
  }

  setMode(mode) {
    this.mode = COLORS[mode] ? mode : 'normal';
    const config = COLORS[this.mode];
    const activeIntensity = this.mode === 'normal' ? 0.65 : 2.1;
    const pointIntensity = this.mode === 'normal' ? 0.15 : 1.35;
    for (const beacon of this.beacons) {
      beacon.userData.lens.material.color.setHex(config.color);
      beacon.userData.lens.material.emissive.setHex(config.emissive);
      beacon.userData.lens.material.emissiveIntensity = activeIntensity;
      beacon.userData.point.color.setHex(config.color);
      beacon.userData.point.intensity = pointIntensity;
    }
  }

  update(time) {
    const config = COLORS[this.mode];
    const rate = this.mode === 'normal' ? 1.2 : this.mode === 'caution' ? 2.6 : 4.8;
    for (const beacon of this.beacons) {
      const pulse = Math.sin(time * rate + beacon.userData.phase) > 0.15 ? 1 : 0.05;
      beacon.userData.lens.material.emissiveIntensity = (this.mode === 'normal' ? 0.65 : 2.1) * pulse;
      beacon.userData.point.intensity = (this.mode === 'normal' ? 0.15 : 1.35) * pulse;
      beacon.userData.lens.material.color.setHex(config.color);
    }
  }
}
````

## `src/main.js`

````javascript
import './styles.css';
import { App } from './core/App.js';

const root = document.querySelector('#app');

function showFallback(error) {
  console.error(error);
  root.innerHTML = `
    <main class="webgl-fallback">
      <div>
        <p class="eyebrow">SIMULATION OFFLINE</p>
        <h1>WebGL could not be initialized.</h1>
        <p>Use a current hardware-accelerated browser and confirm that WebGL is enabled.</p>
        <pre>${String(error?.message || error)}</pre>
      </div>
    </main>
  `;
}

try {
  const app = new App(root);
  app.init();
  window.__RIG_SIMULATOR__ = app;
} catch (error) {
  showFallback(error);
}
````

## `src/objects/CasingJoint.js`

````javascript
import * as THREE from 'three';
import { cylinder, material, makeTextSprite } from '../utils/geometry.js';

export class CasingJoint {
  constructor({ id, index = 0, length = 12, depthContribution = 42, centralizer = false } = {}) {
    this.id = id;
    this.index = index;
    this.length = length;
    this.depthContribution = depthContribution;
    this.weight = 61 + (index % 5) * 1.8;
    this.connectionStatus = 'QUEUED';
    this.suspended = false;
    this.baseRotationZ = Math.PI / 2;
    this.group = new THREE.Group();
    this.group.name = id;
    this.group.userData.joint = this;

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: index % 3 === 0 ? 0x9ca8ad : 0x7f8d93,
      metalness: 0.88,
      roughness: 0.25,
    });
    const body = cylinder(0.33, length, bodyMaterial, 24);
    this.group.add(body);

    const bore = cylinder(0.235, length + 0.04, new THREE.MeshStandardMaterial({
      color: 0x182126,
      metalness: 0.2,
      roughness: 0.7,
      side: THREE.BackSide,
    }), 24, { cast: false, receive: false });
    this.group.add(bore);

    this.coupling = cylinder(0.44, 0.72, material('darkSteel'), 24);
    this.coupling.position.y = -length / 2 + 0.25;
    this.group.add(this.coupling);

    const pinBand = cylinder(0.37, 0.42, material('galvanized'), 24);
    pinBand.position.y = length / 2 - 0.21;
    this.group.add(pinBand);

    for (let i = 0; i < 5; i += 1) {
      const thread = new THREE.Mesh(
        new THREE.TorusGeometry(0.382, 0.022, 8, 28),
        material('darkSteel'),
      );
      thread.rotation.x = Math.PI / 2;
      thread.position.y = length / 2 - 0.36 + i * 0.075;
      this.group.add(thread);
    }

    const identityBand = cylinder(0.345, 0.38, new THREE.MeshStandardMaterial({
      color: index % 2 ? 0xe8d94f : 0x4bd0d7,
      metalness: 0.2,
      roughness: 0.55,
    }), 24);
    identityBand.position.y = length * 0.24;
    this.group.add(identityBand);

    const label = makeTextSprite(id, {
      scale: [1.9, 0.42, 1],
      font: '700 54px Arial',
      background: 'rgba(235,241,242,0.94)',
      foreground: '#121a1e',
      border: '#121a1e',
    });
    label.position.set(0, length * 0.09, 0.38);
    label.scale.multiplyScalar(0.62);
    this.group.add(label);

    if (centralizer) {
      this.centralizer = new THREE.Group();
      const collarTop = cylinder(0.43, 0.18, material('orange'), 20);
      const collarBottom = cylinder(0.43, 0.18, material('orange'), 20);
      collarTop.position.y = 0.44;
      collarBottom.position.y = -0.44;
      this.centralizer.add(collarTop, collarBottom);
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2;
        const bow = new THREE.Mesh(
          new THREE.TorusGeometry(0.6, 0.035, 6, 18, Math.PI),
          material('orange'),
        );
        bow.rotation.set(0, angle, Math.PI / 2);
        this.centralizer.add(bow);
      }
      this.centralizer.position.y = -length * 0.18;
      this.group.add(this.centralizer);
    }
  }

  setPose(position, rotationZ = this.baseRotationZ) {
    this.group.position.copy(position);
    this.baseRotationZ = rotationZ;
    this.group.rotation.set(0, 0, rotationZ);
  }

  setSuspended(value) {
    this.suspended = value;
  }

  update(time, sway = 0) {
    if (!this.suspended) return;
    this.group.rotation.z = this.baseRotationZ + Math.sin(time * 1.3 + this.index) * sway;
    this.group.rotation.x = Math.cos(time * 1.1 + this.index * 0.5) * sway * 0.35;
  }

  resetRotation() {
    this.group.rotation.set(0, 0, this.baseRotationZ);
  }
}
````

## `src/objects/Catwalk.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addRail, makeTextSprite } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export class Catwalk {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Catwalk and V-door';
    this.progress = 0;
    this.targetProgress = 0;
    this.status = 'LOADED';
    this.rollers = [];

    const start = new THREE.Vector3(30, 2.3, 0);
    const end = new THREE.Vector3(8.5, 8.1, 0);
    const center = start.clone().add(end).multiplyScalar(0.5);
    const length = start.distanceTo(end);
    const angle = Math.atan2(end.y - start.y, end.x - start.x);

    this.deck = box([length, 0.5, 4.2], material('darkSteel'));
    this.deck.position.copy(center);
    this.deck.rotation.z = angle;
    this.group.add(this.deck);

    const skidLeft = beamBetween([8.3, 8.43, -1.6], [30.2, 2.63, -1.6], 0.15, material('galvanized'));
    const skidRight = beamBetween([8.3, 8.43, 1.6], [30.2, 2.63, 1.6], 0.15, material('galvanized'));
    this.group.add(skidLeft, skidRight);

    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      const roller = cylinder(0.22, 3.5, material('galvanized'), 16);
      roller.rotation.x = Math.PI / 2;
      roller.position.lerpVectors(start, end, t);
      roller.position.y += 0.48;
      this.rollers.push(roller);
      this.group.add(roller);
    }

    for (const x of [10.5, 15, 19.5, 24, 28.5]) {
      const t = (30 - x) / (30 - 8.5);
      const y = 2.3 + (8.1 - 2.3) * t;
      this.group.add(beamBetween([x, 0.2, -1.75], [x, y - 0.1, -1.75], 0.19, material('steel')));
      this.group.add(beamBetween([x, 0.2, 1.75], [x, y - 0.1, 1.75], 0.19, material('steel')));
    }

    addRail(this.group, [9.2, 8.35, -2.15], [29.8, 2.8, -2.15], 0.95, material('yellow'));
    addRail(this.group, [9.2, 8.35, 2.15], [29.8, 2.8, 2.15], 0.95, material('yellow'));

    this.carriage = new THREE.Group();
    const carriageBase = box([2.8, 0.35, 3.25], material('orange'));
    const cradleA = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 8, 24, Math.PI), material('orange'));
    cradleA.rotation.x = Math.PI / 2;
    cradleA.rotation.z = Math.PI;
    cradleA.position.set(-0.78, 0.42, 0);
    const cradleB = cradleA.clone();
    cradleB.position.x = 0.78;
    this.carriage.add(carriageBase, cradleA, cradleB);
    this.group.add(this.carriage);

    this.start = start;
    this.end = end;
    this.setProgress(0);

    const sign = makeTextSprite('HYDRAULIC CATWALK', {
      scale: [4.2, 0.8, 1],
      border: '#e86e25',
    });
    sign.position.set(21, 5.7, 2.8);
    this.group.add(sign);
  }

  setProgress(value, immediate = true) {
    this.targetProgress = Math.min(1, Math.max(0, value));
    if (immediate) this.progress = this.targetProgress;
    this.#updateCarriage();
  }

  #updateCarriage() {
    this.carriage.position.lerpVectors(this.start, this.end, this.progress);
    this.carriage.position.y += 0.68;
    this.carriage.rotation.z = Math.atan2(this.end.y - this.start.y, this.end.x - this.start.x);
  }

  update(dt, running = true) {
    this.progress = damp(this.progress, this.targetProgress, 5.5, dt);
    this.#updateCarriage();
    if (running) {
      const direction = this.targetProgress >= this.progress ? 1 : -1;
      for (const roller of this.rollers) roller.rotation.z += dt * 3.5 * direction;
    }
  }

  reset() {
    this.status = 'LOADED';
    this.setProgress(0);
  }
}
````

## `src/objects/HoistingSystem.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, material, beamBetween } from '../utils/geometry.js';
import { clamp, damp } from '../utils/math.js';

export class HoistingSystem {
  constructor({ crownY = 59.7 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Traveling block, top drive, and elevators';
    this.crownY = crownY;
    this.blockHeight = 49;
    this.targetBlockHeight = 49;
    this.lateralOffset = 0;
    this.targetLateralOffset = 0;
    this.latch = 0;
    this.targetLatch = 0;
    this.cableLines = [];
    this.#buildAssembly();
    this.#buildCables();
    this.setHeight(this.blockHeight, true);
  }

  #buildAssembly() {
    this.assembly = new THREE.Group();
    this.assembly.position.y = this.blockHeight;
    this.group.add(this.assembly);

    this.travelingBlock = new THREE.Group();
    const blockBody = box([4.6, 1.7, 2.4], material('orange'));
    this.travelingBlock.add(blockBody);
    for (let i = -2; i <= 2; i += 1) {
      const sheave = cylinder(0.58, 0.32, material('galvanized'), 24);
      sheave.rotation.z = Math.PI / 2;
      sheave.position.set(i * 0.78, 0.65, 0);
      this.travelingBlock.add(sheave);
    }
    this.assembly.add(this.travelingBlock);

    const hookStem = cylinder(0.32, 2.1, material('darkSteel'), 20);
    hookStem.position.y = -1.9;
    this.assembly.add(hookStem);

    this.topDrive = new THREE.Group();
    const motor = cylinder(1.2, 2.55, material('blue'), 24);
    motor.position.y = -4.05;
    this.topDrive.add(motor);
    const motorCap = cylinder(1.38, 0.36, material('orange'), 24);
    motorCap.position.y = -2.9;
    this.topDrive.add(motorCap);
    const quill = cylinder(0.28, 2.15, material('galvanized'), 20);
    quill.position.y = -6.2;
    this.topDrive.add(quill);
    const serviceLoop = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.11, 8, 36, Math.PI * 1.4),
      new THREE.MeshStandardMaterial({ color: 0x20272b, roughness: 0.82 }),
    );
    serviceLoop.rotation.set(Math.PI / 2, 0.2, 0.2);
    serviceLoop.position.set(1.25, -4.25, -0.2);
    this.topDrive.add(serviceLoop);
    this.assembly.add(this.topDrive);

    this.links = new THREE.Group();
    this.leftLink = beamBetween([-1.05, -5.4, 0], [-1.25, -8.2, 0], 0.18, material('galvanized'));
    this.rightLink = beamBetween([1.05, -5.4, 0], [1.25, -8.2, 0], 0.18, material('galvanized'));
    this.links.add(this.leftLink, this.rightLink);
    this.assembly.add(this.links);

    this.elevator = new THREE.Group();
    this.elevator.position.y = -8.45;
    this.elevatorLeft = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.22, 10, 28, Math.PI * 0.86),
      material('orange'),
    );
    this.elevatorLeft.rotation.x = Math.PI / 2;
    this.elevatorLeft.rotation.z = Math.PI * 0.07;
    this.elevatorRight = this.elevatorLeft.clone();
    this.elevatorRight.rotation.z = Math.PI * 1.07;
    this.elevator.add(this.elevatorLeft, this.elevatorRight);
    const latchBlock = box([0.35, 0.32, 0.52], material('darkSteel'));
    latchBlock.position.set(0.68, 0, 0);
    this.elevator.add(latchBlock);
    this.assembly.add(this.elevator);
  }

  #buildCables() {
    const cableMaterial = new THREE.LineBasicMaterial({ color: 0x252b2e });
    for (let i = -2; i <= 2; i += 1) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
      const line = new THREE.Line(geometry, cableMaterial);
      line.userData.offset = i * 0.78;
      this.cableLines.push(line);
      this.group.add(line);
    }
    this.#updateCables();
  }

  #updateCables() {
    for (const line of this.cableLines) {
      const offset = line.userData.offset;
      const positions = line.geometry.attributes.position.array;
      positions[0] = offset;
      positions[1] = this.crownY;
      positions[2] = 0;
      positions[3] = this.assembly.position.x + offset * 0.88;
      positions[4] = this.assembly.position.y + 0.7;
      positions[5] = 0;
      line.geometry.attributes.position.needsUpdate = true;
      line.geometry.computeBoundingSphere();
    }
  }

  setHeight(value, immediate = true) {
    this.targetBlockHeight = clamp(value, 15.5, 54);
    if (immediate) this.blockHeight = this.targetBlockHeight;
    this.assembly.position.y = this.blockHeight;
    this.#updateCables();
  }

  setLateralOffset(value, immediate = true) {
    this.targetLateralOffset = clamp(value, -10, 10);
    if (immediate) this.lateralOffset = this.targetLateralOffset;
    this.assembly.position.x = this.lateralOffset;
    this.#updateCables();
  }

  setLatch(value, immediate = true) {
    this.targetLatch = value ? 1 : 0;
    if (immediate) this.latch = this.targetLatch;
    this.#updateLatch();
  }

  #updateLatch() {
    const openAngle = (1 - this.latch) * 0.42;
    this.elevatorLeft.rotation.y = openAngle;
    this.elevatorRight.rotation.y = -openAngle;
    const scale = 1 + (1 - this.latch) * 0.14;
    this.elevator.scale.set(scale, 1, scale);
  }

  getElevatorWorldPosition(target = new THREE.Vector3()) {
    this.elevator.getWorldPosition(target);
    return target;
  }

  update(dt, time = 0) {
    this.blockHeight = damp(this.blockHeight, this.targetBlockHeight, 6.5, dt);
    this.lateralOffset = damp(this.lateralOffset, this.targetLateralOffset, 5.5, dt);
    this.latch = damp(this.latch, this.targetLatch, 10, dt);
    this.assembly.position.set(this.lateralOffset, this.blockHeight, 0);
    this.topDrive.rotation.y = Math.sin(time * 0.65) * 0.012;
    this.#updateLatch();
    this.#updateCables();
  }

  reset() {
    this.setHeight(49);
    this.setLateralOffset(0);
    this.setLatch(false);
  }
}
````

## `src/objects/MudSystem.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addBoltRing, makeTextSprite } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export class MudSystem {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Mud pumps, pits, manifold, and shaker house';
    this.group.position.set(-26, 0, 10);
    this.circulating = false;
    this.targetCirculating = false;
    this.pulse = 0;
    this.pumps = [];
    this.indicators = [];
    this.#buildTanks();
    this.#buildPumps();
    this.#buildManifoldAndHoses();
    this.#buildShakerHouse();
  }

  #buildTanks() {
    for (let i = 0; i < 3; i += 1) {
      const tank = box([7.2, 3.2, 5.4], material('steel'));
      tank.position.set(i * 7.6, 1.65, 0);
      this.group.add(tank);
      const top = box([7.0, 0.18, 5.2], material('darkSteel'));
      top.position.set(i * 7.6, 3.35, 0);
      this.group.add(top);
      for (let j = 0; j < 4; j += 1) {
        const hatch = cylinder(0.35, 0.18, material('orange'), 18);
        hatch.position.set(i * 7.6 - 2.2 + j * 1.45, 3.52, 0);
        this.group.add(hatch);
      }
      const level = box([0.22, 2.2, 0.16], new THREE.MeshStandardMaterial({
        color: 0x40d7e3,
        emissive: 0x176870,
        emissiveIntensity: 0.7,
      }));
      level.position.set(i * 7.6 + 3.64, 1.7, 1.9);
      this.indicators.push(level);
      this.group.add(level);
    }
    const title = makeTextSprite('ACTIVE MUD SYSTEM', {
      scale: [5.4, 0.9, 1],
      border: '#40d7e3',
    });
    title.position.set(7.5, 5.0, -2.9);
    this.group.add(title);
  }

  #buildPumps() {
    for (let i = 0; i < 2; i += 1) {
      const pump = new THREE.Group();
      pump.position.set(2 + i * 8.0, 1.1, 7.0);
      const skid = box([6.2, 0.4, 3.1], material('darkSteel'));
      pump.add(skid);
      const powerEnd = box([2.5, 2.1, 2.4], material('blue'));
      powerEnd.position.set(-1.4, 1.2, 0);
      pump.add(powerEnd);
      const fluidEnd = box([2.2, 1.6, 2.6], material('red'));
      fluidEnd.position.set(1.1, 1.05, 0);
      pump.add(fluidEnd);
      for (let j = -1; j <= 1; j += 1) {
        const cap = cylinder(0.28, 0.42, material('galvanized'), 18);
        cap.rotation.x = Math.PI / 2;
        cap.position.set(1.85, 1.35, j * 0.72);
        pump.add(cap);
      }
      this.pumps.push(pump);
      this.group.add(pump);
    }
  }

  #buildManifoldAndHoses() {
    this.manifold = new THREE.Group();
    this.manifold.position.set(15.5, 1.5, 8.0);
    const header = cylinder(0.32, 5.4, material('red'), 20);
    header.rotation.z = Math.PI / 2;
    this.manifold.add(header);
    for (let i = -2; i <= 2; i += 1) {
      const valve = new THREE.Group();
      const stem = cylinder(0.13, 0.75, material('galvanized'), 14);
      stem.position.y = 0.55;
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 8, 20), material('yellow'));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.y = 0.92;
      valve.add(stem, wheel);
      valve.position.x = i * 1.1;
      this.manifold.add(valve);
    }
    addBoltRing(this.manifold, 0.52, 0, 8, 0.04, material('galvanized'));
    this.group.add(this.manifold);

    const standpipePoints = [
      new THREE.Vector3(16, 1.5, 7.5),
      new THREE.Vector3(19, 3.5, 4),
      new THREE.Vector3(22, 9, -2),
      new THREE.Vector3(25.5, 22, -10),
      new THREE.Vector3(26, 34, -10),
    ];
    const curve = new THREE.CatmullRomCurve3(standpipePoints);
    this.standpipe = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 60, 0.19, 10, false),
      material('red'),
    );
    this.group.add(this.standpipe);

    const rotaryHosePoints = [
      new THREE.Vector3(26, 34, -10),
      new THREE.Vector3(28, 30, -8),
      new THREE.Vector3(27, 24, -8),
      new THREE.Vector3(26, 17, -9),
    ];
    this.rotaryHose = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rotaryHosePoints), 42, 0.25, 10, false),
      new THREE.MeshStandardMaterial({ color: 0x151a1d, roughness: 0.9 }),
    );
    this.group.add(this.rotaryHose);
  }

  #buildShakerHouse() {
    const house = box([8.5, 4.2, 6.2], material('white'));
    house.position.set(-1.0, 2.15, -8.3);
    this.group.add(house);
    for (let i = 0; i < 3; i += 1) {
      const shaker = box([2.2, 0.7, 2.7], material('blue'));
      shaker.position.set(-3.1 + i * 2.4, 4.55, -8.3);
      shaker.rotation.z = -0.16;
      this.group.add(shaker);
    }
    const flowline = beamBetween([20, 7.8, -10], [3, 4.6, -8.3], 0.28, material('darkSteel'));
    this.group.add(flowline);
  }

  setCirculating(value) {
    this.targetCirculating = Boolean(value);
  }

  update(dt, time = 0) {
    this.circulating = damp(this.circulating ? 1 : 0, this.targetCirculating ? 1 : 0, 4, dt) > 0.5;
    const strength = this.targetCirculating ? 1 : 0;
    this.pulse = damp(this.pulse, strength, 5, dt);
    for (let i = 0; i < this.pumps.length; i += 1) {
      const pump = this.pumps[i];
      const pulse = 1 + Math.sin(time * 7 + i) * 0.018 * this.pulse;
      pump.scale.set(1, pulse, 1);
    }
    for (let i = 0; i < this.indicators.length; i += 1) {
      const indicator = this.indicators[i];
      indicator.material.emissiveIntensity = 0.45 + this.pulse * (0.65 + Math.sin(time * 3 + i) * 0.25);
    }
  }

  reset() {
    this.targetCirculating = false;
    this.circulating = false;
    this.pulse = 0;
  }
}
````

## `src/objects/PipeRack.js`

````javascript
import * as THREE from 'three';
import { box, beamBetween, material, makeTextSprite } from '../utils/geometry.js';
import { jointId } from '../utils/ids.js';
import { CasingJoint } from './CasingJoint.js';

export class PipeRack {
  constructor({ jointCount = 18 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Pipe rack and casing queue';
    this.joints = [];
    this.queue = [];
    this.originalPoses = new Map();

    this.#buildFrames();

    for (let index = 0; index < jointCount; index += 1) {
      const row = index % 3;
      const column = Math.floor(index / 3);
      const side = column % 2 === 0 ? 1 : -1;
      const lane = Math.floor(column / 2);
      const joint = new CasingJoint({
        id: jointId(index),
        index,
        centralizer: index % 4 === 2,
      });
      const position = new THREE.Vector3(
        36.5 + lane * 0.18,
        1.55 + row * 0.78,
        side * (7.2 + lane * 1.2),
      );
      joint.setPose(position, Math.PI / 2);
      this.group.add(joint.group);
      this.joints.push(joint);
      this.queue.push(joint);
      this.originalPoses.set(joint.id, {
        position: position.clone(),
        rotationZ: Math.PI / 2,
      });
    }

    const sign = makeTextSprite('CASING RACK · 42 FT JOINTS', {
      scale: [5.3, 0.9, 1],
      border: '#f4b820',
    });
    sign.position.set(36, 4.3, -13.5);
    this.group.add(sign);
  }

  #buildFrames() {
    const frameMaterial = material('darkSteel');
    for (const z of [-11.8, -5.8, 5.8, 11.8]) {
      for (const x of [31, 36, 42]) {
        const post = box([0.25, 2.4, 0.25], frameMaterial);
        post.position.set(x, 1.2, z);
        this.group.add(post);
      }
      this.group.add(beamBetween([30.5, 0.75, z], [43.5, 0.75, z], 0.22, frameMaterial));
      this.group.add(beamBetween([30.5, 1.52, z], [43.5, 1.52, z], 0.18, frameMaterial));
      this.group.add(beamBetween([30.5, 2.29, z], [43.5, 2.29, z], 0.16, frameMaterial));
    }

    for (const z of [-13.5, 13.5]) {
      const curb = box([16, 0.28, 0.35], material('yellow'));
      curb.position.set(36.5, 0.16, z);
      this.group.add(curb);
    }
  }

  peek() {
    return this.queue[0] || null;
  }

  dequeue() {
    const joint = this.queue.shift() || null;
    if (joint) joint.connectionStatus = 'SELECTED';
    return joint;
  }

  remaining() {
    return this.queue.length;
  }

  reset() {
    this.queue = [...this.joints];
    for (const joint of this.joints) {
      const pose = this.originalPoses.get(joint.id);
      joint.group.visible = true;
      joint.connectionStatus = 'QUEUED';
      joint.setSuspended(false);
      joint.setPose(pose.position, pose.rotationZ);
      joint.resetRotation();
    }
  }
}
````

## `src/objects/PowerTongs.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addBoltRing } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export class PowerTongs {
  constructor({ y = 10.25 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Hydraulic casing power tongs';
    this.group.position.y = y;
    this.swing = 0;
    this.targetSwing = 0;
    this.clamp = 0;
    this.targetClamp = 0;
    this.torque = 0;
    this.targetTorque = 0;
    this.rotationAmount = 0;

    this.#buildBase();
    this.#buildTongHead();
    this.#updateTransforms();
  }

  #buildBase() {
    const pedestal = cylinder(0.75, 2.8, material('darkSteel'), 24);
    pedestal.position.set(-6.3, -0.6, 3.6);
    this.group.add(pedestal);
    const foot = cylinder(1.25, 0.35, material('orange'), 24);
    foot.position.set(-6.3, -2.0, 3.6);
    this.group.add(foot);

    this.arm = new THREE.Group();
    this.arm.position.set(-6.3, 0.25, 3.6);
    const upper = beamBetween([0, 0, 0], [2.4, 0.4, -0.9], 0.38, material('orange'));
    const lower = beamBetween([2.4, 0.4, -0.9], [4.7, 0, -2.0], 0.34, material('orange'));
    this.arm.add(upper, lower);
    const pivotA = cylinder(0.45, 0.65, material('darkSteel'), 20);
    pivotA.rotation.x = Math.PI / 2;
    this.arm.add(pivotA);
    const pivotB = pivotA.clone();
    pivotB.position.set(2.4, 0.4, -0.9);
    this.arm.add(pivotB);
    this.group.add(this.arm);

    const hoseMaterial = new THREE.MeshStandardMaterial({ color: 0x111619, roughness: 0.92 });
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.3, 0.9, 3.6),
      new THREE.Vector3(-4.5, 1.5, 3.8),
      new THREE.Vector3(-2.6, 0.8, 2.5),
      new THREE.Vector3(-1.2, 0.2, 1.2),
    ]);
    this.hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 24, 0.09, 8, false), hoseMaterial);
    this.group.add(this.hose);
  }

  #buildTongHead() {
    this.head = new THREE.Group();
    const shellMaterial = new THREE.MeshStandardMaterial({
      color: 0xdf5c22,
      metalness: 0.42,
      roughness: 0.42,
      emissive: 0x000000,
    });
    this.shellMaterial = shellMaterial;
    const shell = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.42, 12, 40, Math.PI * 1.78), shellMaterial);
    shell.rotation.x = Math.PI / 2;
    shell.rotation.z = Math.PI * 0.11;
    shell.castShadow = true;
    shell.receiveShadow = true;
    this.head.add(shell);

    const gearbox = box([1.6, 1.15, 1.1], material('darkSteel'));
    gearbox.position.set(-1.55, 0, 0.25);
    this.head.add(gearbox);

    const motor = cylinder(0.48, 1.6, material('blue'), 20);
    motor.rotation.z = Math.PI / 2;
    motor.position.set(-2.5, 0.2, 0.25);
    this.head.add(motor);

    this.rotor = new THREE.Group();
    const rotorRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.14, 10, 32), material('galvanized'));
    rotorRing.rotation.x = Math.PI / 2;
    this.rotor.add(rotorRing);
    this.jaws = [];
    for (let i = 0; i < 3; i += 1) {
      const angle = (i / 3) * Math.PI * 2;
      const jaw = box([0.26, 0.52, 0.38], material('darkSteel'));
      jaw.userData.angle = angle;
      this.jaws.push(jaw);
      this.rotor.add(jaw);
    }
    this.head.add(this.rotor);
    addBoltRing(this.head, 1.1, 0, 10, 0.055, material('galvanized'));
    this.group.add(this.head);
  }

  setSwing(value, immediate = false) {
    this.targetSwing = value ? 1 : 0;
    if (immediate) this.swing = this.targetSwing;
    this.#updateTransforms();
  }

  setClamp(value, immediate = false) {
    this.targetClamp = value ? 1 : 0;
    if (immediate) this.clamp = this.targetClamp;
    this.#updateTransforms();
  }

  setTorque(value, immediate = true) {
    this.targetTorque = Math.max(0, value);
    if (immediate) this.torque = this.targetTorque;
  }

  addRotation(amount, torqueStep = 850) {
    this.rotationAmount += amount;
    this.targetTorque = Math.min(18000, this.targetTorque + torqueStep);
  }

  #updateTransforms() {
    const retracted = new THREE.Vector3(-1.65, 0.2, 1.35);
    const engaged = new THREE.Vector3(0, 0, 0);
    this.head.position.lerpVectors(retracted, engaged, this.swing);
    this.head.rotation.y = THREE.MathUtils.lerp(-0.5, 0, this.swing);
    this.arm.rotation.y = THREE.MathUtils.lerp(-0.38, 0.05, this.swing);
    for (const jaw of this.jaws) {
      const radius = THREE.MathUtils.lerp(0.68, 0.45, this.clamp);
      const angle = jaw.userData.angle;
      jaw.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      jaw.rotation.y = -angle;
    }
    const heat = Math.min(1, this.torque / 18000);
    this.shellMaterial.emissive.setRGB(0.32 * heat, 0.06 * heat, 0.01 * heat);
    this.shellMaterial.emissiveIntensity = heat * 1.6;
  }

  update(dt, active = false) {
    this.swing = damp(this.swing, this.targetSwing, 4.8, dt);
    this.clamp = damp(this.clamp, this.targetClamp, 8.5, dt);
    this.torque = damp(this.torque, this.targetTorque, 4.0, dt);
    if (active && this.clamp > 0.8) this.rotationAmount += dt * (2.0 + this.torque / 10000);
    this.rotor.rotation.y = this.rotationAmount;
    this.#updateTransforms();
  }

  reset() {
    this.swing = 0;
    this.targetSwing = 0;
    this.clamp = 0;
    this.targetClamp = 0;
    this.torque = 0;
    this.targetTorque = 0;
    this.rotationAmount = 0;
    this.#updateTransforms();
  }
}
````

## `src/objects/RigFloor.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addRail, addBoltRing, makeTextSprite } from '../utils/geometry.js';

export class RigFloor {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Rig floor and substructure';
    this.floorY = 8.4;
    this.stringPresent = false;
    this.#buildSubstructure();
    this.#buildFloor();
    this.#buildStairs();
    this.#buildWellCenter();
  }

  #buildSubstructure() {
    const steel = material('darkSteel');
    for (const x of [-9, -4.5, 0, 4.5, 9]) {
      for (const z of [-7, 0, 7]) {
        const post = box([0.48, 8.2, 0.48], steel);
        post.position.set(x, 4.1, z);
        this.group.add(post);
      }
    }
    for (const z of [-7, 0, 7]) {
      this.group.add(beamBetween([-10, 0.5, z], [10, 8.2, z], 0.26, steel));
      this.group.add(beamBetween([10, 0.5, z], [-10, 8.2, z], 0.26, steel));
    }
    for (const x of [-9, 0, 9]) {
      this.group.add(beamBetween([x, 0.5, -7], [x, 8.2, 7], 0.24, steel));
      this.group.add(beamBetween([x, 0.5, 7], [x, 8.2, -7], 0.24, steel));
    }
  }

  #buildFloor() {
    const deck = box([21.5, 0.65, 17.5], material('steel'));
    deck.position.set(0, this.floorY, 0);
    this.group.add(deck);

    const grateMaterial = new THREE.MeshStandardMaterial({
      color: 0x7d898f,
      metalness: 0.8,
      roughness: 0.42,
    });
    for (let x = -10; x <= 10; x += 0.75) {
      const bar = box([0.07, 0.08, 16.8], grateMaterial);
      bar.position.set(x, this.floorY + 0.38, 0);
      this.group.add(bar);
    }
    for (let z = -8; z <= 8; z += 0.75) {
      const bar = box([20.5, 0.08, 0.07], grateMaterial);
      bar.position.set(0, this.floorY + 0.39, z);
      this.group.add(bar);
    }

    addRail(this.group, [-10.3, 8.75, -8.2], [10.3, 8.75, -8.2], 1.25, material('yellow'));
    addRail(this.group, [-10.3, 8.75, 8.2], [10.3, 8.75, 8.2], 1.25, material('yellow'));
    addRail(this.group, [-10.3, 8.75, -8.2], [-10.3, 8.75, 8.2], 1.25, material('yellow'));
    addRail(this.group, [10.3, 8.75, -8.2], [10.3, 8.75, -3.0], 1.25, material('yellow'));
    addRail(this.group, [10.3, 8.75, 3.0], [10.3, 8.75, 8.2], 1.25, material('yellow'));

    const gate = new THREE.Group();
    const gateBar = box([0.12, 1.15, 5.1], material('orange'));
    gateBar.position.set(10.38, 9.45, 0);
    gate.add(gateBar);
    this.group.add(gate);

    for (const [x, z] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) {
      const toolbox = box([2.1, 0.9, 0.9], material('red'));
      toolbox.position.set(x, 9.15, z);
      this.group.add(toolbox);
      for (let i = -2; i <= 2; i += 1) {
        const drawer = box([0.28, 0.05, 0.95], material('darkSteel'));
        drawer.position.set(x + i * 0.34, 9.25, z + 0.47);
        this.group.add(drawer);
      }
    }
  }

  #buildStairs() {
    const stairs = new THREE.Group();
    for (let i = 0; i < 13; i += 1) {
      const step = box([3.1, 0.2, 0.72], material('steel'));
      step.position.set(12.1 + i * 0.5, 0.55 + i * 0.62, -4.8);
      stairs.add(step);
    }
    addRail(stairs, [11.1, 0.7, -6.4], [18.6, 8.1, -6.4], 1.0, material('yellow'));
    addRail(stairs, [11.1, 0.7, -3.2], [18.6, 8.1, -3.2], 1.0, material('yellow'));
    this.group.add(stairs);

    const landing = box([4.2, 0.35, 4.3], material('darkSteel'));
    landing.position.set(18.8, 8.25, -4.8);
    this.group.add(landing);
  }

  #buildWellCenter() {
    this.rotary = new THREE.Group();
    const rotaryBase = cylinder(2.05, 0.58, material('darkSteel'), 40);
    rotaryBase.position.y = this.floorY + 0.58;
    this.rotary.add(rotaryBase);
    const rotaryRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.34, 12, 40),
      material('orange'),
    );
    rotaryRing.rotation.x = Math.PI / 2;
    rotaryRing.position.y = this.floorY + 0.9;
    this.rotary.add(rotaryRing);
    addBoltRing(this.rotary, 1.72, this.floorY + 0.91, 16, 0.07, material('galvanized'));

    const opening = cylinder(0.75, 1.0, new THREE.MeshStandardMaterial({ color: 0x05090b, roughness: 1 }), 32);
    opening.position.y = this.floorY + 0.45;
    this.rotary.add(opening);

    this.stringStub = cylinder(0.34, 2.2, new THREE.MeshStandardMaterial({
      color: 0x89979d,
      metalness: 0.88,
      roughness: 0.25,
    }), 24);
    this.stringStub.position.y = this.floorY + 1.7;
    this.stringStub.visible = false;
    this.rotary.add(this.stringStub);

    const wellLabel = makeTextSprite('WELL CENTER', {
      scale: [2.7, 0.58, 1],
      border: '#f5b820',
    });
    wellLabel.position.set(0, this.floorY + 1.0, 2.8);
    this.rotary.add(wellLabel);
    this.group.add(this.rotary);
  }

  setStringPresent(value) {
    this.stringPresent = value;
    this.stringStub.visible = value;
  }

  reset() {
    this.setStringPresent(false);
  }
}
````

## `src/objects/RigMast.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addRail, makeTextSprite } from '../utils/geometry.js';

export class RigMast {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Rig mast and stabbing board';
    this.baseY = 8.6;
    this.topY = 58.5;
    this.#buildMast();
    this.#buildStabbingBoard();
  }

  #legPoint(y, xSign, zSign) {
    const t = (y - this.baseY) / (this.topY - this.baseY);
    const x = THREE.MathUtils.lerp(6.2, 3.05, t) * xSign;
    const z = THREE.MathUtils.lerp(5.0, 2.55, t) * zSign;
    return new THREE.Vector3(x, y, z);
  }

  #buildMast() {
    const mastMaterial = new THREE.MeshStandardMaterial({
      color: 0xc7d0d3,
      metalness: 0.72,
      roughness: 0.34,
    });
    const braceMaterial = material('darkSteel');
    const levels = [];
    for (let y = this.baseY; y <= this.topY + 0.1; y += 5) levels.push(Math.min(y, this.topY));

    for (const xSign of [-1, 1]) {
      for (const zSign of [-1, 1]) {
        const bottom = this.#legPoint(this.baseY, xSign, zSign);
        const top = this.#legPoint(this.topY, xSign, zSign);
        this.group.add(beamBetween(bottom, top, 0.46, mastMaterial));
      }
    }

    for (let level = 0; level < levels.length; level += 1) {
      const y = levels[level];
      const corners = {
        a: this.#legPoint(y, -1, -1),
        b: this.#legPoint(y, 1, -1),
        c: this.#legPoint(y, 1, 1),
        d: this.#legPoint(y, -1, 1),
      };
      this.group.add(beamBetween(corners.a, corners.b, 0.2, mastMaterial));
      this.group.add(beamBetween(corners.b, corners.c, 0.2, mastMaterial));
      this.group.add(beamBetween(corners.c, corners.d, 0.2, mastMaterial));
      this.group.add(beamBetween(corners.d, corners.a, 0.2, mastMaterial));

      if (level < levels.length - 1) {
        const nextY = levels[level + 1];
        const next = {
          a: this.#legPoint(nextY, -1, -1),
          b: this.#legPoint(nextY, 1, -1),
          c: this.#legPoint(nextY, 1, 1),
          d: this.#legPoint(nextY, -1, 1),
        };
        const flip = level % 2 === 0;
        this.group.add(beamBetween(corners.a, flip ? next.b : next.d, 0.14, braceMaterial));
        this.group.add(beamBetween(corners.b, flip ? next.a : next.c, 0.14, braceMaterial));
        this.group.add(beamBetween(corners.c, flip ? next.d : next.b, 0.14, braceMaterial));
        this.group.add(beamBetween(corners.d, flip ? next.c : next.a, 0.14, braceMaterial));
      }
    }

    const crownDeck = box([7.3, 0.55, 6.2], material('darkSteel'));
    crownDeck.position.set(0, this.topY + 0.5, 0);
    this.group.add(crownDeck);

    for (let i = -3; i <= 3; i += 1) {
      const sheave = cylinder(0.68, 0.34, material('galvanized'), 24);
      sheave.rotation.z = Math.PI / 2;
      sheave.position.set(i * 0.82, this.topY + 1.12, 0);
      this.group.add(sheave);
    }

    addRail(this.group, [-3.5, this.topY + 0.75, -3], [3.5, this.topY + 0.75, -3], 1.05, material('yellow'));
    addRail(this.group, [-3.5, this.topY + 0.75, 3], [3.5, this.topY + 0.75, 3], 1.05, material('yellow'));

    const rearLadder = new THREE.Group();
    for (let y = 10; y < 55; y += 1.1) {
      rearLadder.add(beamBetween([-3.6, y, -3.7], [-2.7, y, -3.7], 0.07, material('yellow')));
    }
    rearLadder.add(beamBetween([-3.6, 9.5, -3.7], [-3.6, 56, -3.7], 0.09, material('yellow')));
    rearLadder.add(beamBetween([-2.7, 9.5, -3.7], [-2.7, 56, -3.7], 0.09, material('yellow')));
    this.group.add(rearLadder);

    const mastSign = makeTextSprite('RIG 27 · CASING OPERATIONS', {
      scale: [6.3, 1.05, 1],
      border: '#40d7e3',
    });
    mastSign.position.set(0, 39, -3.3);
    this.group.add(mastSign);
  }

  #buildStabbingBoard() {
    this.stabbingBoard = new THREE.Group();
    const board = box([7.8, 0.38, 3.7], material('darkSteel'));
    board.position.set(0, 27.3, -0.4);
    this.stabbingBoard.add(board);
    addRail(this.stabbingBoard, [-3.7, 27.5, -2], [3.7, 27.5, -2], 1.15, material('yellow'));
    addRail(this.stabbingBoard, [-3.7, 27.5, 1.3], [3.7, 27.5, 1.3], 1.15, material('yellow'));
    addRail(this.stabbingBoard, [-3.7, 27.5, -2], [-3.7, 27.5, 1.3], 1.15, material('yellow'));
    addRail(this.stabbingBoard, [3.7, 27.5, -2], [3.7, 27.5, 1.3], 1.15, material('yellow'));

    const winch = cylinder(0.5, 1.2, material('orange'), 20);
    winch.rotation.z = Math.PI / 2;
    winch.position.set(-2.5, 28.0, -0.3);
    this.stabbingBoard.add(winch);

    const panel = box([1.7, 1.15, 0.25], material('blue'));
    panel.position.set(2.55, 28.15, -1.45);
    this.stabbingBoard.add(panel);
    for (let i = 0; i < 6; i += 1) {
      const lamp = cylinder(0.07, 0.08, i % 2 ? material('yellow') : material('white'), 10);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(2.05 + (i % 3) * 0.45, 28.3 + Math.floor(i / 3) * 0.35, -1.6);
      this.stabbingBoard.add(lamp);
    }
    this.group.add(this.stabbingBoard);
  }
}
````

## `src/objects/RigProps.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, beamBetween, material, addBoltRing, makeTextSprite } from '../utils/geometry.js';

export class RigProps {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'Rig site props and support equipment';
    this.#buildDoghouse();
    this.#buildBOP();
    this.#buildGenerators();
    this.#buildContainersAndBaskets();
    this.#buildVehicles();
    this.#buildPadDetails();
    this.#buildWindsockAndGasArea();
  }

  #buildDoghouse() {
    this.doghouse = new THREE.Group();
    this.doghouse.name = 'Driller cabin';
    const cabinFloor = box([5.4, 0.24, 4.4], material('white'));
    cabinFloor.position.set(-7.4, 8.9, -5.2);
    const cabinBack = box([5.4, 3.4, 0.2], material('white'));
    cabinBack.position.set(-7.4, 10.6, -7.3);
    const cabinLeft = box([0.2, 3.4, 4.4], material('white'));
    cabinLeft.position.set(-10.0, 10.6, -5.2);
    const cabinRight = cabinLeft.clone();
    cabinRight.position.x = -4.8;
    const frontSill = box([5.4, 0.7, 0.18], material('white'));
    frontSill.position.set(-7.4, 9.25, -3.02);
    const frontHeader = box([5.4, 0.52, 0.18], material('white'));
    frontHeader.position.set(-7.4, 12.1, -3.02);
    this.doghouse.add(cabinFloor, cabinBack, cabinLeft, cabinRight, frontSill, frontHeader);
    const frontWindowMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x94cbd4,
      transparent: true,
      opacity: 0.38,
      metalness: 0.05,
      roughness: 0.1,
      transmission: 0.35,
    });
    for (let i = 0; i < 3; i += 1) {
      const windowPanel = box([1.35, 1.45, 0.08], frontWindowMaterial, { cast: false, receive: false });
      windowPanel.position.set(-8.85 + i * 1.5, 11.1, -2.97);
      this.doghouse.add(windowPanel);
    }
    const roof = box([5.9, 0.25, 4.9], material('darkSteel'));
    roof.position.set(-7.4, 12.43, -5.2);
    this.doghouse.add(roof);

    this.console = new THREE.Group();
    const consoleBody = box([3.7, 1.2, 0.85], material('darkSteel'));
    consoleBody.position.set(-7.4, 9.65, -3.35);
    this.console.add(consoleBody);
    for (let i = 0; i < 3; i += 1) {
      const screen = box([1.0, 0.68, 0.06], new THREE.MeshStandardMaterial({
        color: 0x07131a,
        emissive: i === 1 ? 0x1b7987 : 0x164658,
        emissiveIntensity: 1.3,
      }));
      screen.position.set(-8.55 + i * 1.15, 10.4, -2.9);
      screen.rotation.x = -0.15;
      this.console.add(screen);
      for (let j = 0; j < 4; j += 1) {
        const line = box([0.66 - j * 0.08, 0.035, 0.025], new THREE.MeshBasicMaterial({ color: j % 2 ? 0x40d7e3 : 0xf5b820 }));
        line.position.set(screen.position.x, 10.25 + j * 0.1, -2.855);
        this.console.add(line);
      }
    }
    const chair = box([0.8, 0.95, 0.8], material('blue'));
    chair.position.set(-7.8, 9.25, -5.3);
    this.console.add(chair);
    this.doghouse.add(this.console);
    this.group.add(this.doghouse);
  }

  #buildBOP() {
    this.bop = new THREE.Group();
    this.bop.name = 'BOP and wellhead';
    this.bop.position.set(0, 0.6, 0);
    const cellar = cylinder(2.25, 0.35, material('darkSteel'), 36);
    cellar.position.y = -0.35;
    this.bop.add(cellar);
    const wellhead = cylinder(0.72, 1.1, material('galvanized'), 28);
    wellhead.position.y = 0.35;
    this.bop.add(wellhead);
    addBoltRing(this.bop, 0.92, 0.7, 12, 0.07, material('darkSteel'));

    for (let i = 0; i < 3; i += 1) {
      const body = cylinder(1.18 - i * 0.08, 0.95, i === 1 ? material('red') : material('darkSteel'), 30);
      body.position.y = 1.25 + i * 1.02;
      this.bop.add(body);
      const flange = cylinder(1.4, 0.22, material('galvanized'), 30);
      flange.position.y = 0.78 + i * 1.02;
      this.bop.add(flange);
      addBoltRing(this.bop, 1.13, 0.82 + i * 1.02, 14, 0.065, material('darkSteel'));
    }
    for (const side of [-1, 1]) {
      const ram = cylinder(0.5, 2.1, material('red'), 20);
      ram.rotation.z = Math.PI / 2;
      ram.position.set(side * 1.65, 2.28, 0);
      this.bop.add(ram);
      const valveWheel = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.08, 8, 22), material('yellow'));
      valveWheel.rotation.y = Math.PI / 2;
      valveWheel.position.set(side * 2.7, 2.28, 0);
      this.bop.add(valveWheel);
    }
    this.statusLamp = cylinder(0.16, 0.25, new THREE.MeshStandardMaterial({
      color: 0x4ad685,
      emissive: 0x1c7a4a,
      emissiveIntensity: 1.5,
    }), 14);
    this.statusLamp.position.set(1.2, 3.75, 0);
    this.bop.add(this.statusLamp);
    this.group.add(this.bop);
  }

  setBopAlert(alert) {
    const materialRef = this.statusLamp.material;
    if (alert) {
      materialRef.color.setHex(0xff3545);
      materialRef.emissive.setHex(0x9c0f18);
      materialRef.emissiveIntensity = 2.4;
    } else {
      materialRef.color.setHex(0x4ad685);
      materialRef.emissive.setHex(0x1c7a4a);
      materialRef.emissiveIntensity = 1.5;
    }
  }

  #buildGenerators() {
    for (let i = 0; i < 3; i += 1) {
      const generator = new THREE.Group();
      generator.position.set(-35 + i * 7.5, 0.1, -3.0);
      const skid = box([6.4, 0.38, 3.4], material('darkSteel'));
      skid.position.y = 0.2;
      generator.add(skid);
      const housing = box([5.5, 2.5, 2.8], i === 2 ? material('blue') : material('white'));
      housing.position.y = 1.65;
      generator.add(housing);
      for (let j = 0; j < 5; j += 1) {
        const vent = box([0.07, 1.45, 1.8], material('darkSteel'));
        vent.position.set(-2.1 + j * 0.32, 1.8, 1.43);
        generator.add(vent);
      }
      const exhaust = cylinder(0.16, 2.8, material('darkSteel'), 14);
      exhaust.position.set(2.05, 3.65, 0);
      generator.add(exhaust);
      const cap = cylinder(0.25, 0.08, material('darkSteel'), 14);
      cap.position.set(2.05, 5.05, 0);
      generator.add(cap);
      this.group.add(generator);
    }
  }

  #buildContainersAndBaskets() {
    for (let i = 0; i < 3; i += 1) {
      const container = box([8.5, 3.1, 3.4], i === 0 ? material('orange') : material('blue'));
      container.position.set(-35 + i * 9.2, 1.6, 25);
      this.group.add(container);
      for (let ridge = -3; ridge <= 3; ridge += 1) {
        const rib = box([0.12, 2.8, 3.48], material('darkSteel'));
        rib.position.set(container.position.x + ridge * 1.0, 1.6, 25);
        this.group.add(rib);
      }
    }

    for (let basketIndex = 0; basketIndex < 4; basketIndex += 1) {
      const basket = new THREE.Group();
      basket.position.set(-10 + basketIndex * 4.2, 0.2, 27.5);
      for (const x of [-1.6, 1.6]) {
        for (const z of [-1.1, 1.1]) {
          basket.add(beamBetween([x, 0, z], [x, 1.4, z], 0.12, material('yellow')));
        }
      }
      basket.add(beamBetween([-1.6, 0, -1.1], [1.6, 0, -1.1], 0.12, material('yellow')));
      basket.add(beamBetween([-1.6, 0, 1.1], [1.6, 0, 1.1], 0.12, material('yellow')));
      basket.add(beamBetween([-1.6, 1.4, -1.1], [1.6, 1.4, -1.1], 0.12, material('yellow')));
      basket.add(beamBetween([-1.6, 1.4, 1.1], [1.6, 1.4, 1.1], 0.12, material('yellow')));
      for (let tool = 0; tool < 5; tool += 1) {
        const pipe = cylinder(0.12, 2.7, material('galvanized'), 12);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0, 0.65 + (tool % 2) * 0.3, -0.7 + tool * 0.34);
        basket.add(pipe);
      }
      this.group.add(basket);
    }

    const fuelTank = cylinder(2.25, 9.5, material('white'), 30);
    fuelTank.rotation.z = Math.PI / 2;
    fuelTank.position.set(29, 2.6, 25);
    this.group.add(fuelTank);
    for (const x of [25.1, 32.9]) {
      const saddle = box([0.75, 1.6, 4.2], material('darkSteel'));
      saddle.position.set(x, 0.8, 25);
      this.group.add(saddle);
    }
    const fuelSign = makeTextSprite('DIESEL · NO SMOKING', { scale: [4.2, 0.75, 1], border: '#e86e25' });
    fuelSign.position.set(29, 4.9, 22.6);
    this.group.add(fuelSign);
  }

  #buildVehicles() {
    this.truck = this.#makeTruck();
    this.truck.position.set(34, 0.2, -24);
    this.truck.rotation.y = -0.18;
    this.group.add(this.truck);

    this.forklift = this.#makeForklift();
    this.forklift.position.set(34, 0.2, 4.2);
    this.forklift.rotation.y = -Math.PI / 2;
    this.group.add(this.forklift);
  }

  #makeTruck() {
    const group = new THREE.Group();
    const chassis = box([7.4, 0.55, 2.6], material('darkSteel'));
    chassis.position.y = 1.05;
    group.add(chassis);
    const cab = box([2.6, 2.15, 2.5], material('white'));
    cab.position.set(2.0, 2.0, 0);
    group.add(cab);
    const bed = box([3.9, 0.55, 2.5], material('blue'));
    bed.position.set(-1.3, 1.55, 0);
    group.add(bed);
    const windshield = box([0.06, 0.9, 1.9], new THREE.MeshStandardMaterial({ color: 0x6b9eaa, metalness: 0.1, roughness: 0.2 }));
    windshield.position.set(3.32, 2.38, 0);
    group.add(windshield);
    for (const x of [-2.35, 2.35]) {
      for (const z of [-1.25, 1.25]) {
        const tire = cylinder(0.62, 0.42, material('rubber'), 20);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(x, 0.65, z);
        group.add(tire);
        const hub = cylinder(0.24, 0.46, material('galvanized'), 16);
        hub.rotation.x = Math.PI / 2;
        hub.position.copy(tire.position);
        group.add(hub);
      }
    }
    return group;
  }

  #makeForklift() {
    const group = new THREE.Group();
    const body = box([3.2, 1.5, 2.2], material('orange'));
    body.position.y = 1.35;
    group.add(body);
    const cabFrame = new THREE.Group();
    cabFrame.add(beamBetween([-1.0, 1.8, -0.9], [-1.0, 3.6, -0.9], 0.12, material('darkSteel')));
    cabFrame.add(beamBetween([-1.0, 1.8, 0.9], [-1.0, 3.6, 0.9], 0.12, material('darkSteel')));
    cabFrame.add(beamBetween([0.6, 1.8, -0.9], [0.6, 3.6, -0.9], 0.12, material('darkSteel')));
    cabFrame.add(beamBetween([0.6, 1.8, 0.9], [0.6, 3.6, 0.9], 0.12, material('darkSteel')));
    const roof = box([2.0, 0.18, 2.2], material('darkSteel'));
    roof.position.set(-0.2, 3.65, 0);
    cabFrame.add(roof);
    group.add(cabFrame);
    for (const x of [-1.0, 1.1]) {
      for (const z of [-1.05, 1.05]) {
        const wheel = cylinder(0.64, 0.38, material('rubber'), 18);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(x, 0.65, z);
        group.add(wheel);
      }
    }
    const mastLeft = beamBetween([1.55, 0.6, -0.7], [1.55, 4.5, -0.7], 0.18, material('darkSteel'));
    const mastRight = beamBetween([1.55, 0.6, 0.7], [1.55, 4.5, 0.7], 0.18, material('darkSteel'));
    group.add(mastLeft, mastRight);
    const forkA = box([3.3, 0.13, 0.14], material('darkSteel'));
    forkA.position.set(3.05, 0.48, -0.55);
    const forkB = forkA.clone();
    forkB.position.z = 0.55;
    group.add(forkA, forkB);
    return group;
  }

  #buildPadDetails() {
    const coneMaterial = material('orange');
    for (let i = 0; i < 18; i += 1) {
      const angle = (i / 18) * Math.PI * 2;
      const radius = i % 2 ? 16 : 22;
      const cone = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.1, 16), coneMaterial);
      body.position.y = 0.58;
      const base = box([0.9, 0.08, 0.9], material('rubber'));
      cone.add(body, base);
      cone.position.set(Math.cos(angle) * radius, 0.06, Math.sin(angle) * radius);
      this.group.add(cone);
    }

    const fenceMaterial = material('galvanized');
    const perimeter = [
      [-46, -34, 46, -34],
      [46, -34, 46, 34],
      [46, 34, -46, 34],
      [-46, 34, -46, -34],
    ];
    for (const [x1, z1, x2, z2] of perimeter) {
      const length = Math.hypot(x2 - x1, z2 - z1);
      const segments = Math.ceil(length / 5);
      for (let i = 0; i <= segments; i += 1) {
        const t = i / segments;
        const x = THREE.MathUtils.lerp(x1, x2, t);
        const z = THREE.MathUtils.lerp(z1, z2, t);
        this.group.add(beamBetween([x, 0, z], [x, 2.2, z], 0.08, fenceMaterial));
      }
      this.group.add(beamBetween([x1, 1.0, z1], [x2, 1.0, z2], 0.055, fenceMaterial));
      this.group.add(beamBetween([x1, 2.0, z1], [x2, 2.0, z2], 0.055, fenceMaterial));
    }

    const musterPad = cylinder(4.2, 0.08, new THREE.MeshStandardMaterial({
      color: 0x174f69,
      transparent: true,
      opacity: 0.55,
      roughness: 0.8,
    }), 40);
    musterPad.position.set(-20, 0.06, -23);
    this.group.add(musterPad);
    const musterSign = makeTextSprite('EMERGENCY MUSTER', { scale: [4.8, 0.82, 1], border: '#40d7e3' });
    musterSign.position.set(-20, 2.5, -23);
    this.group.add(musterSign);

    for (let i = 0; i < 8; i += 1) {
      const track = box([0.18, 0.015, 16], new THREE.MeshStandardMaterial({ color: 0x4a382c, roughness: 1 }), { cast: false, receive: true });
      track.position.set(26 + i * 0.55, 0.035, -25);
      track.rotation.y = -0.22;
      this.group.add(track);
    }
  }

  #buildWindsockAndGasArea() {
    this.windsock = new THREE.Group();
    this.windsock.position.set(39, 0, 28);
    const pole = cylinder(0.12, 8.5, material('galvanized'), 14);
    pole.position.y = 4.25;
    this.windsock.add(pole);
    const pivot = new THREE.Group();
    pivot.position.y = 8.1;
    const sock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.62, 3.2, 18, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xe86e25, side: THREE.DoubleSide, roughness: 0.72 }),
    );
    sock.rotation.z = Math.PI / 2;
    sock.position.x = 1.5;
    pivot.add(sock);
    this.windsock.add(pivot);
    this.windsockPivot = pivot;
    this.group.add(this.windsock);

    const gasBuster = cylinder(1.55, 7.5, material('darkSteel'), 24);
    gasBuster.position.set(-39, 3.8, 20);
    this.group.add(gasBuster);
    const flare = cylinder(0.22, 18, material('darkSteel'), 16);
    flare.position.set(-40, 9, 28);
    this.group.add(flare);
    for (const y of [5, 10, 15]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.07, 8, 20), material('yellow'));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(-40, y, 28);
      this.group.add(ring);
    }
    this.flareGlow = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 2.2, 18),
      new THREE.MeshBasicMaterial({ color: 0xff9a32, transparent: true, opacity: 0.76 }),
    );
    this.flareGlow.position.set(-40, 18.9, 28);
    this.group.add(this.flareGlow);

    const exclusionSign = makeTextSprite('GAS HANDLING · RESTRICTED', { scale: [5.1, 0.8, 1], border: '#e86e25' });
    exclusionSign.position.set(-37, 3.2, 25);
    this.group.add(exclusionSign);
  }

  update(dt, time, windSpeed = 8, windDirection = 0.25) {
    this.windsockPivot.rotation.y = -windDirection;
    this.windsockPivot.rotation.z = -0.08 - Math.min(0.5, windSpeed / 75) + Math.sin(time * 3.2) * 0.03;
    this.flareGlow.scale.set(
      1 + Math.sin(time * 9) * 0.13,
      1 + Math.sin(time * 7.3) * 0.18,
      1 + Math.cos(time * 8.2) * 0.13,
    );
    this.flareGlow.material.opacity = 0.58 + Math.sin(time * 11) * 0.14;
  }
}
````

## `src/objects/Slips.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, material } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export class Slips {
  constructor({ y = 9.42 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Casing slips';
    this.group.position.y = y;
    this.closed = 1;
    this.targetClosed = 1;
    this.wedges = [];

    const bowl = new THREE.Mesh(
      new THREE.TorusGeometry(1.02, 0.2, 10, 32),
      material('darkSteel'),
    );
    bowl.rotation.x = Math.PI / 2;
    this.group.add(bowl);

    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      const wedge = new THREE.Group();
      const body = box([0.42, 0.72, 0.42], material('orange'));
      body.rotation.z = -0.12;
      wedge.add(body);
      for (let toothIndex = 0; toothIndex < 4; toothIndex += 1) {
        const tooth = box([0.08, 0.1, 0.46], material('darkSteel'));
        tooth.position.set(-0.22, -0.22 + toothIndex * 0.15, 0);
        wedge.add(tooth);
      }
      wedge.rotation.y = -angle;
      wedge.userData.angle = angle;
      this.wedges.push(wedge);
      this.group.add(wedge);
    }
    this.#updateWedges();
  }

  setClosed(value, immediate = true) {
    this.targetClosed = value ? 1 : 0;
    if (immediate) this.closed = this.targetClosed;
    this.#updateWedges();
  }

  #updateWedges() {
    for (const wedge of this.wedges) {
      const radius = THREE.MathUtils.lerp(1.26, 0.72, this.closed);
      const angle = wedge.userData.angle;
      wedge.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      wedge.rotation.x = (1 - this.closed) * 0.22;
    }
  }

  update(dt) {
    this.closed = damp(this.closed, this.targetClosed, 9, dt);
    this.#updateWedges();
  }

  reset() {
    this.setClosed(true);
  }
}
````

## `src/objects/WellboreCutaway.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, material, makeTextSprite } from '../utils/geometry.js';
import { clamp } from '../utils/math.js';

export class WellboreCutaway {
  constructor({ targetDepth = 840 } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'Wellbore digital cutaway';
    this.group.position.set(-29, 0, -20);
    this.targetDepth = targetDepth;
    this.depth = 0;
    this.visualHeight = 20;
    this.#build();
    this.setDepth(0);
  }

  #build() {
    const frame = box([11.4, 0.45, 7.5], material('darkSteel'));
    frame.position.set(0, 0.25, 0);
    this.group.add(frame);

    const layerData = [
      [0x9b7452, 4.2, 'SURFACE'],
      [0x7f654f, 4.4, 'SHALE'],
      [0xb08d5d, 4.0, 'SAND'],
      [0x665c55, 4.1, 'LIMESTONE'],
      [0x4d4643, 3.8, 'TARGET'],
    ];
    // Build the formations as an open corner rather than solid slabs. The
    // camera looks into the missing front/left faces, so the active casing
    // remains readable instead of disappearing inside translucent boxes.
    let y = 0.55;
    this.layers = [];
    for (const [color, height, label] of layerData) {
      const layerMaterial = new THREE.MeshStandardMaterial({
        color,
        transparent: true,
        opacity: 0.58,
        roughness: 0.95,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const layer = new THREE.Group();
      const backWall = box([10.5, height, 0.86], layerMaterial, { cast: false, receive: true });
      backWall.position.set(0, height / 2, 2.9);
      const sideWall = box([0.86, height, 5.8], layerMaterial, { cast: false, receive: true });
      sideWall.position.set(4.82, height / 2, 0.2);
      layer.add(backWall, sideWall);
      layer.position.y = y;
      this.group.add(layer);

      const seamBack = box([10.7, 0.09, 0.98], material('darkSteel'), { cast: false, receive: false });
      seamBack.position.set(0, y, 2.9);
      const seamSide = box([0.98, 0.09, 5.95], material('darkSteel'), { cast: false, receive: false });
      seamSide.position.set(4.82, y, 0.2);
      this.group.add(seamBack, seamSide);

      const tag = makeTextSprite(label, {
        scale: [2.35, 0.52, 1],
        border: '#aeb8bd',
        background: 'rgba(8,12,14,0.86)',
      });
      tag.position.set(-4.05, y + height / 2, -3.15);
      this.group.add(tag);
      this.layers.push(layer);
      y += height;
    }

    const outerWellMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x7b929d,
      transparent: true,
      opacity: 0.16,
      roughness: 0.22,
      metalness: 0.18,
      transmission: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const outerWell = cylinder(1.55, this.visualHeight, outerWellMaterial, 40, { cast: false, receive: false });
    outerWell.position.y = this.visualHeight / 2 + 0.55;
    outerWell.renderOrder = 2;
    this.group.add(outerWell);

    const wellbore = cylinder(0.82, this.visualHeight + 0.2, new THREE.MeshStandardMaterial({
      color: 0x071014,
      transparent: true,
      opacity: 0.3,
      metalness: 0.08,
      roughness: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    }), 32, { cast: false, receive: false });
    wellbore.position.y = this.visualHeight / 2 + 0.55;
    wellbore.renderOrder = 3;
    this.group.add(wellbore);

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0x40d7e3,
      emissive: 0x123d43,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    for (let index = 0; index <= 4; index += 1) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.035, 8, 40), ringMaterial);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.55 + (index / 4) * this.visualHeight;
      ring.renderOrder = 4;
      this.group.add(ring);
    }

    this.casing = cylinder(0.39, 1, new THREE.MeshStandardMaterial({
      color: 0xd8e8ec,
      metalness: 0.72,
      roughness: 0.25,
      emissive: 0x17677a,
      emissiveIntensity: 1.25,
      transparent: true,
      opacity: 1,
    }), 24);
    this.casing.renderOrder = 8;
    this.group.add(this.casing);

    this.shoe = new THREE.Group();
    const shoeBody = cylinder(0.48, 0.6, material('orange'), 24);
    const shoeTip = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.62, 24), material('orange'));
    shoeTip.position.y = -0.58;
    this.shoe.add(shoeBody, shoeTip);
    this.shoe.traverse((child) => { child.renderOrder = 9; });
    this.group.add(this.shoe);

    this.progressBarBack = box([0.5, this.visualHeight, 0.5], material('darkSteel'));
    this.progressBarBack.position.set(4.72, this.visualHeight / 2 + 0.55, -2.72);
    this.group.add(this.progressBarBack);
    this.progressBar = box([0.28, 1, 0.28], new THREE.MeshStandardMaterial({
      color: 0x40d7e3,
      emissive: 0x167883,
      emissiveIntensity: 1.1,
    }));
    this.group.add(this.progressBar);

    const title = makeTextSprite('WELLBORE DIGITAL CUTAWAY', {
      scale: [6.4, 0.9, 1],
      border: '#40d7e3',
      font: '600 30px Arial',
    });
    title.position.set(0, this.visualHeight + 2.2, -2.1);
    this.group.add(title);

    this.depthLabel = makeTextSprite('DEPTH 0 FT', {
      scale: [3.7, 0.72, 1],
      border: '#f5b820',
    });
    this.depthLabel.position.set(0, this.visualHeight + 1.15, -2.15);
    this.group.add(this.depthLabel);

    const target = makeTextSprite(`TARGET ${this.targetDepth} FT`, {
      scale: [3.8, 0.65, 1],
      border: '#e86e25',
    });
    target.position.set(0, 1.1, -3.15);
    this.group.add(target);
  }

  setDepth(depth) {
    this.depth = clamp(depth, 0, this.targetDepth);
    const fraction = clamp(this.depth / this.targetDepth, 0, 1);
    const visibleHeight = Math.max(0.05, fraction * this.visualHeight);
    this.casing.scale.y = visibleHeight;
    this.casing.position.y = this.visualHeight + 0.55 - visibleHeight / 2;
    this.shoe.position.y = this.visualHeight + 0.55 - visibleHeight;
    this.shoe.visible = fraction > 0.002;
    this.progressBar.scale.y = Math.max(0.02, visibleHeight);
    this.progressBar.position.set(4.72, 0.55 + visibleHeight / 2, -2.72);

    const canvas = this.depthLabel.material.map.image;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'rgba(3, 13, 18, 0.86)';
    context.fillRect(4, 4, canvas.width - 8, canvas.height - 8);
    context.strokeStyle = '#f5b820';
    context.lineWidth = 4;
    context.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    context.fillStyle = '#e8f2f4';
    context.font = '600 44px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(`DEPTH ${this.depth.toFixed(0)} FT`, canvas.width / 2, canvas.height / 2 + 2);
    this.depthLabel.material.map.needsUpdate = true;
  }

  reset() {
    this.setDepth(0);
  }
}
````

## `src/objects/WorkerAvatar.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, material } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

const ACTIONS = new Set(['idle', 'walk', 'guide', 'signal', 'operate', 'step-back', 'safe', 'observe']);

export class WorkerAvatar {
  constructor({
    name,
    role,
    coverall = 0x174f69,
    hardHat = 0xf4b820,
    vest = 0xe8da3e,
    scale = 1,
  }) {
    this.name = name;
    this.role = role;
    this.action = 'idle';
    this.status = 'READY';
    this.moveSpeed = 3.4;
    this.targetPosition = new THREE.Vector3();
    this.lookTarget = new THREE.Vector3(0, 0, 1);
    this.timeOffset = Math.random() * Math.PI * 2;
    this.group = new THREE.Group();
    this.group.name = `${role}: ${name}`;
    this.group.scale.setScalar(scale);
    this.group.userData.worker = this;

    const coverallMaterial = new THREE.MeshStandardMaterial({ color: coverall, roughness: 0.68, metalness: 0.02 });
    const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xa8785c, roughness: 0.9 });
    const gloveMaterial = new THREE.MeshStandardMaterial({ color: 0x171c1f, roughness: 0.95 });
    const vestMaterial = new THREE.MeshStandardMaterial({ color: vest, roughness: 0.62 });
    const reflectiveMaterial = new THREE.MeshStandardMaterial({
      color: 0xd8eef0,
      emissive: 0x5d7275,
      emissiveIntensity: 0.3,
      roughness: 0.35,
    });

    this.torso = new THREE.Group();
    this.torso.position.y = 2.25;
    const body = box([0.8, 1.25, 0.45], coverallMaterial);
    this.torso.add(body);
    const vestFront = box([0.84, 0.82, 0.06], vestMaterial);
    vestFront.position.set(0, 0.12, 0.255);
    this.torso.add(vestFront);
    const vestBack = vestFront.clone();
    vestBack.position.z = -0.255;
    this.torso.add(vestBack);
    const stripeA = box([0.88, 0.09, 0.07], reflectiveMaterial);
    stripeA.position.set(0, 0.23, 0.29);
    const stripeB = stripeA.clone();
    stripeB.position.y = -0.18;
    this.torso.add(stripeA, stripeB);
    this.group.add(this.torso);

    const neck = cylinder(0.16, 0.24, skinMaterial, 14);
    neck.position.y = 3.0;
    this.group.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), skinMaterial);
    head.position.y = 3.35;
    head.castShadow = true;
    this.group.add(head);
    const brim = cylinder(0.43, 0.08, new THREE.MeshStandardMaterial({ color: hardHat, roughness: 0.45 }), 20);
    brim.position.y = 3.64;
    this.group.add(brim);
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: hardHat, roughness: 0.45 }),
    );
    helmet.position.y = 3.63;
    helmet.castShadow = true;
    this.group.add(helmet);

    this.leftArm = this.#makeLimb({
      x: -0.56,
      y: 2.72,
      length: 1.18,
      thickness: 0.22,
      limbMaterial: coverallMaterial,
      endMaterial: gloveMaterial,
      endRadius: 0.18,
    });
    this.rightArm = this.#makeLimb({
      x: 0.56,
      y: 2.72,
      length: 1.18,
      thickness: 0.22,
      limbMaterial: coverallMaterial,
      endMaterial: gloveMaterial,
      endRadius: 0.18,
    });
    this.group.add(this.leftArm, this.rightArm);

    this.leftLeg = this.#makeLimb({
      x: -0.24,
      y: 1.65,
      length: 1.42,
      thickness: 0.27,
      limbMaterial: coverallMaterial,
      endMaterial: material('rubber'),
      endRadius: 0.22,
      boot: true,
    });
    this.rightLeg = this.#makeLimb({
      x: 0.24,
      y: 1.65,
      length: 1.42,
      thickness: 0.27,
      limbMaterial: coverallMaterial,
      endMaterial: material('rubber'),
      endRadius: 0.22,
      boot: true,
    });
    this.group.add(this.leftLeg, this.rightLeg);

    const legStripeLeft = cylinder(0.285, 0.08, reflectiveMaterial, 14);
    legStripeLeft.position.set(-0.24, 0.75, 0);
    const legStripeRight = legStripeLeft.clone();
    legStripeRight.position.x = 0.24;
    this.group.add(legStripeLeft, legStripeRight);

    this.targetPosition.copy(this.group.position);
  }

  #makeLimb({ x, y, length, thickness, limbMaterial, endMaterial, endRadius, boot = false }) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const limb = cylinder(thickness, length, limbMaterial, 14);
    limb.position.y = -length / 2;
    pivot.add(limb);
    const end = boot
      ? box([0.42, 0.3, 0.65], endMaterial)
      : new THREE.Mesh(new THREE.SphereGeometry(endRadius, 12, 10), endMaterial);
    end.position.set(0, -length, boot ? 0.12 : 0);
    end.castShadow = true;
    pivot.add(end);
    return pivot;
  }

  setPosition(position) {
    this.group.position.copy(position);
    this.targetPosition.copy(position);
  }

  setDirective({ action = this.action, target, lookAt, status } = {}) {
    if (ACTIONS.has(action)) this.action = action;
    if (target) this.targetPosition.copy(target);
    if (lookAt) this.lookTarget.copy(lookAt);
    if (status) this.status = status;
  }

  isAtTarget(tolerance = 0.12) {
    return this.group.position.distanceTo(this.targetPosition) <= tolerance;
  }

  update(dt, time) {
    const delta = new THREE.Vector3().subVectors(this.targetPosition, this.group.position);
    const distance = delta.length();
    const moving = distance > 0.08;
    if (moving) {
      const step = Math.min(distance, this.moveSpeed * dt);
      this.group.position.addScaledVector(delta.normalize(), step);
    }

    const facing = moving
      ? new THREE.Vector3().subVectors(this.targetPosition, this.group.position)
      : new THREE.Vector3().subVectors(this.lookTarget, this.group.position);
    facing.y = 0;
    if (facing.lengthSq() > 0.0001) {
      const targetYaw = Math.atan2(facing.x, facing.z);
      this.group.rotation.y = damp(this.group.rotation.y, targetYaw, 7, dt);
    }

    const phase = time * 5.5 + this.timeOffset;
    const walkStrength = moving || this.action === 'walk' || this.action === 'step-back' ? 1 : 0;
    const stride = Math.sin(phase) * 0.62 * walkStrength;
    const armCounter = Math.sin(phase + Math.PI) * 0.48 * walkStrength;
    this.leftLeg.rotation.x = damp(this.leftLeg.rotation.x, stride, 10, dt);
    this.rightLeg.rotation.x = damp(this.rightLeg.rotation.x, -stride, 10, dt);
    this.leftArm.rotation.x = damp(this.leftArm.rotation.x, armCounter, 10, dt);
    this.rightArm.rotation.x = damp(this.rightArm.rotation.x, -armCounter, 10, dt);

    if (!moving) this.#applyActionPose(dt, time);
    this.torso.position.y = 2.25 + Math.sin(time * 2 + this.timeOffset) * 0.018;
  }

  #applyActionPose(dt, time) {
    let leftX = 0;
    let rightX = 0;
    let leftZ = 0;
    let rightZ = 0;

    switch (this.action) {
      case 'guide':
        leftX = -1.25 + Math.sin(time * 3 + this.timeOffset) * 0.12;
        rightX = -1.25 - Math.sin(time * 3 + this.timeOffset) * 0.12;
        leftZ = -0.55;
        rightZ = 0.55;
        break;
      case 'signal':
        rightX = -2.6;
        rightZ = Math.sin(time * 5 + this.timeOffset) * 0.22;
        leftX = -0.35;
        break;
      case 'operate':
        rightX = -1.05 + Math.sin(time * 5.5 + this.timeOffset) * 0.28;
        leftX = -0.8;
        leftZ = -0.22;
        rightZ = 0.22;
        break;
      case 'safe':
        leftX = -0.18;
        rightX = -0.18;
        leftZ = -0.12;
        rightZ = 0.12;
        break;
      case 'observe':
        leftX = -0.35;
        rightX = -0.35;
        break;
      default:
        leftX = Math.sin(time * 1.8 + this.timeOffset) * 0.03;
        rightX = -leftX;
        break;
    }

    this.leftArm.rotation.x = damp(this.leftArm.rotation.x, leftX, 8, dt);
    this.rightArm.rotation.x = damp(this.rightArm.rotation.x, rightX, 8, dt);
    this.leftArm.rotation.z = damp(this.leftArm.rotation.z, leftZ, 8, dt);
    this.rightArm.rotation.z = damp(this.rightArm.rotation.z, rightZ, 8, dt);
    this.leftLeg.rotation.x = damp(this.leftLeg.rotation.x, 0, 9, dt);
    this.rightLeg.rotation.x = damp(this.rightLeg.rotation.x, 0, 9, dt);
  }
}
````

## `src/scene/createLights.js`

````javascript
import * as THREE from 'three';
import { box, cylinder, material } from '../utils/geometry.js';
import { damp } from '../utils/math.js';

export function createLights(scene) {
  const group = new THREE.Group();
  group.name = 'Site lighting';
  scene.add(group);

  const hemisphere = new THREE.HemisphereLight(0x98c2dc, 0x4c3426, 1.25);
  group.add(hemisphere);

  const sun = new THREE.DirectionalLight(0xffe3bf, 3.2);
  sun.position.set(52, 76, 34);
  sun.target.position.set(0, 8, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -65;
  sun.shadow.camera.right = 65;
  sun.shadow.camera.top = 75;
  sun.shadow.camera.bottom = -55;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 170;
  sun.shadow.bias = -0.00018;
  group.add(sun, sun.target);

  const ambient = new THREE.AmbientLight(0x8aa8bb, 0.34);
  group.add(ambient);

  const floodlights = [];
  const floodSpecs = [
    [-13, 19, -10, 0, 10, 0],
    [13, 19, -10, 0, 10, 0],
    [-13, 19, 10, 0, 10, 0],
    [13, 19, 10, 0, 10, 0],
    [-23, 12, 15, -8, 7, 3],
    [24, 10, -10, 12, 5, 0],
  ];

  for (const [x, y, z, tx, ty, tz] of floodSpecs) {
    const fixture = new THREE.Group();
    fixture.position.set(x, y, z);
    const bracket = cylinder(0.12, 2.5, material('darkSteel'), 12);
    bracket.position.y = -1.2;
    fixture.add(bracket);
    const housing = box([1.1, 0.7, 0.45], material('yellow'));
    fixture.add(housing);
    const lens = box([0.86, 0.48, 0.05], new THREE.MeshStandardMaterial({
      color: 0xe8f4ff,
      emissive: 0xd8ecff,
      emissiveIntensity: 1.4,
    }), { cast: false, receive: false });
    lens.position.z = 0.25;
    fixture.add(lens);

    const light = new THREE.SpotLight(0xdcefff, 40, 70, Math.PI / 5.2, 0.55, 1.6);
    light.position.set(x, y, z);
    light.target.position.set(tx, ty, tz);
    light.castShadow = false;
    group.add(light, light.target);
    floodlights.push({ light, lens, dayIntensity: 5, nightIntensity: 75 });
    group.add(fixture);
  }

  const state = {
    nightAmount: 0,
    targetNightAmount: 0,
  };

  return {
    group,
    hemisphere,
    sun,
    ambient,
    floodlights,
    setNight(value) {
      state.targetNightAmount = value ? 1 : 0;
    },
    update(dt, sceneRef, renderer) {
      state.nightAmount = damp(state.nightAmount, state.targetNightAmount, 2.5, dt);
      const n = state.nightAmount;
      hemisphere.intensity = THREE.MathUtils.lerp(1.25, 0.32, n);
      sun.intensity = THREE.MathUtils.lerp(3.2, 0.08, n);
      ambient.intensity = THREE.MathUtils.lerp(0.34, 0.18, n);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.1, 0.9, n);
      sceneRef.background.setRGB(
        THREE.MathUtils.lerp(0.094, 0.012, n),
        THREE.MathUtils.lerp(0.153, 0.026, n),
        THREE.MathUtils.lerp(0.196, 0.05, n),
      );
      sceneRef.fog.color.copy(sceneRef.background);
      for (const flood of floodlights) {
        flood.light.intensity = THREE.MathUtils.lerp(flood.dayIntensity, flood.nightIntensity, n);
        flood.lens.material.emissiveIntensity = THREE.MathUtils.lerp(0.6, 2.2, n);
      }
    },
  };
}
````

## `src/scene/createRigSite.js`

````javascript
import * as THREE from 'three';
import { box, material, makeTextSprite } from '../utils/geometry.js';
import { RigMast } from '../objects/RigMast.js';
import { RigFloor } from '../objects/RigFloor.js';
import { HoistingSystem } from '../objects/HoistingSystem.js';
import { PipeRack } from '../objects/PipeRack.js';
import { Catwalk } from '../objects/Catwalk.js';
import { Slips } from '../objects/Slips.js';
import { PowerTongs } from '../objects/PowerTongs.js';
import { WellboreCutaway } from '../objects/WellboreCutaway.js';
import { MudSystem } from '../objects/MudSystem.js';
import { WorkerAvatar } from '../objects/WorkerAvatar.js';
import { RigProps } from '../objects/RigProps.js';
import { Dust } from '../effects/Dust.js';
import { WarningLights } from '../effects/WarningLights.js';
import { SafetyZones } from '../effects/SafetyZones.js';

function createGround() {
  const group = new THREE.Group();
  group.name = 'Lease pad and road';
  const pad = box([100, 0.3, 76], new THREE.MeshStandardMaterial({
    color: 0x765a43,
    roughness: 1,
    metalness: 0,
  }));
  pad.position.y = -0.18;
  group.add(pad);

  const road = box([18, 0.05, 92], new THREE.MeshStandardMaterial({
    color: 0x564538,
    roughness: 1,
  }), { cast: false, receive: true });
  road.position.set(35, 0.01, -20);
  road.rotation.y = -0.14;
  group.add(road);

  for (let i = 0; i < 14; i += 1) {
    const track = box([0.2, 0.025, 75], new THREE.MeshStandardMaterial({ color: 0x3e312a, roughness: 1 }), { cast: false, receive: true });
    track.position.set(31 + i * 0.52, 0.045, -19);
    track.rotation.y = -0.14;
    group.add(track);
  }

  const north = makeTextSprite('LEASE ROAD / VEHICLE ACCESS', {
    scale: [6.4, 0.84, 1],
    border: '#f5b820',
  });
  north.position.set(37, 2.4, -29);
  group.add(north);

  const padGrid = new THREE.GridHelper(90, 45, 0x7e654f, 0x6f5642);
  padGrid.position.y = 0.005;
  padGrid.material.transparent = true;
  padGrid.material.opacity = 0.24;
  group.add(padGrid);
  return group;
}

function createWorkers() {
  return {
    driller: new WorkerAvatar({ name: 'M. Torres', role: 'Driller', coverall: 0x164f68, hardHat: 0xf5b820 }),
    floorhandA: new WorkerAvatar({ name: 'J. Reed', role: 'Floorhand 1', coverall: 0x8f2d2e, hardHat: 0xf1f4f5 }),
    floorhandB: new WorkerAvatar({ name: 'A. Grant', role: 'Floorhand 2', coverall: 0x8f2d2e, hardHat: 0xf1f4f5 }),
    tongOperator: new WorkerAvatar({ name: 'S. Cole', role: 'Tong Operator', coverall: 0x1f5a3d, hardHat: 0xe86e25 }),
    rackWorker: new WorkerAvatar({ name: 'R. Vega', role: 'Catwalk Hand', coverall: 0x174f69, hardHat: 0xf5b820, scale: 0.95 }),
    derrickhand: new WorkerAvatar({ name: 'D. Brooks', role: 'Stabbing Board', coverall: 0x4e347b, hardHat: 0xf5b820, scale: 0.92 }),
    safetyObserver: new WorkerAvatar({ name: 'K. Patel', role: 'Safety Observer', coverall: 0x2f3c44, hardHat: 0xe86e25, vest: 0x79d65f, scale: 0.97 }),
  };
}

export function createRigSite(scene, { targetDepth = 840 } = {}) {
  const root = new THREE.Group();
  root.name = 'Onshore rig site';
  scene.add(root);

  const ground = createGround();
  const mast = new RigMast();
  const rigFloor = new RigFloor();
  const hoist = new HoistingSystem();
  const pipeRack = new PipeRack({ jointCount: 24 });
  const catwalk = new Catwalk();
  const slips = new Slips();
  const powerTongs = new PowerTongs();
  const wellbore = new WellboreCutaway({ targetDepth });
  const mudSystem = new MudSystem();
  const props = new RigProps();
  const dust = new Dust();
  const warningLights = new WarningLights();
  const safetyZones = new SafetyZones();
  const workers = createWorkers();

  root.add(
    ground,
    mast.group,
    rigFloor.group,
    hoist.group,
    pipeRack.group,
    catwalk.group,
    slips.group,
    powerTongs.group,
    wellbore.group,
    mudSystem.group,
    props.group,
    dust.group,
    warningLights.group,
    safetyZones.group,
  );

  for (const worker of Object.values(workers)) root.add(worker.group);

  scene.updateMatrixWorld(true);

  return {
    root,
    ground,
    mast,
    rigFloor,
    hoist,
    pipeRack,
    catwalk,
    slips,
    powerTongs,
    wellbore,
    mudSystem,
    props,
    dust,
    warningLights,
    safetyZones,
    workers,
  };
}
````

## `src/scene/createScene.js`

````javascript
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createScene(container) {
  if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) {
    throw new Error('This browser does not expose a WebGL rendering context.');
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x182732);
  scene.fog = new THREE.FogExp2(0x182732, 0.0085);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 420);
  camera.position.set(62, 42, 64);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.id = 'rig-canvas';
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D drilling rig scene');
  container.prepend(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.target.set(0, 18, 0);
  controls.minDistance = 12;
  controls.maxDistance = 190;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minPolarAngle = 0.08;
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.update();

  return { scene, camera, renderer, controls };
}
````

## `src/styles.css`

````css
:root {
  color-scheme: dark;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --bg: #061017;
  --panel: rgba(5, 18, 25, 0.86);
  --panel-strong: rgba(4, 15, 21, 0.95);
  --line: rgba(112, 177, 190, 0.24);
  --line-bright: rgba(64, 215, 227, 0.7);
  --text: #e7f1f3;
  --muted: #86a1aa;
  --cyan: #40d7e3;
  --cyan-dim: #1c7d88;
  --amber: #f5b820;
  --orange: #e86e25;
  --green: #4ad685;
  --red: #ff4255;
  --shadow: 0 18px 50px rgba(0, 0, 0, 0.38);
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  width: 100%;
  height: 100%;
  margin: 0;
  overflow: hidden;
  background: var(--bg);
}

body {
  color: var(--text);
}

button,
select,
input {
  font: inherit;
}

button,
select {
  color: var(--text);
}

button {
  appearance: none;
}

#rig-canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  outline: none;
}

.hmi {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  user-select: none;
  letter-spacing: 0.02em;
}

.glass-panel {
  background:
    linear-gradient(135deg, rgba(15, 37, 47, 0.72), rgba(3, 13, 19, 0.9)),
    var(--panel);
  border: 1px solid var(--line);
  box-shadow: var(--shadow), inset 0 1px rgba(255, 255, 255, 0.035);
  backdrop-filter: blur(12px) saturate(125%);
  -webkit-backdrop-filter: blur(12px) saturate(125%);
}

.glass-panel::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(90deg, rgba(64, 215, 227, 0.025), transparent 34%, transparent 70%, rgba(245, 184, 32, 0.02));
}

.topbar {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  min-height: 72px;
  display: grid;
  grid-template-columns: minmax(300px, 1fr) minmax(230px, 0.6fr) auto;
  align-items: center;
  gap: 18px;
  padding: 10px 12px 10px 16px;
  border-radius: 5px;
  pointer-events: auto;
}

.brand-block,
.state-readout,
.primary-actions,
.panel-heading,
.mode-speed-row,
.overall-progress > div,
.map-legend,
.state-progress-block {
  display: flex;
  align-items: center;
}

.brand-block {
  min-width: 0;
  gap: 12px;
}

.brand-mark {
  position: relative;
  width: 34px;
  height: 38px;
  flex: 0 0 auto;
  border: 1px solid rgba(64, 215, 227, 0.42);
  background: rgba(64, 215, 227, 0.05);
  transform: skewX(-8deg);
}

.brand-mark b {
  position: absolute;
  left: 7px;
  width: 19px;
  height: 3px;
  background: var(--cyan);
  box-shadow: 0 0 10px rgba(64, 215, 227, 0.45);
}

.brand-mark b:nth-child(1) { top: 8px; }
.brand-mark b:nth-child(2) { top: 17px; width: 13px; }
.brand-mark b:nth-child(3) { top: 26px; }

.brand-block p,
.panel-heading small,
.state-readout small,
.overall-progress span,
.state-progress-block > span,
.control-label,
.speed-control span {
  margin: 0;
  color: var(--muted);
  font: 700 9px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.13em;
}

.brand-block h1 {
  overflow: hidden;
  margin: 3px 0 0;
  color: #f3f8f9;
  font-size: clamp(14px, 1.35vw, 20px);
  font-weight: 670;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.brand-block h1 em {
  margin: 0 5px;
  color: var(--cyan);
  font-style: normal;
  font-weight: 400;
}

.state-readout {
  justify-self: center;
  min-width: 225px;
  gap: 11px;
  padding: 8px 14px;
  border-left: 1px solid rgba(64, 215, 227, 0.2);
  border-right: 1px solid rgba(64, 215, 227, 0.2);
}

.state-readout strong {
  display: block;
  max-width: 260px;
  overflow: hidden;
  margin-top: 3px;
  color: var(--cyan);
  font: 750 13px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-led {
  width: 10px;
  height: 10px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 0 4px rgba(74, 214, 133, 0.1), 0 0 14px rgba(74, 214, 133, 0.8);
  animation: status-pulse 1.8s ease-in-out infinite;
}

.state-readout.warning strong { color: var(--amber); }
.state-readout.warning .status-led {
  background: var(--amber);
  box-shadow: 0 0 0 4px rgba(245, 184, 32, 0.1), 0 0 14px rgba(245, 184, 32, 0.8);
}
.state-readout.danger strong { color: var(--red); }
.state-readout.danger .status-led {
  background: var(--red);
  box-shadow: 0 0 0 4px rgba(255, 66, 85, 0.12), 0 0 16px rgba(255, 66, 85, 0.9);
  animation-duration: 0.55s;
}

@keyframes status-pulse {
  50% { opacity: 0.38; transform: scale(0.86); }
}

.primary-actions {
  gap: 7px;
}

.control-button,
.camera-grid button,
.manual-grid button,
.mode-toggle,
select {
  border: 1px solid rgba(118, 174, 185, 0.26);
  background: rgba(8, 25, 33, 0.82);
  transition: border-color 160ms ease, background 160ms ease, color 160ms ease, transform 160ms ease;
}

button {
  cursor: pointer;
}

button:hover:not(:disabled),
.camera-grid button:hover:not(:disabled),
.manual-grid button:hover:not(:disabled),
select:hover:not(:disabled) {
  border-color: rgba(64, 215, 227, 0.68);
  background: rgba(19, 59, 69, 0.86);
  color: #fff;
}

button:active:not(:disabled) {
  transform: translateY(1px);
}

button:focus-visible,
select:focus-visible,
input:focus-visible {
  outline: 2px solid var(--cyan);
  outline-offset: 2px;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.34;
}

.control-button {
  min-width: 64px;
  min-height: 39px;
  padding: 0 11px;
  border-radius: 3px;
  color: #b9cbd0;
  font: 750 10px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.08em;
}

.control-button.start {
  border-color: rgba(74, 214, 133, 0.48);
  color: var(--green);
  background: rgba(28, 87, 58, 0.26);
}

.control-button.estop {
  min-width: 76px;
  border-color: rgba(255, 66, 85, 0.74);
  color: #fff;
  background: linear-gradient(180deg, rgba(177, 20, 38, 0.9), rgba(95, 8, 21, 0.94));
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.04), 0 0 16px rgba(255, 66, 85, 0.12);
}

.panel-stack {
  position: absolute;
  top: 98px;
  bottom: 108px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  overflow-y: auto;
  pointer-events: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(64, 215, 227, 0.36) transparent;
}

.left-dock {
  left: 12px;
  width: 304px;
}

.right-dock {
  right: 12px;
  width: 350px;
}

.control-panel,
.camera-panel,
.manual-panel,
.telemetry-panel,
.minimap-panel,
.log-panel {
  position: relative;
  flex: 0 0 auto;
  padding: 13px;
  border-radius: 4px;
}

.panel-heading {
  position: relative;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.panel-heading.compact {
  margin-bottom: 9px;
}

.panel-heading h2 {
  margin: 3px 0 0;
  color: #edf6f7;
  font-size: 13px;
  font-weight: 680;
  line-height: 1.1;
}

.live-chip,
.data-rate,
.manual-badge,
.north-mark,
.panel-heading > span {
  padding: 3px 6px;
  border: 1px solid rgba(64, 215, 227, 0.27);
  color: var(--cyan);
  background: rgba(64, 215, 227, 0.06);
  font: 700 8px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.08em;
}

.manual-badge {
  border-color: rgba(245, 184, 32, 0.28);
  color: var(--amber);
}

.control-label {
  display: block;
  margin-bottom: 6px;
}

select {
  width: 100%;
  height: 38px;
  padding: 0 32px 0 10px;
  border-radius: 3px;
  color: #d7e5e8;
  font-size: 11px;
  outline: none;
}

select option {
  background: #081820;
  color: #eef8fa;
}

.mode-speed-row {
  gap: 12px;
  margin-top: 12px;
}

.mode-toggle {
  position: relative;
  width: 88px;
  height: 43px;
  flex: 0 0 auto;
  padding: 0 31px 0 8px;
  border-radius: 3px;
  color: var(--green);
  font: 800 10px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.mode-toggle i {
  position: absolute;
  top: 9px;
  right: 8px;
  width: 23px;
  height: 23px;
  border-radius: 2px;
  background: var(--green);
  box-shadow: 0 0 12px rgba(74, 214, 133, 0.4);
}

.mode-toggle.manual {
  padding-right: 8px;
  padding-left: 31px;
  color: var(--amber);
}

.mode-toggle.manual i {
  right: auto;
  left: 8px;
  background: var(--amber);
  box-shadow: 0 0 12px rgba(245, 184, 32, 0.4);
}

.speed-control {
  min-width: 0;
  flex: 1;
}

.speed-control span {
  display: flex;
  justify-content: space-between;
  margin-bottom: 7px;
}

.speed-control b {
  color: var(--cyan);
  font-size: 10px;
}

input[type="range"] {
  width: 100%;
  height: 5px;
  margin: 0;
  accent-color: var(--cyan);
  cursor: pointer;
}

.camera-grid,
.manual-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.camera-grid button,
.manual-grid button {
  min-height: 34px;
  padding: 6px 7px;
  border-radius: 2px;
  color: #aec2c7;
  font: 650 9px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  text-align: left;
}

.manual-grid button.active {
  border-color: rgba(74, 214, 133, 0.6);
  color: var(--green);
}

.telemetry-panel {
  padding-bottom: 11px;
}

.overall-progress {
  margin-bottom: 10px;
}

.overall-progress > div {
  justify-content: space-between;
}

.overall-progress strong {
  color: var(--cyan);
  font: 750 11px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.progress-track {
  position: relative;
  width: 100%;
  height: 7px;
  margin-top: 6px;
  overflow: hidden;
  border: 1px solid rgba(64, 215, 227, 0.18);
  background: rgba(0, 0, 0, 0.38);
}

.progress-track::after {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(90deg, transparent 0 19px, rgba(255, 255, 255, 0.055) 19px 20px);
}

.progress-track i {
  display: block;
  width: 0;
  height: 100%;
  background: linear-gradient(90deg, var(--cyan-dim), var(--cyan));
  box-shadow: 0 0 12px rgba(64, 215, 227, 0.4);
  transition: width 100ms linear;
}

.progress-track.thin {
  height: 5px;
  margin: 0;
}

.telemetry-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px;
}

.telemetry-item {
  min-width: 0;
  padding: 7px 8px;
  border: 1px solid rgba(108, 160, 171, 0.12);
  background: rgba(2, 11, 16, 0.45);
}

.telemetry-item span {
  display: block;
  margin-bottom: 4px;
  overflow: hidden;
  color: #748f98;
  font: 650 7px/1.1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.1em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.telemetry-item strong {
  display: block;
  overflow: hidden;
  color: #dbe8ea;
  font: 700 9px/1.25 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.telemetry-item.good strong { color: var(--green); }
.telemetry-item.danger strong { color: var(--red); }

#pad-minimap {
  display: block;
  width: 100%;
  height: 160px;
  border: 1px solid rgba(64, 215, 227, 0.2);
  background: #061118;
}

.map-legend {
  justify-content: space-between;
  gap: 6px;
  margin-top: 7px;
  color: var(--muted);
  font: 650 7px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.map-legend span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.map-legend i {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.crew-dot { background: var(--green); }
.load-dot { background: var(--cyan); border-radius: 1px !important; }
.zone-dot { border: 1px solid var(--amber); background: transparent; }

.log-panel {
  min-height: 150px;
}

.event-log {
  max-height: 180px;
  overflow-y: auto;
  padding-right: 3px;
  scrollbar-width: thin;
  scrollbar-color: rgba(64, 215, 227, 0.35) transparent;
}

.log-entry {
  display: grid;
  grid-template-columns: 55px 1fr;
  gap: 7px;
  padding: 6px 0;
  border-top: 1px solid rgba(111, 161, 171, 0.1);
}

.log-entry:first-child {
  border-top: 0;
}

.log-entry time {
  color: #64808a;
  font: 650 8px/1.35 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.log-entry p {
  margin: 0;
  color: #b8cbd0;
  font: 550 9px/1.35 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.log-entry.warning p { color: var(--amber); }
.log-entry.danger p { color: var(--red); }

.bottom-ribbon {
  position: absolute;
  right: 374px;
  bottom: 12px;
  left: 328px;
  min-height: 84px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 180px;
  gap: 12px;
  align-items: center;
  padding: 9px 12px 18px;
  border-radius: 4px;
  pointer-events: auto;
}

.bottom-ribbon > p {
  position: absolute;
  right: 12px;
  bottom: 5px;
  left: 12px;
  overflow: hidden;
  margin: 0;
  color: #627d86;
  font: 650 7px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.1em;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.state-sequence {
  display: grid;
  grid-template-columns: repeat(10, minmax(42px, 1fr));
  gap: 4px;
  min-width: 0;
}

.state-node {
  position: relative;
  min-width: 0;
  padding: 6px 3px 5px;
  border: 1px solid rgba(111, 161, 171, 0.15);
  background: rgba(2, 10, 15, 0.5);
  text-align: center;
}

.state-node i {
  display: block;
  color: #52717b;
  font: 650 7px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-style: normal;
}

.state-node span {
  display: block;
  overflow: hidden;
  margin-top: 3px;
  color: #77939c;
  font: 700 6px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.state-node.complete {
  border-color: rgba(74, 214, 133, 0.3);
  background: rgba(26, 83, 55, 0.2);
}

.state-node.complete i,
.state-node.complete span { color: var(--green); }

.state-node.active {
  border-color: rgba(64, 215, 227, 0.75);
  background: rgba(29, 112, 123, 0.35);
  box-shadow: inset 0 0 14px rgba(64, 215, 227, 0.08), 0 0 12px rgba(64, 215, 227, 0.08);
}

.state-node.active i,
.state-node.active span { color: var(--cyan); }

.state-progress-block {
  display: grid;
  grid-template-columns: auto;
  gap: 5px;
}

.state-progress-block strong {
  color: var(--cyan);
  font: 750 10px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  text-align: right;
}

.hotspot-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.hotspot {
  position: absolute;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  padding: 0;
  border: 0;
  background: transparent;
  pointer-events: auto;
  cursor: pointer;
}

.hotspot[hidden] {
  display: none;
}

.hotspot-dot {
  position: absolute;
  top: 0;
  left: 0;
  width: 15px;
  height: 15px;
  transform: translate(-50%, -50%);
  border: 1px solid rgba(202, 250, 255, 0.88);
  border-radius: 50%;
  background: rgba(10, 42, 51, 0.78);
  box-shadow: 0 0 0 4px rgba(64, 215, 227, 0.08), 0 0 12px rgba(64, 215, 227, 0.5);
}

.hotspot-dot i {
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  background: var(--cyan);
  animation: hotspot-pulse 1.6s ease-in-out infinite;
}

@keyframes hotspot-pulse {
  50% { opacity: 0.35; transform: scale(0.65); }
}

.hotspot-card {
  position: absolute;
  top: -12px;
  left: 14px;
  min-width: 150px;
  max-width: 220px;
  padding: 7px 9px;
  transform: translateY(-40%);
  opacity: 0;
  border: 1px solid rgba(64, 215, 227, 0.38);
  background: rgba(3, 14, 20, 0.94);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.38);
  text-align: left;
  transition: opacity 120ms ease, transform 120ms ease;
  pointer-events: none;
}

.hotspot-card b,
.hotspot-card small {
  display: block;
}

.hotspot-card b {
  color: #f0f7f8;
  font: 750 9px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.hotspot-card small {
  margin-top: 3px;
  color: #86a5ae;
  font: 600 8px/1.3 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.hotspot:hover .hotspot-card,
.hotspot:focus-visible .hotspot-card,
.hotspot.pinned .hotspot-card {
  transform: translateY(-50%);
  opacity: 1;
}

.hotspot.alert .hotspot-dot {
  border-color: #ff9aa7;
  box-shadow: 0 0 0 4px rgba(255, 66, 85, 0.1), 0 0 14px rgba(255, 66, 85, 0.7);
}
.hotspot.alert .hotspot-dot i { background: var(--red); }
.hotspot.alert .hotspot-card { border-color: rgba(255, 66, 85, 0.52); }

.webgl-fallback {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  padding: 24px;
  background: radial-gradient(circle at top, #17313e, #050b0f 68%);
  color: #e8f2f4;
}

.webgl-fallback > div {
  max-width: 680px;
  padding: 34px;
  border: 1px solid rgba(255, 66, 85, 0.45);
  background: rgba(4, 13, 18, 0.9);
  box-shadow: var(--shadow);
}

.webgl-fallback .eyebrow {
  color: var(--red);
  font: 700 11px/1 ui-monospace, monospace;
  letter-spacing: 0.16em;
}

.webgl-fallback h1 {
  margin: 10px 0;
  font-size: 28px;
}

.webgl-fallback p {
  color: #a9bec4;
  line-height: 1.55;
}

.webgl-fallback pre {
  overflow: auto;
  padding: 12px;
  background: #03080b;
  color: #ff9eaa;
}

@media (max-width: 1320px) {
  .left-dock { width: 282px; }
  .right-dock { width: 326px; }
  .bottom-ribbon { left: 304px; right: 350px; }
  .state-node span { font-size: 5.6px; }
}

@media (max-width: 1120px) {
  .topbar {
    grid-template-columns: minmax(220px, 1fr) auto;
  }
  .state-readout {
    display: none;
  }
  .left-dock { width: 252px; }
  .right-dock { width: 300px; }
  .bottom-ribbon { left: 274px; right: 324px; grid-template-columns: minmax(0, 1fr) 130px; }
  .state-sequence { grid-template-columns: repeat(5, minmax(38px, 1fr)); }
  .state-node:nth-child(n + 6) { display: none; }
  .brand-block p { display: none; }
}

@media (max-width: 860px) {
  .topbar {
    min-height: 88px;
    grid-template-columns: 1fr;
    gap: 7px;
    padding: 8px;
  }
  .brand-block {
    justify-content: center;
  }
  .brand-mark { width: 26px; height: 29px; }
  .brand-mark b { left: 5px; width: 15px; }
  .brand-mark b:nth-child(1) { top: 6px; }
  .brand-mark b:nth-child(2) { top: 13px; width: 10px; }
  .brand-mark b:nth-child(3) { top: 20px; }
  .brand-block h1 { font-size: 13px; }
  .primary-actions {
    justify-content: center;
  }
  .control-button { min-height: 32px; min-width: 58px; font-size: 8px; }
  .control-button.estop { min-width: 68px; }

  .panel-stack {
    top: 110px;
    bottom: 90px;
  }
  .left-dock {
    left: 6px;
    width: calc(50% - 10px);
  }
  .right-dock {
    right: 6px;
    width: calc(50% - 10px);
  }
  .control-panel,
  .camera-panel,
  .manual-panel,
  .telemetry-panel,
  .minimap-panel,
  .log-panel {
    padding: 9px;
  }
  .camera-grid,
  .manual-grid,
  .telemetry-grid {
    grid-template-columns: 1fr;
  }
  .mode-speed-row {
    align-items: stretch;
    flex-direction: column;
  }
  .mode-toggle { width: 100%; }
  .panel-heading h2 { font-size: 11px; }
  .camera-grid button,
  .manual-grid button { min-height: 31px; font-size: 8px; }
  .telemetry-item { padding: 6px; }
  #pad-minimap { height: 135px; }
  .bottom-ribbon {
    right: 6px;
    bottom: 6px;
    left: 6px;
    min-height: 76px;
    grid-template-columns: 1fr;
    padding-bottom: 19px;
  }
  .state-sequence { display: none; }
  .state-progress-block { grid-template-columns: 95px 1fr 34px; align-items: center; }
  .bottom-ribbon > p { font-size: 6px; }
  .hotspot-card { min-width: 125px; max-width: 170px; }
}

@media (max-height: 720px) and (min-width: 861px) {
  .panel-stack { bottom: 86px; }
  .bottom-ribbon { min-height: 64px; padding-top: 7px; }
  .camera-grid button,
  .manual-grid button { min-height: 29px; }
  .telemetry-item { padding-top: 5px; padding-bottom: 5px; }
  #pad-minimap { height: 125px; }
  .event-log { max-height: 120px; }
}

/* Second-pass interaction and responsive polish. */
.topbar,
.panel-stack,
.bottom-ribbon,
.mobile-dock-nav {
  z-index: 3;
}

.topbar,
.mobile-dock-nav {
  z-index: 4;
}

.hotspot-layer {
  z-index: 1;
}

.mobile-dock-nav {
  display: none;
}

.camera-grid button.active,
.camera-grid button[aria-pressed="true"] {
  border-color: rgba(64, 215, 227, 0.78);
  color: var(--cyan);
  background: rgba(24, 91, 101, 0.42);
  box-shadow: inset 0 0 12px rgba(64, 215, 227, 0.08);
}

.manual-grid button.active {
  border-color: rgba(74, 214, 133, 0.64);
  color: var(--green);
  background: rgba(29, 91, 60, 0.3);
}

.manual-badge.ready {
  border-color: rgba(74, 214, 133, 0.4);
  color: var(--green);
  background: rgba(74, 214, 133, 0.08);
}

.manual-badge.danger {
  border-color: rgba(255, 66, 85, 0.5);
  color: var(--red);
  background: rgba(255, 66, 85, 0.08);
}

select:disabled,
input:disabled {
  cursor: not-allowed;
  opacity: 0.42;
}

.hotspot-card {
  top: 0;
  left: 14px;
  transform: translate(-4px, -50%);
}

.hotspot:hover .hotspot-card,
.hotspot:focus-visible .hotspot-card,
.hotspot.pinned .hotspot-card {
  transform: translate(0, -50%);
}

.hotspot.align-right .hotspot-card {
  right: 14px;
  left: auto;
}

.hotspot.align-below .hotspot-card {
  top: 14px;
  bottom: auto;
  transform: translate(-4px, 0);
}

.hotspot.align-below:hover .hotspot-card,
.hotspot.align-below:focus-visible .hotspot-card,
.hotspot.align-below.pinned .hotspot-card {
  transform: translate(0, 0);
}

.hotspot.align-above .hotspot-card {
  top: auto;
  bottom: 14px;
  transform: translate(-4px, 0);
}

.hotspot.align-above:hover .hotspot-card,
.hotspot.align-above:focus-visible .hotspot-card,
.hotspot.align-above.pinned .hotspot-card {
  transform: translate(0, 0);
}

@media (max-width: 1120px) and (min-width: 861px) {
  .topbar {
    grid-template-columns: minmax(210px, 1fr) minmax(165px, 0.55fr) auto;
    gap: 10px;
  }

  .state-readout {
    display: flex;
    min-width: 165px;
    padding-right: 9px;
    padding-left: 9px;
  }

  .state-readout strong {
    max-width: 175px;
    font-size: 10px;
  }

  .primary-actions {
    gap: 5px;
  }

  .control-button {
    min-width: 55px;
    padding-right: 8px;
    padding-left: 8px;
    font-size: 8px;
  }

  .control-button.estop {
    min-width: 64px;
  }

  .panel-stack {
    bottom: 126px;
  }

  .bottom-ribbon {
    right: 12px;
    left: 12px;
    min-height: 104px;
    grid-template-columns: minmax(0, 1fr) 150px;
  }

  .state-sequence {
    grid-template-columns: repeat(5, minmax(38px, 1fr));
  }

  .state-node:nth-child(n + 6) {
    display: block;
  }
}

@media (max-width: 860px) {
  .topbar {
    top: 6px;
    right: 6px;
    left: 6px;
    min-height: 92px;
    grid-template-columns: 1fr;
    gap: 7px;
    padding: 8px;
  }

  .brand-block {
    justify-content: center;
  }

  .brand-block h1 {
    max-width: calc(100vw - 70px);
  }

  .state-readout {
    display: none;
  }

  .primary-actions {
    justify-content: center;
  }

  .control-button {
    min-width: 58px;
    min-height: 32px;
    padding: 0 8px;
    font-size: 8px;
  }

  .control-button.estop {
    min-width: 68px;
  }

  .mobile-dock-nav {
    position: absolute;
    top: 104px;
    right: 6px;
    left: 6px;
    height: 46px;
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr) 72px;
    padding: 3px;
    border-radius: 4px;
    pointer-events: auto;
  }

  .mobile-dock-nav button {
    min-width: 0;
    padding: 3px 6px;
    border: 1px solid transparent;
    color: #8da7af;
    background: transparent;
    font: 750 9px/1.1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    letter-spacing: 0.08em;
  }

  .mobile-dock-nav button > span,
  .mobile-dock-nav button > small,
  .mobile-dock-nav button > strong {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .mobile-dock-nav button > small {
    margin-top: 3px;
    color: #617f88;
    font-size: 6px;
    letter-spacing: 0.12em;
  }

  .mobile-dock-nav button.active {
    border-color: rgba(64, 215, 227, 0.45);
    color: var(--cyan);
    background: rgba(24, 85, 96, 0.32);
  }

  .mobile-dock-nav .scene-tab {
    border-right-color: rgba(64, 215, 227, 0.12);
    border-left-color: rgba(64, 215, 227, 0.12);
  }

  .mobile-dock-nav .scene-tab small {
    margin: 0 0 3px;
  }

  .mobile-dock-nav .scene-tab strong {
    color: var(--cyan);
    font-size: 10px;
  }

  .mobile-dock-nav .scene-tab.warning strong {
    color: var(--amber);
  }

  .mobile-dock-nav .scene-tab.danger strong {
    color: var(--red);
  }

  .panel-stack {
    top: 156px;
    right: 6px;
    bottom: 70px;
    left: 6px;
    width: auto;
    padding-bottom: 10px;
    opacity: 0;
    visibility: hidden;
    transform: translateY(8px);
    transition: opacity 150ms ease, transform 150ms ease, visibility 150ms ease;
    pointer-events: none;
  }

  .left-dock,
  .right-dock {
    right: 6px;
    left: 6px;
    width: auto;
  }

  .panel-stack.mobile-open {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
    pointer-events: auto;
  }

  .control-panel,
  .camera-panel,
  .manual-panel,
  .telemetry-panel,
  .minimap-panel,
  .log-panel {
    padding: 10px;
  }

  .camera-grid,
  .manual-grid,
  .telemetry-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .mode-speed-row {
    align-items: center;
    flex-direction: row;
  }

  .mode-toggle {
    width: 92px;
  }

  .camera-grid button,
  .manual-grid button {
    min-height: 33px;
    font-size: 8px;
  }

  #pad-minimap {
    height: 180px;
  }

  .event-log {
    max-height: 220px;
  }

  .bottom-ribbon {
    right: 6px;
    bottom: 6px;
    left: 6px;
    min-height: 58px;
    grid-template-columns: 1fr;
    padding: 8px 10px 16px;
  }

  .state-sequence {
    display: none;
  }

  .state-progress-block {
    grid-template-columns: 92px 1fr 34px;
    align-items: center;
  }

  .bottom-ribbon > p {
    font-size: 5.5px;
  }

  .hotspot-dot {
    width: 13px;
    height: 13px;
  }

  .hotspot-dot i {
    inset: 3px;
  }

  .hotspot-card {
    min-width: 125px;
    max-width: 170px;
  }
}

@media (max-width: 420px) {
  .brand-block h1 {
    font-size: 12px;
  }

  .brand-block h1 em {
    margin-right: 3px;
    margin-left: 3px;
  }

  .mobile-dock-nav {
    grid-template-columns: 66px minmax(0, 1fr) 66px;
  }
}
````

## `src/ui/HMI.js`

````javascript
const STATE_SEQUENCE = [
  ['RIG_READY', 'READY'],
  ['STAGE_CASING', 'STAGE'],
  ['PICKUP_JOINT', 'PICKUP'],
  ['HOIST_TO_FLOOR', 'HOIST'],
  ['STAB_CONNECTION', 'STAB'],
  ['MAKEUP_CONNECTION', 'MAKEUP'],
  ['RELEASE_TOOLS', 'RELEASE'],
  ['LOWER_CASING', 'LOWER'],
  ['SET_SLIPS', 'SLIPS'],
  ['CYCLE_COMPLETE', 'COMPLETE'],
];

const TELEMETRY_FIELDS = [
  ['jointCount', 'JOINTS RUN'],
  ['currentJointId', 'CURRENT JOINT'],
  ['depthLabel', 'CASING DEPTH'],
  ['targetDepthLabel', 'TARGET DEPTH'],
  ['blockHeightLabel', 'BLOCK HEIGHT'],
  ['hookloadLabel', 'HOOKLOAD'],
  ['torqueLabel', 'TONG TORQUE'],
  ['slipStatus', 'SLIPS'],
  ['elevatorStatus', 'ELEVATORS'],
  ['tongStatus', 'POWER TONGS'],
  ['catwalkStatus', 'CATWALK'],
  ['crewSafetyStatus', 'CREW SAFETY'],
  ['windLabel', 'WIND'],
  ['mudPumpStatus', 'MUD PUMPS'],
  ['standpipeLabel', 'STANDPIPE'],
  ['pitVolumeLabel', 'PIT VOLUME'],
  ['wellControlStatus', 'WELL CONTROL'],
  ['etaLabel', 'EST. REMAINING'],
  ['activeCamera', 'ACTIVE CAMERA'],
  ['emergencyStopStatus', 'E-STOP'],
];

const MOBILE_PANELS = new Set(['ops', 'scene', 'data']);

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function setButtonText(button, text) {
  if (button && button.textContent !== text) button.textContent = text;
}

export class HMI {
  constructor(root, callbacks = {}) {
    this.root = root;
    this.callbacks = callbacks;
    this.lastLogHead = '';
    this.audioMuted = true;
    this.mobilePanel = 'scene';
    this.#render();
    this.#bind();
    this.#setMobilePanel('scene');
  }

  #render() {
    const telemetryMarkup = TELEMETRY_FIELDS.map(([field, label]) => `
      <div class="telemetry-item" data-telemetry-item="${field}">
        <span>${label}</span>
        <strong data-field="${field}">—</strong>
      </div>
    `).join('');

    const statesMarkup = STATE_SEQUENCE.map(([key, label], index) => `
      <div class="state-node" data-state-node="${key}" title="${key.replaceAll('_', ' ')}">
        <i>${String(index + 1).padStart(2, '0')}</i>
        <span>${label}</span>
      </div>
    `).join('');

    this.overlay = document.createElement('div');
    this.overlay.className = 'hmi';
    this.overlay.innerHTML = `
      <header class="topbar glass-panel">
        <div class="brand-block">
          <span class="brand-mark" aria-hidden="true"><b></b><b></b><b></b></span>
          <div>
            <p>HEARTY DIGITAL FIELD SYSTEMS</p>
            <h1>Onshore Rig <em>/</em> Casing Run Simulator</h1>
          </div>
        </div>
        <div class="state-readout" aria-live="polite">
          <span class="status-led" aria-hidden="true"></span>
          <div>
            <small>OPERATION STATE</small>
            <strong data-field="currentState">RIG READY</strong>
          </div>
        </div>
        <div class="primary-actions" role="group" aria-label="Primary simulation controls">
          <button class="control-button start" data-action="start" aria-label="Start casing operation">START</button>
          <button class="control-button" data-action="pause" aria-label="Pause casing operation">PAUSE</button>
          <button class="control-button" data-action="reset" aria-label="Reset simulator">RESET</button>
          <button class="control-button estop" data-action="estop" aria-label="Engage emergency stop">E-STOP</button>
        </div>
      </header>

      <nav class="mobile-dock-nav glass-panel" aria-label="Simulator panels">
        <button type="button" data-mobile-panel="ops" aria-controls="ops-dock" aria-expanded="false">
          <span>OPS</span><small>Controls</small>
        </button>
        <button type="button" class="scene-tab active" data-mobile-panel="scene" aria-expanded="true">
          <small>LIVE SCENE</small><strong data-field="currentState">RIG READY</strong>
        </button>
        <button type="button" data-mobile-panel="data" aria-controls="data-dock" aria-expanded="false">
          <span>DATA</span><small>Telemetry</small>
        </button>
      </nav>

      <aside id="ops-dock" class="left-dock panel-stack" aria-label="Operations controls">
        <section class="glass-panel control-panel">
          <div class="panel-heading">
            <div><small>OPS CONTROL</small><h2>Run Configuration</h2></div>
            <span class="live-chip">LIVE</span>
          </div>

          <label class="control-label" for="scenario-select">Scenario</label>
          <select id="scenario-select" data-control="scenario" aria-label="Simulation scenario">
            <option value="normal">Normal casing run</option>
            <option value="night_shift">Night shift</option>
            <option value="high_wind">High wind caution</option>
            <option value="tong_torque_fault">Tong torque fault</option>
            <option value="catwalk_delay">Catwalk delay</option>
            <option value="well_control_alert">Well control alert drill</option>
            <option value="safety_stand_down">Safety stand-down</option>
          </select>

          <div class="mode-speed-row">
            <button class="mode-toggle" data-action="mode" aria-label="Switch to manual mode"><span>AUTO</span><i aria-hidden="true"></i></button>
            <label class="speed-control">
              <span>SIM SPEED <b data-field="speedLabel">1.0x</b></span>
              <input data-control="speed" aria-label="Simulation speed" type="range" min="0.25" max="5" value="1" step="0.25" />
            </label>
          </div>
        </section>

        <section class="glass-panel camera-panel">
          <div class="panel-heading compact"><div><small>VIEW SYSTEM</small><h2>Camera Network</h2></div></div>
          <div class="camera-grid" role="group" aria-label="Camera presets">
            <button data-camera="Overview">Overview</button>
            <button data-camera="Rig Floor">Rig floor</button>
            <button data-camera="Catwalk / Racks">Catwalk / racks</button>
            <button data-camera="Traveling Block">Traveling block</button>
            <button data-camera="Power Tongs">Power tongs</button>
            <button data-camera="Driller Cabin">Driller cabin</button>
            <button data-camera="Wellbore Cutaway">Wellbore cutaway</button>
            <button data-camera="Top-Down Pad">Top-down pad</button>
            <button data-camera="Cinematic Orbit">Cinematic orbit</button>
          </div>
        </section>

        <section class="glass-panel manual-panel">
          <div class="panel-heading compact">
            <div><small>DIRECT CONTROL</small><h2>Manual Equipment</h2></div>
            <span class="manual-badge">AUTO LOCK</span>
          </div>
          <div class="manual-grid" role="group" aria-label="Manual equipment controls">
            <button data-manual="select">Select joint</button>
            <button data-manual="stage">Stage joint</button>
            <button data-manual="block-up">Block up</button>
            <button data-manual="block-down">Block down</button>
            <button data-manual="slips">Open slips</button>
            <button data-manual="elevator">Latch elevators</button>
            <button data-manual="tong-swing">Swing tongs in</button>
            <button data-manual="tong-clamp">Clamp tongs</button>
            <button data-manual="makeup">Apply rotation</button>
            <button data-manual="circulation">Start circulation</button>
            <button data-manual="safe">Route crew safe</button>
            <button data-action="audio" aria-label="Toggle synthesized rig audio">Audio: muted</button>
          </div>
        </section>
      </aside>

      <aside id="data-dock" class="right-dock panel-stack" aria-label="Telemetry and diagnostics">
        <section class="glass-panel telemetry-panel">
          <div class="panel-heading">
            <div><small>REAL-TIME DATA</small><h2>Rig Telemetry</h2></div>
            <span class="data-rate">10 Hz</span>
          </div>
          <div class="overall-progress">
            <div><span>CASING PROGRAM</span><strong data-field="progressLabel">0%</strong></div>
            <div class="progress-track"><i data-progress="operation"></i></div>
          </div>
          <div class="telemetry-grid">${telemetryMarkup}</div>
        </section>

        <section class="glass-panel minimap-panel">
          <div class="panel-heading compact">
            <div><small>PAD AWARENESS</small><h2>Live Site Map</h2></div>
            <span class="north-mark">N ↑</span>
          </div>
          <canvas id="pad-minimap" aria-label="Live schematic map of rig equipment and crew"></canvas>
          <div class="map-legend">
            <span><i class="crew-dot"></i>Crew</span>
            <span><i class="load-dot"></i>Active joint</span>
            <span><i class="zone-dot"></i>Safety zone</span>
          </div>
        </section>

        <section class="glass-panel log-panel">
          <div class="panel-heading compact">
            <div><small>DIAGNOSTICS</small><h2>Event Log</h2></div>
            <span data-field="logCount">0 EVENTS</span>
          </div>
          <div class="event-log" data-log aria-live="polite"></div>
        </section>
      </aside>

      <footer class="bottom-ribbon glass-panel">
        <div class="state-sequence">${statesMarkup}</div>
        <div class="state-progress-block">
          <span>STATE PROGRESS</span>
          <div class="progress-track thin"><i data-progress="state"></i></div>
          <strong data-field="stateProgressLabel">0%</strong>
        </div>
        <p>EDUCATIONAL VISUALIZATION · NOT AN OPERATING PROCEDURE OR FIELD-TRAINING SYSTEM</p>
      </footer>

      <div class="hotspot-layer" data-hotspot-layer></div>
    `;
    this.root.append(this.overlay);
    this.fieldElements = new Map();
    for (const element of this.overlay.querySelectorAll('[data-field]')) {
      const key = element.dataset.field;
      if (!this.fieldElements.has(key)) this.fieldElements.set(key, []);
      this.fieldElements.get(key).push(element);
    }
  }

  #bind() {
    this.overlay.addEventListener('click', (event) => {
      const mobileButton = event.target.closest('[data-mobile-panel]');
      if (mobileButton) {
        this.#setMobilePanel(mobileButton.dataset.mobilePanel);
        return;
      }

      const actionButton = event.target.closest('[data-action]');
      if (actionButton && !actionButton.disabled) {
        const action = actionButton.dataset.action;
        if (action === 'start') this.callbacks.onStart?.();
        if (action === 'pause') this.callbacks.onPause?.();
        if (action === 'reset') this.callbacks.onReset?.();
        if (action === 'estop') this.callbacks.onEstop?.();
        if (action === 'mode') this.callbacks.onMode?.();
        if (action === 'audio') this.callbacks.onAudio?.();
        return;
      }

      const cameraButton = event.target.closest('[data-camera]');
      if (cameraButton && !cameraButton.disabled) {
        this.callbacks.onCamera?.(cameraButton.dataset.camera);
        if (window.matchMedia('(max-width: 860px)').matches) this.#setMobilePanel('scene');
        return;
      }

      const manualButton = event.target.closest('[data-manual]');
      if (manualButton && !manualButton.disabled) this.callbacks.onManual?.(manualButton.dataset.manual);
    });

    this.overlay.querySelector('[data-control="speed"]').addEventListener('input', (event) => {
      if (!event.target.disabled) this.callbacks.onSpeed?.(Number(event.target.value));
    });
    this.overlay.querySelector('[data-control="scenario"]').addEventListener('change', (event) => {
      if (!event.target.disabled) this.callbacks.onScenario?.(event.target.value);
    });
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && window.matchMedia('(max-width: 860px)').matches) this.#setMobilePanel('scene');
    });
  }

  #setMobilePanel(panel) {
    const next = MOBILE_PANELS.has(panel) ? panel : 'scene';
    this.mobilePanel = next;
    this.overlay.querySelector('.left-dock')?.classList.toggle('mobile-open', next === 'ops');
    this.overlay.querySelector('.right-dock')?.classList.toggle('mobile-open', next === 'data');
    for (const button of this.overlay.querySelectorAll('[data-mobile-panel]')) {
      const active = button.dataset.mobilePanel === next;
      button.classList.toggle('active', active);
      button.setAttribute('aria-expanded', String(active));
    }
  }

  getMinimapCanvas() {
    return this.overlay.querySelector('#pad-minimap');
  }

  getHotspotLayer() {
    return this.overlay.querySelector('[data-hotspot-layer]');
  }

  setAudioMuted(muted) {
    this.audioMuted = muted;
    const button = this.overlay.querySelector('[data-action="audio"]');
    setButtonText(button, muted ? 'Audio: muted' : 'Audio: active');
    button.classList.toggle('active', !muted);
    button.setAttribute('aria-pressed', String(!muted));
  }

  update(snapshot, entries) {
    for (const [key, elements] of this.fieldElements.entries()) {
      const value = snapshot[key];
      if (value === undefined) continue;
      for (const element of elements) element.textContent = value;
    }

    const operationProgress = Math.max(0, Math.min(100, snapshot.operationProgress));
    const stateProgress = Math.max(0, Math.min(100, snapshot.stateProgress));
    this.overlay.querySelector('[data-progress="operation"]').style.width = `${operationProgress}%`;
    this.overlay.querySelector('[data-progress="state"]').style.width = `${stateProgress}%`;

    const eStop = snapshot.emergencyStopStatus === 'ENGAGED';
    const safetyLocked = Boolean(snapshot.safetyScenario);
    const isDanger = eStop || snapshot.tongFault || snapshot.wellControlStatus === 'ALERT DRILL';
    const isWarning = snapshot.windHold || snapshot.scenario === 'high_wind' || snapshot.scenario === 'catwalk_delay' || snapshot.scenario === 'safety_stand_down';
    const stateReadout = this.overlay.querySelector('.state-readout');
    const mobileState = this.overlay.querySelector('[data-mobile-panel="scene"]');
    for (const element of [stateReadout, mobileState]) {
      element?.classList.toggle('danger', Boolean(isDanger));
      element?.classList.toggle('warning', !isDanger && Boolean(isWarning));
    }
    for (const stateField of this.fieldElements.get('currentState') || []) {
      stateField.setAttribute('title', snapshot.currentState);
    }

    const startButton = this.overlay.querySelector('[data-action="start"]');
    const pauseButton = this.overlay.querySelector('[data-action="pause"]');
    const resetButton = this.overlay.querySelector('[data-action="reset"]');
    const eStopButton = this.overlay.querySelector('[data-action="estop"]');
    setButtonText(pauseButton, snapshot.paused ? 'RESUME' : 'PAUSE');
    startButton.disabled = eStop || safetyLocked || snapshot.tongFault || snapshot.running;
    pauseButton.disabled = !snapshot.running || eStop || safetyLocked;
    resetButton.disabled = false;
    eStopButton.disabled = eStop;
    startButton.title = eStop ? 'Reset is required after E-stop.'
      : safetyLocked ? 'Clear the active safety scenario before starting.'
        : snapshot.tongFault ? 'Release the tong fault manually or reset.'
          : snapshot.running ? 'Operation is already active.' : 'Start casing operation.';
    pauseButton.title = pauseButton.disabled ? 'Pause is available while an operation is running.' : (snapshot.paused ? 'Resume operation.' : 'Pause operation.');

    const modeButton = this.overlay.querySelector('[data-action="mode"]');
    modeButton.disabled = eStop || safetyLocked;
    modeButton.classList.toggle('manual', snapshot.mode === 'manual');
    modeButton.querySelector('span').textContent = snapshot.mode.toUpperCase();
    modeButton.setAttribute('aria-label', `Switch to ${snapshot.mode === 'auto' ? 'manual' : 'auto'} mode`);
    modeButton.setAttribute('aria-pressed', String(snapshot.mode === 'manual'));

    const speedControl = this.overlay.querySelector('[data-control="speed"]');
    speedControl.disabled = eStop;
    if (Math.abs(Number(speedControl.value) - snapshot.speed) > 0.001) speedControl.value = snapshot.speed;
    const scenarioControl = this.overlay.querySelector('[data-control="scenario"]');
    scenarioControl.disabled = eStop || snapshot.tongFault;
    if (scenarioControl.value !== snapshot.scenario) scenarioControl.value = snapshot.scenario;

    for (const button of this.overlay.querySelectorAll('[data-camera]')) {
      const active = button.dataset.camera === snapshot.activeCamera;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }

    const manualAvailable = snapshot.mode === 'manual' && !eStop && !safetyLocked;
    const manualBadge = this.overlay.querySelector('.manual-badge');
    let manualBadgeText = 'DIRECT';
    if (eStop) manualBadgeText = 'E-STOP LOCK';
    else if (safetyLocked) manualBadgeText = 'SAFETY LOCK';
    else if (snapshot.mode !== 'manual') manualBadgeText = 'AUTO LOCK';
    else if (snapshot.tongFault) manualBadgeText = 'FAULT RELEASE';
    else if (snapshot.manualBusy) manualBadgeText = 'BUSY';
    setButtonText(manualBadge, manualBadgeText);
    manualBadge.classList.toggle('danger', eStop || snapshot.tongFault);
    manualBadge.classList.toggle('ready', manualAvailable && !snapshot.tongFault && !snapshot.manualBusy);

    const manualButtons = new Map(
      [...this.overlay.querySelectorAll('[data-manual]')].map((button) => [button.dataset.manual, button]),
    );
    for (const [command, button] of manualButtons) {
      const faultRestricted = snapshot.tongFault && command !== 'tong-clamp';
      button.disabled = !manualAvailable || faultRestricted || (command === 'stage' && snapshot.manualBusy);
      button.title = !manualAvailable
        ? 'Switch to Manual mode to enable direct equipment control.'
        : faultRestricted ? 'Only manual tong release is permitted while the torque fault is latched.' : '';
    }
    const selectButton = manualButtons.get('select');
    if (selectButton) selectButton.disabled ||= snapshot.hasCurrentJoint || snapshot.jointsRemaining <= 0;
    const stageButton = manualButtons.get('stage');
    if (stageButton && snapshot.currentJointStatus === 'STAGED') stageButton.disabled = true;

    setButtonText(manualButtons.get('slips'), snapshot.slipsTargetClosed ? 'Open slips' : 'Close slips');
    setButtonText(manualButtons.get('elevator'), snapshot.elevatorTargetLatched ? 'Unlatch elevators' : 'Latch elevators');
    setButtonText(manualButtons.get('tong-swing'), snapshot.tongsTargetEngaged ? 'Swing tongs out' : 'Swing tongs in');
    setButtonText(manualButtons.get('tong-clamp'), snapshot.tongsTargetClamped ? 'Release tongs' : 'Clamp tongs');
    setButtonText(manualButtons.get('circulation'), snapshot.circulation ? 'Stop circulation' : 'Start circulation');
    manualButtons.get('slips')?.classList.toggle('active', snapshot.slipsTargetClosed);
    manualButtons.get('elevator')?.classList.toggle('active', snapshot.elevatorTargetLatched);
    manualButtons.get('tong-swing')?.classList.toggle('active', snapshot.tongsTargetEngaged);
    manualButtons.get('tong-clamp')?.classList.toggle('active', snapshot.tongsTargetClamped);
    manualButtons.get('circulation')?.classList.toggle('active', snapshot.circulation);

    for (const node of this.overlay.querySelectorAll('[data-state-node]')) {
      node.classList.toggle('active', node.dataset.stateNode === snapshot.stateKey);
      const activeIndex = STATE_SEQUENCE.findIndex(([key]) => key === snapshot.stateKey);
      const nodeIndex = STATE_SEQUENCE.findIndex(([key]) => key === node.dataset.stateNode);
      node.classList.toggle('complete', nodeIndex < activeIndex || (snapshot.stateKey === 'CYCLE_COMPLETE' && nodeIndex <= activeIndex));
    }

    const statusFields = ['slipStatus', 'elevatorStatus', 'tongStatus', 'crewSafetyStatus', 'wellControlStatus', 'emergencyStopStatus'];
    for (const field of statusFields) {
      const item = this.overlay.querySelector(`[data-telemetry-item="${field}"]`);
      const value = String(snapshot[field] || '');
      const danger = /FAULT|ENGAGED|ALERT|CHECK|E-STOP/.test(value) && !/ENGAGED · CLAMPED/.test(value);
      const good = /LOCKED|LATCHED|CLEAR|NORMAL/.test(value);
      item?.classList.toggle('danger', danger);
      item?.classList.toggle('good', good && !danger);
    }

    this.#updateLog(entries);
  }

  #updateLog(entries) {
    const head = entries[0]?.id || '';
    if (head === this.lastLogHead && entries.length) return;
    this.lastLogHead = head;
    const log = this.overlay.querySelector('[data-log]');
    log.innerHTML = entries.slice(0, 16).map((entry) => `
      <article class="log-entry ${escapeHtml(entry.level)}">
        <time>${escapeHtml(entry.time)}</time>
        <p>${escapeHtml(entry.message)}</p>
      </article>
    `).join('');
    const count = this.fieldElements.get('logCount')?.[0];
    if (count) count.textContent = `${entries.length} EVENT${entries.length === 1 ? '' : 'S'}`;
  }
}
````

## `src/ui/Hotspots.js`

````javascript
import * as THREE from 'three';
import { worldToScreen } from '../utils/math.js';

const worldPosition = new THREE.Vector3();

export class Hotspots {
  constructor({ layer, camera, renderer, site }) {
    this.layer = layer;
    this.camera = camera;
    this.renderer = renderer;
    this.site = site;
    this.hotspots = [];
    this.#createHotspots();
  }

  #createHotspots() {
    const specs = [
      {
        name: 'Rig Floor',
        object: () => this.site.rigFloor.group,
        offset: [8, 11, 7],
        status: (s) => `${s.crewSafetyStatus} · ${s.stateKey.replaceAll('_', ' ')}`,
      },
      {
        name: 'Well Center',
        object: () => this.site.rigFloor.rotary,
        offset: [0, 2.8, 0],
        status: (s) => `${s.slipStatus} slips · ${s.depthLabel}`,
      },
      {
        name: 'Traveling Block',
        object: () => this.site.hoist.travelingBlock,
        offset: [0, 1.7, 0],
        status: (s) => `${s.blockHeightLabel} · ${s.hookloadLabel}`,
      },
      {
        name: 'Top Drive / Elevators',
        object: () => this.site.hoist.topDrive,
        offset: [0, -1.8, 0],
        status: (s) => `${s.elevatorStatus} · ${s.currentJointId}`,
      },
      {
        name: 'Power Tongs',
        object: () => this.site.powerTongs.head,
        offset: [0, 1.5, 0],
        status: (s) => `${s.tongStatus} · ${s.torqueLabel}`,
      },
      {
        name: 'Casing Slips',
        object: () => this.site.slips.group,
        offset: [1.8, 1.0, 0],
        status: (s) => `${s.slipStatus} · string ${s.casingDepth.toFixed(0)} ft`,
      },
      {
        name: 'Hydraulic Catwalk',
        object: () => this.site.catwalk.carriage,
        offset: [0, 1.6, 0],
        status: (s) => `${s.catwalkStatus} · ${s.jointsRemaining} queued`,
      },
      {
        name: 'Casing Racks',
        object: () => this.site.pipeRack.group,
        offset: [37, 4, -12],
        status: (s) => `${s.jointsRemaining} joints available`,
      },
      {
        name: 'Driller Cabin',
        object: () => this.site.props.doghouse,
        offset: [-7.3, 13.5, -3],
        status: (s) => `Driller monitoring · ${s.mode.toUpperCase()}`,
      },
      {
        name: 'Mud Pumps',
        object: () => this.site.mudSystem.pumps[0],
        offset: [0, 3.2, 0],
        status: (s) => `${s.mudPumpStatus} · ${s.standpipeLabel}`,
      },
      {
        name: 'BOP / Wellhead',
        object: () => this.site.props.bop,
        offset: [0, 4.6, 0],
        status: (s) => `${s.wellControlStatus} · visual drill system`,
      },
      {
        name: 'Stabbing Board',
        object: () => this.site.mast.stabbingBoard,
        offset: [0, 29.5, 0],
        status: () => `${this.site.workers.derrickhand.status}`,
      },
      {
        name: 'Active Casing Joint',
        object: (s) => this.site.pipeRack.joints.find((joint) => joint.id === s.currentJointId && joint.group.visible)?.group || null,
        offset: [0, 1.2, 0],
        status: (s) => `${s.currentJointId} · ${s.currentJointStatus}`,
      },
      {
        name: 'Roughneck Crew',
        object: () => this.site.workers.floorhandA.group,
        offset: [0, 4.2, 0],
        status: (s) => `${s.crewSafetyStatus} · coordinated state actions`,
      },
      {
        name: 'Safety Zone',
        object: () => this.site.safetyZones.wellZone,
        offset: [5.2, 0.5, 0],
        status: (s) => `Load zone · ${s.crewSafetyStatus}`,
      },
    ];

    for (const spec of specs) {
      const element = document.createElement('button');
      element.className = 'hotspot';
      element.type = 'button';
      element.setAttribute('aria-label', spec.name);
      element.setAttribute('aria-pressed', 'false');
      element.innerHTML = `
        <span class="hotspot-dot"><i></i></span>
        <span class="hotspot-card"><b>${spec.name}</b><small></small></span>
      `;
      element.addEventListener('click', (event) => {
        event.stopPropagation();
        const pinned = !element.classList.contains('pinned');
        for (const hotspot of this.hotspots) {
          hotspot.element.classList.remove('pinned');
          hotspot.element.setAttribute('aria-pressed', 'false');
        }
        element.classList.toggle('pinned', pinned);
        element.setAttribute('aria-pressed', String(pinned));
      });
      element.addEventListener('pointerdown', (event) => event.stopPropagation());
      this.layer.append(element);
      this.hotspots.push({ ...spec, element, offsetVector: new THREE.Vector3(...spec.offset) });
    }
  }

  update(snapshot) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    for (const hotspot of this.hotspots) {
      const object = hotspot.object(snapshot);
      if (!object || !object.visible) {
        hotspot.element.hidden = true;
        hotspot.element.classList.remove('pinned');
        hotspot.element.setAttribute('aria-pressed', 'false');
        continue;
      }

      object.getWorldPosition(worldPosition);
      worldPosition.add(hotspot.offsetVector);
      const screen = worldToScreen(worldPosition, this.camera, rect.width, rect.height);
      const inBounds = screen.visible
        && screen.x > 4
        && screen.x < rect.width - 4
        && screen.y > 4
        && screen.y < rect.height - 4;
      hotspot.element.hidden = !inBounds;
      if (!inBounds) continue;

      const status = hotspot.status(snapshot);
      hotspot.element.style.transform = `translate3d(${screen.x}px, ${screen.y}px, 0)`;
      hotspot.element.querySelector('small').textContent = status;
      hotspot.element.setAttribute('aria-label', `${hotspot.name}: ${status}`);
      hotspot.element.classList.toggle('alert', /FAULT|ALERT|CHECK|E-STOP/.test(status));
      hotspot.element.classList.toggle('align-right', screen.x > rect.width - 240);
      hotspot.element.classList.toggle('align-below', screen.y < 82);
      hotspot.element.classList.toggle('align-above', screen.y > rect.height - 82);
    }
  }
}
````

## `src/ui/Minimap.js`

````javascript
export class Minimap {
  constructor(canvas, site) {
    this.canvas = canvas;
    this.site = site;
    this.context = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.pixelRatio = 1;
  }

  #resize() {
    const rect = this.canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * ratio));
    const height = Math.max(1, Math.round(rect.height * ratio));
    if (width === this.canvas.width && height === this.canvas.height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.width = rect.width;
    this.height = rect.height;
    this.pixelRatio = ratio;
  }

  #map(x, z) {
    return {
      x: ((x + 50) / 100) * this.width,
      y: ((38 - z) / 76) * this.height,
    };
  }

  #rectWorld(ctx, x, z, width, depth, fill, stroke = null) {
    const a = this.#map(x - width / 2, z + depth / 2);
    const b = this.#map(x + width / 2, z - depth / 2);
    ctx.fillStyle = fill;
    ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    }
  }

  #circleWorld(ctx, x, z, radius, fill, stroke = null, lineWidth = 1) {
    const point = this.#map(x, z);
    const scale = this.width / 100;
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius * scale, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  draw(snapshot) {
    this.#resize();
    const ctx = this.context;
    ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, 'rgba(12, 29, 38, 0.98)');
    gradient.addColorStop(1, 'rgba(5, 15, 21, 0.98)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.strokeStyle = 'rgba(114, 168, 181, 0.12)';
    ctx.lineWidth = 1;
    for (let x = -40; x <= 40; x += 10) {
      const a = this.#map(x, -38);
      const b = this.#map(x, 38);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let z = -30; z <= 30; z += 10) {
      const a = this.#map(-50, z);
      const b = this.#map(50, z);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    this.#rectWorld(ctx, 35, -18, 17, 95, 'rgba(91, 78, 65, 0.44)', 'rgba(185, 165, 138, 0.2)');
    this.#rectWorld(ctx, 0, 0, 22, 18, 'rgba(111, 133, 141, 0.74)', 'rgba(229, 241, 244, 0.65)');
    this.#rectWorld(ctx, 19, 0, 24, 5, 'rgba(229, 119, 37, 0.38)', 'rgba(245, 184, 32, 0.72)');
    this.#rectWorld(ctx, 36.5, 0, 14, 29, 'rgba(95, 119, 128, 0.38)', 'rgba(149, 177, 185, 0.55)');
    this.#rectWorld(ctx, -18.5, 10, 26, 19, 'rgba(31, 93, 122, 0.32)', 'rgba(64, 215, 227, 0.52)');
    this.#rectWorld(ctx, -26, 25, 31, 5, 'rgba(232, 110, 37, 0.25)', 'rgba(232, 110, 37, 0.52)');

    this.#circleWorld(ctx, 0, 0, 5.2, 'rgba(245, 184, 32, 0.08)', 'rgba(245, 184, 32, 0.68)', 1.2);
    this.#circleWorld(ctx, -20, -23, 4.6, 'rgba(74, 214, 133, 0.08)', 'rgba(74, 214, 133, 0.64)', 1.2);
    this.#circleWorld(ctx, 0, 0, 0.9, '#f5b820', '#fff2b1', 1);

    ctx.font = '600 8px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(230, 241, 244, 0.78)';
    const labels = [
      ['RIG FLOOR', 0, -8],
      ['CATWALK', 20, -4],
      ['CASING RACKS', 37, 15],
      ['MUD SYSTEM', -21, 19],
      ['MUSTER', -20, -29],
      ['VEHICLE AREA', 35, -30],
    ];
    for (const [label, x, z] of labels) {
      const point = this.#map(x, z);
      ctx.fillText(label, point.x, point.y);
    }

    for (const worker of Object.values(this.site.workers)) {
      const position = worker.group.position;
      const point = this.#map(position.x, position.z);
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = snapshot.crewSafetyStatus === 'CHECK ZONE' ? '#ff5b45' : '#4ad685';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    const activeJoint = this.site.pipeRack.joints.find((joint) => joint.id === snapshot.currentJointId && joint.group.visible);
    if (activeJoint) {
      const point = this.#map(activeJoint.group.position.x, activeJoint.group.position.z);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(-activeJoint.group.rotation.z);
      ctx.fillStyle = '#40d7e3';
      ctx.fillRect(-7, -1.8, 14, 3.6);
      ctx.strokeStyle = '#d9fbff';
      ctx.strokeRect(-7, -1.8, 14, 3.6);
      ctx.restore();
    }

    const block = this.#map(this.site.hoist.lateralOffset, 0);
    ctx.fillStyle = '#e86e25';
    ctx.fillRect(block.x - 3.5, block.y - 3.5, 7, 7);

    const windOrigin = this.#map(-43, 30);
    const length = 18;
    const dx = Math.cos(snapshot.windDirection) * length;
    const dy = -Math.sin(snapshot.windDirection) * length;
    ctx.strokeStyle = snapshot.windSpeed > 30 ? '#f5b820' : '#40d7e3';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(windOrigin.x, windOrigin.y);
    ctx.lineTo(windOrigin.x + dx, windOrigin.y + dy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(windOrigin.x + dx, windOrigin.y + dy, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 8px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${snapshot.windSpeed.toFixed(0)} mph`, windOrigin.x - 4, windOrigin.y + 12);

    ctx.strokeStyle = 'rgba(64, 215, 227, 0.28)';
    ctx.strokeRect(0.5, 0.5, this.width - 1, this.height - 1);
  }
}
````

## `src/utils/animation.js`

````javascript
import { saturate, easeInOutCubic } from './math.js';

export class Tween {
  constructor({ duration = 1, onUpdate, onComplete, ease = easeInOutCubic }) {
    this.duration = Math.max(0.001, duration);
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
    this.ease = ease;
    this.elapsed = 0;
    this.finished = false;
  }

  update(dt) {
    if (this.finished) return true;
    this.elapsed += dt;
    const raw = saturate(this.elapsed / this.duration);
    this.onUpdate?.(this.ease(raw), raw);
    if (raw >= 1) {
      this.finished = true;
      this.onComplete?.();
    }
    return this.finished;
  }
}

export class TweenManager {
  constructor() {
    this.tweens = new Set();
  }

  add(options) {
    const tween = new Tween(options);
    this.tweens.add(tween);
    return tween;
  }

  clear() {
    this.tweens.clear();
  }

  update(dt) {
    for (const tween of this.tweens) {
      if (tween.update(dt)) this.tweens.delete(tween);
    }
  }
}
````

## `src/utils/geometry.js`

````javascript
import * as THREE from 'three';

const shared = {
  steel: new THREE.MeshStandardMaterial({ color: 0x66747d, metalness: 0.75, roughness: 0.32 }),
  darkSteel: new THREE.MeshStandardMaterial({ color: 0x232f36, metalness: 0.72, roughness: 0.38 }),
  galvanized: new THREE.MeshStandardMaterial({ color: 0xaeb8bd, metalness: 0.8, roughness: 0.25 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xf5b820, metalness: 0.25, roughness: 0.5 }),
  orange: new THREE.MeshStandardMaterial({ color: 0xe86e25, metalness: 0.2, roughness: 0.55 }),
  red: new THREE.MeshStandardMaterial({ color: 0xb8272f, metalness: 0.2, roughness: 0.5 }),
  blue: new THREE.MeshStandardMaterial({ color: 0x1b5d7a, metalness: 0.35, roughness: 0.5 }),
  white: new THREE.MeshStandardMaterial({ color: 0xe9eef0, metalness: 0.08, roughness: 0.55 }),
  black: new THREE.MeshStandardMaterial({ color: 0x11171a, metalness: 0.25, roughness: 0.65 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x131719, metalness: 0.02, roughness: 0.9 }),
};

export function material(name) {
  return shared[name] || shared.steel;
}

export function mesh(geometry, mat, { cast = true, receive = true } = {}) {
  const result = new THREE.Mesh(geometry, mat);
  result.castShadow = cast;
  result.receiveShadow = receive;
  return result;
}

export function box(size, mat = shared.steel, options) {
  return mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), mat, options);
}

export function cylinder(radius, height, mat = shared.steel, radialSegments = 20, options) {
  return mesh(new THREE.CylinderGeometry(radius, radius, height, radialSegments), mat, options);
}

export function beamBetween(a, b, thickness = 0.18, mat = shared.steel) {
  const start = a instanceof THREE.Vector3 ? a : new THREE.Vector3(...a);
  const end = b instanceof THREE.Vector3 ? b : new THREE.Vector3(...b);
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const result = box([thickness, length, thickness], mat);
  result.position.copy(start).add(end).multiplyScalar(0.5);
  result.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return result;
}

export function addRail(group, start, end, height = 1.15, mat = shared.yellow) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const topA = a.clone().add(new THREE.Vector3(0, height, 0));
  const topB = b.clone().add(new THREE.Vector3(0, height, 0));
  group.add(beamBetween(a, topA, 0.09, mat));
  group.add(beamBetween(b, topB, 0.09, mat));
  group.add(beamBetween(topA, topB, 0.09, mat));
  group.add(beamBetween(a.clone().lerp(topA, 0.52), b.clone().lerp(topB, 0.52), 0.07, mat));
}

export function makeTextSprite(text, {
  foreground = '#e8f2f4',
  background = 'rgba(3, 13, 18, 0.86)',
  border = '#40d7e3',
  scale = [3.5, 0.85, 1],
  font = '600 44px Arial',
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = background;
  context.fillRect(4, 4, canvas.width - 8, canvas.height - 8);
  context.strokeStyle = border;
  context.lineWidth = 4;
  context.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
  context.fillStyle = foreground;
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(...scale);
  return sprite;
}

export function addBoltRing(group, radius, y, count = 12, boltRadius = 0.06, mat = shared.darkSteel) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const bolt = cylinder(boltRadius, 0.16, mat, 10);
    bolt.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    group.add(bolt);
  }
}

export function disposeObject(root) {
  root.traverse((child) => {
    child.geometry?.dispose?.();
    if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose?.());
    else child.material?.dispose?.();
  });
}
````

## `src/utils/ids.js`

````javascript
export const jointId = (index) => `CSG-${String(index + 1).padStart(3, '0')}`;

export const timestamp = () => new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
}).format(new Date());
````

## `src/utils/math.js`

````javascript
import * as THREE from 'three';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const saturate = (value) => clamp(value, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, value) => (a === b ? 0 : (value - a) / (b - a));
export const remap = (inA, inB, outA, outB, value) => lerp(outA, outB, saturate(invLerp(inA, inB, value)));
export const smoothstep = (t) => {
  const x = saturate(t);
  return x * x * (3 - 2 * x);
};
export const smootherstep = (t) => {
  const x = saturate(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const easeInOutCubic = (t) => {
  const x = saturate(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));
export const formatNumber = (value, digits = 0) => Number(value).toLocaleString(undefined, {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits,
});
export const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds)) return '--:--';
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export function quadraticBezier3(out, a, b, c, t) {
  const inv = 1 - t;
  out.set(
    inv * inv * a.x + 2 * inv * t * b.x + t * t * c.x,
    inv * inv * a.y + 2 * inv * t * b.y + t * t * c.y,
    inv * inv * a.z + 2 * inv * t * b.z + t * t * c.z,
  );
  return out;
}

export function angleLerp(a, b, t) {
  let delta = (b - a + Math.PI) % (Math.PI * 2) - Math.PI;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return a + delta * t;
}

export function worldToScreen(position, camera, width, height) {
  const projected = position.clone().project(camera);
  return {
    x: (projected.x * 0.5 + 0.5) * width,
    y: (-projected.y * 0.5 + 0.5) * height,
    visible: projected.z > -1 && projected.z < 1,
  };
}

export function vec3(value) {
  if (value instanceof THREE.Vector3) return value.clone();
  return new THREE.Vector3(value[0], value[1], value[2]);
}
````

