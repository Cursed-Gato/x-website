import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import StatesApp from './states/StatesApp';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/states" element={<StatesApp />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
