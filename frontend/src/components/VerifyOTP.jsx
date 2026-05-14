import { useState } from 'react';
import axios from 'axios';

const VerifyOTP = ({ email, onVerifySuccess }) => {
    const [otp, setOtp] = useState('');

    const handleVerify = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:4000/users/verify-otp', {
                Email: email, // Backend expects capitalized Email variable
                otp: otp      // Backend expects lowercase otp
            });
            alert("Email verified! You can now login.");
            onVerifySuccess();
        } catch (err) {
            alert(err.response?.data?.message || "Invalid OTP");
        }
    };

    return (
        <form onSubmit={handleVerify} className="auth-form">
            <h2>Verify Email</h2>
            <p>Enter the code sent to {email}</p>
            <input type="text" placeholder="6-digit code" onChange={(e) => setOtp(e.target.value)} required />
            <button type="submit">Verify</button>
        </form>
    );
};

export default VerifyOTP;