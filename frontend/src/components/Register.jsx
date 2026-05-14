import { useState } from 'react';
import axios from 'axios';

const Register = ({ onRegisterSuccess }) => {
    const [formData, setForm] = useState({ Name: '', Email: '', Password: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:4000/users/register', formData);
            alert("OTP sent to your email!");
            onRegisterSuccess(formData.Email); // Move to OTP screen
        } catch (err) {
            alert(err.response?.data?.message || "Registration failed");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="auth-form">
            <h2>Create Account</h2>
            <input type="text" placeholder="Full Name" onChange={(e) => setForm({...formData, Name: e.target.value})} required />
            <input type="email" placeholder="Email" onChange={(e) => setForm({...formData, Email: e.target.value})} required />
            <input type="password" placeholder="Password" onChange={(e) => setForm({...formData, Password: e.target.value})} required />
            <button type="submit">Register</button>
        </form>
    );
};

export default Register;