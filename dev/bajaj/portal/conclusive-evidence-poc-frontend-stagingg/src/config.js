//let serverUrl = 'https://development.vitrayatech.com/api/cev';
// let serverUrl = 'https://sandbox.vitrayatech.com/api/cev';
//let serverUrl = 'https://staging.vitrayatech.com/api/cev';
//let apiVersion = 'v0.3.0';
//let apiVersion = 'v1';
//let baseName = '';

// if (window && window.location) {
//   const hostname = window.location.hostname;

//   if (hostname === 'localhost') {
//     serverUrl = `${serverUrl}/${apiVersion}`;
//     baseName = `/apps/cev-ui/${apiVersion}`;
//   } else {
//     if (
//       /^(development|staging|sandbox|services).vitrayatech.com$/.test(hostname)
//     ) {
//       serverUrl = `https://${hostname}/api/cev`;
//       baseName = '';
//     }

//     let match = window.location.pathname.match(
//       /\/apps\/cev-ui\/(v\d+\.?\d*\.?\d*)\//
//     );
//     if (match && match.length > 1 && match[1]) {
//       apiVersion = match[1];
//       serverUrl = `${serverUrl}/${apiVersion}`;
//       baseName = `/apps/cev-ui/${apiVersion}`;
//     }
//   }
// }

// serverUrl = 'http://localhost:5000';

module.exports = {
  serverUrl: process.env.REACT_APP_API_URL,
  baseName: process.env.PUBLIC_URL,
  apiVersion: process.env.REACT_APP_API_VERSION,
};
