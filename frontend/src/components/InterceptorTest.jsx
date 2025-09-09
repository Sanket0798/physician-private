// Temporary component for manual testing of axios interceptors
import React, { useState } from 'react';
import api from '../api/axios.js';
import { TokenStorage } from '../lib/auth.js';

const InterceptorTest = () => {
  const [response, setResponse] = useState('');
  const [hasToken, setHasToken] = useState(false);

  const checkToken = () => {
    const token = TokenStorage.getToken();
    setHasToken(!!token);
    console.log('Current token:', token);
  };

  const setTestToken = () => {
    const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiMTIzIiwiZW1haWwiOiJ0ZXN0QGV4YW1wbGUuY29tIiwicm9sZSI6IlNhbGVzUGVyc29uIiwiaWF0IjoxNzA5NTUwMDAwLCJleHAiOjk5OTk5OTk5OTl9.test-signature';
    TokenStorage.setToken(testToken);
    setHasToken(true);
    console.log('Test token set');
  };

  const clearToken = () => {
    TokenStorage.removeToken();
    setHasToken(false);
    console.log('Token cleared');
  };

  const testRequest = async () => {
    try {
      console.log('Making test request...');
      console.log('Check Network tab in DevTools to see headers!');
      
      const result = await api.get('/health');
      setResponse(JSON.stringify(result, null, 2));
      console.log('Response:', result);
    } catch (error) {
      setResponse(`Error: ${error.message}`);
      console.error('Request failed:', error);
    }
  };

  React.useEffect(() => {
    checkToken();
  }, []);

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <h3>Axios Interceptor Manual Test</h3>
      
      <div style={{ marginBottom: '10px' }}>
        <strong>Token Status:</strong> {hasToken ? '✅ Token Present' : '❌ No Token'}
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button onClick={setTestToken} style={{ marginRight: '10px' }}>
          Set Test Token
        </button>
        <button onClick={clearToken} style={{ marginRight: '10px' }}>
          Clear Token
        </button>
        <button onClick={checkToken}>
          Check Token
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button onClick={testRequest} style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none' }}>
          Make Test Request (Check Network Tab!)
        </button>
      </div>

      <div>
        <h4>Instructions:</h4>
        <ol>
          <li>Open Browser DevTools → Network tab</li>
          <li>Click "Clear Token" and then "Make Test Request"</li>
          <li>Check the request headers - should have NO Authorization header</li>
          <li>Click "Set Test Token" and then "Make Test Request"</li>
          <li>Check the request headers - should have Authorization: Bearer ...</li>
        </ol>
      </div>

      {response && (
        <div style={{ marginTop: '20px' }}>
          <h4>Response:</h4>
          <pre style={{ backgroundColor: '#f5f5f5', padding: '10px', overflow: 'auto' }}>
            {response}
          </pre>
        </div>
      )}
    </div>
  );
};

export default InterceptorTest;