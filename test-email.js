const nodemailer = require('nodemailer');

// Configuration matches your server.js
const emailConfig = {
    service: 'gmail',
    auth: {
        user: 'encirjhun08@gmail.com',
        pass: 'gpmw cgbm xmkh jmph'
    }
};

async function testEmail() {
    console.log('Attempting to connect to Gmail...');
    const transporter = nodemailer.createTransport(emailConfig);

    try {
        // 1. Verify connection configuration
        await transporter.verify();
        console.log('✅ Connection successful! Credentials are valid.');

        // 2. Send a test email
        console.log('Sending test email to yourself...');
        const info = await transporter.sendMail({
            from: `"Test Script" <${emailConfig.auth.user}>`,
            to: emailConfig.auth.user, // Sending to yourself
            subject: "Nodemailer Test - Success",
            text: "If you see this, your app password is working correctly!",
        });

        console.log('✅ Email sent successfully!');
        console.log('Message ID:', info.messageId);
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.code === 'EAUTH') {
            console.error('Hint: Check if your App Password is correct and 2-Step Verification is on.');
        }
    }
}

testEmail();