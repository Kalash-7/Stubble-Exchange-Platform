const req = {
  buyer: {
    name: "Buyer Name",
    industry: "Energy",
    organization: "Green Energy Co.",
    location: "Noida, Uttar Pradesh",
    lat: 28.5355,
    lng: 77.3910
  },
  listings: [
    {
      id: "STB-1234",
      title: "Rice Stubble — 700kg",
      cropType: "rice",
      quantity: 700,
      unit: "kg",
      harvestDate: "2026-06-18",
      daysLeftToSow: 15,
      price: 3.5,
      distance: 0,
      location: "Mohanlalganj, Lucknow, Uttar Pradesh"
    }
  ],
  requirements: {
    quantity: "700",
    date: "2026-06-18",
    location: "Mohanlalganj, Lucknow, Uttar Pradesh",
    cropType: "Rice"
  }
};

fetch("http://127.0.0.1:8001/api/recommendations", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(req)
})
.then(res => res.json())
.then(data => console.log(JSON.stringify(data, null, 2)))
.catch(err => console.error(err));
