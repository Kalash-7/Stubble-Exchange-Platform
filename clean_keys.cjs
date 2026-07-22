const fs = require('fs');
const glob = require('glob');
const path = require('path');

const files = glob.sync('src/**/*.{js,jsx}');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  // Replace keys
  content = content.replace(/stubble_listings(?!\w)/g, 'stubble_listings_clear');
  content = content.replace(/stubble_orders(?!\w)/g, 'stubble_orders_clear');
  content = content.replace(/stubble_wishlist(?!\w)/g, 'stubble_wishlist_clear');
  content = content.replace(/farmer_profile(?!\w)/g, 'farmer_profile_clear');
  content = content.replace(/buyer_profile(?!\w)/g, 'buyer_profile_clear');
  content = content.replace(/transporter_profile(?!\w)/g, 'transporter_profile_clear');

  // Empty profiles
  if(file.includes('BuyerDashboard.jsx')) {
    content = content.replace(/name: "Priya Sharma"/g, 'name: ""');
    content = content.replace(/email: "priya@email.com"/g, 'email: ""');
    content = content.replace(/phone: "\+91 98765 43210"/g, 'phone: ""');
    content = content.replace(/organization: "Green Energy Solutions"/g, 'organization: ""');
    content = content.replace(/industry: "biogas"/g, 'industry: ""');
    content = content.replace(/location: "Punjab, India"/g, 'location: ""');
  }

  if(file.includes('FarmerDashboard.jsx')) {
    content = content.replace(/name: "Harpreet Singh"/g, 'name: ""');
    content = content.replace(/email: "harpreet@email.com"/g, 'email: ""');
    content = content.replace(/phone: "\+91 98765 43210"/g, 'phone: ""');
    content = content.replace(/organization: "Harpreet Farms"/g, 'organization: ""');
    content = content.replace(/industry: "agriculture"/g, 'industry: ""');
    content = content.replace(/location: "Punjab, India"/g, 'location: ""');
  }

  if(file.includes('TransporterDashboard.jsx')) {
    content = content.replace(/name: "Ramesh Singh"/g, 'name: ""');
    content = content.replace(/email: "ramesh\.transporter@email\.com"/g, 'email: ""');
    content = content.replace(/phone: "\+91 98765 11111"/g, 'phone: ""');
    content = content.replace(/district: "Ludhiana"/g, 'district: ""');
    content = content.replace(/region: "Central"/g, 'region: ""');
    content = content.replace(/capacityKg: "5000"/g, 'capacityKg: ""');
  }

  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated ' + file);
  }
});
