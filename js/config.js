const DB_URL = 'https://big-bear-test-default-rtdb.firebaseio.com';
const ADMIN_PIN = '1234';

const TRIP_DATES = {
  sunday: '2026-05-26',
  monday: '2026-05-27',
};

const DEFAULT_SCHEDULE = {
  sunday: [
    { id: 's1', time: '07:00', title: 'Breakfast', desc: 'Rice, eggs & longganisa 🍳' },
    { id: 's2', time: '08:00', title: 'Morning Hike', desc: 'Rathbun Creek Trail 🥾' },
    { id: 's3', time: '12:00', title: 'Lunch', desc: 'BBQ Chicken 🍗' },
    { id: 's4', time: '14:00', title: 'Afternoon Chill', desc: 'Relax or walk around the village center 🏘️' },
    { id: 's5', time: '18:00', title: 'Dinner', desc: 'Sinigang 🍲' },
  ],
  monday: [
    { id: 'm1', time: '09:00', title: 'Breakfast', desc: 'Leftovers 🍳' },
    { id: 'm2', time: '11:00', title: 'Head Home', desc: 'Pack up and hit the road 🚗' },
  ],
};
