/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "6aa3d1e1b1cb61060950a3e1809c74be"
  }, {
    "url": "pwa-512x512.png",
    "revision": "38b1a9b1b3a09542d66c6cd3fffbd00c"
  }, {
    "url": "pwa-192x192.png",
    "revision": "8f57fe15d2c7306226d9b55e1b6d48ea"
  }, {
    "url": "index.html",
    "revision": "5362b3af0c1ce9b21ad0336fa1a15da8"
  }, {
    "url": "icon.svg",
    "revision": "fc01bea4c68624a5afb1d78593e93e42"
  }, {
    "url": "favicon.ico",
    "revision": "ffc059fcac17465ab93f93f33e0cf7af"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "fe29750b27c13ce4e2ef954a165d5be8"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/web-CD3AxaSE.js",
    "revision": null
  }, {
    "url": "assets/index-gD2s8fTw.js",
    "revision": null
  }, {
    "url": "assets/index-CVe0V6oT.css",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "fe29750b27c13ce4e2ef954a165d5be8"
  }, {
    "url": "favicon.ico",
    "revision": "ffc059fcac17465ab93f93f33e0cf7af"
  }, {
    "url": "icon.svg",
    "revision": "fc01bea4c68624a5afb1d78593e93e42"
  }, {
    "url": "manifest.json",
    "revision": "77ad375fe7ffd2ce59e95151ed3734c0"
  }, {
    "url": "pwa-192x192.png",
    "revision": "8f57fe15d2c7306226d9b55e1b6d48ea"
  }, {
    "url": "pwa-512x512.png",
    "revision": "38b1a9b1b3a09542d66c6cd3fffbd00c"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "6aa3d1e1b1cb61060950a3e1809c74be"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/^\/api/]
  }));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
