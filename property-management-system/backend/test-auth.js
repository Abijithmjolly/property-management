const axios = require('axios');

const API_URL = 'http://localhost:5000/api/v1';

// Test user data
const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'test123',
  role: 'staff'
};

async function testAuthentication() {
  try {
    console.log('Testing authentication...');

    // First, try to register the test user
    console.log('Registering test user...');
    try {
      const registerResponse = await axios.post(`${API_URL}/auth/register`, testUser);
      console.log('Registration successful:', registerResponse.data);
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.error?.includes('already exists')) {
        console.log('User already exists, trying to login...');
      } else {
        console.log('Registration error:', error.response?.data?.error || error.message);
        return;
      }
    }

    // Now try to login
    console.log('Attempting login...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });

    console.log('Login successful!');
    console.log('Token:', loginResponse.data.token);
    console.log('User:', loginResponse.data.user);

    return loginResponse.data;

  } catch (error) {
    console.error('Authentication test failed:');
    console.error('Error:', error.response?.data?.error || error.message);
    console.error('Status:', error.response?.status);

    // If server is not responding, it might be a database connection issue
    if (error.code === 'ECONNREFUSED') {
      console.log('\nServer is not running or not accessible.');
      console.log('Make sure the backend server is running on port 5000');
    }
  }
}

testAuthentication();
