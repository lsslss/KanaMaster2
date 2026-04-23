import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Practice } from './pages/Practice';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/stable" element={<Practice mode="stable" />} />
        <Route path="/lab" element={<Practice mode="lab" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
