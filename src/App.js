import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import BookingList from './components/BookingList';
import BookingForm from './components/BookingForm';

import headerImage from './assets/header.png';
import logoImage from './assets/logo.png';
import iconUser from './assets/icon-user.png';


function App() {
  const [refresh, setRefresh] = useState(false);

  const triggerRefresh = () => {
    setRefresh(!refresh);
  };

  return (
      <div>
        <img src={headerImage} alt="Header" className="form-header-image" />
        <img src={iconUser} alt="User" width={90} className="form-header-user" />
        <Routes>
          <Route path="/" element={<BookingList key={refresh} />} />
          <Route path="/booking" element={<BookingForm onSubmitSuccess={triggerRefresh} />} />  
          <Route path="/booking/:id" element={<BookingForm onSubmitSuccess={triggerRefresh} />} />
        </Routes>
      </div>
  );
}

export default App;
