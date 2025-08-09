import React from 'react';
import ReactDOM from 'react-dom/client';
import StatesApp from './StatesApp';

const container = document.getElementById('root-states');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(
    <React.StrictMode>
      <StatesApp />
    </React.StrictMode>
  );
}

