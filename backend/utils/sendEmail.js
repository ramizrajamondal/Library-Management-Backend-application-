const nodemailer = require("nodemailer");

async function sendEmail({email, subject, message}) {
    try {
        const transport = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            service: process.env.SMTP_SERVICE,
            port: process.env.SMTP_PORT,
            auth: {
                user: process.env.SMTP_MAIL,
                pass: process.env.SMTP_PASSWORD
            },
        });

        const mailOption = {
            from: process.env.SMTP_MAIL,
            to: email,
            subject,
            html: message,
        };

        await transport.sendMail(mailOption);
        console.log("Email sent successfully");
    } catch (error) {
        console.error("Error sending email:", error);
        throw new Error("Email sending failed");
    }
}

module.exports = sendEmail;
