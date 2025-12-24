import React from 'react';
import Users from './components/Users';

function App() {
  return (
    <div className="app">
      <Users />
      {/* REDIS_HOST=redis-18260.c325.us-east-1-4.ec2.cloud.redislabs.com
REDIS_PORT=18260
REDIS_PASSWORD=LJnr4MHvtcs5lPZxHQRmxTSPl8RcFbi1  */}
    </div>
  );
}

export default App;
