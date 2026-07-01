import http from 'k6/http';

export const options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '10s', target: 200 }, // 🔥 sudden spike
    { duration: '20s', target: 200 },
    { duration: '10s', target: 0 },
  ],
};

export default function () {
  http.get('http://localhost:5001/api/restaurant/all?latitude=26.4499&longitude=80.3319', {
    headers: {
      Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7Il9pZCI6IjY5ZmVjMzhjNTMyMDVkMTQyNDRkMTgyZiIsIm5hbWUiOiJBa3NoYW5zaCIsImVtYWlsIjoiYTMzMjIzMjYyQGdtYWlsLmNvbSIsImltYWdlIjoiaHR0cHM6Ly9saDMuZ29vZ2xldXNlcmNvbnRlbnQuY29tL2EvQUNnOG9jTHZBaFZRbG1HZV9UbFh1czF3S2hKQ2RVNVAyeDNXdHdDY251NjJHZWhmdUVmdS13PXM5Ni1jIiwicm9sZSI6InNlbGxlciIsImNyZWF0ZWRBdCI6IjIwMjYtMDUtMDlUMDU6MTg6MDQuNDY3WiIsInVwZGF0ZWRBdCI6IjIwMjYtMDUtMDlUMDU6MTg6MTUuODAzWiIsIl9fdiI6MCwicmVzdGF1cmFudElkIjoiNjlmZWMzYmVmNGI4ZTFmZTJhNDE2NjMyIn0sImlhdCI6MTc4MDQ4MTA5NSwiZXhwIjoxNzgxNzc3MDk1fQ.mLzNj9vnJjwY5XatUcA7uBVM9ITn8ueB4yVrvLj3DLg',
    },
  });
}