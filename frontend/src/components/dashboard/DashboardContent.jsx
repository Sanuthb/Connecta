import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';

const DashboardContent = () => {
  return (
    <div className="flex h-full">
      {/* Main Content - Now uses React Router Outlet for sub-routes */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;
