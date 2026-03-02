import React from 'react';
var Config = require('../config');

export default function fetchWrapper(auth, endpoint, body, contentType) {
  const config = {
    method: 'GET',
    headers: {},
  };

  if (body) {
    config.method = body.method || 'POST';
    const data = config.method !== 'POST' ? body.data : body;
    if (contentType === 'JSON') {
      config.body = JSON.stringify(data);
      config.headers['Content-Type'] = 'application/json';
    } else {
      config.body = data;
    }
  }

  // add token
  const token = auth.state.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return fetch(`${Config.serverUrl}${endpoint}`, config).then(
    async (response) => {
      const data = await response.json();
      if (response.ok) {
        return data;
      } else {
        //(window && window.location && !/^localhost$/.test(window.location.hostname))
        if (response.status === 401) {
          auth.dispatch({ type: 'LOGOUT' });
        }

        return Promise.reject(data.detail);
      }
    }
  );
}
